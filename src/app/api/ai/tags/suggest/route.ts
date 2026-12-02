import { NextResponse } from "next/server";
import { requireAuthenticatedUser, type AuthSupabaseClient } from "@/lib/auth";
import { authErrorResponse, parseJsonBody } from "@/lib/auth/http";
import { suggestRecipeTags } from "@/lib/ai";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    await requireAuthenticatedUser(supabase as unknown as AuthSupabaseClient);

    const body = (await parseJsonBody(request)) as {
      title?: string;
      description?: string | null;
      ingredients?: unknown[];
    };

    const result = await suggestRecipeTags({
      title: body.title ?? "",
      description: body.description,
      ingredients: body.ingredients,
    });

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return authErrorResponse(error);
  }
}

