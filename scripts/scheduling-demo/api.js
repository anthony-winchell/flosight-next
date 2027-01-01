// Offline adapter. All directory records, drafts and snapshots live only in this tab.
import { dateAt, same } from "../../lib/scheduling";
function run(mode, week = {}, params = {}) {
  const res = globalThis.engine(
    mode,
    JSON.stringify(week),
    !!params.support,
    JSON.stringify(params),
  );
  if (!res.startsWith("{") && !res.startsWith("[")) throw Error(res);
  return JSON.parse(res);
}
const seed = run("seed");
const directory = {
  people: seed.people,
  sites: seed.sites,
  preferences: seed.preferences,
};
const weeks = [
  { ...seed, version: 2 },
  { ...seed, id: 2, week: "2026-12-28" },
];
const snapshots = {
  1: {
    1: {
      ...run("generate", seed, { support: true }),
      status: "FINALIZED",
      version: 1,
    },
  },
};
const result = (data) => ({ data: structuredClone(data) });
const byName = (a, b) =>
  a.firstName.localeCompare(b.firstName) ||
  a.lastName.localeCompare(b.lastName);
let alphabetical = false;
function fresh(week) {
  const prev = weeks.find((v) => v.week === dateAt(week.week, -7));
  const published = Object.values(snapshots[prev?.id] ?? {}).at(-1);
  const missed = {};
  for (const issue of published?.issues ?? [])
    if (issue.miss) missed[issue.employee] = (missed[issue.employee] ?? 0) + 1;
  return {
    ...week,
    ...directory,
    prior: published?.plan.shifts ?? [],
    priorNeeds: published?.plan.needs ?? [],
    priorUnpaid:
      published?.plan.rules
        .filter((r) => r.unpaid?.includes(7))
        .map((r) => r.employee) ?? [],
    missed,
  };
}
function empty() {
  return run("blank", { ...seed, ...directory, id: 0, version: 1 });
}
function saveRecord(path, body, id) {
  const team = path.includes("/employees"),
    rows = team ? directory.people : directory.sites;
  const row = rows.find((r) => r.id === id);
  if (id && !row) throw Error("Record no longer available");
  if (team) {
    if (!body.firstName || !body.lastName)
      throw Error("Enter a first and last name");
    if (
      body.weeklyHours % 8 !== 0 ||
      body.weeklyHours < 0 ||
      body.weeklyHours > 56
    )
      throw Error("Use multiples of eight hours up to 56");
  } else {
    if (!body.name) throw Error("Enter a nest name");
    if (
      rows.some(
        (r) => r.id !== id && r.name.toLowerCase() === body.name.toLowerCase(),
      )
    )
      throw Error("Choose a unique nest name");
  }
  const record = row ?? {
    active: true,
    id: Math.max(0, ...rows.map((r) => r.id)) + 1,
  };
  Object.assign(record, body);
  if (!row) rows.push(record);
  if (team && alphabetical) rows.sort(byName);
  return result(record);
}
export const api = {
  async put(path, body) {
    if (path.endsWith("/order")) {
      const team = path.includes("/employees/"),
        rows = team ? directory.people : directory.sites;
      if (team && !body.ids.length) {
        alphabetical = true;
        rows.sort(byName);
        return result(null);
      }
      const order = body.ids.map((id) => rows.find((r) => r.id === id));
      if (
        order.length !== rows.length ||
        order.includes(undefined) ||
        new Set(order).size !== rows.length
      )
        throw Error("Refresh the directory order");
      if (team) alphabetical = false;
      rows.splice(0, rows.length, ...order);
      return result(null);
    }
    const employeeId = Number(path.split("/").at(-2));
    directory.preferences = directory.preferences
      .filter((p) => p.employeeId !== employeeId)
      .concat(body.map((p) => ({ ...p, employeeId })));
    return result(null);
  },
  async patch(path, body) {
    return saveRecord(path, body, Number(path.split("/").at(-1)));
  },
  async get(path, opts) {
    if (path.endsWith("/practice")) return result(empty());
    if (path.includes("/employees/"))
      return result(
        directory.preferences.filter(
          (p) => p.employeeId === Number(path.split("/").at(-2)),
        ),
      );
    if (path.endsWith("employees")) return result(directory.people);
    if (path.endsWith("nests")) return result(directory.sites);
    if (path.endsWith("schedules"))
      return result(
        weeks.map(({ week, id, version, status }) => ({
          week,
          id,
          version,
          status,
          revisions: Object.keys(snapshots[id] ?? {})
            .map(Number)
            .reverse(),
        })),
      );
    const id = Number(path.split("/").at(-1)),
      w = weeks.find((w) => w.id === id);
    const rev =
      opts?.params?.revision || (w.status === "FINALIZED" ? w.version : 0);
    return result(rev ? snapshots[id][rev] : run("review", fresh(w)));
  },
  async post(path, body) {
    if (path.endsWith("/employees") || path.endsWith("/nests"))
      return saveRecord(path, body);
    if (path.includes("/practice/")) {
      const action = path.split("/").at(-1);
      if (!["check", "generate", "review", "candidates"].includes(action))
        throw Error("Practice only");
      return result(
        run(
          action === "check" ? "finalize" : action,
          { ...seed, ...directory, id: 0, version: 1, plan: body.plan },
          body,
        ),
      );
    }
    if (path.endsWith("schedules")) {
      if (weeks.some((w) => w.week === body.week))
        throw Error("That week already exists");
      const w = empty();
      w.id = weeks.length + 1;
      w.week = body.week;
      w.plan.needs = w.plan.needs.filter(
        (n) => !n.nest || body.nestIds.includes(n.nest),
      );
      weeks.unshift(w);
      weeks.sort((a, b) => b.week.localeCompare(a.week));
      return result({ id: w.id });
    }
    const [, id, mode] = path.match(/schedules\/(\d+)\/(\w+)/) || [];
    const i = weeks.findIndex((w) => w.id === Number(id)),
      old = weeks[i];
    if (
      !old ||
      old.version !== body.version ||
      (old.status === "FINALIZED") !== (mode === "reopen")
    )
      throw Error("Reload this week before editing");
    for (const a of old.plan.shifts) {
      if (
        a.locked &&
        !body.plan.shifts.some(
          (b) =>
            same(a, b) && b.employee === a.employee && b.shadow === a.shadow,
        )
      )
        throw Error("Save the unlocked shift before moving it.");
    }
    const w = run(
      mode,
      { ...fresh(old), plan: mode === "reopen" ? old.plan : body.plan },
      body,
    );
    if (["save", "finalize", "reopen"].includes(mode)) {
      w.version++;
      w.status = mode === "finalize" ? "FINALIZED" : "DRAFT";
      weeks[i] = w;
      if (mode === "finalize")
        (snapshots[id] ??= {})[w.version] = structuredClone(w);
    }
    return result(w);
  },
};
