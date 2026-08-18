import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getProfileData } from "@/lib/portfolio-data";

function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key);
}

export async function GET() {
  try {
    const supabase = getSupabase();
    if (!supabase) {
      return NextResponse.json({ error: "Database not configured" }, { status: 503 });
    }

    const { data, error } = await supabase
      .from("profile")
      .select("data")
      .eq("id", "main")
      .single();

    if (error) {
      if (error.code === "PGRST116") {
        const defaultProfile = getProfileData();
        return NextResponse.json({ data: defaultProfile });
      }
      console.error("Supabase fetch error:", error.message);
      return NextResponse.json({ error: "Database fetch failed" }, { status: 500 });
    }

    return NextResponse.json({ data: data?.data ?? getProfileData() });
  } catch (err: any) {
    console.error("Unhandled API error:", err.message);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const supabase = getSupabase();
    if (!supabase) {
      return NextResponse.json({ error: "Database not configured" }, { status: 503 });
    }

    const body = await request.json();
    const profileData = body.data ?? body;

    const { data, error } = await supabase
      .from("profile")
      .upsert({
        id: "main",
        data: profileData,
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      console.error("Supabase upsert error:", error.message);
      return NextResponse.json({ error: "Database update failed" }, { status: 500 });
    }

    return NextResponse.json({ success: true, data: data?.data });
  } catch (err: any) {
    console.error("Unhandled API error:", err.message);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}