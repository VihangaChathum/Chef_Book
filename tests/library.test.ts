import test from "node:test";
import assert from "node:assert/strict";
import { BOOKMARKS, RECENT, loadLinks, recipeLinks, recentVisits, recordVisit, storeLinks } from "../src/lib/recipes/library.ts";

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

test("clearing history preserves bookmarks and viewing a draft removes stale links", (context) => {
  const storage = new Map<string, string>();
  const browser = {
    sessionStorage: {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
      removeItem: (key: string) => storage.delete(key),
    },
    dispatchEvent: () => true,
  };
  Object.defineProperty(globalThis, "window", { value: browser, configurable: true });
  context.after(() => { Reflect.deleteProperty(globalThis, "window"); });

  const dish = { id: "soup", title: "Soup" };
  storeLinks(BOOKMARKS, [dish]);
  recordVisit({ ...dish, is_published: true });
  assert.deepEqual(loadLinks(RECENT), [dish]);
  storeLinks(RECENT, []);
  assert.deepEqual(loadLinks(RECENT), []);
  assert.deepEqual(loadLinks(BOOKMARKS), [dish]);
  recordVisit({ ...dish, is_published: false });
  assert.deepEqual(loadLinks(BOOKMARKS), []);
  assert.deepEqual(loadLinks(RECENT), []);
});
