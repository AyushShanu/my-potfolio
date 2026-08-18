import { createClient } from "@supabase/supabase-js";
import { getProfileData } from "../lib/portfolio-data";

async function seedProfile() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  
  if (!url || !key) {
    console.error("Missing Supabase env vars");
    process.exit(1);
  }

  const supabase = createClient(url, key);
  const profileData = getProfileData();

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
    console.error("Seed error:", error.message);
    process.exit(1);
  }

  console.log("Profile seeded successfully:", data?.id);
}

seedProfile();