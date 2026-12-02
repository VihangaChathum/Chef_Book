import type { Metadata } from "next";
import { MyRecipesView } from "@/components/recipes/MyRecipesView";

export const metadata: Metadata = {
  title: "My Recipes",
};

export default function MyRecipesPage() {
  return <MyRecipesView />;
}
