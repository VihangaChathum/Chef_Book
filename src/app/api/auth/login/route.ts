import { NextResponse } from "next/server";
import {
  ensureProfileExists,
  mapSupabaseAuthError,
  validateLoginInput,
  type AuthSupabaseClient,
} from "@/lib/auth";
import { authErrorResponse, parseJsonBody } from "@/lib/auth/http";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const body = await parseJsonBody(request);
    const { email, password } = validateLoginInput(body);

    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      throw mapSupabaseAuthError(error);
    }

    const profile = await ensureProfileExists(
      supabase as unknown as AuthSupabaseClient,
      data.user,
    );

    return NextResponse.json(
      {
        user: {
          id: data.user.id,
          email: data.user.email,
        },
        profile,
      },
      { status: 200 },
    );
  } catch (error) {
    return authErrorResponse(error);
  }
}
