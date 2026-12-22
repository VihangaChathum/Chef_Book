"use client";

import { useState } from "react";
import { Button } from "@/components/ui";

export function CookingSteps({ steps }: { steps: string[] }) {
  const [current, setCurrent] = useState(0);
  const finished = current === steps.length;

  return (
    <>
      <div className="mt-3 space-y-3 print:hidden">
        <p role="status" className="text-sm text-charcoal">
          {finished ? "All steps complete" : `Step ${current + 1} of ${steps.length}`}
        </p>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" disabled={!current} onClick={() => setCurrent(current - 1)}>
            Previous step
          </Button>
          <Button size="sm" onClick={() => setCurrent(finished ? 0 : current + 1)}>
            {finished ? "Start over" : current === steps.length - 1 ? "Finish" : "Next step"}
          </Button>
        </div>
      </div>
      <ol className="mt-4 list-decimal space-y-4 pl-5 text-sm leading-relaxed text-charcoal marker:font-semibold">
        {steps.map((step, index) => (
          <li
            key={index}
            aria-current={index === current ? "step" : undefined}
            className="pl-1 aria-[current=step]:font-bold aria-[current=step]:text-espresso print:font-normal"
          >
            {step}
          </li>
        ))}
      </ol>
    </>
  );
}
