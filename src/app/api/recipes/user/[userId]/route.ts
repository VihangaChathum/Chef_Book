import { NextResponse } from "next/server";
import { AuthAppError } from "@/lib/auth";
import { authErrorResponse } from "@/lib/auth/http";
import {
  isUuid,
  listRecipes,
  parseRecipeListQuery,
  type RecipeSupabaseClient,
} from "@/lib/recipes";
import { createClient } from "@/lib/supabase/server";

interface RouteContext {
  params: Promise<{ userId: string }>;
}

export async function GET(request: Request, context: RouteContext) {
  try {
    const { userId } = await context.params;
    if (!isUuid(userId)) {
      throw new AuthAppError("Invalid user ID format.", 400, "BAD_REQUEST");
    }

    const { searchParams } = new URL(request.url);
    const query = parseRecipeListQuery(searchParams);
    query.authorId = userId;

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

