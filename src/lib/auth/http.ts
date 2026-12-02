import { NextResponse } from "next/server";
import { AuthAppError } from "./errors";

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

  return NextResponse.json(
    { error: "Unexpected authentication error.", code: "INTERNAL_ERROR" },
    { status: 500 },
  );
}
