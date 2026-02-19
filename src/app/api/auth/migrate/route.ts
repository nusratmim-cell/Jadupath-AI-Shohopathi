/**
 * @file /api/auth/migrate/route.ts
 * @description Migrate localStorage user to Supabase database
 * Called when a user exists in localStorage but not in database
 */

import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { hashPassword } from "@/lib/crypto";
import {
  checkRateLimit,
  getClientIdentifier,
  validateRequestBody,
  sanitizeString,
} from "@/lib/apiUtils";
import { generateSecureId } from "@/lib/crypto";

interface MigrateRequestBody {
  user: {
    id?: string;
    name: string;
    email: string;
    teachingType: "primary" | "secondary";
    onboardingCompleted: boolean;
    studentListingCompleted: boolean;
    isNewUser: boolean;
    createdAt?: string;
  };
  password: string;
}

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const clientId = getClientIdentifier(request);
    const rateLimit = checkRateLimit(clientId, {
      maxRequests: 5,
      windowMs: 60000,
    });

    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: "অনুগ্রহ করে কিছুক্ষণ অপেক্ষা করুন" },
        { status: 429 }
      );
    }

    // Validate request body
    const validation = await validateRequestBody<MigrateRequestBody>(request, {
      user: { required: true, type: "object" },
      password: { required: true, type: "string", maxLength: 100 },
    });

    if (!validation.valid || !validation.data) {
      return NextResponse.json(
        { error: validation.error || "অবৈধ তথ্য" },
        { status: 400 }
      );
    }

    const { user, password } = validation.data;

    // Validate required user fields
    if (!user.name || !user.email || !user.teachingType) {
      return NextResponse.json(
        { error: "ব্যবহারকারীর তথ্য অসম্পূর্ণ" },
        { status: 400 }
      );
    }

    // Get Supabase client
    const supabase = createServerSupabaseClient();

    // Check if email already exists in database
    const { data: existingUser } = await supabase
      .from("users")
      .select("id, email, name, teaching_type, onboarding_completed, student_listing_completed, is_new_user")
      .eq("email", user.email.toLowerCase())
      .single();

    // If user already exists in database, just return them
    if (existingUser) {
      return NextResponse.json({
        success: true,
        migrated: false,
        message: "ব্যবহারকারী ইতিমধ্যেই মাইগ্রেট করা হয়েছে",
        user: {
          id: existingUser.id,
          name: existingUser.name,
          email: existingUser.email,
          teachingType: existingUser.teaching_type,
          onboardingCompleted: existingUser.onboarding_completed,
          studentListingCompleted: existingUser.student_listing_completed,
          isNewUser: existingUser.is_new_user,
        },
      });
    }

    // Hash the password with PBKDF2
    const passwordHash = await hashPassword(password);

    // Generate new ID or use provided one
    const userId = generateSecureId();
    const sanitizedName = sanitizeString(user.name);

    // Insert migrated user
    const { data: newUser, error: insertError } = await supabase
      .from("users")
      .insert({
        id: userId,
        email: user.email.toLowerCase(),
        password_hash: passwordHash,
        name: sanitizedName,
        teaching_type: user.teachingType,
        onboarding_completed: user.onboardingCompleted ?? false,
        student_listing_completed: user.studentListingCompleted ?? false,
        is_new_user: user.isNewUser ?? false,
        created_at: user.createdAt || new Date().toISOString(),
      })
      .select("id, email, name, teaching_type, onboarding_completed, student_listing_completed, is_new_user, created_at")
      .single();

    if (insertError) {
      console.error("Error migrating user:", insertError);

      // Check for unique constraint violation
      if (insertError.code === "23505") {
        return NextResponse.json(
          { error: "এই ইমেইল দিয়ে আগেই রেজিস্ট্রেশন করা হয়েছে" },
          { status: 409 }
        );
      }

      return NextResponse.json(
        { error: "মাইগ্রেশন ব্যর্থ হয়েছে" },
        { status: 500 }
      );
    }

    // Return migrated user data
    return NextResponse.json({
      success: true,
      migrated: true,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        teachingType: newUser.teaching_type,
        onboardingCompleted: newUser.onboarding_completed,
        studentListingCompleted: newUser.student_listing_completed,
        isNewUser: newUser.is_new_user,
        createdAt: newUser.created_at,
      },
    });
  } catch (error) {
    console.error("Migration error:", error);
    return NextResponse.json(
      { error: "সার্ভার ত্রুটি হয়েছে" },
      { status: 500 }
    );
  }
}
