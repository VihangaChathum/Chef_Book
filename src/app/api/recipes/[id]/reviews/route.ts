import { NextResponse } from "next/server";
import { requireAuthenticatedUser, type AuthSupabaseClient } from "@/lib/auth";
import { authErrorResponse, parseJsonBody } from "@/lib/auth/http";
import {
  createRecipeReview,
  listRecipeReviews,
  type ReviewsSupabaseClient,
} from "@/lib/social";
import { createClient } from "@/lib/supabase/server";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const supabase = await createClient();
    const result = await listRecipeReviews(
      supabase as unknown as ReviewsSupabaseClient,
      id,
    );

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return authErrorResponse(error);
  }
}

export async function POST(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const supabase = await createClient();
    const { user } = await requireAuthenticatedUser(
      supabase as unknown as AuthSupabaseClient,
    );

    const body = await parseJsonBody(request);
    const review = await createRecipeReview(
      supabase as unknown as ReviewsSupabaseClient,
      id,
      user.id,
      body,
    );

    return NextResponse.json({ review }, { status: 201 });
  } catch (error) {
    return authErrorResponse(error);
  }
}
