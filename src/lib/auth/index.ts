export { AuthAppError, mapSupabaseAuthError, type AuthErrorCode } from "./errors.ts";
export {
  ensureProfileExists,
  requireAuthenticatedUser,
  requireOwnership,
  type AuthSupabaseClient,
} from "./guards.ts";

