"use client";

import { useState } from "react";

import { servingPlan } from "@/lib/recipes/servingPlan";

type Props = {
  prep: number | null;
  cook: number | null;
};

export function ServingPlanner({ prep, cook }: Props) {
  const [target, setTarget] = useState("");
  const [preparation, setPreparation] = useState(String(prep ?? ""));
  const [cooking, setCooking] = useState(String(cook ?? ""));
  const plan = servingPlan(target, preparation, cooking);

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
