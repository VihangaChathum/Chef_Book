export type OvenUnit = "C" | "F";

export function convertOven(value: string, from: OvenUnit) {
  if (!/^\d+(\.\d+)?$/.test(value)) return null;
  const degrees = Number(value);
  const celsius = from === "C" ? degrees : (degrees - 32) * 5 / 9;
  if (celsius < 0 || celsius > 500) return null;
  const result = from === "C" ? degrees * 9 / 5 + 32 : celsius;
  return Math.round(result * 10) / 10;
}
