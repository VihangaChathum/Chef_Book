import { NextResponse } from "next/server";
import { mapSupabaseAuthError } from "@/lib/auth";
import { authErrorResponse } from "@/lib/auth/http";
import { createClient } from "@/lib/supabase/server";

export async function POST() {
  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signOut();

    if (error) {
      throw mapSupabaseAuthError(error);
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    return authErrorResponse(error);
  }
}
