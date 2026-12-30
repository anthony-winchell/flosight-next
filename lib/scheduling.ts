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
  off: number[] | null;
  wish: number[] | null;
  hours: number | null;
  quick: boolean;
  weekend: boolean;
  note: string;
};
export type Slot = { day: number; kind: string; nest: number };
export type Need = Slot & {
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
  prior: Shift[];
  priorNeeds: Need[];
  plan: Plan;
  missed: Record<number, number>;
  issues: {
    blocking: boolean;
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
  const assigned = plan.shifts.filter(
    (a) => same(a, n) || (extra && same(a, extra)),
  );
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
