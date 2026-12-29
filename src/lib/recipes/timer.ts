export function timerSeconds(minutes: string, seconds: string): number | null {
  if (!/^\d+$/.test(minutes) || !/^\d+$/.test(seconds)) return null;
  const total = Number(minutes) * 60 + Number(seconds);
  if (Number(seconds) >= 60 || total < 1 || total > 86400) return null;
  return total;
}

export function secondsLeft(deadline: number, now: number): number {
  return Math.max(0, Math.ceil((deadline - now) / 1000));
}

export function restoreTimer(value: unknown, now: number) {
  if (!value || typeof value !== "object") return null;
  const { minutes, seconds, deadline, paused } = value as Record<string, unknown>;
  if (typeof minutes !== "string" || typeof seconds !== "string" ||
      timerSeconds(minutes, seconds) === null) return null;

  if (typeof deadline === "number" && Number.isSafeInteger(deadline)) {
    const remaining = secondsLeft(deadline, now);
    if (remaining > 86400) return null;
    return { minutes, seconds, deadline: remaining ? deadline : null, remaining };
  }
  if (deadline === null && typeof paused === "number" &&
      Number.isInteger(paused) && paused >= 0 && paused <= 86400) {
    return { minutes, seconds, deadline: null, remaining: paused };
  }
  return null;
}
