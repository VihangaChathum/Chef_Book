import { NextResponse } from "next/server";
import {
  mapSupabaseAuthError,
  requireAuthenticatedUser,
  requireOwnership,
  validateProfileUpdateInput,
  type AuthSupabaseClient,
} from "@/lib/auth";
import { authErrorResponse, parseJsonBody } from "@/lib/auth/http";
import { createClient } from "@/lib/supabase/server";
import type { ProfileUpdate } from "@/types/database";

export async function GET() {
  try {
    const supabase = await createClient();
    const { profile } = await requireAuthenticatedUser(
      supabase as unknown as AuthSupabaseClient,
    );

    return NextResponse.json({ profile }, { status: 200 });
  } catch (error) {
    return authErrorResponse(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const supabase = await createClient();
    const { user, profile } = await requireAuthenticatedUser(
      supabase as unknown as AuthSupabaseClient,
    );

    // Explicit authorization check: only the owner may update this profile.
    requireOwnership(profile.id, user.id);

    const body = await parseJsonBody(request);
    const validated = validateProfileUpdateInput(body);

    const updates: ProfileUpdate = {};
    if (validated.username !== undefined) updates.username = validated.username;
    if (validated.fullName !== undefined) updates.full_name = validated.fullName;
    if (validated.bio !== undefined) updates.bio = validated.bio;
    if (validated.avatarUrl !== undefined) updates.avatar_url = validated.avatarUrl;

    // Always scope the update to user.id from Supabase Auth (never client input).
    const { data: updatedProfile, error } = await (
      supabase as unknown as {
        from: (table: "profiles") => {
          update: (values: ProfileUpdate) => {
            eq: (col: string, val: string) => {
              select: (cols: string) => {
                single: () => PromiseLike<{
                  data: typeof profile | null;
                  error: { message?: string; code?: string; status?: number } | null;
                }>;
              };
            };
          };
        };
      }
    )
      .from("profiles")
      .update(updates)
      .eq("id", user.id)
      .select("*")
      .single();

    if (error) {
      throw mapSupabaseAuthError(error);
    }

    return NextResponse.json({ profile: updatedProfile }, { status: 200 });
  } catch (error) {
    return authErrorResponse(error);
  }
}
