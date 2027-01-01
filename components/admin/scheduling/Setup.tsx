import { useState } from "react";
import {
  days,
  supportExtra,
  toggleNestDay,
  defaultRule,
  setUnpaid,
  nameOf,
  time,
  label,
  type Nest,
  setWeekNest,
  nestRemovalReason,
  type Plan,
  type Week,
  type Need,
  type Rule,
} from "@/lib/scheduling";
import { DayPicker } from "./Directory";
import { rows, roster } from "./Board";

type Props = { week: Week; change: (p: Plan) => void };
export function Requests({ week: w, change }: Props) {
  const { plan } = w;
  return (
    <div className="sc-panel sc-form">
      <label>
        Private week notes
        <textarea
          value={plan.notes}
          maxLength={8000}
          placeholder="Closures, requests and approvals"
          onChange={(e) => change({ ...plan, notes: e.target.value })}
        />
      </label>
      <h2>Requests & exceptions</h2>
      <p className="hint">
        These settings apply this week only. Approved days off block work.
        Unpaid days also credit eight hours toward the weekly target.
        Preferences guide generation. Record the reason for exceptions.
      </p>
      {roster(w).map((e) => {
        const r =
          plan.rules.find((v) => v.employee === e.id) ?? defaultRule(e.id);
        const unpaid = r.unpaid ?? [];
        const patch = (fields: Partial<Rule>) =>
          change({
            ...plan,
            rules: [
              ...plan.rules.filter((v) => v.employee !== e.id),
              { ...r, ...fields },
            ],
          });
        return (
          <details key={e.id} data-request={e.id}>
            <summary>
              {nameOf(e)} · {r.hours ?? e.weeklyHours}h{" "}
              {r.off?.length
                ? "· Off " + r.off.map((d) => days[d - 1]).join(", ")
                : ""}
              {unpaid.length > 0 &&
                " · Unpaid " + unpaid.map((d) => days[d - 1]).join(", ")}
              {w.missed[e.id]
                ? " · " + w.missed[e.id] + " missed last week"
                : ""}
            </summary>
            <div className="sc-form">
              Approved days off
              <DayPicker
                selected={r.off ?? []}
                onChange={(off) => patch({ off })}
              />
              <fieldset>
                <legend>Unpaid days · 8h each</legend>
                <div className="sc-days">
                  {days.map((day, i) => {
                    const assigned = plan.shifts.some(
                      (a) => a.employee === e.id && a.day === i + 1,
                    );
                    const selected = unpaid.includes(i + 1);
                    return (
                      <button
                        key={day}
                        type="button"
                        aria-pressed={selected}
                        disabled={assigned && !selected}
                        title={
                          assigned
                            ? "Move or remove the assigned shift first"
                            : undefined
                        }
                        onClick={() =>
                          change(setUnpaid(plan, e.id, i + 1, !selected))
                        }
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
              Preferred days off
              <DayPicker
                selected={r.wish ?? e.preferredDaysOff}
                onChange={(wish) => patch({ wish })}
              />
              <label>
                Target hours
                <input
                  type="number"
                  min={0}
                  max={56}
                  step={8}
                  aria-label={nameOf(e)+" target hours"} value={r.hours ?? ""}
                  placeholder={String(e.weeklyHours)}
                  onChange={(ev) =>
                    patch({
                      hours:
                        ev.target.value === "" ? null : Number(ev.target.value),
                    })
                  }
                />
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={r.weekend}
                  onChange={(ev) => patch({ weekend: ev.target.checked })}
                />{" "}
                Approved both weekend days
                {e.willingBothWeekendDays ? " (already willing)" : ""}
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={r.quick}
                  onChange={(ev) => patch({ quick: ev.target.checked })}
                />{" "}
                Approved short turnaround
              </label>
              <textarea
                placeholder="Exception or request notes"
                value={r.note}
                maxLength={2000}
                onChange={(ev) => patch({ note: ev.target.value })}
              />
              <button
                onClick={() =>
                  change({
                    ...plan,
                    rules: plan.rules.flatMap((v) =>
                      v.employee !== e.id
                        ? [v]
                        : v.unpaid?.length
                          ? [{ ...defaultRule(e.id), unpaid }]
                          : [],
                    ),
                  })
                }
              >
                Restore recurring settings
              </button>
            </div>
          </details>
        );
      })}
    </div>
  );
}
export function WeekNests({
  sites,
  selected,
  onToggle,
  plan,
  disabled,
}: {
  sites: Nest[];
  selected: number[];
  onToggle: (site: Nest, include: boolean) => void;
  plan?: Plan;
  disabled?: boolean;
}) {
  const choices = sites.filter((s) => s.active || selected.includes(s.id));
  if (!choices.length)
    return (
      <p className="hint">
        Add active combinations under Nests to include them in a week.
      </p>
    );
  return (
    <fieldset disabled={disabled} className="sc-week-nests">
      <legend>Nests for this week · {selected.length} selected</legend>
      <p className="hint">
        {plan
          ? "Changes apply to all seven days. Save the draft to keep them."
          : "Choose the combinations for this draft. You can change them later under Coverage."}
      </p>
      <div className="sc-nest-options">
        {choices.map((site) => {
          const checked = selected.includes(site.id);
          const reason =
            plan && checked ? nestRemovalReason(plan, site.id) : "";
          return (
            <label key={site.id}>
              <input
                type="checkbox"
                aria-label={site.name}
                checked={checked}
                disabled={!!reason}
                onChange={(e) => onToggle(site, e.target.checked)}
              />
              <i style={{ background: site.color }} />
              <span>
                {site.name}
                {!site.active && " · Inactive"}
                {reason && <small>{reason}</small>}
              </span>
            </label>
          );
        })}
      </div>
      {!selected.length && (
        <p className="hint">Only T2 and support coverage will appear.</p>
      )}
    </fieldset>
  );
}
export function Coverage({ week: w, change }: Props) {
  const [day, setDay] = useState(1);
  const selected = rows(w)
    .filter((n) => n.kind === "OPEN")
    .map((n) => n.nest);
  const [closureError, setClosureError] = useState("");
  const { plan } = w;
  function patch(n: Need, fields: Partial<Need>) {
    const extra = supportExtra(plan, n);
    const next = { ...n, ...fields };
    const retained = Math.min(extra?.count ?? 0, next.count);
    if (fields.count !== undefined) next.count -= retained;
    change({
      ...plan,
      needs: plan.needs.map((old) => {
        if (old === n) return next;
        if (old === extra)
          return fields.count !== undefined
            ? { ...old, count: retained }
            : { ...old, ...fields };
        if (
          fields.pair &&
          old.day === day &&
          old.kind === "OPEN" &&
          old.nest === fields.pair
        )
          return {
            ...old,
            single: { count: old.count, start: old.start, end: old.end },
            count: 0,
            pair: 0,
          };
        if (
          n.pair &&
          fields.pair !== undefined &&
          n.pair !== fields.pair &&
          old.day === day &&
          old.kind === "OPEN" &&
          old.nest === n.pair
        )
          return { ...old, ...(old.single ?? { count: 1 }), single: undefined };
        return old;
      }),
    });
  }
  return (
    <div className="sc-panel sc-form">
      <WeekNests
        sites={w.sites}
        selected={selected}
        plan={plan}
        onToggle={(site, include) => {
          if (
            !include &&
            !confirm(
              "Remove " +
                site.name +
                " from this week? This clears its coverage settings for all seven days. Other weeks stay unchanged.",
            )
          )
            return;
          setClosureError("");
          change(setWeekNest(plan, site, include));
        }}
      />
      <h2>Daily coverage</h2>
      <p className="hint">
        Set required headcount and local start times. Zero closes a nest shift.
        GSO support allows extra on-call assignments. Pairing two openings uses
        one employee and one eight-hour shift. Confirm all defaults before
        publishing.
      </p>
      <div className="sc-days">
        {days.map((d, i) => (
          <button
            key={d}
            aria-pressed={day === i + 1}
            onClick={() => {
              setClosureError("");
              setDay(i + 1);
            }}
          >
            {d}
          </button>
        ))}
      </div>
      <div className="sc-days">
        {rows(w)
          .filter((row) => row.kind === "OPEN")
          .map((row) => {
            const nest = row.nest;
            const name = w.sites.find((s) => s.id === nest)?.name;
            const closed =
              plan.needs
                .filter((n) => n.day === day && n.nest === nest)
                .every((n) => !n.count) &&
              !plan.needs.some((n) => n.day === day && n.pair === nest);
            return (
              <button
                key={nest}
                onClick={() => {
                  try {
                    change(toggleNestDay(plan, nest, day));
                    setClosureError("");
                  } catch (e) {
                    setClosureError((e as Error).message);
                  }
                }}
              >
                {closed ? "Reopen" : "Close"} {name} for {days[day - 1]}
              </button>
            );
          })}
      </div>
      {closureError && <p role="alert">{closureError}</p>}
      {rows(w).map((row) => {
        const n = plan.needs.find(
          (v) => v.kind === row.kind && v.day === day && v.nest === row.nest,
        )!;
        const paired =
          n.nest > 0 &&
          n.kind === "OPEN" &&
          plan.needs.find((v) => v.day === day && v.pair === n.nest);
        return (
          <div className="sc-line" key={n.kind + n.nest}>
            <b>{label(n, w.sites)}</b>
            {n.reopenCount != null ? (
              "Closed for the day"
            ) : paired ? (
              "Covered by " + label(paired, w.sites)
            ) : (
              <>
                <label>
                  Required
                  <input
                    type="number"
                    min={0}
                    max={20}
                    disabled={!!n.pair}
                    value={n.count + (supportExtra(plan, n)?.count ?? 0)}
                    onChange={(e) =>
                      patch(n, { count: Number(e.target.value) })
                    }
                  />
                </label>
                <label>
                  Start
                  <input
                    type="time"
                    max="16:00"
                    value={time(n.start)}
                    onChange={(e) => {
                      if (e.target.value) {
                        const [h, m] = e.target.value.split(":").map(Number);
                        const start = h * 60 + m;
                        patch(n, { start, end: start + (n.end - n.start) });
                      }
                    }}
                  />
                </label>
                {n.nest > 0 && (
                  <label>
                    Coverage ends
                    <input
                      type="time"
                      value={time(n.end)}
                      onChange={(e) => {
                        if (e.target.value) {
                          const [h, m] = e.target.value.split(":").map(Number);
                          patch(n, { end: h * 60 + m });
                        }
                      }}
                    />
                  </label>
                )}
                <span>Paid until {time(n.start + 480)}</span>
                {n.kind === "OPEN" && (
                  <label>
                    Dual opening
                    <select
                      value={n.pair}
                      onChange={(e) =>
                        patch(n, {
                          pair: Number(e.target.value),
                          ...(e.target.value === "0"
                            ? {
                                ...(n.single ?? {
                                  count: 1,
                                  start: 450,
                                  end: 870,
                                }),
                                single: undefined,
                              }
                            : {
                                count: 1,
                                start: 420,
                                end: 870,
                                single: n.single ?? {
                                  count: n.count,
                                  start: n.start,
                                  end: n.end,
                                },
                              }),
                        })
                      }
                    >
                      <option value={0}>Single nest</option>
                      {w.sites
                        .filter(
                          (s) =>
                            selected.includes(s.id) &&
                            (s.active || s.id === n.pair) &&
                            s.id !== n.nest &&
                            !plan.needs.some(
                              (v) =>
                                v.day === day &&
                                v.nest === s.id &&
                                v.reopenCount != null,
                            ) &&
                            !plan.needs.some(
                              (v) =>
                                v.day === day &&
                                v.pair &&
                                v !== n &&
                                (v.pair === s.id || v.nest === s.id),
                            ),
                        )
                        .map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name}
                          </option>
                        ))}
                    </select>
                  </label>
                )}
              </>
            )}
          </div>
        );
      })}
      <button
        onClick={() => {
          if (
            confirm(
              "Replace coverage settings on all other days? Existing assignments stay for review.",
            )
          )
            change({
              ...plan,
              needs: plan.needs.map((n) => ({
                ...plan.needs.find(
                  (v) =>
                    v.day === day && v.kind === n.kind && v.nest === n.nest,
                )!,
                day: n.day,
              })),
            });
        }}
      >
        Copy {days[day - 1]} coverage to all days
      </button>
    </div>
  );
}
