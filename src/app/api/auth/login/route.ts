/**
 * @file /api/auth/login/route.ts
 * @description User login API endpoint
 * Authenticates user against Supabase database
 */

import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { verifyPassword, hashPassword } from "@/lib/crypto";
import {
  checkRateLimit,
  getClientIdentifier,
  validateRequestBody,
} from "@/lib/apiUtils";

interface LoginRequestBody {
  email: string;
  password: string;
}

export async function POST(request: NextRequest) {
  try {
    // Rate limiting - 10 login attempts per minute per IP
    const clientId = getClientIdentifier(request);
    const rateLimit = checkRateLimit(clientId, {
      maxRequests: 10,
      windowMs: 60000,
    });

    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: "অনেক বেশি চেষ্টা করা হয়েছে। অনুগ্রহ করে কিছুক্ষণ অপেক্ষা করুন" },
        { status: 429 }
      );
    }

    // Validate request body
    const validation = await validateRequestBody<LoginRequestBody>(request, {
      email: { required: true, type: "string", maxLength: 255 },
      password: { required: true, type: "string", maxLength: 100 },
    });

    if (!validation.valid || !validation.data) {
      return NextResponse.json(
        { error: validation.error || "ইমেইল এবং পাসওয়ার্ড দিন" },
        { status: 400 }
      );
    }

    const { email, password } = validation.data;

    // Get Supabase client
    const supabase = createServerSupabaseClient();

    // Find user by email
    const { data: user, error: selectError } = await supabase
      .from("users")
      .select("*")
      .eq("email", email.toLowerCase())
      .single();

    if (selectError || !user) {
      // User not found - return 401 so client can try localStorage migration
      return NextResponse.json(
        { error: "ইমেইল বা পাসওয়ার্ড ভুল হয়েছে", code: "USER_NOT_FOUND" },
        { status: 401 }
      );
    }

    // Verify password
    let isPasswordValid = false;
    try {
      isPasswordValid = await verifyPassword(password, user.password_hash);

      // If valid and using legacy format, migrate to new format
      if (isPasswordValid && !user.password_hash.includes(':')) {
        const newHash = await hashPassword(password);
        await supabase
          .from("users")
          .update({ password_hash: newHash })
          .eq("id", user.id);
      }
    } catch (error) {
      // If verification fails, try plaintext comparison as last resort (for very old accounts)
      isPasswordValid = user.password_hash === password;

      // If plaintext matches, migrate to hashed password
      if (isPasswordValid) {
        const newHash = await hashPassword(password);
        await supabase
          .from("users")
          .update({ password_hash: newHash })
          .eq("id", user.id);
      }
    }

    if (!isPasswordValid) {
      return NextResponse.json(
        { error: "ইমেইল বা পাসওয়ার্ড ভুল হয়েছে" },
        { status: 401 }
      );
    }

    // Return user data (without password hash)
    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        teachingType: user.teaching_type,
        onboardingCompleted: user.onboarding_completed,
        studentListingCompleted: user.student_listing_completed,
        isNewUser: user.is_new_user,
        createdAt: user.created_at,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "সার্ভার ত্রুটি হয়েছে" },
      { status: 500 }
    );
  }
}
