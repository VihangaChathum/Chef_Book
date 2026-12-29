"use client";

import { useEffect, useRef, useState } from "react";
import { readProgress, saveProgress } from "@/lib/recipes/cookingSession";
import { Button } from "@/components/ui";

export function CookingSteps({ steps, sessionKey }: { steps: string[]; sessionKey: string }) {
  const key = sessionKey + ":steps";
  const focusToggle = useRef<HTMLButtonElement>(null);
  const [focused, setFocused] = useState(() => readProgress(key + ":focus") === true);
  const [current, setCurrent] = useState(() => {
    const saved = readProgress(key);
    return typeof saved === "number" && Number.isInteger(saved) && saved >= 0 && saved <= steps.length
      ? saved
      : 0;
  });

  useEffect(() => {
    saveProgress(key, current || null);
    saveProgress(key + ":focus", focused || null);
  }, [current, focused, key]);

  const finished = current === steps.length;

  return (
    <>
      <div
        role="group"
        aria-label="Step navigation"
        className="mt-3 space-y-3 print:hidden"
        onKeyDown={(event) => {
          if (event.target instanceof HTMLSelectElement || event.altKey || event.ctrlKey || event.metaKey) return;
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            const offset = event.key === "ArrowLeft" ? -1 : 1;
            setCurrent((index) => Math.max(0, Math.min(steps.length - 1, index + offset)));
          }
        }}
      >
        <p role="status" className="text-sm text-charcoal">
          {finished ? "All steps complete" : `Step ${current + 1} of ${steps.length}`}
        </p>
        {steps.length > 1 && (
          <label className="block text-sm">
            Jump to step
            <select
              className="ml-2 rounded-lg border border-sand bg-surface px-3 py-2"
              value={finished ? "" : current}
              onChange={(event) => setCurrent(Number(event.target.value))}
            >
              {finished && <option value="" disabled>Complete</option>}
              {steps.map((_, index) => (
                <option key={index} value={index}>Step {index + 1}</option>
              ))}
            </select>
          </label>
        )}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            ref={focusToggle}
            className="cursor-pointer px-2 text-sm font-medium underline"
            aria-pressed={focused}
            onClick={() => setFocused(!focused)}
          >
            {focused ? "Show all steps" : "Focus on one step"}
          </button>
          <Button size="sm" variant="outline" disabled={!current} onClick={() => setCurrent(current - 1)}>
            Previous step
          </Button>
          <Button size="sm" onClick={() => setCurrent(finished ? 0 : current + 1)}>
            {finished ? "Start over" : current === steps.length - 1 ? "Finish" : "Next step"}
          </Button>
        </div>
        {focused && (
          <p className="text-xs text-charcoal">Use left and right arrow keys on the step buttons to navigate.</p>
        )}
      </div>
      {focused && !finished && (
        <p aria-live="polite" className="mt-5 text-xl leading-relaxed text-espresso print:hidden">
          {steps[current]}
        </p>
      )}
      <ol
        className={`mt-4 list-decimal space-y-4 pl-5 text-sm leading-relaxed text-charcoal marker:font-semibold print:block ${
          focused && !finished ? "hidden" : ""
        }`}
      >
        {steps.map((step, index) => (
          <li
            key={index}
            aria-current={index === current ? "step" : undefined}
            className="pl-1 aria-[current=step]:font-bold aria-[current=step]:text-espresso print:font-normal"
          >
            <button
              type="button"
              className="w-full cursor-pointer text-left hover:underline print:hidden"
              aria-label={`Focus on step ${index + 1}: ${step}`}
              onClick={() => {
                setCurrent(index);
                setFocused(true);
                focusToggle.current?.focus();
              }}
            >
              {step}
            </button>
            <span className="hidden print:inline">{step}</span>
          </li>
        ))}
      </ol>
    </>
  );
}
