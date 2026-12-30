import { test } from "node:test";
import assert from "node:assert/strict";
import {
  monday,
  dateAt,
  move,
  type Plan,
  type Shift,
} from "../lib/scheduling.ts";
const a: Shift = {
  employee: 1,
  day: 1,
  kind: "OPEN",
  nest: 1,
  locked: false,
  shadow: false,
};
const b: Shift = { ...a, employee: 2, kind: "CLOSE" };
const plan: Plan = { needs: [], rules: [], shifts: [a, b], notes: "" };
test("calendar dates cross year and DST boundaries", () => {
  assert.equal(monday("2027-01-01"), "2026-12-28");
  assert.equal(dateAt("2027-03-08", 7), "2027-03-15");
});
test("swap atomically, keeping original for undo", () => {
  const result = move(plan, 1, a, b, b);
  assert.deepEqual(
    result.map((s) => [s.employee, s.kind]),
    [
      [1, "CLOSE"],
      [2, "OPEN"],
    ],
  );
  assert.equal(plan.shifts[0].kind, "OPEN");
});
test("prevent locked moves and duplicate workdays", () => {
  assert.throws(() => move(plan, 1, { ...a, locked: true }, b));
  assert.throws(() => move(plan, 1, null, b));
});
