import { NextResponse } from "next/server";
import { AuthAppError } from "@/lib/auth";
import { authErrorResponse, parseJsonBody } from "@/lib/auth/http";
import {
  semanticSearchRecipes,
  type AiRecipeSupabaseClient,
} from "@/lib/ai";
import { createClient } from "@/lib/supabase/server";
import type { RecipeDifficulty } from "@/types/database";

export async function POST(request: Request) {
  try {
    const body = (await parseJsonBody(request)) as {
      query?: unknown;
      category?: unknown;
      difficulty?: unknown;
      maxPrepTime?: unknown;
      limit?: unknown;
    };

    if (typeof body.query !== "string" || !body.query.trim()) {
      throw new AuthAppError("query string is required.", 400, "BAD_REQUEST");
    }

    const supabase = await createClient();
    const result = await semanticSearchRecipes(
      supabase as unknown as AiRecipeSupabaseClient,
      {
        query: body.query,
        category:
          typeof body.category === "string" ? body.category : undefined,
        difficulty:
          typeof body.difficulty === "string"
            ? (body.difficulty as RecipeDifficulty)
            : undefined,
        maxPrepTime:
          typeof body.maxPrepTime === "number" ? body.maxPrepTime : undefined,
        limit: typeof body.limit === "number" ? body.limit : undefined,
      },
    );

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return authErrorResponse(error);
  }
}

