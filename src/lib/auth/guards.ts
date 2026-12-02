import type { User } from "@supabase/supabase-js";
import { AuthAppError, mapSupabaseAuthError } from "./errors.ts";

export interface AuthSupabaseClient {
  auth: {
    getUser: () => Promise<{
      data: { user: User | null };
      error: { message?: string; code?: string; status?: number; name?: string } | null;
    }>;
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

