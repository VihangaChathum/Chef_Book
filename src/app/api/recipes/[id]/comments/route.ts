import { NextResponse } from "next/server";
import { requireAuthenticatedUser, type AuthSupabaseClient } from "@/lib/auth";
import { authErrorResponse, parseJsonBody } from "@/lib/auth/http";
import {
  createRecipeComment,
  listRecipeComments,
  type CommentsSupabaseClient,
} from "@/lib/social";
import { createClient } from "@/lib/supabase/server";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const supabase = await createClient();
    const comments = await listRecipeComments(
      supabase as unknown as CommentsSupabaseClient,
      id,
    );

    return NextResponse.json({ comments }, { status: 200 });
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
    const comment = await createRecipeComment(
      supabase as unknown as CommentsSupabaseClient,
      id,
      user.id,
      body,
    );

    return NextResponse.json({ comment }, { status: 201 });
  } catch (error) {
    return authErrorResponse(error);
  }
}
