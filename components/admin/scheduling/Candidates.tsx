import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import {
  type Week,
  type Shift,
  type Need,
  type Plan,
  days,
  label,
  nameOf,
  move,
  time,
  defaultRule,
} from "@/lib/scheduling";
import { message } from "./Directory";

type Candidate = {
  employee: number;
  hours: number;
  target: number;
  status: string;
  reason: string;
};
export type Vacancy = { need: Need; replace?: Shift };
export function Candidates({
  week,
  vacancy: { need, replace },
  close,
  apply,
}: {
  week: Week;
  vacancy: Vacancy;
  close: () => void;
  apply: (p: Plan) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [list, setList] = useState<Candidate[]>();
  const [error, setError] = useState("");
  const [absent, setAbsent] = useState(false);
  const name = (id: number) => nameOf(week.people.find((e) => e.id === id)!);
  useEffect(() => {
    const controller = new AbortController();
    dialog.current?.showModal();
    api
      .post<Candidate[]>(
        "/api/admin/schedules/" + (week.id===0?"practice":week.id) + "/candidates",
        { plan: week.plan, version: week.version, slot: need },
        { signal: controller.signal },
      )
      .then(({ data }) => {
        if (!controller.signal.aborted) setList(data);
      })
      .catch((e) => {
        if (!controller.signal.aborted) setError(message(e));
      });
    return () => {
      controller.abort();
    };
  }, [week, need]);
  function choose(id: number) {
    try {
      const plan = week.plan;
      let rules = plan.rules;
      if (replace && absent) {
        const r =
          rules.find((r) => r.employee === replace.employee) ??
          defaultRule(replace.employee);
        rules = [
          ...rules.filter((v) => v !== r),
          { ...r, off: Array.from(new Set([...(r.off ?? []), need.day])) },
        ];
      }
      apply({
        ...plan,
        rules,
        shifts: move(
          { ...plan, shifts: plan.shifts.filter((a) => a !== replace) },
          id,
          null,
          need,
        ),
      });
      close();
    } catch (e) {
      setError(message(e));
    }
  }
  return (
    <dialog
      ref={dialog}
      onCancel={close}
      className="sc-approval sc-candidates"
      aria-labelledby="vacancy-title"
    >
      <div className="sc-bar">
        <h2 id="vacancy-title">
          {replace ? "Replace " + name(replace.employee) : "Find crew"}
        </h2>
        <button onClick={close}>Cancel</button>
      </div>
      <p>
        {days[need.day - 1]} · {label(need, week.sites)}{" "}
        {need.pair
          ? "+ " + week.sites.find((s) => s.id === need.pair)?.name
          : ""}{" "}
        · {time(need.start)}–{time(need.start + 480)}
      </p>
      {replace && (
        <>
          <label>
            <input
              type="checkbox"
              checked={absent}
              onChange={(e) => setAbsent(e.target.checked)}
            />{" "}
            Call-out · block this day for {name(replace.employee)}
          </label>
          <small>
            Replacing removes eight hours from this person. Review their weekly
            target separately.
          </small>
        </>
      )}
      {error ? (
        <p role="alert">{error}</p>
      ) : !list ? (
        <p>Checking availability…</p>
      ) : !list.length ? (
        <p>No active crew</p>
      ) : (
        list.map((c) => (
          <button
            key={c.employee}
            className="sc-choice"
            onClick={() => choose(c.employee)}
            disabled={c.status === "Unavailable"}
          >
            <span>
              <b>{name(c.employee)}</b> · {c.hours} → {c.hours + 8}/{c.target}h
              <small>{c.reason}</small>
            </span>
            <strong>{c.status}</strong>
          </button>
        ))
      )}
    </dialog>
  );
}
