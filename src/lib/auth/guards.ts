import type { User } from "@supabase/supabase-js";
import type { ProfileRow } from "../../types/database.ts";
import { AuthAppError, mapSupabaseAuthError } from "./errors.ts";

export interface AuthSupabaseClient {
  auth: {
    getUser: () => Promise<{
      data: { user: User | null };
      error: { message?: string; code?: string; status?: number; name?: string } | null;
    }>;
  };
  from: (table: "profiles") => {
    select: (columns: string) => {
      eq: (column: string, value: string) => {
        maybeSingle: () => PromiseLike<{
          data: ProfileRow | null;
          error: { message?: string; code?: string; status?: number } | null;
        }>;
      };
    };
    insert: (values: {
      id: string;
      username: string;
      full_name?: string | null;
      avatar_url?: string | null;
    }) => {
      select: (columns: string) => {
        single: () => PromiseLike<{
          data: ProfileRow | null;
          error: { message?: string; code?: string; status?: number } | null;
        }>;
      };
    };
  };
}

/**
 * Verifies that the authenticated user owns the target resource.
 * Always compare against the server-verified user.id from Supabase Auth.
 */
export function requireOwnership(
  resourceOwnerId: string,
  authenticatedUserId: string,
): void {
  if (!authenticatedUserId || resourceOwnerId !== authenticatedUserId) {
    throw new AuthAppError(
      "You are not authorized to modify this resource.",
      403,
      "FORBIDDEN",
    );
  }
}

/**
 * Fetches the authenticated user's profile or creates one if missing.
 * Uses only the server-verified user.id.
 */
export async function ensureProfileExists(
  supabase: AuthSupabaseClient,
  user: User,
  overrides?: { username?: string; fullName?: string | null },
): Promise<ProfileRow> {
  const { data: existing, error: fetchError } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (fetchError) {
    throw mapSupabaseAuthError(fetchError);
  }

  if (existing) {
    return existing;
  }

  const metaUsername =
    typeof user.user_metadata?.username === "string"
      ? user.user_metadata.username.trim()
      : "";
  const fallbackUsername = `chef_${user.id.replace(/-/g, "").slice(0, 10)}`;
  const username = overrides?.username || metaUsername || fallbackUsername;

  const metaFullName =
    typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name.trim() || null
      : null;

  const { data: created, error: insertError } = await supabase
    .from("profiles")
    .insert({
      id: user.id,
      username,
      full_name: overrides?.fullName ?? metaFullName,
    })
    .select("*")
    .single();

  if (insertError || !created) {
    throw mapSupabaseAuthError(
      insertError ?? { message: "Failed to initialize user profile." },
    );
  }

  return created;
}

/**
 * Server-side authentication guard. Validates the JWT with Supabase Auth
 * (handling expired or missing sessions) and returns the user and profile.
 */
export async function requireAuthenticatedUser(
  supabase: AuthSupabaseClient,
): Promise<{ user: User; profile: ProfileRow }> {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error) {
    throw mapSupabaseAuthError(error);
  }

  if (!user) {
    throw new AuthAppError(
      "Authentication required. Please log in.",
      401,
      "UNAUTHORIZED",
    );
  }

  const profile = await ensureProfileExists(supabase, user);
  return { user, profile };
}
