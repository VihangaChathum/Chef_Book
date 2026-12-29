export function timerSeconds(minutes: string, seconds: string): number | null {
  if (!/^\d+$/.test(minutes) || !/^\d+$/.test(seconds)) return null;
  const total = Number(minutes) * 60 + Number(seconds);
  if (Number(seconds) >= 60 || total < 1 || total > 86400) return null;
  return total;
}

export function secondsLeft(deadline: number, now: number): number {
  return Math.max(0, Math.ceil((deadline - now) / 1000));
}
