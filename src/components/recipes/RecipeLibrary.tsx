"use client";

import { useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui";
import {
  BOOKMARKS, LIBRARY_CHANGED, loadLinks, storeLinks, type RecipeLink,
} from "@/lib/recipes/library";

function subscribe(refresh: () => void) {
  window.addEventListener(LIBRARY_CHANGED, refresh);
  return () => window.removeEventListener(LIBRARY_CHANGED, refresh);
}

export function BookmarkButton({ id, title }: RecipeLink) {
  const [error, setError] = useState(false);
  const saved = useSyncExternalStore(
    subscribe,
    () => loadLinks(BOOKMARKS).some((item) => item.id === id),
    () => false,
  );

  function toggle() {
    const others = loadLinks(BOOKMARKS).filter((item) => item.id !== id);
    setError(!storeLinks(BOOKMARKS, saved ? others : [{ id, title }, ...others]));
  }

  return (
    <>
      <Button size="sm" variant="outline" aria-pressed={saved} onClick={toggle}>
        {saved ? "Remove bookmark" : "Bookmark recipe"}
      </Button>
      {error && <p role="alert">Unable to update bookmarks in this tab.</p>}
    </>
  );
}
