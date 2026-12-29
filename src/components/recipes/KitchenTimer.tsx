"use client";

import { useEffect, useState } from "react";
import { secondsLeft, timerSeconds } from "@/lib/recipes/timer";
import { Button } from "@/components/ui";

export function KitchenTimer({ minutes }: { minutes: number | null }) {
  const [duration, setDuration] = useState(String(minutes || 5));
  const [deadline, setDeadline] = useState<number | null>(null);
  const [remaining, setRemaining] = useState<number | null>(null);
  const running = deadline !== null;
  const seconds = timerSeconds(duration, "0");
  const valid = seconds !== null;

  useEffect(() => {
    if (deadline === null) return;
    const interval = window.setInterval(() => {
      const left = secondsLeft(deadline, Date.now());
      setRemaining(left);
      if (left === 0) setDeadline(null);
    }, 250);
    return () => window.clearInterval(interval);
  }, [deadline]);

  function toggle() {
    if (seconds === null) return;
    if (deadline !== null) {
      setRemaining(secondsLeft(deadline, Date.now()));
      setDeadline(null);
    } else {
      const left = remaining || seconds;
      setRemaining(left);
      setDeadline(Date.now() + left * 1000);
    }
  }

  return (
    <details className="rounded-2xl border border-sand bg-surface p-4 print:hidden">
      <summary className="cursor-pointer font-semibold">
        Kitchen timer
        {remaining !== null && (
          <span role="timer" className="ml-3 tabular-nums">
            {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, "0")}
          </span>
        )}
        <span role="status">{remaining === 0 && " — Time is up!"}</span>
      </summary>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <label className="text-sm">
          Minutes
          <input
            type="number"
            min={1}
            max={1440}
            value={duration}
            disabled={running}
            onChange={(event) => {
              setDuration(event.target.value);
              setRemaining(null);
            }}
            className="ml-2 w-24 rounded-lg border border-sand bg-cream p-2"
          />
        </label>
        <Button size="sm" onClick={toggle} disabled={!valid}>
          {running ? "Pause" : remaining ? "Resume" : "Start"}
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            setDeadline(null);
            setRemaining(null);
          }}
        >
          Reset timer
        </Button>
      </div>
      <p className="mt-2 text-xs text-charcoal">
        {valid ? "Keep this page open for the timer." : "Enter 1 to 1440 whole minutes."}
      </p>
    </details>
  );
}
