import { NextResponse } from "next/server";
import {
  ensureProfileExists,
  mapSupabaseAuthError,
  validateSignUpInput,
  type AuthSupabaseClient,
} from "@/lib/auth";
import { authErrorResponse, parseJsonBody } from "@/lib/auth/http";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const body = await parseJsonBody(request);
    const { email, password, username, fullName } = validateSignUpInput(body);

    const supabase = await createClient();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          username,
          full_name: fullName ?? undefined,
        },
      },
    });

    if (error) {
      throw mapSupabaseAuthError(error);
    }

    if (!data.user) {
      return NextResponse.json(
        { error: "Registration did not return a user record." },
        { status: 500 },
      );
    }

    // If email confirmation is disabled, a session is active immediately and we
    // can ensure/return the linked profile row right away.
    let profile = null;
    if (data.session) {
      profile = await ensureProfileExists(
        supabase as unknown as AuthSupabaseClient,
        data.user,
        {
          username,
          fullName,
        },
      );
    }

    return NextResponse.json(
      {
        user: {
          id: data.user.id,
          email: data.user.email,
        },
        profile,
        requiresEmailConfirmation: !data.session,
      },
      { status: 201 },
    );
  } catch (error) {
    return authErrorResponse(error);
  }
}
