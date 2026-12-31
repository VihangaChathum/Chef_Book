import test from "node:test";
import assert from "node:assert/strict";
import { recipeLinks, recentVisits } from "../src/lib/recipes/library.ts";

test("recipe bookmarks keep one title per ID and discard malformed data", () => {
  const dish = { id: "tea-1", title: "Tea" };
  assert.deepEqual(recipeLinks(null), []);
  assert.deepEqual(recipeLinks([
    null, { id: "../settings", title: "Bad link" }, { id: "empty", title: " " },
    { ...dish, notes: "private" }, { ...dish, title: "Older title" },
  ]), [dish]);
});

test("recent visits are unique, newest first, and bounded to ten dishes", () => {
  const links = Array.from({ length: 10 }, (_, i) => ({ id: String(i), title: "Dish " + i }));
  const revisited = recentVisits(links, { id: "4", title: "Updated" });
  assert.deepEqual(revisited[0], { id: "4", title: "Updated" });
  assert.equal(revisited.filter((entry) => entry.id === "4").length, 1);
  const next = recentVisits(revisited, { id: "10", title: "New" });
  assert.equal(next.length, 10);
  assert.equal(next.some((entry) => entry.id === "9"), false);
});
