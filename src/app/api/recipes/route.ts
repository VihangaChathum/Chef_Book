import { NextResponse } from "next/server";
import { requireAuthenticatedUser, type AuthSupabaseClient } from "@/lib/auth";
import { authErrorResponse, parseJsonBody } from "@/lib/auth/http";
import {
  createRecipe,
  listRecipes,
  parseRecipeListQuery,
  type RecipeSupabaseClient,
} from "@/lib/recipes";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = parseRecipeListQuery(searchParams);

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const result = await listRecipes(
      supabase as unknown as RecipeSupabaseClient,
      query,
      user?.id,
    );

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return authErrorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { user } = await requireAuthenticatedUser(
      supabase as unknown as AuthSupabaseClient,
    );

    const body = await parseJsonBody(request);
    const recipe = await createRecipe(
      supabase as unknown as RecipeSupabaseClient,
      user.id,
      body,
    );

    return NextResponse.json({ recipe }, { status: 201 });
  } catch (error) {
    return authErrorResponse(error);
  }
}

