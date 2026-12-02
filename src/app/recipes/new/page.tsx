import type { Metadata } from "next";
import { CreateRecipeWorkspace } from "@/components/recipes/CreateRecipeWorkspace";

export const metadata: Metadata = {
  title: "Create Recipe",
};

export default function NewRecipePage() {
  return <CreateRecipeWorkspace />;
}
