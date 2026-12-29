import assert from "node:assert/strict";
import test from "node:test";
import { secondsLeft, timerSeconds } from "../src/lib/recipes/timer.ts";

test("timer accepts whole seconds from one second through one day", () => {
  assert.equal(timerSeconds("0", "01"), 1);
  assert.equal(timerSeconds("2", "30"), 150);
  assert.equal(timerSeconds("1440", "0"), 86400);
  for (const [minutes, seconds] of [["0", "0"], ["1", "60"], ["1440", "1"], ["", "3"], ["-1", "0"], ["2.5", "2"]]) {
    assert.equal(timerSeconds(minutes, seconds), null);
  }
});

test("timer rounds partial seconds up and handles delayed ticks", () => {
  assert.equal(secondsLeft(3001, 2000), 2);
  assert.equal(secondsLeft(3001, 3000), 1);
  assert.equal(secondsLeft(3001, 9000), 0);
});
