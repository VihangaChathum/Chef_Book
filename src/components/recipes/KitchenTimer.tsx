"use client";

import { useEffect, useState } from "react";
import { readProgress, saveProgress } from "@/lib/recipes/cookingSession";
import { restoreTimer, secondsLeft, timerSeconds } from "@/lib/recipes/timer";
import { Button } from "@/components/ui";

export function KitchenTimer({ minutes, sessionKey }: { minutes: number | null; sessionKey: string }) {
  const key = sessionKey + ":timer";
  const [saved] = useState(() => restoreTimer(readProgress(key), Date.now()));
  const [duration, setDuration] = useState(saved?.minutes ?? String(minutes || 5));
  const [extraSeconds, setExtraSeconds] = useState(saved?.seconds ?? "0");
  const [deadline, setDeadline] = useState<number | null>(saved?.deadline ?? null);
  const [remaining, setRemaining] = useState<number | null>(saved?.remaining ?? null);
  const running = deadline !== null;
  const seconds = timerSeconds(duration, extraSeconds);
  const valid = seconds !== null;
  const paused = running ? null : remaining;

  useEffect(() => {
    const snapshot = deadline === null && paused === null
      ? null
      : { minutes: duration, seconds: extraSeconds, deadline, paused };
    saveProgress(key, snapshot);
  }, [key, duration, extraSeconds, deadline, paused]);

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

  function extendTimer() {
    if (remaining === null || remaining > 86370) return;
    if (deadline !== null) {
      const next = Math.max(deadline, Date.now()) + 30000;
      setDeadline(next);
      setRemaining(secondsLeft(next, Date.now()));
    } else {
      setRemaining(remaining + 30);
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
            min={0}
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
        <label className="text-sm">
          Seconds
          <input
            type="number"
            min={0}
            max={59}
            value={extraSeconds}
            disabled={running}
            onChange={(event) => {
              setExtraSeconds(event.target.value);
              setRemaining(null);
            }}
            className="ml-2 w-20 rounded-lg border border-sand bg-cream p-2"
          />
        </label>
        <Button size="sm" onClick={toggle} disabled={!valid}>
          {running ? "Pause" : remaining ? "Resume" : "Start"}
        </Button>
        {remaining !== null && remaining > 0 && (
          <Button size="sm" variant="outline" disabled={remaining > 86370} onClick={extendTimer}>
            Add 30 seconds
          </Button>
        )}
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
      <div className="mt-3 flex flex-wrap gap-2">
        {[30, 60, 180, 300, 600].map((preset) => (
          <Button
            key={preset}
            size="sm"
            variant="ghost"
            disabled={running}
            onClick={() => {
              setDuration(String(Math.floor(preset / 60)));
              setExtraSeconds(String(preset % 60));
              setRemaining(null);
            }}
          >
            {preset < 60 ? preset + " sec" : preset / 60 + " min"}
          </Button>
        ))}
      </div>
      <p className="mt-2 text-xs text-charcoal">
        {valid ? "Keep this page open for the timer." : "Set 1 second to 24 hours. Use whole minutes and 0 to 59 seconds."}
      </p>
    </details>
  );
}
