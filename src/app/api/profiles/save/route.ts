/**
 * @file /api/profiles/save/route.ts
 * @description Save or update teacher profile in Supabase
 */

import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import {
  checkRateLimit,
  getClientIdentifier,
  validateRequestBody,
  sanitizeString,
} from "@/lib/apiUtils";
import { generateSecureId } from "@/lib/crypto";

interface ProfileSaveRequestBody {
  userId: string;
  profile: {
    name: string;
    email?: string;
    phone?: string;
    schoolName: string;
    district?: string;
    classes: string[];
    subjects: string[];
    teachingExperience?: string;
    avatarSeed?: string;
  };
}

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const clientId = getClientIdentifier(request);
    const rateLimit = checkRateLimit(clientId, {
      maxRequests: 20,
      windowMs: 60000,
    });

    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: "অনুগ্রহ করে কিছুক্ষণ অপেক্ষা করুন" },
        { status: 429 }
      );
    }

    // Validate request body
    const validation = await validateRequestBody<ProfileSaveRequestBody>(request, {
      userId: { required: true, type: "string", maxLength: 100 },
      profile: { required: true, type: "object" },
    });

    if (!validation.valid || !validation.data) {
      return NextResponse.json(
        { error: validation.error || "অবৈধ তথ্য" },
        { status: 400 }
      );
    }

    const { userId, profile } = validation.data;

    // Validate required profile fields
    if (!profile.name || !profile.schoolName || !profile.classes || !profile.subjects) {
      return NextResponse.json(
        { error: "প্রোফাইলের তথ্য অসম্পূর্ণ" },
        { status: 400 }
      );
    }

    // Get Supabase client
    const supabase = createServerSupabaseClient();

    // Check if profile exists for this user
    const { data: existingProfile } = await supabase
      .from("teacher_profiles")
      .select("id")
      .eq("user_id", userId)
      .single();

    // Parse teaching experience to integer if provided
    let teachingExp: number | null = null;
    if (profile.teachingExperience) {
      const parsed = parseInt(profile.teachingExperience, 10);
      if (!isNaN(parsed)) {
        teachingExp = parsed;
      }
    }

    const profileData = {
      user_id: userId,
      name: sanitizeString(profile.name),
      school_name: sanitizeString(profile.schoolName),
      location: profile.district ? sanitizeString(profile.district) : null,
      classes: profile.classes,
      subjects: profile.subjects,
      teaching_experience: teachingExp,
      phone_number: profile.phone ? sanitizeString(profile.phone) : null,
      avatar_seed: profile.avatarSeed || null,
      updated_at: new Date().toISOString(),
    };

    let savedProfile;

    if (existingProfile) {
      // Update existing profile
      const { data, error } = await supabase
        .from("teacher_profiles")
        .update(profileData)
        .eq("user_id", userId)
        .select()
        .single();

      if (error) {
        console.error("Error updating profile:", error);
        return NextResponse.json(
          { error: "প্রোফাইল আপডেট ব্যর্থ হয়েছে" },
          { status: 500 }
        );
      }
      savedProfile = data;
    } else {
      // Create new profile
      const { data, error } = await supabase
        .from("teacher_profiles")
        .insert({
          id: generateSecureId(),
          ...profileData,
          created_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) {
        console.error("Error creating profile:", error);
        return NextResponse.json(
          { error: "প্রোফাইল তৈরি ব্যর্থ হয়েছে" },
          { status: 500 }
        );
      }
      savedProfile = data;
    }

    // Return saved profile in client format
    return NextResponse.json({
      success: true,
      profile: {
        userId: savedProfile.user_id,
        name: savedProfile.name,
        schoolName: savedProfile.school_name,
        district: savedProfile.location,
        classes: savedProfile.classes,
        subjects: savedProfile.subjects,
        teachingExperience: savedProfile.teaching_experience?.toString(),
        phone: savedProfile.phone_number,
        avatarSeed: savedProfile.avatar_seed,
        updatedAt: savedProfile.updated_at,
      },
    });
  } catch (error) {
    console.error("Profile save error:", error);
    return NextResponse.json(
      { error: "সার্ভার ত্রুটি হয়েছে" },
      { status: 500 }
    );
  }
}
