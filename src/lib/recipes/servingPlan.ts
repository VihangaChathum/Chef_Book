function clock(minutes: number) {
  const day = Math.floor(minutes / 1440);
  const time = minutes - day * 1440;
  const label = [Math.floor(time / 60), time % 60].map((n) => String(n).padStart(2, "0")).join(":");
  return label + (day === 0 ? "" : day === -1 ? " (previous day)" : " (2 days earlier)");
}

export function servingPlan(target: string, prep: string, cook: string) {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(target)) return null;
  if (![prep, cook].every((v) => /^\d+$/.test(v) && Number(v) <= 1440)) return null;

  const [hour, minute] = target.split(":").map(Number);
  const cookAt = hour * 60 + minute - Number(cook);
  return { start: clock(cookAt - Number(prep)), cook: clock(cookAt) };
}
