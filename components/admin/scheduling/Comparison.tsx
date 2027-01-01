import {
  type Week,
  type Shift,
  summary,
  days,
  label,
  nameOf,
  same,
  time,
} from "@/lib/scheduling";

export function Capacity({ week: w }: { week: Week }) {
  const staff = w.people.filter((e) => e.active && !e.isTraining);
  const rule = (id: number) => w.plan.rules.find((r) => r.employee === id);
  const available = (id: number, d: number) =>
    !rule(id)?.off?.includes(d) && !rule(id)?.unpaid?.includes(d);
  const positions = w.plan.needs.reduce((s, n) => s + n.count, 0);
  const maximum = staff.reduce((s, e) => {
    const r = rule(e.id);
    const workDays = days.filter((_, i) => available(e.id, i + 1)).length;
    return (
      s +
      Math.max(
        0,
        Math.min(
          workDays,
          Math.floor((r?.hours ?? e.weeklyHours) / 8) -
            (r?.unpaid?.length ?? 0),
        ),
      )
    );
  }, 0);
  const warnings: string[] = [];
  if (positions > maximum)
    warnings.push(
      "Weekly shortage of at least " + (positions - maximum) * 8 + "h",
    );
  days.forEach((day, i) => {
    const needs = w.plan.needs.filter((n) => n.day === i + 1);
    const crew = staff.filter((e) => available(e.id, i + 1));
    const deficit = needs.reduce((s, n) => s + n.count, 0) - crew.length;
    const t2 =
      (needs.find((n) => n.kind === "T2")?.count ?? 0) -
      crew.filter((e) => e.role === "T2").length;
    if (deficit > 0) warnings.push(day + " · short " + deficit + " crew");
    if (t2 > 0) warnings.push(day + " · short " + t2 + " T2");
  });
  return warnings.length ? (
    <div className="sc-panel no-print">
      <b>Capacity warning</b>
      <p>{warnings.join(" · ")}</p>
      <small>
        Based on targets, leave and active staff before individual nest and rest
        checks. Shortages may overlap.
      </small>
    </div>
  ) : null;
}
export function Comparison({ before, after }: { before: Week; after: Week }) {
  const old = summary(before),
    next = summary(after);
  const key = (a: Shift) => a.day + "-" + a.employee;
  const index = (w: Week) => new Map(w.plan.shifts.map((a) => [key(a), a]));
  const from = index(before),
    to = index(after);
  const describe = (a: Shift | undefined, w: Week) => {
    if (!a) return "Off";
    const n = w.plan.needs.find((n) => same(a, n));
    const pair = n?.pair ? w.sites.find((s) => s.id === n.pair) : null;
    return (
      label(a, w.sites) +
      (pair ? " + " + pair.name : "") +
      (n ? " " + time(n.start) : "") +
      (a.shadow ? " (shadow)" : "")
    );
  };
  const changes = Array.from(new Set([...from.keys(), ...to.keys()]))
    .sort()
    .flatMap((k) => {
      const a = from.get(k),
        b = to.get(k),
        shift = (a ?? b)!;
      const left = describe(a, before),
        right = describe(b, after);
      if (a && b && same(a, b) && left === right) return [];
      const person =
        after.people.find((e) => e.id === shift.employee) ??
        before.people.find((e) => e.id === shift.employee);
      return [
        <li key={k}>
          {days[shift.day - 1]} · {person ? nameOf(person) : shift.employee} ·{" "}
          {left} → {right}
        </li>,
      ];
    });
  return (
    <div className="sc-panel no-print">
      <b>
        Coverage {old.covered}/{old.required} → {next.covered}/{next.required}{" "}
        &nbsp; · &nbsp; Blockers {old.blockers} → {next.blockers} &nbsp; ·
        &nbsp; At target {old.at} → {next.at}
      </b>
      <details>
        <summary>{changes.length} employee-day changes</summary>
        <ul>{changes}</ul>
      </details>
    </div>
  );
}
