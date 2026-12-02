import { NextResponse } from "next/server";
import { requireAuthenticatedUser, type AuthSupabaseClient } from "@/lib/auth";
import { authErrorResponse } from "@/lib/auth/http";
import { createClient } from "@/lib/supabase/server";

/**
 * Searches Chef_Book cook profiles by username or full name (excluding the
 * authenticated user) for starting new message conversations.
 */
export async function GET(request: Request) {
  try {
    const supabase = await createClient();
    const { user } = await requireAuthenticatedUser(
      supabase as unknown as AuthSupabaseClient,
    );

    const { searchParams } = new URL(request.url);
    const rawQ = (searchParams.get("q") ?? "").replace(/[%_,()]/g, " ").trim();

    let query = supabase
      .from("profiles")
      .select("id, username, full_name, avatar_url")
      .neq("id", user.id)
      .limit(10);

    if (rawQ) {
      query = query.or(`username.ilike.%${rawQ}%,full_name.ilike.%${rawQ}%`);
    }

    const { data, error } = await query;
    if (error) {
      return NextResponse.json(
        { error: "Unable to search profiles." },
        { status: 500 },
      );
    }

    return NextResponse.json({ profiles: data ?? [] }, { status: 200 });
  } catch (error) {
    return authErrorResponse(error);
  }
}
