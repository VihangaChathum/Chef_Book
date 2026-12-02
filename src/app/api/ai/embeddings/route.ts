import { NextResponse } from "next/server";
import {
  AuthAppError,
  requireAuthenticatedUser,
  type AuthSupabaseClient,
} from "@/lib/auth";
import { authErrorResponse, parseJsonBody } from "@/lib/auth/http";
import {
  generateAndStoreRecipeEmbedding,
  type AiRecipeSupabaseClient,
} from "@/lib/ai";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { user } = await requireAuthenticatedUser(
      supabase as unknown as AuthSupabaseClient,
    );

    const body = (await parseJsonBody(request)) as { recipeId?: unknown };
    if (typeof body.recipeId !== "string") {
      throw new AuthAppError("recipeId is required.", 400, "BAD_REQUEST");
    }

    const result = await generateAndStoreRecipeEmbedding(
      supabase as unknown as AiRecipeSupabaseClient,
      body.recipeId,
      user.id,
    );

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return authErrorResponse(error);
  }
}
