export type Employee = {
  id: number;
  firstName: string;
  lastName: string;
  generalArea: string;
  role: "T1" | "T2";
  preferredShift: string;
  preferredDaysOff: number[];
  weeklyHours: number;
  willingBothWeekendDays: boolean;
  isTraining: boolean;
  active: boolean;
  notes: string;
};
export type Nest = {
  id: number;
  name: string;
  color: string;
  active: boolean;
  sortOrder: number;
};
export type Pref = {
  employeeId: number;
  nestId: number;
  preference: number;
  eligible: boolean;
};
export type Rule = {
  employee: number;
  unpaid?: number[];
  off: number[] | null;
  wish: number[] | null;
  hours: number | null;
  quick: boolean;
  weekend: boolean;
  note: string;
};
export type Slot = { day: number; kind: string; nest: number };
export type Need = Slot & {
  single?: { count: number; start: number; end: number };
  reopenCount?: number;
  count: number;
  start: number;
  end: number;
  pair: number;
};
export type Shift = Slot & {
  employee: number;
  locked: boolean;
  shadow: boolean;
};
export type Plan = {
  rules: Rule[];
  needs: Need[];
  shifts: Shift[];
  notes: string;
};
export type Header = {
  id: number;
  week: string;
  status: string;
  version: number;
};
export type Entry = Header & { revisions: number[] };
export type Week = Header & {
  people: Employee[];
  sites: Nest[];
  preferences: Pref[];
  priorUnpaid?: number[];
  prior: Shift[];
  priorNeeds: Need[];
  plan: Plan;
  missed: Record<number, number>;
  issues: {
    slot?: Slot;
    missing?: number;
    hoursDelta?: number;
    blocking: boolean;
    overrideKey?: string;
    message: string;
    employee?: number;
    miss?: boolean;
  }[];
};
export const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const nameOf = (p: Employee) => p.firstName + " " + p.lastName;
export const same = (a: Slot, b: Slot) =>
  a.day === b.day && a.kind === b.kind && a.nest === b.nest;
export const time = (v: number) =>
  [Math.floor(v / 60), v % 60].map((n) => String(n).padStart(2, "0")).join(":");
export function dateAt(week: string, offset = 0) {
  const d = new Date(week + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + offset);
  return d.toISOString().slice(0, 10);
}
export function monday(date: string) {
  return dateAt(date, -((new Date(date + "T12:00:00Z").getUTCDay() + 6) % 7));
}
export function shortDate(week: string, i = 0) {
  return new Date(dateAt(week, i) + "T12:00:00Z").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}
export function label(s: Slot, sites: Nest[]) {
  const site = sites.find((n) => n.id === s.nest);
  return site
    ? site.name + (s.kind === "OPEN" ? " · Open" : " · Close")
    : s.kind === "T2"
      ? "T2"
      : "GSO support";
}
export function move(
  plan: Plan,
  who: number,
  from: Shift | null,
  to: Slot,
  swap?: Shift,
): Shift[] {
  if (from?.locked || swap?.locked) throw Error("Unlock the shift first.");
  if (swap && !from) throw Error("Select an assigned shift to swap.");
  const remaining = plan.shifts.filter((s) => s !== from && s !== swap);
  const steps: Shift[] = [
    {
      day: to.day,
      kind: to.kind,
      nest: to.nest,
      employee: who,
      locked: false,
      shadow: from?.shadow ?? false,
    },
  ];
  if (swap && from)
    steps.push({ ...from, employee: swap.employee, shadow: swap.shadow });
  for (const s of steps) {
    if (unpaidDays(plan, s.employee).includes(s.day))
      throw Error("Remove the unpaid day before assigning work.");
    if (remaining.some((a) => a.employee === s.employee && a.day === s.day))
      throw Error(
        "Already scheduled that day. Move the existing shift instead.",
      );
    remaining.push(s);
  }
  return remaining;
}

// Older weeks have two support slots. Preserve their identities for saved locks and swaps.
export function supportExtra(plan: Plan, n: Need) {
  return n.kind === "SUPPORT"
    ? plan.needs.find((v) => v.day === n.day && v.kind === "HAINES")
    : undefined;
}
export function boardCell(plan: Plan, n: Need) {
  const extra = supportExtra(plan, n);
  const assigned = plan.shifts
    .filter((a) => same(a, n) || (extra && same(a, extra)))
    .sort((a, b) => Number(a.shadow) - Number(b.shadow));
  const missing = (slot: Need) =>
    Math.max(
      0,
      slot.count - assigned.filter((a) => same(a, slot) && !a.shadow).length,
    );
  const extraGap = extra ? missing(extra) : 0;
  return {
    assigned,
    extra,
    gap: missing(n) + extraGap,
    destination: extra && extraGap ? extra : n,
  };
}

export const unpaidDays = (plan: Plan, id: number) =>
  plan.rules.find((r) => r.employee === id)?.unpaid ?? [];

export function crewHours(plan: Plan, crew: Employee[]) {
  return crew
    .map((employee) => {
      const unpaid = 8 * unpaidDays(plan, employee.id).length;
      const worked =
        8 * plan.shifts.filter((a) => a.employee === employee.id).length;
      return { employee, unpaid, worked, total: worked + unpaid };
    })
    .sort((a, b) => Number(b.total >= 40) - Number(a.total >= 40));
}

export function defaultRule(employee: number): Rule {
  return {
    employee,
    off: [],
    wish: null,
    hours: null,
    weekend: false,
    quick: false,
    note: "",
  };
}
export function setUnpaid(
  plan: Plan,
  employee: number,
  day: number,
  add: boolean,
): Plan {
  const current = plan.rules.find((r) => r.employee === employee);
  const days = unpaidDays(plan, employee);
  if (add && plan.shifts.some((s) => s.employee === employee && s.day === day))
    throw Error(
      "Move or remove the existing shift before adding unpaid leave.",
    );
  if (days.includes(day) === add) return plan;
  const rule = current ?? defaultRule(employee);
  const unpaid = add
    ? [...days, day].sort((a, b) => a - b)
    : days.filter((d) => d !== day);
  return {
    ...plan,
    rules: [...plan.rules.filter((r) => r !== current), { ...rule, unpaid }],
  };
}

export function toggleNestDay(plan: Plan, nest: number, day: number): Plan {
  const matches = (n: Slot) => n.nest === nest && n.day === day;
  const cells = plan.needs.filter(matches);
  if (!nest || cells.length !== 2)
    throw Error("Select a nest with both shifts.");
  const closed = cells.every((n) => n.count === 0);
  if (
    plan.needs.some(
      (n) => n.day === day && (n.pair === nest || (n.nest === nest && n.pair)),
    )
  )
    throw Error("Remove the dual opening first.");
  if (!closed && plan.shifts.some(matches))
    throw Error("Move or remove this nest’s assignments first.");
  return {
    ...plan,
    needs: plan.needs.map((n) =>
      !matches(n)
        ? n
        : closed
          ? { ...n, count: n.reopenCount ?? 1, reopenCount: undefined }
          : { ...n, count: 0, reopenCount: n.count },
    ),
  };
}

export function nestRemovalReason(plan: Plan, id: number) {
  if (plan.shifts.some((s) => s.nest === id))
    return "Move or remove assigned shifts first.";
  if (plan.needs.some((n) => n.pair === id || (n.nest === id && n.pair)))
    return "Unpair dual openings first.";
  return "";
}

export function setWeekNest(plan: Plan, site: Nest, include: boolean): Plan {
  if (plan.needs.some((n) => n.nest === site.id) === include) return plan;
  if (!include) {
    const reason = nestRemovalReason(plan, site.id);
    if (reason) throw Error(reason);
    return { ...plan, needs: plan.needs.filter((n) => n.nest !== site.id) };
  }
  if (!site.active) throw Error("Choose an active nest.");
  const needs = days.flatMap((_, index) => {
    const base = { day: index + 1, nest: site.id, count: 1, pair: 0 };
    return [
      { ...base, kind: "OPEN", start: 450, end: 870 },
      { ...base, kind: "CLOSE", start: 870, end: 1260 },
    ];
  });
  return { ...plan, needs: [...plan.needs, ...needs] };
}

export function summary(w: Week) {
  const required = w.plan.needs.reduce((sum, n) => sum + n.count, 0);
  const missing = w.issues.reduce((sum, i) => sum + (i.missing ?? 0), 0);
  const staff = crewHours(
    w.plan,
    w.people.filter((e) => e.active),
  );
  const targets = staff.map(
    ({ employee: e, total }) =>
      (w.plan.rules.find((r) => r.employee === e.id)?.hours ?? e.weeklyHours) -
      total,
  );
  return {
    required,
    missing,
    covered: required - missing,
    under: targets.filter((t) => t > 0).length,
    over: targets.filter((t) => t < 0).length,
    at: targets.filter((t) => t === 0).length,
    count: staff.length,
    remaining: targets.reduce((sum, t) => sum + Math.max(t, 0), 0),
    blockers: w.issues.filter((i) => i.blocking && !i.overrideKey).length,
  };
}
export function slotKey(s: Slot) {
  return [s.day, s.kind === "HAINES" ? "SUPPORT" : s.kind, s.nest].join("-");
}
export function copyWeek(source: Week, dest: Week, assignments: boolean): Plan {
  if (
    source.plan.needs.some(
      (n) => n.nest && !dest.sites.some((s) => s.id === n.nest && s.active),
    )
  )
    throw Error("The source includes inactive nests. Choose another week.");
  if (
    assignments &&
    source.plan.shifts.some(
      (a) => !dest.people.some((e) => e.id === a.employee && e.active),
    )
  )
    throw Error("Inactive employees found. Copy coverage only.");
  return {
    ...dest.plan,
    needs: source.plan.needs,
    shifts: assignments
      ? source.plan.shifts.map((a) => ({ ...a, locked: false }))
      : [],
  };
}
