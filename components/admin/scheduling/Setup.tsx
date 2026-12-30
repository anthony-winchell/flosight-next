import { useState } from "react";
import {
  days,
  supportExtra,
  nameOf,
  time,
  label,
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
        Preferences guide generation. Record the reason for exceptions.
      </p>
      {roster(w).map((e) => {
        const r = plan.rules.find((v) => v.employee === e.id) ?? {
          employee: e.id,
          off: [],
          wish: null,
          hours: null,
          weekend: false,
          quick: false,
          note: "",
        };
        const patch = (fields: Partial<Rule>) =>
          change({
            ...plan,
            rules: [
              ...plan.rules.filter((v) => v.employee !== e.id),
              { ...r, ...fields },
            ],
          });
        return (
          <details key={e.id}>
            <summary>
              {nameOf(e)} · {r.hours ?? e.weeklyHours}h{" "}
              {r.off?.length
                ? "· Off " + r.off.map((d) => days[d - 1]).join(", ")
                : ""}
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
                  value={r.hours ?? ""}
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
                    rules: plan.rules.filter((v) => v.employee !== e.id),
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
export function Coverage({ week: w, change }: Props) {
  const [day, setDay] = useState(1);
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
          return { ...old, count: 0, pair: 0 };
        if (
          n.pair &&
          fields.pair !== undefined &&
          n.pair !== fields.pair &&
          old.day === day &&
          old.kind === "OPEN" &&
          old.nest === n.pair
        )
          return { ...old, count: 1 };
        return old;
      }),
    });
  }
  return (
    <div className="sc-panel sc-form">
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
            onClick={() => setDay(i + 1)}
          >
            {d}
          </button>
        ))}
      </div>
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
            {paired ? (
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
                          count: 1,
                          start: e.target.value === "0" ? 450 : 420,
                          end: 870,
                        })
                      }
                    >
                      <option value={0}>Single nest</option>
                      {w.sites
                        .filter(
                          (s) =>
                            s.active &&
                            s.id !== n.nest &&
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
