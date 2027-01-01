import test from "node:test";
import assert from "node:assert/strict";
import { convertOven } from "../src/lib/recipes/oven.ts";

test("convert oven settings in both directions to one decimal place", () => {
  assert.equal(convertOven("180", "C"), 356);
  assert.equal(convertOven("350", "F"), 176.7);
  assert.equal(convertOven("212", "F"), 100);
  assert.equal(convertOven("37.5", "C"), 99.5);
});

test("guard both ends of the oven range in either unit", () => {
  assert.equal(convertOven("32", "F"), 0);
  assert.equal(convertOven("500", "C"), 932);
  assert.equal(convertOven("932", "F"), 500);
  assert.equal(convertOven("31", "F"), null);
  assert.equal(convertOven("933", "F"), null);
  for (const v of ["", " ", "-1", "501", "180C", "Infinity"]) {
    assert.equal(convertOven(v, "C"), null);
  }
});
