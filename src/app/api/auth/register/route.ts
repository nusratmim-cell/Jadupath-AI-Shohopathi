/**
 * @file /api/auth/register/route.ts
 * @description User registration API endpoint
 * Creates a new user in Supabase database with hashed password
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

interface RegisterRequestBody {
  name: string;
  email: string;
  password: string;
  teachingType: "primary" | "secondary";
}

export async function POST(request: NextRequest) {
  try {
    // Rate limiting - 5 registrations per minute per IP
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
    const validation = await validateRequestBody<RegisterRequestBody>(request, {
      name: { required: true, type: "string", maxLength: 100 },
      email: { required: true, type: "string", maxLength: 255 },
      password: { required: true, type: "string", maxLength: 100 },
      teachingType: { required: true, type: "string" },
    });

    if (!validation.valid || !validation.data) {
      return NextResponse.json(
        { error: validation.error || "অবৈধ তথ্য" },
        { status: 400 }
      );
    }

    const { name, email, password, teachingType } = validation.data;

    // Validate teaching type
    if (teachingType !== "primary" && teachingType !== "secondary") {
      return NextResponse.json(
        { error: "অবৈধ শিক্ষণ স্তর" },
        { status: 400 }
      );
    }

    // Validate password length
    if (password.length < 4) {
      return NextResponse.json(
        { error: "পাসওয়ার্ড কমপক্ষে ৪ অক্ষরের হতে হবে" },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "অবৈধ ইমেইল ঠিকানা" },
        { status: 400 }
      );
    }

    // Get Supabase client
    const supabase = createServerSupabaseClient();

    // Check if email already exists
    const { data: existingUser, error: checkError } = await supabase
      .from("users")
      .select("id")
      .eq("email", email.toLowerCase())
      .single();

    if (existingUser) {
      return NextResponse.json(
        { error: "এই ইমেইল দিয়ে আগেই রেজিস্ট্রেশন করা হয়েছে" },
        { status: 409 }
      );
    }

    // Hash password server-side
    const passwordHash = await hashPassword(password);

    // Generate user ID
    const userId = generateSecureId();
    const sanitizedName = sanitizeString(name);

    // Insert new user
    const { data: newUser, error: insertError } = await supabase
      .from("users")
      .insert({
        id: userId,
        email: email.toLowerCase(),
        password_hash: passwordHash,
        name: sanitizedName,
        teaching_type: teachingType,
        onboarding_completed: false,
        student_listing_completed: false,
        is_new_user: true,
        created_at: new Date().toISOString(),
      })
      .select("id, email, name, teaching_type, onboarding_completed, student_listing_completed, is_new_user, created_at")
      .single();

    if (insertError) {
      console.error("Error inserting user:", insertError);

      // Check for unique constraint violation
      if (insertError.code === "23505") {
        return NextResponse.json(
          { error: "এই ইমেইল দিয়ে আগেই রেজিস্ট্রেশন করা হয়েছে" },
          { status: 409 }
        );
      }

      return NextResponse.json(
        { error: "রেজিস্ট্রেশন ব্যর্থ হয়েছে" },
        { status: 500 }
      );
    }

    // Return user data (without password hash) in the format expected by the client
    return NextResponse.json({
      success: true,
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
    console.error("Registration error:", error);
    return NextResponse.json(
      { error: "সার্ভার ত্রুটি হয়েছে" },
      { status: 500 }
    );
  }
}
