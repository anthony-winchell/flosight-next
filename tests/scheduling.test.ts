import { test } from "node:test";
import assert from "node:assert/strict";
import {
  monday,
  crewHours,
  setUnpaid,
  toggleNestDay,
  setWeekNest,
  type Employee,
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

test("unpaid credit moves a 40-hour employee to the front without changing work", () => {
  const crew = [2, 1, 3].map((id) => ({ id }) as Employee);
  const p = { ...plan, shifts: [1, 2, 3, 4].map((day) => ({ ...a, day })) };
  const leave = setUnpaid(p, 1, 5, true);
  assert.deepEqual(crewHours(leave, crew)[0], {
    employee: crew[1],
    worked: 32,
    unpaid: 8,
    total: 40,
  });
  assert.equal(
    crewHours(setUnpaid(leave, 1, 5, false), crew)[0].employee.id,
    2,
  );
  assert.equal(leave.shifts, p.shifts);
  assert.throws(() => move(leave, 1, null, { ...a, day: 5 }), /unpaid/);
  assert.throws(() => setUnpaid(p, 1, 1, true), /existing shift/);
});
test("day closure restores custom counts, leaves Tuesday alone and protects assigned or paired nests", () => {
  const open = {
    day: 1,
    nest: 1,
    kind: "OPEN",
    count: 2,
    start: 450,
    end: 870,
    pair: 0,
  };
  const p = {
    ...plan,
    shifts: [],
    needs: [open, { ...open, kind: "CLOSE", count: 1 }, { ...open, day: 2 }],
  };
  const closed = toggleNestDay(p, 1, 1);
  assert.deepEqual(
    closed.needs.map((n) => n.count),
    [0, 0, 2],
  );
  assert.deepEqual(
    toggleNestDay(closed, 1, 1).needs.map((n) => n.count),
    [2, 1, 2],
  );
  assert.throws(
    () => toggleNestDay({ ...p, shifts: [a] }, 1, 1),
    /assignments/,
  );
  assert.throws(
    () =>
      toggleNestDay(
        { ...p, needs: [...p.needs, { ...open, nest: 2, pair: 1 }] },
        1,
        1,
      ),
    /dual/,
  );
});

test("board lists shadows last without changing saved order or coverage", () => {
  const need = {
    day: 1,
    kind: "OPEN",
    nest: 1,
    count: 2,
    start: 450,
    end: 870,
    pair: 0,
  };
  const shifts = [true, false, true, false].map((shadow, i) => ({
    ...a,
    employee: i + 1,
    shadow,
  }));
  const cell = boardCell({ ...plan, shifts }, need);
  assert.deepEqual(
    cell.assigned.map((s) => s.employee),
    [2, 4, 1, 3],
  );
  assert.equal(cell.gap, 0);
  assert.deepEqual(
    shifts.map((s) => s.employee),
    [1, 2, 3, 4],
  );
});

test("weekly nest selection preserves other rows and protects paired and assigned shifts", () => {
  const site = {
    id: 2,
    name: "New",
    active: true,
    color: "#ffddaa",
    sortOrder: 2,
  };
  const first = { ...site, id: 1 };
  const original = setWeekNest(plan, first, true);
  const future = setWeekNest(original, site, true);
  assert.equal(future.needs.length, 28);
  assert.equal(original.needs.length, 14);
  assert.equal(future.shifts, original.shifts);
  assert.equal(setWeekNest(future, site, true), future);
  assert.throws(() => setWeekNest(future, first, false), /assigned/);
  assert.throws(
    () =>
      setWeekNest(
        {
          ...future,
          needs: future.needs.map((n) =>
            n.nest === 1 && n.kind === "OPEN" ? { ...n, pair: 2 } : n,
          ),
        },
        site,
        false,
      ),
    /Unpair/,
  );
  assert.deepEqual(setWeekNest(future, site, false), original);
  assert.throws(
    () => setWeekNest(original, { ...site, active: false }, true),
    /active/,
  );
});

import { copyWeek, summary, slotKey, type Week } from "../lib/scheduling.ts";

test("validated gaps take precedence over invalid manual coverage", () => {
  const w = {
    people: [{ id: 1, active: true, weeklyHours: 40 }],
    plan: {
      ...plan,
      shifts: [a],
      needs: [{ ...a, count: 1 }],
      rules: [{ employee: 1, hours: 16, unpaid: [2] }],
    },
    issues: [{ blocking: true, slot: a, missing: 1 }],
  } as unknown as Week;
  assert.deepEqual(summary(w), {
    required: 1,
    covered: 0,
    missing: 1,
    at: 1,
    over: 0,
    under: 0,
    count: 1,
    remaining: 0,
    blockers: 1,
  });
  assert.equal(
    slotKey({ ...a, kind: "HAINES" }),
    slotKey({ ...a, kind: "SUPPORT" }),
  );
});
test("templates omit source notes, leave and locks and reject inactive staff", () => {
  const source = {
    plan: {
      ...plan,
      notes: "private",
      shifts: [{ ...a, locked: true }],
      rules: [{ employee: 1, off: [4] }],
    },
  } as unknown as Week;
  const target = {
    plan: { ...plan, notes: "current", shifts: [] },
    people: [{ id: 1, active: true }],
    sites: [],
  } as unknown as Week;
  const copy = copyWeek(source, target, true);
  assert.equal(copy.notes, "current");
  assert.deepEqual(copy.rules, []);
  assert.deepEqual(copy.shifts, [a]);
  assert.equal(source.plan.shifts[0].locked, true);
  assert.deepEqual(copyWeek(source, target, false).shifts, []);
  assert.throws(() => copyWeek(source, { ...target, people: [] }, true));
});
