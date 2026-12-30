import { test } from "node:test";
import assert from "node:assert/strict";
import {
  monday,
  boardCell,
  label,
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

test("one support cell preserves legacy staff, locks and uncovered positions", () => {
  const support = {
    day: 1,
    kind: "SUPPORT",
    nest: 0,
    count: 1,
    start: 450,
    end: 930,
    pair: 0,
  };
  const legacy = { ...support, kind: "HAINES" };
  const locked = { ...a, kind: "HAINES", nest: 0, locked: true };
  const week = { ...plan, needs: [support, legacy], shifts: [locked, b] };
  assert.equal(label(locked, []), "GSO support");
  const cell = boardCell(week, support);
  assert.deepEqual(cell.assigned, [locked]);
  assert.equal(cell.gap, 1);
  assert.equal(cell.destination, support);
  week.shifts = move(week, 3, null, cell.destination);
  assert.equal(boardCell(week, support).gap, 0);
  assert.equal(boardCell(week, support).assigned.length, 2);
  week.shifts.shift();
  assert.equal(boardCell(week, support).destination, legacy);
});
