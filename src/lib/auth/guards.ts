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

export async function requireAuthenticatedUser(
  supabase: AuthSupabaseClient,
): Promise<{ user: User }> {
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

  return { user };
}
