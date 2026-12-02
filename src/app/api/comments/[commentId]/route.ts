import { NextResponse } from "next/server";
import { requireAuthenticatedUser, type AuthSupabaseClient } from "@/lib/auth";
import { authErrorResponse, parseJsonBody } from "@/lib/auth/http";
import {
  deleteComment,
  updateComment,
  type CommentsSupabaseClient,
} from "@/lib/social";
import { createClient } from "@/lib/supabase/server";

interface RouteContext {
  params: Promise<{ commentId: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { commentId } = await context.params;
    const supabase = await createClient();
    const { user } = await requireAuthenticatedUser(
      supabase as unknown as AuthSupabaseClient,
    );

    const body = await parseJsonBody(request);
    const comment = await updateComment(
      supabase as unknown as CommentsSupabaseClient,
      commentId,
      user.id,
      body,
    );

    return NextResponse.json({ comment }, { status: 200 });
  } catch (error) {
    return authErrorResponse(error);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { commentId } = await context.params;
    const supabase = await createClient();
    const { user } = await requireAuthenticatedUser(
      supabase as unknown as AuthSupabaseClient,
    );

    const result = await deleteComment(
      supabase as unknown as CommentsSupabaseClient,
      commentId,
      user.id,
    );

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return authErrorResponse(error);
  }
}
