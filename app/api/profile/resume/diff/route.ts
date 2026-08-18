import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getProfileData, type ProfileData } from "@/lib/portfolio-data";

function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key);
}

export type DiffType = "added" | "changed" | "removed";

export interface DiffItem {
  path: string;
  type: DiffType;
  oldValue?: unknown;
  newValue?: unknown;
}

interface DiffResponse {
  uploadId: string;
  diff: DiffItem[];
  summary: {
    added: number;
    changed: number;
    removed: number;
  };
}

function deepDiff(
  oldObj: Record<string, unknown>,
  newObj: Record<string, unknown>,
  path = ""
): DiffItem[] {
  const diffs: DiffItem[] = [];
  const allKeys = Array.from(new Set([...Object.keys(oldObj), ...Object.keys(newObj)]));

  for (const key of allKeys) {
    const currentPath = path ? `${path}.${key}` : key;
    const oldVal = oldObj[key];
    const newVal = newObj[key];

    if (!(key in oldObj)) {
      diffs.push({ path: currentPath, type: "added", newValue: newVal });
    } else if (!(key in newObj)) {
      diffs.push({ path: currentPath, type: "removed", oldValue: oldVal });
    } else if (Array.isArray(oldVal) && Array.isArray(newVal)) {
      const arrayDiffs = diffArrays(oldVal, newVal, currentPath);
      diffs.push(...arrayDiffs);
    } else if (
      typeof oldVal === "object" &&
      oldVal !== null &&
      typeof newVal === "object" &&
      newVal !== null
    ) {
      const nestedDiffs = deepDiff(
        oldVal as Record<string, unknown>,
        newVal as Record<string, unknown>,
        currentPath
      );
      diffs.push(...nestedDiffs);
    } else if (oldVal !== newVal) {
      diffs.push({
        path: currentPath,
        type: "changed",
        oldValue: oldVal,
        newValue: newVal,
      });
    }
  }

  return diffs;
}

function diffArrays(
  oldArr: unknown[],
  newArr: unknown[],
  path: string
): DiffItem[] {
  const diffs: DiffItem[] = [];
  const maxLen = Math.max(oldArr.length, newArr.length);

  for (let i = 0; i < maxLen; i++) {
    const currentPath = `${path}[${i}]`;
    const oldItem = oldArr[i];
    const newItem = newArr[i];

    if (i >= oldArr.length) {
      diffs.push({ path: currentPath, type: "added", newValue: newItem });
    } else if (i >= newArr.length) {
      diffs.push({ path: currentPath, type: "removed", oldValue: oldItem });
    } else if (typeof oldItem === "object" && oldItem !== null && typeof newItem === "object" && newItem !== null) {
      const nestedDiffs = deepDiff(
        oldItem as Record<string, unknown>,
        newItem as Record<string, unknown>,
        currentPath
      );
      diffs.push(...nestedDiffs);
    } else if (oldItem !== newItem) {
      diffs.push({
        path: currentPath,
        type: "changed",
        oldValue: oldItem,
        newValue: newItem,
      });
    }
  }

  return diffs;
}

function normalizeForDiff(obj: ProfileData): Record<string, unknown> {
  const normalized: Record<string, unknown> = { ...obj };
  delete normalized.navItems;
  delete normalized.metadata;
  return normalized;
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

    const body = await request.json();
    const { uploadId } = body;

    if (!uploadId) {
      return NextResponse.json(
        { error: "uploadId is required" },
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

    const normalizedCurrent = normalizeForDiff(currentProfile);
    const normalizedExtracted = normalizeForDiff(extractedProfile);

    const diff = deepDiff(normalizedCurrent, normalizedExtracted);

    const summary = {
      added: diff.filter((d) => d.type === "added").length,
      changed: diff.filter((d) => d.type === "changed").length,
      removed: diff.filter((d) => d.type === "removed").length,
    };

    await supabase
      .from("resume_uploads")
      .update({ diff, status: "reviewed" })
      .eq("id", uploadId);

    return NextResponse.json({
      uploadId,
      diff,
      summary,
    });
  } catch (err: any) {
    console.error("Diff error:", err.message);
    return NextResponse.json(
      { error: err.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  try {
    const supabase = getSupabase();
    if (!supabase) {
      return NextResponse.json(
        { error: "Database not configured" },
        { status: 503 }
      );
    }

    const { searchParams } = new URL(request.url);
    const uploadId = searchParams.get("uploadId");

    if (!uploadId) {
      return NextResponse.json(
        { error: "uploadId is required" },
        { status: 400 }
      );
    }

    const { data: upload, error } = await supabase
      .from("resume_uploads")
      .select("diff, status")
      .eq("id", uploadId)
      .single();

    if (error || !upload) {
      return NextResponse.json(
        { error: "Upload not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      uploadId,
      diff: upload.diff ?? [],
      status: upload.status,
    });
  } catch (err: any) {
    console.error("Diff fetch error:", err.message);
    return NextResponse.json(
      { error: err.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}