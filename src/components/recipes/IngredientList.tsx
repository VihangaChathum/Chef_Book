"use client";

import { useState } from "react";

export function IngredientList({ items }: { items: string[] }) {
  const [missingOnly, setMissingOnly] = useState(false);
  const [checked, setChecked] = useState<number[]>([]);
  const missing = items.filter((_, index) => !checked.includes(index));
  const [copyStatus, setCopyStatus] = useState("");

  async function copyIngredients() {
    try {
      await navigator.clipboard.writeText(items.join("\n"));
      setCopyStatus("Ingredients copied.");
    } catch {
      setCopyStatus("Clipboard unavailable. Select the ingredients to copy them.");
    }
  }

  return (
    <>
      <div className="mt-2 flex items-center justify-between gap-2 text-sm print:hidden">
        <p role="status">{checked.length} of {items.length} gathered</p>
        <button
          type="button"
          className="cursor-pointer underline disabled:invisible"
          disabled={!checked.length}
          onClick={() => setChecked([])}
        >
          Reset ingredients
        </button>
      </div>
      <label className="mt-3 flex cursor-pointer items-center gap-2 text-sm print:hidden">
        <input
          type="checkbox"
          checked={missingOnly}
          onChange={(event) => setMissingOnly(event.target.checked)}
          className="size-4 accent-sage"
        />
        Show only missing ingredients ({missing.length})
      </label>
      {missingOnly && !missing.length && (
        <p className="mt-3 text-sm print:hidden">All ingredients gathered.</p>
      )}
      <ul className="mt-4 space-y-2 text-sm leading-relaxed text-charcoal">
        {items.map((item, index) => (
          <li key={index} className={missingOnly && checked.includes(index) ? "hidden print:list-item" : undefined}>
            <label className="flex cursor-pointer items-start gap-3 py-1">
              <input
                type="checkbox"
                className="peer mt-1 size-4 shrink-0 accent-sage print:hidden"
                checked={checked.includes(index)}
                onChange={(event) => {
                  const selected = event.target.checked;
                  setChecked((previous) => selected
                    ? [...previous, index]
                    : previous.filter((id) => id !== index)
                  );
                }}
              />
              <span className="print:peer-checked:no-underline peer-checked:line-through">{item}</span>
            </label>
          </li>
        ))}
      </ul>
      <div className="mt-4 text-sm print:hidden">
        <button type="button" className="cursor-pointer font-semibold underline" onClick={copyIngredients}>
          Copy ingredients
        </button>
        <p role="status">{copyStatus}</p>
      </div>
    </>
  );
}
