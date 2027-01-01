import test from "node:test";
import assert from "node:assert/strict";
import { servingPlan } from "../src/lib/recipes/servingPlan.ts";

test("work backwards through both stages and label earlier days", () => {
  assert.deepEqual(servingPlan("18:30", "15", "50"), { start: "17:25", cook: "17:40" });
  assert.deepEqual(servingPlan("00:30", "15", "30"), { start: "23:45 (previous day)", cook: "00:00" });
  assert.deepEqual(servingPlan("00:00", "1440", "1440"), {
    start: "00:00 (2 days earlier)", cook: "00:00 (previous day)",
  });
});

test("zero is explicit and missing durations never imply zero", () => {
  assert.deepEqual(servingPlan("09:10", "10", "0"), { start: "09:00", cook: "09:10" });
  for (const invalid of ["", "-1", "1.5", "1441", "NaN"]) {
    assert.equal(servingPlan("10:00", invalid, "0"), null);
    assert.equal(servingPlan("10:00", "0", invalid), null);
  }
  assert.equal(servingPlan("24:00", "0", "0"), null);
});
