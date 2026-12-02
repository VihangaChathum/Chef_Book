import { NextResponse } from "next/server";
import { authErrorResponse } from "@/lib/auth/http";
import {
  recommendRecipesForUser,
  type AiRecipeSupabaseClient,
} from "@/lib/ai";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const rawLimit = Number(searchParams.get("limit") ?? "8");
    const limit = Number.isInteger(rawLimit) ? rawLimit : 8;

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const result = await recommendRecipesForUser(
      supabase as unknown as AiRecipeSupabaseClient,
      user?.id,
      limit,
    );

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return authErrorResponse(error);
  }
}

