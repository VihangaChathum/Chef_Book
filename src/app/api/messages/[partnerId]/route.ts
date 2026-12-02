import { NextResponse } from "next/server";
import { requireAuthenticatedUser, type AuthSupabaseClient } from "@/lib/auth";
import { authErrorResponse } from "@/lib/auth/http";
import {
  getConversationThread,
  type MessagesSupabaseClient,
} from "@/lib/social";
import { createClient } from "@/lib/supabase/server";

interface RouteContext {
  params: Promise<{ partnerId: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { partnerId } = await context.params;
    const supabase = await createClient();
    const { user } = await requireAuthenticatedUser(
      supabase as unknown as AuthSupabaseClient,
    );

    const messages = await getConversationThread(
      supabase as unknown as MessagesSupabaseClient,
      user.id,
      partnerId,
    );

    return NextResponse.json({ messages }, { status: 200 });
  } catch (error) {
    return authErrorResponse(error);
  }
}
