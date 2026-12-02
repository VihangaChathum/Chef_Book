import { NextResponse } from "next/server";
import { requireAuthenticatedUser, type AuthSupabaseClient } from "@/lib/auth";
import { authErrorResponse, parseJsonBody } from "@/lib/auth/http";
import { suggestRecipesFromIngredients } from "@/lib/ai";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    await requireAuthenticatedUser(supabase as unknown as AuthSupabaseClient);

    const body = (await parseJsonBody(request)) as {
      ingredients?: string[];
      dietaryNotes?: string;
    };

    const result = await suggestRecipesFromIngredients({
      ingredients: Array.isArray(body.ingredients) ? body.ingredients : [],
      dietaryNotes:
        typeof body.dietaryNotes === "string" ? body.dietaryNotes : undefined,
    });

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return authErrorResponse(error);
  }
}

