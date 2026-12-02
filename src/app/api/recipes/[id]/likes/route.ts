import { NextResponse } from "next/server";
import { requireAuthenticatedUser, type AuthSupabaseClient } from "@/lib/auth";
import { authErrorResponse } from "@/lib/auth/http";
import {
  getRecipeLikesSummary,
  likeRecipe,
  unlikeRecipe,
  type LikesSupabaseClient,
} from "@/lib/social";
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

    const summary = await getRecipeLikesSummary(
      supabase as unknown as LikesSupabaseClient,
      id,
      user?.id,
    );

    return NextResponse.json(summary, { status: 200 });
  } catch (error) {
    return authErrorResponse(error);
  }
}

export async function POST(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const supabase = await createClient();
    const { user } = await requireAuthenticatedUser(
      supabase as unknown as AuthSupabaseClient,
    );

    const summary = await likeRecipe(
      supabase as unknown as LikesSupabaseClient,
      id,
      user.id,
    );

    return NextResponse.json(summary, { status: 201 });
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

    const summary = await unlikeRecipe(
      supabase as unknown as LikesSupabaseClient,
      id,
      user.id,
    );

    return NextResponse.json(summary, { status: 200 });
  } catch (error) {
    return authErrorResponse(error);
  }
}
