"use client";

import { useEffect, useState } from "react";
import { readProgress, saveProgress } from "@/lib/recipes/cookingSession";
import { servingPlan } from "@/lib/recipes/servingPlan";

type Props = {
  sessionKey: string;
  prep: number | null;
  cook: number | null;
};

export function ServingPlanner({ prep, cook, sessionKey }: Props) {
  const key = sessionKey + ":serving-plan";
  const [saved] = useState(() => {
    const data = readProgress(key);
    return Array.isArray(data) && data.length === 3 && data.every((v) => typeof v === "string")
      ? data as string[] : null;
  });
  const [target, setTarget] = useState(saved?.[0] ?? "");
  const [preparation, setPreparation] = useState(saved?.[1] ?? String(prep ?? ""));
  const [cooking, setCooking] = useState(saved?.[2] ?? String(cook ?? ""));
  const plan = servingPlan(target, preparation, cooking);

  useEffect(() => {
    const reset = !target && preparation === String(prep ?? "") && cooking === String(cook ?? "");
    saveProgress(key, reset ? null : [target, preparation, cooking]);
  }, [key, target, preparation, cooking, prep, cook]);

  return (
    <details className="rounded-2xl border border-sand bg-surface p-4 print:hidden">
      <summary className="cursor-pointer font-semibold">
        Serving planner
        {plan && <span className="ml-3 text-sm font-normal">Start at {plan.start}</span>}
      </summary>
      <p className="mt-3 text-sm text-charcoal">Choose when to serve. Allow extra prep time for resting or preheating.</p>
      <div className="mt-3 flex flex-wrap items-end gap-3 text-sm">
        <label>
          Serve at
          <input type="time" value={target} onChange={(e) => setTarget(e.target.value)}
            className="mt-1 block rounded-lg border border-sand bg-surface p-2" />
        </label>
        {[
          { label: "Prep (min)", value: preparation, update: setPreparation },
          { label: "Cooking (min)", value: cooking, update: setCooking },
        ].map(({ label, value, update }) => (
          <label key={label}>
            {label}
            <input type="number" min={0} max={1440} value={value} onChange={(e) => update(e.target.value)}
              className="mt-1 block w-28 rounded-lg border border-sand bg-surface p-2" />
          </label>
        ))}
        <button type="button" className="cursor-pointer py-2 underline" onClick={() => {
          setTarget("");
          setPreparation(String(prep ?? ""));
          setCooking(String(cook ?? ""));
        }}>Reset plan</button>
      </div>
      <p role="status" className="mt-3 text-sm font-medium tabular-nums">
        {plan
          ? [Number(preparation) > 0 && "Start prep at " + plan.start,
             Number(cooking) > 0 && "Start cooking at " + plan.cook,
             "Serve at " + target].filter(Boolean).join(" · ")
          : target && "Enter whole minutes from 0 to 1440 for both stages. Use 0 to skip a stage."}
      </p>
    </details>
  );
}
