"use client";

import { useState } from "react";
import { readProgress, saveProgress } from "@/lib/recipes/cookingSession";

export function CookingNotes({ sessionKey }: { sessionKey: string }) {
  const key = sessionKey + ":notes";
  const [note, setNote] = useState(() => {
    const saved = readProgress(key);
    return typeof saved === "string" ? saved : "";
  });
  const [status, setStatus] = useState("");

  function updateNote(value: string) {
    setNote(value);
    const saved = saveProgress(key, value || null);
    setStatus(saved ? "Saved in this tab." : "Storage unavailable. Copy your note before leaving.");
  }

  return (
    <section className="space-y-3 rounded-2xl border border-sand bg-surface p-5 print:hidden">
      <label htmlFor="cooking-notes" className="block font-display text-xl font-bold">
        My cooking notes
      </label>
      <p id="notes-hint" className="text-sm text-charcoal">
        Notes stay in this tab for this version of the recipe.
      </p>
      <textarea
        id="cooking-notes"
        aria-describedby="notes-hint"
        className="w-full rounded-xl border border-sand bg-cream p-3 text-sm"
        rows={3}
        maxLength={2000}
        placeholder="Substitutions, timing, or changes for next time"
        value={note}
        onChange={(event) => updateNote(event.target.value)}
      />
      <p role="status" className="text-xs text-charcoal">{status}</p>
    </section>
  );
}
