"use client";

import { useState, useEffect } from "react";
import { getProfileData, type ProfileData } from "@/lib/portfolio-data";

export function useProfileData() {
  const [profile, setProfile] = useState<ProfileData>(getProfileData());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/profile");
      if (!res.ok) throw new Error("Failed to fetch profile");
      const { data } = await res.json();
      if (data) setProfile(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (newData: Partial<ProfileData>) => {
    setError(null);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: { ...profile, ...newData } }),
      });
      if (!res.ok) throw new Error("Failed to update profile");
      const { data } = await res.json();
      if (data) setProfile(data);
      return { success: true };
    } catch (err: any) {
      setError(err.message);
      return { success: false, error: err.message };
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  return { profile, loading, error, fetchProfile, updateProfile };
}