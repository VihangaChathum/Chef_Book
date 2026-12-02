import { NextResponse } from "next/server";
import { requireAuthenticatedUser, type AuthSupabaseClient } from "@/lib/auth";
import { authErrorResponse, parseJsonBody } from "@/lib/auth/http";
import {
  deleteRecipe,
  getRecipeByIdentifier,
  updateRecipe,
  type RecipeSupabaseClient,
} from "@/lib/recipes";
import { createClient } from "@/lib/supabase/server";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const recipe = await getRecipeByIdentifier(
      supabase as unknown as RecipeSupabaseClient,
      id,
      user?.id,
    );

    return NextResponse.json({ recipe }, { status: 200 });
  } catch (error) {
    return authErrorResponse(error);
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const supabase = await createClient();
    const { user } = await requireAuthenticatedUser(
      supabase as unknown as AuthSupabaseClient,
    );

    const body = await parseJsonBody(request);
    const recipe = await updateRecipe(
      supabase as unknown as RecipeSupabaseClient,
      id,
      user.id,
      body,
    );

    return NextResponse.json({ recipe }, { status: 200 });
  } catch (error) {
    return authErrorResponse(error);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const supabase = await createClient();
    const { user } = await requireAuthenticatedUser(
      supabase as unknown as AuthSupabaseClient,
    );

    const result = await deleteRecipe(
      supabase as unknown as RecipeSupabaseClient,
      id,
      user.id,
    );

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return authErrorResponse(error);
  }
}

