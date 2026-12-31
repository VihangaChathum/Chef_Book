"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Button } from "@/components/ui";
import {
  BOOKMARKS, RECENT, LIBRARY_CHANGED, loadLinks, storeLinks, type RecipeLink,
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

export function RecipeLibrary() {
  return (
    <div className="grid items-start gap-3 empty:hidden sm:grid-cols-2">
      <RecipeList storageKey={BOOKMARKS} title="Bookmarks" />
      <RecipeList storageKey={RECENT} title="Recently viewed" />
    </div>
  );
}

function RecipeList({ storageKey, title }: { storageKey: string; title: string }) {
  const [error, setError] = useState(false);
  const snapshot = useSyncExternalStore(
    subscribe,
    () => JSON.stringify(loadLinks(storageKey)),
    () => "[]",
  );
  const links: RecipeLink[] = JSON.parse(snapshot);
  if (!links.length) return null;

  return (
    <details className="rounded-xl border border-sand bg-surface px-4 py-3">
      <summary className="cursor-pointer font-semibold">
        {title} ({links.length})
      </summary>
      <p className="mt-2 text-xs text-charcoal">Saved in this tab only.</p>
      <ul className="mt-2 divide-y divide-sand">
        {links.map(({ id, title }) => (
          <li key={id} className="flex items-center justify-between gap-3 py-2">
            <Link className="min-w-0 break-words font-medium hover:underline" href={`/recipes/${id}`}>
              {title}
            </Link>
            <button
              type="button"
              className="cursor-pointer text-sm text-charcoal underline"
              aria-label={`Remove ${title} from ${storageKey === BOOKMARKS ? "bookmarks" : "history"}`}
              onClick={() => setError(!storeLinks(storageKey, links.filter((link) => link.id !== id)))}
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
      {storageKey === RECENT && (
        <button
          type="button"
          className="mt-2 cursor-pointer text-sm font-semibold text-danger underline"
          onClick={() => setError(!storeLinks(RECENT, []))}
        >
          Clear viewing history
        </button>
      )}
      {error && <p role="alert">Unable to update this list.</p>}
    </details>
  );
}
