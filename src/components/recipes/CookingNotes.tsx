"use client";

import { useState } from "react";
import { readProgress, saveProgress } from "@/lib/recipes/cookingSession";

export function CookingNotes({ sessionKey }: { sessionKey: string }) {
  const key = sessionKey + ":notes";
  const [note, setNote] = useState(() => {
    const saved = readProgress(key);
    return typeof saved === "string" ? saved : "";
  });
  const [previous, setPrevious] = useState("");
  const [status, setStatus] = useState("");

  function updateNote(value: string) {
    setNote(value);
    const saved = saveProgress(key, value || null);
    if (saved) {
      setStatus(value ? "Saved in this tab." : "Note cleared.");
    } else {
      setStatus("Storage unavailable. Changes will be lost on reload.");
    }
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
        onChange={(event) => {
          setPrevious("");
          updateNote(event.target.value);
        }}
      />
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <p role="status" className="text-charcoal">{status}</p>
        {note && (
          <button
            type="button"
            className="cursor-pointer text-danger underline"
            onClick={() => {
              setPrevious(note);
              updateNote("");
            }}
          >
            Clear note
          </button>
        )}
        {previous && (
          <button
            type="button"
            className="cursor-pointer underline"
            onClick={() => {
              updateNote(previous);
              setPrevious("");
            }}
          >
            Undo clear
          </button>
        )}
      </div>
    </section>
  );
}
