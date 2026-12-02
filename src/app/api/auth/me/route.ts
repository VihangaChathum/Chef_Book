import { NextResponse } from "next/server";
import { requireAuthenticatedUser, type AuthSupabaseClient } from "@/lib/auth";
import { authErrorResponse } from "@/lib/auth/http";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = await createClient();
    const { user, profile } = await requireAuthenticatedUser(
      supabase as unknown as AuthSupabaseClient,
    );

    return NextResponse.json(
      {
        user: {
          id: user.id,
          email: user.email,
        },
        profile,
      },
      { status: 200 },
    );
  } catch (error) {
    return authErrorResponse(error);
  }
}

