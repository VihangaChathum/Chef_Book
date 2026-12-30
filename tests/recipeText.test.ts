import assert from "node:assert/strict";
import test from "node:test";
import { recipeText } from "../src/lib/recipes/recipeText.ts";

test("recipe text includes the full dish in order without personal fields", () => {
  const dish = {
    title: "Mint tea",
    description: "Serve chilled.",
    difficulty: "easy" as const,
    servings: 2,
    prep_time_minutes: null,
    cook_time_minutes: 0,
    notes: "Personal note",
  };
  const output = recipeText(dish, "Maya", ["Mint", "Water"], ["Mix", "Chill"]);
  assert.equal(output, [
    "Mint tea", "By Maya", "", "Serve chilled.", "", "Difficulty: easy",
    "Servings: 2", "Cook: 0 min", "", "Ingredients", "- Mint", "- Water",
    "", "Instructions", "1. Mix", "2. Chill", "",
  ].join("\n"));
});
