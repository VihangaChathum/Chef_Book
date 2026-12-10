import assert from "node:assert/strict";
import test from "node:test";
import type { User } from "@supabase/supabase-js";
import { AuthAppError, mapSupabaseAuthError } from "../src/lib/auth/errors.ts";
import {
  ensureProfileExists,
  requireAuthenticatedUser,
  requireOwnership,
  type AuthSupabaseClient,
} from "../src/lib/auth/guards.ts";
import {
  validateLoginInput,
  validateProfileUpdateInput,
  validateSignUpInput,
} from "../src/lib/auth/validation.ts";
import type { ProfileRow } from "../src/types/database.ts";

const mockUser = {
  id: "user-123-456",
  email: "chef@example.com",
  user_metadata: {
    username: "chef_maya",
    full_name: "Maya Lin",
  },
} as unknown as User;

const mockProfile: ProfileRow = {
  id: "user-123-456",
  username: "chef_maya",
  full_name: "Maya Lin",
  bio: "Home cook",
  avatar_url: null,
  created_at: "2026-12-02T00:00:00Z",
  updated_at: "2026-12-02T00:00:00Z",
};

function createMockSupabase(options: {
  user?: User | null;
  authError?: { message?: string; code?: string; status?: number; name?: string } | null;
  existingProfile?: ProfileRow | null;
  insertedProfile?: ProfileRow | null;
}): AuthSupabaseClient {
  return {
    auth: {
      getUser: async () => ({
        data: { user: options.user ?? null },
        error: options.authError ?? null,
      }),
    },
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () => ({
            data: options.existingProfile ?? null,
            error: null,
          }),
        }),
      }),
      insert: () => ({
        select: () => ({
          single: async () => ({
            data: options.insertedProfile ?? null,
            error: null,
          }),
        }),
      }),
    }),
  };
}

test("validateSignUpInput normalizes email and validates fields", () => {
  const result = validateSignUpInput({
    email: "  Chef@Example.com ",
    password: "Chef123!",
    username: "chef_maya",
    fullName: " Maya Lin ",
  });

  assert.deepEqual(result, {
    email: "chef@example.com",
    password: "Chef123!",
    username: "chef_maya",
    fullName: "Maya Lin",
  });
});

test("validateSignUpInput rejects weak passwords and invalid usernames", () => {
  for (const password of ["Che123!", "chef123!", "CHEF123!", "Chefabc!", "Chef123 "]) {
    assert.throws(
      () =>
        validateSignUpInput({
          email: "chef@example.com",
          password,
          username: "chef_maya",
        }),
      {
        status: 400,
        message: /uppercase letter.*lowercase letter.*number.*symbol/,
      },
      `Expected ${JSON.stringify(password)} to fail the password rules`,
    );
  }

  assert.throws(
    () =>
      validateSignUpInput({
        email: "chef@example.com",
        password: "Chef123!",
        username: "invalid-user!",
      }),
    { status: 400, message: /Username must be/ },
  );
});

test("validateLoginInput requires valid email and non-empty password", () => {
  const result = validateLoginInput({
    email: "USER@Example.com",
    password: "mypassword",
  });
  assert.deepEqual(result, { email: "user@example.com", password: "mypassword" });

  assert.throws(
    () => validateLoginInput({ email: "not-an-email", password: "abc" }),
    (err: unknown) => err instanceof AuthAppError && err.status === 400,
  );
});

test("validateProfileUpdateInput ignores client-supplied id and rejects unsafe URLs", () => {
  const result = validateProfileUpdateInput({
    id: "attacker-id",
    bio: "  Sourdough enthusiast  ",
    avatarUrl: "https://example.com/avatar.png",
  });

  assert.deepEqual(result, {
    bio: "Sourdough enthusiast",
    avatarUrl: "https://example.com/avatar.png",
  });
  assert.equal("id" in result, false);

  assert.throws(
    () => validateProfileUpdateInput({ avatarUrl: "javascript:alert(1)" }),
    (err: unknown) => err instanceof AuthAppError && err.status === 400,
  );
});

test("mapSupabaseAuthError handles expired sessions and invalid credentials", () => {
  const expired = mapSupabaseAuthError({
    name: "AuthSessionMissingError",
    message: "Auth session missing!",
  });
  assert.equal(expired.status, 401);
  assert.equal(expired.code, "SESSION_EXPIRED");

  const invalid = mapSupabaseAuthError({
    message: "Invalid login credentials",
  });
  assert.equal(invalid.status, 401);
  assert.equal(invalid.code, "UNAUTHORIZED");

  const forbidden = mapSupabaseAuthError({
    code: "42501",
    message: "new row violates row-level security policy",
  });
  assert.equal(forbidden.status, 403);
  assert.equal(forbidden.code, "FORBIDDEN");
});

test("requireOwnership allows matching owner and rejects other users", () => {
  assert.doesNotThrow(() => requireOwnership("user-1", "user-1"));
  assert.throws(
    () => requireOwnership("user-1", "user-2"),
    (err: unknown) =>
      err instanceof AuthAppError &&
      err.status === 403 &&
      err.code === "FORBIDDEN",
  );
});

test("requireAuthenticatedUser rejects missing or expired sessions", async () => {
  const unauthenticated = createMockSupabase({ user: null });
  await assert.rejects(
    () => requireAuthenticatedUser(unauthenticated),
    (err: unknown) => err instanceof AuthAppError && err.status === 401,
  );

  const expired = createMockSupabase({
    user: null,
    authError: { message: "JWT expired", code: "session_expired" },
  });
  await assert.rejects(
    () => requireAuthenticatedUser(expired),
    (err: unknown) =>
      err instanceof AuthAppError &&
      err.status === 401 &&
      err.code === "SESSION_EXPIRED",
  );
});

test("ensureProfileExists returns existing profile or creates one for authenticated user", async () => {
  const existingClient = createMockSupabase({
    user: mockUser,
    existingProfile: mockProfile,
  });
  const existing = await ensureProfileExists(existingClient, mockUser);
  assert.equal(existing.id, mockUser.id);
  assert.equal(existing.username, "chef_maya");

  const creatingClient = createMockSupabase({
    user: mockUser,
    existingProfile: null,
    insertedProfile: mockProfile,
  });
  const created = await ensureProfileExists(creatingClient, mockUser);
  assert.equal(created.id, mockUser.id);
});
