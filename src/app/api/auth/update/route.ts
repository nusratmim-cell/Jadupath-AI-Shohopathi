/**
 * @file /api/auth/update/route.ts
 * @description Update user fields API endpoint
 * Updates user status (onboarding, student listing, etc.)
 */

import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import {
  checkRateLimit,
  getClientIdentifier,
  validateRequestBody,
} from "@/lib/apiUtils";

interface UpdateRequestBody {
  userId: string;
  updates: {
    name?: string;
    onboardingCompleted?: boolean;
    studentListingCompleted?: boolean;
    isNewUser?: boolean;
  };
}

export async function PATCH(request: NextRequest) {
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
    const validation = await validateRequestBody<UpdateRequestBody>(request, {
      userId: { required: true, type: "string", maxLength: 100 },
      updates: { required: true, type: "object" },
    });

    if (!validation.valid || !validation.data) {
      return NextResponse.json(
        { error: validation.error || "অবৈধ তথ্য" },
        { status: 400 }
      );
    }

    const { userId, updates } = validation.data;

    // Build update object with snake_case keys for database
    const dbUpdates: Record<string, unknown> = {};

    if (updates.name !== undefined) {
      dbUpdates.name = updates.name;
    }
    if (updates.onboardingCompleted !== undefined) {
      dbUpdates.onboarding_completed = updates.onboardingCompleted;
    }
    if (updates.studentListingCompleted !== undefined) {
      dbUpdates.student_listing_completed = updates.studentListingCompleted;
    }
    if (updates.isNewUser !== undefined) {
      dbUpdates.is_new_user = updates.isNewUser;
    }

    if (Object.keys(dbUpdates).length === 0) {
      return NextResponse.json(
        { error: "কোনো আপডেট দেওয়া হয়নি" },
        { status: 400 }
      );
    }

    // Get Supabase client
    const supabase = createServerSupabaseClient();

    // Update user
    const { data: updatedUser, error: updateError } = await supabase
      .from("users")
      .update(dbUpdates)
      .eq("id", userId)
      .select("id, email, name, teaching_type, onboarding_completed, student_listing_completed, is_new_user")
      .single();

    if (updateError) {
      console.error("Error updating user:", updateError);
      return NextResponse.json(
        { error: "আপডেট ব্যর্থ হয়েছে" },
        { status: 500 }
      );
    }

    if (!updatedUser) {
      return NextResponse.json(
        { error: "ব্যবহারকারী পাওয়া যায়নি" },
        { status: 404 }
      );
    }

    // Return updated user data
    return NextResponse.json({
      success: true,
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        teachingType: updatedUser.teaching_type,
        onboardingCompleted: updatedUser.onboarding_completed,
        studentListingCompleted: updatedUser.student_listing_completed,
        isNewUser: updatedUser.is_new_user,
      },
    });
  } catch (error) {
    console.error("Update error:", error);
    return NextResponse.json(
      { error: "সার্ভার ত্রুটি হয়েছে" },
      { status: 500 }
    );
  }
}
