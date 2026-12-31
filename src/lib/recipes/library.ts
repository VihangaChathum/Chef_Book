import { readProgress, saveProgress } from "./cookingSession.ts";

export interface RecipeLink {
  id: string;
  title: string;
}

export const BOOKMARKS = "chef-book:bookmarks";
export const LIBRARY_CHANGED = "chef-book-library-changed";

export function recipeLinks(value: unknown): RecipeLink[] {
  if (!Array.isArray(value)) return [];
  const links: RecipeLink[] = [];
  const seen = new Set<string>();
  for (const item of value) {
    if (!item || typeof item.id !== "string" || !/^[a-zA-Z0-9_-]+$/.test(item.id)) continue;
    if (typeof item.title !== "string" || !item.title.trim() || seen.has(item.id)) continue;
    seen.add(item.id);
    links.push({ id: item.id, title: item.title });
  }
  return links;
}

export function loadLinks(key: string) {
  return recipeLinks(readProgress(key));
}

export function storeLinks(key: string, links: RecipeLink[]) {
  if (!saveProgress(key, links.length ? links : null)) return false;
  window.dispatchEvent(new Event(LIBRARY_CHANGED));
  return true;
}
