/**
 * @file /api/profiles/get/route.ts
 * @description Get teacher profile from Supabase
 */

import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import {
  checkRateLimit,
  getClientIdentifier,
} from "@/lib/apiUtils";

export async function GET(request: NextRequest) {
  try {
    // Rate limiting
    const clientId = getClientIdentifier(request);
    const rateLimit = checkRateLimit(clientId, {
      maxRequests: 30,
      windowMs: 60000,
    });

    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: "অনুগ্রহ করে কিছুক্ষণ অপেক্ষা করুন" },
        { status: 429 }
      );
    }

    // Get userId from query params
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json(
        { error: "userId প্রয়োজন" },
        { status: 400 }
      );
    }

    // Get Supabase client
    const supabase = createServerSupabaseClient();

    // Fetch profile
    const { data: profile, error } = await supabase
      .from("teacher_profiles")
      .select("*")
      .eq("user_id", userId)
      .single();

    if (error && error.code !== "PGRST116") {
      // PGRST116 is "no rows found" which is expected for new users
      console.error("Error fetching profile:", error);
      return NextResponse.json(
        { error: "প্রোফাইল লোড ব্যর্থ হয়েছে" },
        { status: 500 }
      );
    }

    if (!profile) {
      return NextResponse.json({
        success: true,
        profile: null,
      });
    }

    // Return profile in client format
    return NextResponse.json({
      success: true,
      profile: {
        userId: profile.user_id,
        name: profile.name,
        email: null, // Email is in users table, not profiles
        schoolName: profile.school_name,
        district: profile.location,
        classes: profile.classes || [],
        subjects: profile.subjects || [],
        teachingExperience: profile.teaching_experience?.toString(),
        phone: profile.phone_number,
        avatarSeed: profile.avatar_seed,
        updatedAt: profile.updated_at,
      },
    });
  } catch (error) {
    console.error("Profile get error:", error);
    return NextResponse.json(
      { error: "সার্ভার ত্রুটি হয়েছে" },
      { status: 500 }
    );
  }
}
