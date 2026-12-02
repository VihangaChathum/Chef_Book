import { NextResponse } from "next/server";
import { requireAuthenticatedUser, type AuthSupabaseClient } from "@/lib/auth";
import { authErrorResponse, parseJsonBody } from "@/lib/auth/http";
import {
  listConversations,
  sendMessage,
  type MessagesSupabaseClient,
} from "@/lib/social";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = await createClient();
    const { user } = await requireAuthenticatedUser(
      supabase as unknown as AuthSupabaseClient,
    );

    const conversations = await listConversations(
      supabase as unknown as MessagesSupabaseClient,
      user.id,
    );

    return NextResponse.json({ conversations }, { status: 200 });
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
    const message = await sendMessage(
      supabase as unknown as MessagesSupabaseClient,
      user.id,
      body,
    );

    return NextResponse.json({ message }, { status: 201 });
  } catch (error) {
    return authErrorResponse(error);
  }
}
