import test from "node:test";
import assert from "node:assert/strict";
import { recipeLinks } from "../src/lib/recipes/library.ts";

test("recipe bookmarks keep one title per ID and discard malformed data", () => {
  const dish = { id: "tea-1", title: "Tea" };
  assert.deepEqual(recipeLinks(null), []);
  assert.deepEqual(recipeLinks([
    null, { id: "../settings", title: "Bad link" }, { id: "empty", title: " " },
    { ...dish, notes: "private" }, { ...dish, title: "Older title" },
  ]), [dish]);
});
