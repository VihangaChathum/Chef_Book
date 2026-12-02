import { NextResponse } from "next/server";
import { requireAuthenticatedUser, type AuthSupabaseClient } from "@/lib/auth";
import { authErrorResponse, parseJsonBody } from "@/lib/auth/http";
import {
  deleteReview,
  updateReview,
  type ReviewsSupabaseClient,
} from "@/lib/social";
import { createClient } from "@/lib/supabase/server";

interface RouteContext {
  params: Promise<{ reviewId: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { reviewId } = await context.params;
    const supabase = await createClient();
    const { user } = await requireAuthenticatedUser(
      supabase as unknown as AuthSupabaseClient,
    );

    const body = await parseJsonBody(request);
    const review = await updateReview(
      supabase as unknown as ReviewsSupabaseClient,
      reviewId,
      user.id,
      body,
    );

    return NextResponse.json({ review }, { status: 200 });
  } catch (error) {
    return authErrorResponse(error);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { reviewId } = await context.params;
    const supabase = await createClient();
    const { user } = await requireAuthenticatedUser(
      supabase as unknown as AuthSupabaseClient,
    );

    const result = await deleteReview(
      supabase as unknown as ReviewsSupabaseClient,
      reviewId,
      user.id,
    );

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return authErrorResponse(error);
  }
}
