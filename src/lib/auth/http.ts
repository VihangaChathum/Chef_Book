import { NextResponse } from "next/server";
import { AuthAppError } from "./errors.ts";

export async function parseJsonBody(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new AuthAppError("Invalid JSON request body.", 400, "BAD_REQUEST");
  }
}

export function authErrorResponse(error: unknown) {
  if (error instanceof AuthAppError) {
    return NextResponse.json(
      { error: error.message, code: error.code },
      { status: error.status },
    );
  }

  if (
    error instanceof Error &&
    error.message.includes("environment variable. Check .env.local")
  ) {
    return NextResponse.json(
      {
        error:
          "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local.",
        code: "SERVICE_UNAVAILABLE",
      },
      { status: 503 },
    );
  }

  return NextResponse.json(
    { error: "Unexpected authentication error.", code: "INTERNAL_ERROR" },
    { status: 500 },
  );
}
