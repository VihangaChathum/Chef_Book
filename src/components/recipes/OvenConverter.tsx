"use client";

import { useState } from "react";
import { convertOven, type OvenUnit } from "@/lib/recipes/oven";

export function OvenConverter() {
  const [value, setValue] = useState("180");
  const [unit, setUnit] = useState<OvenUnit>("C");
  const other = unit === "C" ? "F" : "C";
  const result = convertOven(value, unit);
  const [min, max] = unit === "C" ? [0, 500] : [32, 932];

  function swap() {
    if (result === null) return;
    setUnit(other);
    setValue(String(result));
  }

  return (
    <details className="rounded-2xl border border-sand bg-surface p-4 print:hidden">
      <summary className="cursor-pointer font-semibold">Oven temperature converter</summary>
      <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
        <label>
          Temperature
          <input type="number" step="any" min={min} max={max} value={value}
            onChange={(e) => setValue(e.target.value)}
            className="ml-2 w-24 rounded-lg border border-sand bg-surface p-2" />
        </label>
        <select aria-label="Input unit" value={unit} onChange={(e) => setUnit(e.target.value as OvenUnit)}
          className="rounded-lg border border-sand bg-surface p-2">
          <option value="C">°C</option>
          <option value="F">°F</option>
        </select>
        <output className="font-semibold tabular-nums">
          {result === null ? `Enter ${min}–${max} °${unit}` : `${result} °${other}`}
        </output>
        <button type="button" disabled={result === null} onClick={swap}
          className="cursor-pointer py-2 underline disabled:cursor-default disabled:opacity-50">
          Swap units
        </button>
      </div>
      <div role="group" aria-label="Common oven settings" className="mt-3 flex flex-wrap gap-2">
        {(unit === "C" ? [160, 180, 200, 220] : [325, 350, 400, 425]).map((degrees) => (
          <button key={degrees} type="button" onClick={() => setValue(String(degrees))}
            className="cursor-pointer rounded-lg border border-sand px-3 py-2 text-sm hover:underline">
            {degrees} °{unit}
          </button>
        ))}
      </div>
    </details>
  );
}
