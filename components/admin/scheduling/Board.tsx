import { useEffect, useState } from "react";
import { Candidates, type Vacancy } from "./Candidates";
import { Lock, Unlock, X, UserRoundSearch } from "lucide-react";
import {
  days,
  slotKey,
  boardCell,
  crewHours,
  setUnpaid,
  unpaidDays,
  shortDate,
  nameOf,
  time,
  move,
  same,
  label,
  type Plan,
  type Week,
  type Shift,
  type Slot,
  type Need,
  type Employee,
} from "@/lib/scheduling";

type Props = {
  checks?: Week | null;
  week: Week;
  change: (p: Plan) => void;
  readOnly: boolean;
};
type Pick = { employee: number; from: Shift | null };
const colors: Record<string, string> = {
  T2: "#c5d8ec",
  SUPPORT: "#85dad5",
};
const target = (w: Week, e: Employee) =>
  w.plan.rules.find((r) => r.employee === e.id)?.hours ?? e.weeklyHours;
export function roster(w: Week) {
  return w.people.filter(
    (e) =>
      e.active ||
      unpaidDays(w.plan, e.id).length > 0 ||
      w.plan.shifts.some((a) => a.employee === e.id),
  );
}
function dateRow(w: Week) {
  return days.map((d, i) => (
    <th key={d}>
      {d}
      <small>{shortDate(w.week, i)}</small>
    </th>
  ));
}
export function rows(w: Week) {
  const score = (n: Need) =>
    n.nest
      ? 10 +
        w.sites.findIndex((s) => s.id === n.nest) * 2 +
        (n.kind === "CLOSE" ? 1 : 0)
      : n.kind === "T2"
        ? 0
        : 10000;
  return w.plan.needs
    .filter((n) => n.day === 1 && n.kind !== "HAINES")
    .sort((a, b) => score(a) - score(b));
}
export function Board({ week: w, change, readOnly, checks = w }: Props) {
  const [pick, setPick] = useState<Pick | null>(null);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("40 hours first");
  const [hover, setHover] = useState<number | null>(null);
  const { plan, sites } = w;
  const crew = roster(w);
  const person = (id: number) => w.people.find((e) => e.id === id)!;
  function select(p: Pick | null) {
    setError("");
    setPick(p);
  }
  function place(n: Slot, swap?: Shift) {
    if (readOnly || !pick) return;
    if (swap === pick.from) {
      select(null);
      return;
    }
    try {
      const shifts = move(plan, pick.employee, pick.from, n, swap);
      const e = person(pick.employee);
      if (e.isTraining && !pick.from) shifts[shifts.length - 1].shadow = true;
      change({ ...plan, shifts });
      select(null);
    } catch (e) {
      setError((e as Error).message);
    }
  }
  function leave(day: number, remove?: number) {
    if (readOnly) return;
    const id = remove ?? pick?.employee;
    if (id === undefined || (remove === undefined && pick?.from)) {
      setError("Select a name from the crew list to assign an unpaid day.");
      return;
    }
    try {
      change(setUnpaid(plan, id, day, remove === undefined));
      select(null);
    } catch (e) {
      setError((e as Error).message);
    }
  }
  function patch(a: Shift, next?: Shift) {
    select(null);
    change({
      ...plan,
      shifts: plan.shifts.flatMap((s) =>
        s === a ? (next ? [next] : []) : [s],
      ),
    });
  }
  const remainingHours = (v: ReturnType<typeof crewHours>[number]) =>
    target(w, v.employee) - v.total;
  const [vacancy, setVacancy] = useState<Vacancy | null>(null);
  useEffect(() => {
    if (!pick) return;
    function cancel(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.stopImmediatePropagation();
        setPick(null);
        setError("");
      }
    }
    window.addEventListener("keydown", cancel, true);
    return () => window.removeEventListener("keydown", cancel, true);
  }, [pick]);
  const noStaff = !crew.length;
  return (
    <div className={readOnly ? "" : "sc-workspace"}>
      {vacancy && !readOnly && (
        <Candidates
          week={w}
          vacancy={vacancy}
          close={() => setVacancy(null)}
          apply={change}
        />
      )}
      {!readOnly && (
        <div className="sc-picker no-print">
          <div className="sc-bar">
            <b>
              {pick
                ? nameOf(person(pick.employee)) + " selected"
                : "Assign crew"}
            </b>
            {pick && <button onClick={() => select(null)}>Cancel</button>}
          </div>
          {pick && (
            <div className="sc-selection">
              <span>
                {pick.from
                  ? days[pick.from.day - 1] + " · " + label(pick.from, sites)
                  : "Pick a shift or unpaid day"}
              </span>
              {pick.from && (
                <button onClick={() => patch(pick.from!)}>Remove shift</button>
              )}
            </div>
          )}
          <select
            aria-label="Crew order"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            {[
              "Remaining hours",
              "Under target",
              "Over target",
              "40 hours first",
              "Directory",
            ].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
          <div className="sc-roster">
            {crewHours(
              plan,
              crew.filter((e) => e.active),
            )
              .filter((v) =>
                filter === "Under target"
                  ? remainingHours(v) > 0
                  : filter === "Over target"
                    ? remainingHours(v) < 0
                    : true,
              )
              .sort((a, b) =>
                filter === "40 hours first"
                  ? 0
                  : filter === "Directory"
                    ? crew.indexOf(a.employee) - crew.indexOf(b.employee)
                    : remainingHours(b) - remainingHours(a),
              )
              .map(({ employee: e, total, worked, unpaid }) => {
                return (
                  <button
                    className={
                      total >= 40
                        ? "sc-full"
                        : total > target(w, e)
                          ? "sc-over"
                          : undefined
                    }
                    key={e.id}
                    onMouseEnter={() => setHover(e.id)}
                    onMouseLeave={() => setHover(null)}
                    draggable
                    aria-pressed={pick?.employee === e.id && !pick.from}
                    onDragStart={(event) => {
                      event.dataTransfer.setData("text/plain", String(e.id));
                      select({ employee: e.id, from: null });
                    }}
                    onClick={() =>
                      select(
                        pick?.employee === e.id && !pick.from
                          ? null
                          : { employee: e.id, from: null },
                      )
                    }
                  >
                    <span>
                      {nameOf(e)}
                      {e.role === "T2"
                        ? " · T2"
                        : e.isTraining
                          ? " · Trainee"
                          : ""}
                    </span>
                    <small>
                      {total}/{target(w, e)}h
                      {unpaid > 0 && ` · ${worked} worked + ${unpaid} unpaid`}
                    </small>
                  </button>
                );
              })}
          </div>
          <p className="hint">
            {noStaff
              ? "Add active employees in the Employees tab."
              : pick
                ? "Tap a slot to place. Select a second shift to swap. Amber cells indicate potential conflicts."
                : "Tap an opening for suggestions, or drag a name to a slot. Select an existing shift to move it. Save after unlocking before moving a saved lock."}
          </p>
          {error && <p role="alert">{error}</p>}
        </div>
      )}
      <div className="sc-scroll">
        <table className="sc-table">
          <thead>
            <tr>
              <th>Assignment</th>
              {dateRow(w)}
            </tr>
          </thead>
          <tbody>
            {rows(w).map((row) => {
              const color =
                sites.find((s) => s.id === row.nest)?.color ?? colors[row.kind];
              return (
                <tr key={row.kind + row.nest}>
                  <th
                    style={{
                      borderLeft: "5px solid " + color,
                      backgroundColor: color + "55",
                    }}
                  >
                    {label(row, sites)}
                  </th>
                  {days.map((d, i) => {
                    const n = plan.needs.find(
                      (v) =>
                        v.day === i + 1 &&
                        v.kind === row.kind &&
                        v.nest === row.nest,
                    )!;
                    const cover = plan.needs.find(
                      (v) =>
                        v.day === n.day &&
                        v.pair === n.nest &&
                        n.nest > 0 &&
                        n.kind === "OPEN",
                    );
                    const {
                      assigned,
                      gap: rawGap,
                      destination,
                      extra,
                    } = boardCell(plan, n);
                    const problems = checks?.issues.filter(
                      (v) => v.slot && slotKey(v.slot) === slotKey(n),
                    );
                    const gap = problems?.some((v) => v.missing)
                      ? problems.reduce((sum, v) => sum + (v.missing ?? 0), 0)
                      : rawGap;
                    const closed = !n.count && (n.nest > 0 || n.kind === "T2");
                    const paired = sites.find(
                      (s) => s.id === (cover?.nest || n.pair),
                    );
                    const absent =
                      pick &&
                      (unpaidDays(plan, pick.employee).includes(n.day) ||
                        plan.rules
                          .find((r) => r.employee === pick.employee)
                          ?.off?.includes(n.day));
                    const unqualified =
                      pick &&
                      ((n.kind === "T2" &&
                        person(pick.employee).role !== "T2") ||
                        plan.shifts.some(
                          (a) =>
                            a.day === n.day &&
                            a.employee === pick.employee &&
                            a !== pick.from,
                        ) ||
                        [n.nest, n.pair].some(
                          (id) =>
                            id &&
                            !w.preferences.some(
                              (p) =>
                                p.employeeId === pick.employee &&
                                p.nestId === id &&
                                p.eligible,
                            ),
                        ));
                    const hint = closed
                      ? "Closed"
                      : absent
                        ? "Approved time off"
                        : unqualified
                          ? "Check role, eligibility or existing shift"
                          : pick
                            ? pick.from
                              ? "Move here or choose a name to swap"
                              : "Assign here"
                            : gap
                              ? "Find crew"
                              : "Add crew";
                    const canDrop = !readOnly && !closed;
                    return (
                      <td
                        key={d}
                        title={hint}
                        data-cell={slotKey(n)}
                        data-vacant={(!!checks && gap > 0) || undefined}
                        tabIndex={-1}
                        data-slot={canDrop || undefined}
                        data-adding={
                          (canDrop && pick && !pick.from) || undefined
                        }
                        style={{
                          backgroundColor: color + (readOnly ? "42" : "20"),
                        }}
                        className={
                          closed
                            ? "closed"
                            : pick
                              ? absent || unqualified
                                ? "caution"
                                : "ready"
                              : ""
                        }
                        onDragOver={(e) => {
                          if (canDrop && pick) e.preventDefault();
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          if (canDrop) place(destination);
                        }}
                      >
                        {paired && <small>Dual · {paired.name}</small>}
                        {!closed && (gap > 0 || assigned.length > 0) && (
                          <small>
                            {time(n.start)}–{time(n.start + 480)}
                          </small>
                        )}
                        {closed && !paired && <small>Closed</small>}
                        <div className="sc-assignments">
                          {assigned.map((a) => (
                            <div
                              key={a.employee}
                              className={
                                "sc-shift" +
                                ((pick?.employee ?? hover) === a.employee
                                  ? " sc-highlight"
                                  : "") +
                                (problems?.some(
                                  (v) =>
                                    v.blocking && v.employee === a.employee,
                                )
                                  ? " sc-invalid"
                                  : "") +
                                (pick?.from === a ? " selected" : "")
                              }
                              style={{ borderLeftColor: color }}
                              onDragOver={(e) => {
                                if (pick?.from && !a.locked) e.preventDefault();
                              }}
                              onDrop={(e) => {
                                if (pick?.from) {
                                  e.stopPropagation();
                                  e.preventDefault();
                                  place(a, a);
                                }
                              }}
                            >
                              <button
                                className="sc-name"
                                aria-pressed={pick?.from === a}
                                draggable={!a.locked && !readOnly}
                                disabled={readOnly || a.locked}
                                onDragStart={(event) => {
                                  event.dataTransfer.setData(
                                    "text/plain",
                                    String(a.employee),
                                  );
                                  select({ employee: a.employee, from: a });
                                }}
                                onClick={() =>
                                  pick?.from
                                    ? place(a, a)
                                    : select({ employee: a.employee, from: a })
                                }
                              >
                                {a.locked && (
                                  <Lock size={11} aria-label="Locked" />
                                )}
                                {nameOf(person(a.employee))}
                                {a.shadow ? " · Shadow" : ""}
                                {extra &&
                                  same(extra, a) &&
                                  extra.start !== n.start && (
                                    <small>
                                      {time(extra.start)}–
                                      {time(extra.start + 480)}
                                    </small>
                                  )}
                              </button>
                              {!readOnly && (
                                <div className="sc-tools no-print">
                                  <button
                                    title={a.locked ? "Unlock" : "Lock"}
                                    onClick={() =>
                                      patch(a, { ...a, locked: !a.locked })
                                    }
                                  >
                                    {a.locked ? (
                                      <Lock size={13} />
                                    ) : (
                                      <Unlock size={13} />
                                    )}
                                  </button>
                                  {!a.locked && (
                                    <>
                                      <button
                                        title="Toggle shadow"
                                        aria-pressed={a.shadow}
                                        onClick={() =>
                                          patch(a, { ...a, shadow: !a.shadow })
                                        }
                                      >
                                        S
                                      </button>
                                      {!a.shadow && !closed && (
                                        <button
                                          title="Find replacement"
                                          onClick={() => {
                                            select(null);
                                            setVacancy({
                                              need:
                                                extra && same(extra, a)
                                                  ? extra
                                                  : n,
                                              replace: a,
                                            });
                                          }}
                                        >
                                          <UserRoundSearch size={13} />
                                        </button>
                                      )}
                                      <button
                                        title="Remove"
                                        onClick={() => patch(a)}
                                      >
                                        <X size={13} />
                                      </button>
                                    </>
                                  )}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                        {canDrop && (
                          <button
                            className="sc-slot-target no-print"
                            tabIndex={
                              pick || gap || n.kind === "SUPPORT" ? 0 : -1
                            }
                            aria-label={
                              d +
                              " " +
                              label(n, sites) +
                              " add" +
                              (gap ? " · " + gap + " vacant" : "")
                            }
                            onClick={() =>
                              pick
                                ? place(destination)
                                : setVacancy({ need: destination })
                            }
                          />
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
            {(!readOnly || plan.rules.some((r) => r.unpaid?.length)) && (
              <tr className="sc-leave">
                <th>Unpaid{!readOnly && <small>8h toward target</small>}</th>
                {days.map((day, i) => (
                  <td
                    key={day}
                    data-slot={!readOnly || undefined}
                    onDragOver={(ev) => {
                      if (!readOnly && pick && !pick.from) ev.preventDefault();
                    }}
                    onDrop={(ev) => {
                      ev.preventDefault();
                      leave(i + 1);
                    }}
                  >
                    <div className="sc-assignments">
                      {crew
                        .filter((e) => unpaidDays(plan, e.id).includes(i + 1))
                        .map((e) => (
                          <div className="sc-leave-name" key={e.id}>
                            {nameOf(e)}
                            {!readOnly && (
                              <div className="sc-tools">
                                <button
                                  aria-label={`Remove ${day} unpaid day for ${nameOf(e)}`}
                                  onClick={() => leave(i + 1, e.id)}
                                >
                                  <X size={13} />
                                </button>
                              </div>
                            )}
                          </div>
                        ))}
                    </div>
                    {!readOnly && (
                      <button
                        className="sc-slot-target no-print"
                        tabIndex={pick ? 0 : -1}
                        aria-label={day + " Unpaid add"}
                        onClick={() => leave(i + 1)}
                      />
                    )}
                  </td>
                ))}
              </tr>
            )}
            <tr>
              <th>Off</th>
              {days.map((day, i) => (
                <td key={day}>
                  {crew
                    .filter(
                      (e) =>
                        !unpaidDays(plan, e.id).includes(i + 1) &&
                        !plan.shifts.some(
                          (a) => a.day === i + 1 && a.employee === e.id,
                        ),
                    )
                    .map((e) => (
                      <small key={e.id}>{nameOf(e)}</small>
                    ))}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <p className="hint">
        Local time · Dual openings count once.{" "}
        {readOnly
          ? ""
          : "S marks a shadow. Locks keep assignments during generation."}
      </p>
    </div>
  );
}

// Choose contrasting text even when a nest has a custom dark color.
function matrixInk(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? "#000" : "#fff";
}

export function Matrix({ week: w }: { week: Week }) {
  return (
    <div className="sc-scroll">
      <table className="sc-table matrix">
        <thead>
          <tr>
            <th>Employee</th>
            <th>Prior Sun</th>
            {dateRow(w)}
          </tr>
        </thead>
        <tbody>
          {roster(w).map((e) => (
            <tr key={e.id} tabIndex={-1} data-person={e.id}>
              <th>{nameOf(e)}</th>
              {[0, 1, 2, 3, 4, 5, 6, 7].map((d) => {
                const a = (d ? w.plan.shifts : w.prior).find(
                  (s) => s.employee === e.id && s.day === (d || 7),
                );
                const n =
                  a &&
                  (d ? w.plan.needs : w.priorNeeds).find((s) => same(a, s));
                if (!a || !n) {
                  if (
                    d
                      ? unpaidDays(w.plan, e.id).includes(d)
                      : w.priorUnpaid?.includes(e.id)
                  )
                    return (
                      <td key={d} className="sc-unpaid">
                        Unpaid
                      </td>
                    );
                  const unknown = !d && !w.priorNeeds.length;
                  return (
                    <td key={d} className={unknown ? "sc-unknown" : "sc-off"}>
                      {unknown ? "Unknown" : "Off"}
                    </td>
                  );
                }
                const site = w.sites.find((v) => v.id === a.nest);
                const pair = n.pair && w.sites.find((v) => v.id === n.pair);
                const color = site?.color ?? colors[a.kind] ?? colors.SUPPORT;
                return (
                  <td
                    key={d}
                    style={{ backgroundColor: color, color: matrixInk(color) }}
                  >
                    {site ? (
                      <>
                        {site.name}
                        {pair ? " + " + pair.name : ""}
                        <strong>{a.kind}</strong>
                      </>
                    ) : (
                      label(a, w.sites)
                    )}
                    {a.shadow && <span> (shadow)</span>}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
