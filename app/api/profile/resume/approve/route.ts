import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getProfileData, type ProfileData } from "@/lib/portfolio-data";

function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key);
}

interface ApproveRequest {
  uploadId: string;
  approvedPaths: string[];
}

function applyDiff(
  current: ProfileData,
  extracted: ProfileData,
  approvedPaths: string[]
): ProfileData {
  const result = JSON.parse(JSON.stringify(current)) as ProfileData;

  for (const path of approvedPaths) {
    const keys = path.split(".").map((k) => {
      const match = k.match(/^(.+)\[(\d+)\]$/);
      if (match) return { key: match[1], index: parseInt(match[2]) };
      return { key: k, index: -1 };
    });

    let currentRef: any = result;
    let extractedRef: any = extracted;

    for (let i = 0; i < keys.length; i++) {
      const { key, index } = keys[i];
      const isLast = i === keys.length - 1;

      if (index >= 0) {
        if (isLast) {
          currentRef[key][index] = extractedRef[key][index];
        } else {
          currentRef = currentRef[key][index];
          extractedRef = extractedRef[key][index];
        }
      } else {
        if (isLast) {
          currentRef[key] = extractedRef[key];
        } else {
          currentRef = currentRef[key];
          extractedRef = extractedRef[key];
        }
      }
    }
  }

  return result;
}

export async function POST(request: Request) {
  try {
    const supabase = getSupabase();
    if (!supabase) {
      return NextResponse.json(
        { error: "Database not configured" },
        { status: 503 }
      );
    }

    const body: ApproveRequest = await request.json();
    const { uploadId, approvedPaths } = body;

    if (!uploadId || !approvedPaths || !Array.isArray(approvedPaths)) {
      return NextResponse.json(
        { error: "uploadId and approvedPaths[] are required" },
        { status: 400 }
      );
    }

    const { data: upload, error: uploadError } = await supabase
      .from("resume_uploads")
      .select("extracted_data")
      .eq("id", uploadId)
      .single();

    if (uploadError || !upload?.extracted_data) {
      return NextResponse.json(
        { error: "Upload not found or no extracted data" },
        { status: 404 }
      );
    }

    const { data: profile, error: profileError } = await supabase
      .from("profile")
      .select("data")
      .eq("id", "main")
      .single();

    const currentProfile = profile?.data ?? getProfileData();
    const extractedProfile = upload.extracted_data as ProfileData;

    const updatedProfile = applyDiff(currentProfile, extractedProfile, approvedPaths);

    const { data: updated, error: updateError } = await supabase
      .from("profile")
      .upsert({
        id: "main",
        data: updatedProfile,
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (updateError) {
      console.error("Supabase update error:", updateError.message);
      return NextResponse.json(
        { error: "Failed to update profile" },
        { status: 500 }
      );
    }

    await supabase
      .from("resume_uploads")
      .update({ status: "applied" })
      .eq("id", uploadId);

    return NextResponse.json({
      success: true,
      data: updated?.data,
      message: `Applied ${approvedPaths.length} changes`,
    });
  } catch (err: any) {
    console.error("Approve error:", err.message);
    return NextResponse.json(
      { error: err.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}