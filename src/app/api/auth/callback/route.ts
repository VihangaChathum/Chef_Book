import { NextResponse } from "next/server";
import { ensureProfileExists, type AuthSupabaseClient } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

/**
 * Handles Supabase Auth email confirmation / PKCE code exchange callbacks.
 * Validates `next` to prevent open-redirect vulnerabilities.
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const nextParam = searchParams.get("next") ?? "/";
  const safeNext = nextParam.startsWith("/") && !nextParam.startsWith("//")
    ? nextParam
    : "/";

  if (!code) {
    return NextResponse.redirect(`${origin}/login?error=missing_code`);
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);

  if (error || !data.user) {
    return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`);
  }

  await ensureProfileExists(supabase as unknown as AuthSupabaseClient, data.user);

  return NextResponse.redirect(`${origin}${safeNext}`);
}
