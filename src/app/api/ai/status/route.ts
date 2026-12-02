import { NextResponse } from "next/server";
import { getPublicAiStatus } from "@/lib/ai";

export async function GET() {
  return NextResponse.json(getPublicAiStatus(), { status: 200 });
}

