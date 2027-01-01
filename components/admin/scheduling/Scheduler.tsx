"use client";
import { useEffectEvent, useEffect, useState, useRef } from "react";
import {
  CalendarDays,
  Printer,
  Undo2,
  Save,
  RefreshCcw,
  Sparkles,
} from "lucide-react";
import { api } from "@/lib/api";
import {
  type Employee,
  type Nest,
  type Entry,
  type Week,
  type Plan,
  days,
  same,
  monday,
  summary,
  slotKey,
  copyWeek,
  shortDate,
  dateAt,
} from "@/lib/scheduling";
import Directory, { message } from "./Directory";
import { Requests, Coverage, WeekNests } from "./Setup";
import { Comparison, Capacity } from "./Comparison";
import { Board, Matrix } from "./Board";

const path = "/api/admin/schedules";
const tourSteps = [
  [
    "Coverage",
    "Choose locations",
    "Select nests for this week. Pick a day to adjust headcounts, close a nest or pair openings.",
  ],
  [
    "Requests",
    "Plan time off",
    "Expand an employee. Approved time off prevents work. Each unpaid day also credits eight hours toward target.",
  ],
  [
    "Board",
    "Assign a shift",
    "Select a name and click a striped vacancy. You can also drag a name or click the vacancy to compare candidates.",
  ],
  [
    "Board",
    "Move or swap",
    "Click a scheduled name, then a cell to move or a second name to swap. Undo reverses the change. Escape cancels selection.",
  ],
  [
    "Board",
    "Protect fixed shifts",
    "Hover over a card and click the lock. Open Schedule tools and try Fill gaps only. Enable support for spare hours, then generate and review.",
  ],
  [
    "Review",
    "Read across each employee",
    "Check days off, shadows and nest colors. Prior Sunday is unknown in practice. Verify rest separately.",
  ],
  [
    "Board",
    "Resolve issues",
    "Open Schedule checks. Find crew for open positions or review weekly targets. Only approved exceptions can pass with warnings.",
  ],
  [
    "Board",
    "Finish and print",
    "When ready, use the final review. Practice never publishes. In a real week, save the draft or confirm publication and use Print / PDF.",
  ],
] as const;
const views = ["Board", "Review", "Coverage", "Requests"];
function today() {
  const dt = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/New_York",
  }).format(new Date());
  return monday(dt);
}
export default function Scheduler() {
  const [expanded, setExpanded] = useState(false);
  useEffect(() => {
    if (!expanded) return;
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape" && !document.querySelector("dialog[open]"))
        setExpanded(false);
    }
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [expanded]);
  const [section, setSection] = useState("Weeks");
  const [view, setView] = useState("Board");
  const [people, setPeople] = useState<Employee[]>([]);
  const [sites, setSites] = useState<Nest[]>([]);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [newNests, setNewNests] = useState<number[]>([]);
  const [start, setStart] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState<Week | null>(null);
  const [week, setWeek] = useState<Week | null>(null);
  const [revision, setRevision] = useState(0);
  const [history, setHistory] = useState<Plan[]>([]);
  const saving = useRef(false);
  const [autosave, setAutosave] = useState(false);
  const [comparison, setComparison] = useState<Week | null>(null);
  const [future, setFuture] = useState<Plan[]>([]);
  const [mode, setMode] = useState("gaps");
  const [selected, setSelected] = useState<number[]>([]);
  const [support, setSupport] = useState(false);
  const [preview, setPreview] = useState<Week | null>(null);
  const [checked, setChecked] = useState<Week | null>(null);
  const [reviewError, setReviewError] = useState("");
  const [epoch, setEpoch] = useState(0);
  const mounted = useRef(false);
  const checks = useRef<HTMLDetailsElement>(null);
  const approval = useRef<HTMLDialogElement>(null);
  const dirty = !!week && week.plan !== saved?.plan;
  const practice = week?.id === 0;
  const [step, setStep] = useState(-1);
  const [passed, setPassed] = useState<Plan | null>(null);
  function guide(i: number) {
    setStep(i);
    if (i >= 0) {
      setView(tourSteps[i][0]);
      if (checks.current) checks.current.open = i === 6;
    }
  }
  function startPractice() {
    run(async () => {
      const { data } = await api.get<Week>(path + "/practice");
      install({ ...data, id: 0, week: start || today() });
      setRevision(0);
      setView("Board");
      setSection("Weeks");
    });
  }
  const final = week?.status === "FINALIZED";
  const visible = preview ?? week;
  const current =
    preview ?? (checked?.plan === week?.plan ? checked : dirty ? null : week);
  const issues = current?.issues ?? [];
  const blocking = issues.filter((i) => i.blocking && !i.overrideKey);
  const exceptions = issues.filter((i) => i.overrideKey);
  const warnings = issues.filter((i) => !i.blocking && !i.overrideKey);
  const exceptionLabel = final ? "accepted" : "to approve";
  async function directory() {
    const [emp, ns] = await Promise.all([
      api.get("/api/admin/employees"),
      api.get("/api/admin/nests"),
    ]);
    setPeople(emp.data);
    setSites(ns.data);
    setNewNests(ns.data.filter((n: Nest) => n.active).map((n: Nest) => n.id));
  }
  async function index() {
    setEntries((await api.get(path)).data);
  }
  async function run(work: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await work();
    } catch (e) {
      setAutosave(false);
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    if (mounted.current) return;
    mounted.current = true;
    void Promise.resolve().then(() => {
      setStart(today());
      return run(async () => {
        await Promise.all([index(), directory()]);
      });
    });
  }, []);
  useEffect(() => {
    if (!dirty) return;
    function guard(e: BeforeUnloadEvent) {
      e.preventDefault();
      e.returnValue = true;
    }
    function nav(e: MouseEvent) {
      if (
        e.target instanceof Element &&
        e.target.closest("a,[data-leaves-page]") &&
        !confirm("Discard unsaved edits?")
      ) {
        e.preventDefault();
        e.stopPropagation();
      }
    }
    window.addEventListener("beforeunload", guard);
    document.addEventListener("click", nav, true);
    return () => {
      window.removeEventListener("beforeunload", guard);
      document.removeEventListener("click", nav, true);
    };
  }, [dirty]);
  useEffect(() => {
    if (!week || !dirty || preview) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const { data } = await api.post<Week>(
          path + "/" + (week.id === 0 ? "practice" : week.id) + "/review",
          { plan: week.plan, version: week.version },
          { signal: controller.signal },
        );
        if (!controller.signal.aborted) {
          setReviewError("");
          setChecked({ ...data, week: week.week, plan: week.plan });
        }
      } catch (e) {
        if (!controller.signal.aborted) setReviewError(message(e));
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [week, dirty, preview]);
  function install(data: Week | null) {
    setStep(-1);
    setPassed(null);
    if (data?.id !== week?.id) {
      setMode("gaps");
      setSelected([]);
      setSupport(false);
    }
    setAutosave(false);
    setComparison(null);
    setSaved(data);
    setWeek(data);
    setPreview(null);
    setHistory([]);
    setFuture([]);
    setChecked(null);
    setReviewError("");
    setEpoch((v) => v + 1);
  }
  async function open(id: number, rev = 0) {
    const { data } = await api.get<Week>(path + "/" + id, {
      params: rev ? { revision: rev } : {},
    });
    install(data);
    setRevision(rev);
    setView("Board");
    setSection("Weeks");
  }
  function leave() {
    return practice
      ? confirm("Exit practice and discard this exercise?")
      : !dirty || confirm("Discard unsaved edits to this week?");
  }
  function navigate(tab: string) {
    if (!leave()) return;
    install(null);
    setSection(tab);
    run(async () => {
      await Promise.all([index(), directory()]);
    });
  }
  function change(plan: Plan) {
    if (!week || preview || final || (busy && !saving.current)) return;
    setError("");
    setReviewError("");
    setFuture([]);
    setPassed(null);
    setHistory((h) => [...h.slice(-29), week.plan]);
    setWeek({ ...week, plan });
  }
  function action(a: string, approved = false) {
    if (!week || busy) return;
    if (a === "finalize") {
      if (!current || preview || final || blocking.length) return;
      if (!approved) {
        approval.current?.showModal();
        return;
      }
    }
    if (
      a === "reopen" &&
      !confirm(
        "Reopen for corrections using the current roster? The prior publication stays available.",
      )
    )
      return;
    run(async () => {
      if (practice && a !== "generate" && a !== "finalize") return;
      const { data } = await api.post<Week>(
        practice
          ? path + "/practice/" + (a === "finalize" ? "check" : a)
          : path + "/" + week.id + "/" + a,
        {
          plan: week.plan,
          version: week.version,
          support,
          gapsOnly: mode === "gaps",
          days: mode === "days" ? selected : [],
          acceptedWarnings:
            a === "finalize" && approved
              ? exceptions.map((i) => i.overrideKey)
              : undefined,
        },
      );
      if (practice) {
        data.week = week.week;
        if (a === "finalize") {
          setPassed(week.plan);
          return;
        }
      }
      if (a === "generate") {
        const protectedShifts = week.plan.shifts.filter(
          (a) =>
            a.locked ||
            mode === "gaps" ||
            (mode === "days" && !selected.includes(a.day)),
        );
        if (
          protectedShifts.some(
            (a) =>
              !data.plan.shifts.some(
                (b) =>
                  same(a, b) &&
                  a.employee === b.employee &&
                  a.locked === b.locked &&
                  a.shadow === b.shadow,
              ),
          ) ||
          (mode === "days" &&
            data.plan.shifts.some(
              (a) =>
                !selected.includes(a.day) &&
                !week.plan.shifts.some(
                  (b) => same(a, b) && a.employee === b.employee,
                ),
            ))
        ) {
          throw Error(
            "The server changed protected assignments. Check the scheduling API version.",
          );
        }
        setPreview(data);
        setView("Board");
        setEpoch((v) => v + 1);
      } else {
        if (a === "save") {
          setSaved(data);
          setWeek(data);
          setChecked(null);
          setReviewError("");
          setEpoch((v) => v + 1);
          setEntries((list) =>
            list.map((e) =>
              e.id === data.id ? { ...e, version: data.version } : e,
            ),
          );
        } else {
          install(data);
          await index();
        }
      }
    });
  }
  const stats = current && summary(current);
  const versions = entries.find((e) => e.id === week?.id)?.revisions ?? [];
  const autoSaveDraft = useEffectEvent(() => {
    if (
      week &&
      dirty &&
      current &&
      !busy &&
      !preview &&
      !final &&
      !error &&
      !reviewError &&
      !practice &&
      autosave &&
      !document.querySelector(
        "dialog[open],input:focus:not([type=checkbox]),textarea:focus",
      )
    ) {
      saving.current = true;
      run(async () => {
        try {
          const { data } = await api.post<Week>(
            path + "/" + week.id + "/save",
            { plan: week.plan, version: week.version },
          );
          setSaved({ ...data, plan: week.plan });
          setWeek((latest) =>
            latest?.plan === week.plan
              ? { ...data, plan: week.plan }
              : { ...data, plan: latest?.plan ?? data.plan },
          );
          setChecked(null);
          setEntries((list) =>
            list.map((e) =>
              e.id === data.id ? { ...e, version: data.version } : e,
            ),
          );
        } finally {
          saving.current = false;
        }
      });
    }
  });
  useEffect(() => {
    if (
      !autosave ||
      !dirty ||
      !current ||
      busy ||
      preview ||
      error ||
      reviewError
    )
      return;
    const timer = setInterval(() => autoSaveDraft(), 3000);
    return () => clearInterval(timer);
  }, [autosave, dirty, current, busy, preview, error, reviewError]);

  function jump(
    issue: Week["issues"][number],
    target: "show" | "find" | "hours" = "show",
  ) {
    if (checks.current) checks.current.open = false;
    if (target === "hours") {
      setView("Requests");
      requestAnimationFrame(() => {
        const row = document.querySelector<HTMLDetailsElement>(
          '[data-request="' + issue.employee + '"]',
        );
        if (row) {
          row.open = true;
          row.querySelector<HTMLInputElement>("input[type=number]")?.focus();
          row.scrollIntoView({ block: "center" });
        }
      });
      return;
    }
    setView(issue.slot ? "Board" : issue.employee ? "Review" : "Coverage");
    requestAnimationFrame(() => {
      const el = document.querySelector<HTMLElement>(
        ".scheduler .no-print " +
          (issue.slot
            ? '[data-cell="' + slotKey(issue.slot) + '"]'
            : issue.employee
              ? '[data-person="' + issue.employee + '"]'
              : ".sc-days button"),
      );
      if (target === "find") {
        el?.querySelector<HTMLButtonElement>(".sc-slot-target")?.click();
        return;
      }
      el?.focus({ preventScroll: true });
      el?.scrollIntoView({ block: "center", inline: "center" });
    });
  }
  const existing = entries.find((e) => e.week === start);
  const range = (date: string) =>
    shortDate(date) +
    (date.slice(0, 4) !== dateAt(date, 6).slice(0, 4)
      ? ", " + date.slice(0, 4)
      : "") +
    " – " +
    shortDate(date, 6) +
    ", " +
    dateAt(date, 6).slice(0, 4);
  return (
    <div
      className={
        "scheduler" +
        (week ? " sc-edit" : "") +
        (week && expanded ? " sc-expanded" : "")
      }
    >
      <div className="sc-bar no-print">
        <div>
          <div className="eyebrow">KMCO / Central Florida</div>
          <h1>Scheduling</h1>
        </div>
        <div className="sc-tabs">
          {week && (
            <button
              aria-pressed={expanded}
              onClick={() => setExpanded((v) => !v)}
            >
              {expanded ? "Exit full screen" : "Full screen"}
            </button>
          )}
          {["Weeks", "Employees", "Nests"].map((t) => (
            <button
              key={t}
              disabled={busy}
              aria-pressed={section === t}
              onClick={() => navigate(t)}
            >
              {t}
            </button>
          ))}
        </div>
      </div>
      {error && (
        <p role="alert" className="no-print">
          {error}
        </p>
      )}
      {busy && (
        <div className="sc-loading" role="status">
          Working…
        </div>
      )}
      {section !== "Weeks" ? (
        <Directory
          key={section}
          team={section === "Employees"}
          people={people}
          sites={sites}
          reload={directory}
        />
      ) : !week || !visible ? (
        <>
          <div className="sc-panel">
            <div className="sc-bar">
              <div>
                <h2>New schedule</h2>
                <p className="hint">
                  Choose any date to start its Monday–Sunday week.
                </p>
              </div>
              <div className="sc-actions">
                <button disabled={busy} onClick={startPractice}>
                  Practice schedule
                </button>
                <input
                  aria-label="Week starting"
                  type="date"
                  value={start}
                  onChange={(e) =>
                    setStart(e.target.value ? monday(e.target.value) : "")
                  }
                />
                <button
                  className="primary"
                  disabled={busy || !start}
                  onClick={() =>
                    run(async () => {
                      const id =
                        existing?.id ??
                        (
                          await api.post(path, {
                            week: start,
                            nestIds: newNests,
                          })
                        ).data.id;
                      await index();
                      await open(id);
                    })
                  }
                >
                  <CalendarDays size={16} />
                  {existing ? "Open week" : "Create draft"}
                </button>
              </div>
            </div>
            {!existing && (
              <WeekNests
                sites={sites}
                selected={newNests}
                disabled={busy}
                onToggle={(site, include) =>
                  setNewNests((ids) =>
                    include
                      ? [...ids, site.id]
                      : ids.filter((id) => id !== site.id),
                  )
                }
              />
            )}
          </div>
          <div className="sc-panel">
            <h2>Schedule history</h2>
            {!entries.length && (
              <p className="hint">
                Add nests, then employees and their location preferences. Create
                your first week above.
              </p>
            )}
            {entries.map((e) => (
              <div className="sc-line" key={e.id}>
                <b>{range(e.week)}</b>
                <span className="sc-badge">
                  {e.status} · v{e.version}
                </span>
                {e.revisions.length > 0 && (
                  <select
                    aria-label="Published versions"
                    value=""
                    onChange={(ev) => {
                      const rev = Number(ev.target.value);
                      if (rev) run(() => open(e.id, rev));
                    }}
                  >
                    <option value="">Published copies</option>
                    {e.revisions.map((r) => (
                      <option key={r} value={r}>
                        Version {r}
                      </option>
                    ))}
                  </select>
                )}
                <button disabled={busy} onClick={() => run(() => open(e.id))}>
                  Open
                </button>
              </div>
            ))}
          </div>
        </>
      ) : (
        <>
          {practice && (
            <div className="sc-practice no-print">
              <b>Practice · No changes saved or published</b>
              {passed === week.plan && !preview && (
                <span role="status">Practice check passed.</span>
              )}
              <button
                disabled={busy}
                onClick={() => {
                  if (confirm("Start over with an empty practice schedule?"))
                    startPractice();
                }}
              >
                Reset practice
              </button>
              <button disabled={busy} onClick={() => navigate("Weeks")}>
                Exit practice
              </button>
            </div>
          )}
          <div className="sc-bar sc-week">
            <div className="sc-actions">
              <div className="sc-actions">
                {!practice &&
                  [-7, 7].map((offset) => {
                    const date = dateAt(week.week, offset),
                      entry = entries.find((e) => e.week === date);
                    return (
                      <button
                        key={offset}
                        disabled={busy || !!preview}
                        title={range(date)}
                        onClick={() => {
                          if (entry && !leave()) return;
                          if (entry) run(() => open(entry.id));
                          else {
                            navigate("Weeks");
                            setStart(date);
                          }
                        }}
                      >
                        {offset < 0 ? "‹ Previous" : "Next ›"}
                      </button>
                    );
                  })}
              </div>
              <h2>{range(week.week)}</h2>
              <span className="sc-badge">
                {revision
                  ? "Published copy"
                  : preview
                    ? "Generated preview"
                    : week.status}{" "}
                · v{week.version}
                {practice
                  ? " · Practice"
                  : dirty
                    ? " · Unsaved"
                    : autosave
                      ? " · Saved"
                      : ""}
              </span>
            </div>
            <div className="sc-actions no-print">
              {!final && !preview && (
                <>
                  <button
                    disabled={!history.length || busy}
                    onClick={() => {
                      setReviewError("");
                      setError("");
                      setFuture((f) => [week.plan, ...f]);
                      setWeek({ ...week, plan: history.at(-1)! });
                      setHistory(history.slice(0, -1));
                      setEpoch((v) => v + 1);
                    }}
                  >
                    <Undo2 size={15} />
                    Undo
                  </button>
                  <button
                    disabled={!future.length || busy}
                    onClick={() => {
                      setHistory((h) => [...h, week.plan]);
                      setWeek({ ...week, plan: future[0] });
                      setFuture((f) => f.slice(1));
                      setReviewError("");
                      setEpoch((v) => v + 1);
                    }}
                  >
                    Redo
                  </button>
                  {!practice && (
                    <>
                      <label>
                        <input
                          type="checkbox"
                          checked={autosave}
                          disabled={busy}
                          onChange={(e) => setAutosave(e.target.checked)}
                        />{" "}
                        Autosave draft
                      </label>
                      <button
                        disabled={!dirty || busy}
                        className="primary"
                        onClick={() => action("save")}
                      >
                        <Save size={15} />
                        Save draft
                      </button>
                    </>
                  )}
                  <button
                    disabled={busy || !current}
                    onClick={() => {
                      if (blocking.length && checks.current) {
                        checks.current.open = true;
                        checks.current.scrollTop = 0;
                        checks.current.scrollIntoView({ block: "center" });
                        return;
                      }
                      action("finalize");
                    }}
                  >
                    {blocking.length
                      ? "Review " + blocking.length + " blockers"
                      : practice
                        ? "Check practice"
                        : exceptions.length
                          ? "Finalize with warnings"
                          : "Finalize"}
                  </button>
                  <dialog
                    ref={approval}
                    className="sc-approval no-print"
                    aria-labelledby="approval-title"
                  >
                    <h2 id="approval-title">
                      {practice
                        ? "Check practice schedule?"
                        : exceptions.length
                          ? "Finalize with warnings?"
                          : "Finalize schedule?"}
                    </h2>
                    <p>
                      {range(week.week)} · {exceptions.length}{" "}
                      {exceptions.length === 1 ? "exception" : "exceptions"}
                    </p>
                    <p>
                      {stats?.covered} of {stats?.required} positions covered ·{" "}
                      {stats?.at} of {stats?.count} at target
                    </p>
                    {!visible.priorNeeds.length && (
                      <p>
                        Prior Sunday unknown. Check rest and consecutive
                        workdays manually.
                      </p>
                    )}
                    {warnings.length > 0 && (
                      <details>
                        <summary>{warnings.length} advisories</summary>
                        {warnings.map((i, k) => (
                          <p key={k}>{i.message}</p>
                        ))}
                      </details>
                    )}
                    {exceptions.length > 0 && (
                      <ul>
                        {exceptions.map((i) => (
                          <li key={i.overrideKey}>{i.message}</li>
                        ))}
                      </ul>
                    )}
                    <p>
                      {exceptions.length
                        ? "Exceptions apply to this version only. "
                        : ""}
                      {practice
                        ? "This checks the rules without publishing or saving."
                        : "A published copy stays in history. You can reopen for corrections."}
                    </p>
                    <div className="sc-actions">
                      <button
                        type="button"
                        onClick={() => approval.current?.close()}
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        className="primary"
                        disabled={busy || !current || !!blocking.length}
                        onClick={() => {
                          approval.current?.close();
                          action("finalize", true);
                        }}
                      >
                        {practice
                          ? "Run practice check"
                          : exceptions.length
                            ? "Approve and finalize"
                            : "Confirm publication"}
                      </button>
                    </div>
                  </dialog>
                </>
              )}
              {final && !revision && (
                <button disabled={busy} onClick={() => action("reopen")}>
                  Reopen
                </button>
              )}
              {!preview && (
                <button onClick={() => window.print()}>
                  <Printer size={15} />
                  Print / PDF
                </button>
              )}
            </div>
          </div>
          <div className="sc-bar no-print">
            <div className="sc-tabs">
              {!final && !preview && (
                <button
                  aria-pressed={step >= 0}
                  onClick={() => guide(step >= 0 ? -1 : 0)}
                >
                  {step >= 0 ? "Close tour" : "Start tour"}
                </button>
              )}
              {views.slice(0, final || preview ? 2 : 4).map((t) => (
                <button
                  key={t}
                  aria-pressed={view === t}
                  onClick={() => setView(t)}
                >
                  {t}
                </button>
              ))}
            </div>
            {!preview && (
              <details className="sc-options" key={week.id}>
                <summary>Schedule tools</summary>
                <div className="sc-actions">
                  {" "}
                  {!final && !preview && (
                    <div className="sc-actions">
                      <select
                        aria-label="Generation mode"
                        value={mode}
                        onChange={(e) => setMode(e.target.value)}
                      >
                        <option value="gaps">Fill gaps only</option>
                        <option value="full">Replace unlocked shifts</option>
                        <option value="days">Replace selected days</option>
                      </select>
                      {mode === "days" && (
                        <div className="sc-days">
                          {days.map((day, i) => (
                            <button
                              key={day}
                              aria-pressed={selected.includes(i + 1)}
                              onClick={() =>
                                setSelected((s) =>
                                  s.includes(i + 1)
                                    ? s.filter((n) => n !== i + 1)
                                    : [...s, i + 1],
                                )
                              }
                            >
                              {day}
                            </button>
                          ))}
                        </div>
                      )}
                      <label>
                        <input
                          type="checkbox"
                          checked={support}
                          onChange={(e) => setSupport(e.target.checked)}
                        />{" "}
                        Fill spare hours with support
                      </label>
                      <button
                        disabled={
                          busy ||
                          !current ||
                          (mode === "days" && !selected.length)
                        }
                        onClick={() => action("generate")}
                      >
                        <Sparkles size={15} />
                        Generate preview
                      </button>
                    </div>
                  )}
                  {!preview && versions.length > 0 && (
                    <select
                      disabled={busy}
                      aria-label="Compare with publication"
                      value={comparison?.version ?? ""}
                      onChange={(e) => {
                        const revision = Number(e.target.value);
                        if (!revision) {
                          setComparison(null);
                          return;
                        }
                        run(async () =>
                          setComparison(
                            (
                              await api.get<Week>(path + "/" + week.id, {
                                params: { revision },
                              })
                            ).data,
                          ),
                        );
                      }}
                    >
                      <option value="">Compare publication</option>
                      {versions.map((v) => (
                        <option key={v} value={v}>
                          Published v{v}
                        </option>
                      ))}
                    </select>
                  )}
                  {!practice && !revision && !preview && (
                    <button
                      disabled={busy}
                      title="Reload week"
                      onClick={() => {
                        if (leave()) run(() => open(week.id));
                      }}
                    >
                      <RefreshCcw size={15} /> Reload
                    </button>
                  )}
                  {!final && (
                    <>
                      {!practice &&
                        entries.length > 1 &&
                        !week.plan.shifts.length && (
                          <select
                            aria-label="Use week as template"
                            value=""
                            disabled={busy}
                            onChange={(e) => {
                              const [id, mode] = e.target.value.split("/");
                              if (
                                !id ||
                                !confirm(
                                  "Replace coverage? This week's requests stay. Copied shifts will be unlocked.",
                                )
                              )
                                return;
                              run(async () => {
                                const source = (
                                  await api.get<Week>(path + "/" + id)
                                ).data;
                                change(copyWeek(source, week, mode === "all"));
                                setEpoch((v) => v + 1);
                              });
                            }}
                          >
                            <option value="">Use week as template</option>
                            {entries
                              .filter((e) => e.id !== week.id)
                              .map((e) => (
                                <optgroup
                                  key={e.id}
                                  label={
                                    (e.week === dateAt(week.week, -7)
                                      ? "Prior week · "
                                      : "") +
                                    range(e.week) +
                                    " · " +
                                    e.status
                                  }
                                >
                                  <option value={e.id + "/coverage"}>
                                    Coverage only
                                  </option>
                                  <option value={e.id + "/all"}>
                                    Coverage and shifts
                                  </option>
                                </optgroup>
                              ))}
                          </select>
                        )}

                      <button
                        disabled={
                          busy || !week.plan.shifts.some((a) => !a.locked)
                        }
                        onClick={() => {
                          if (
                            !confirm(
                              "Remove all unlocked assignments? Locked shifts, coverage and requests stay. You can undo this change.",
                            )
                          )
                            return;
                          change({
                            ...week.plan,
                            shifts: week.plan.shifts.filter((a) => a.locked),
                          });
                          setEpoch((v) => v + 1);
                        }}
                      >
                        Clear unlocked shifts
                      </button>
                    </>
                  )}
                </div>
              </details>
            )}
            {preview && (
              <div className="sc-actions">
                <button onClick={() => setPreview(null)}>Discard</button>
                <button
                  className="primary"
                  onClick={() => {
                    setFuture([]);
                    setHistory((h) => [...h, week.plan]);
                    setWeek({ ...week, plan: preview.plan });
                    setChecked(preview);
                    setPreview(null);
                    setEpoch((v) => v + 1);
                  }}
                >
                  Apply to draft
                </button>
              </div>
            )}
          </div>
          {preview ? (
            <Comparison
              before={checked?.plan === week.plan ? checked : week}
              after={preview}
            />
          ) : (
            !final && <Capacity week={week} />
          )}
          {!preview && comparison && current && (
            <Comparison before={comparison} after={current} />
          )}
          {step >= 0 && !preview && !final && (
            <div className="sc-tour no-print">
              <div>
                <b>
                  {step + 1} / {tourSteps.length} · {tourSteps[step][1]}
                </b>
                <p>{tourSteps[step][2]}</p>
              </div>
              <div className="sc-actions">
                <button disabled={!step} onClick={() => guide(step - 1)}>
                  Back
                </button>
                <button
                  onClick={() =>
                    guide(step === tourSteps.length - 1 ? -1 : step + 1)
                  }
                >
                  {step === tourSteps.length - 1 ? "Finish tour" : "Next step"}
                </button>
              </div>
            </div>
          )}
          {!stats ? (
            <div className="sc-metrics no-print">
              <div role="status">
                {reviewError ? "Review unavailable" : "Updating coverage…"}
                <b>—</b>
              </div>
            </div>
          ) : (
            <div className="sc-metrics no-print">
              <div>
                Required positions
                <b>
                  {stats.covered} / {stats.required}
                </b>
              </div>
              <div>
                Open positions
                <b className={stats.missing ? "attention" : ""}>
                  {stats.missing}
                </b>
              </div>
              <div>
                At target
                <b>
                  {stats.at} / {stats.count}
                </b>
              </div>
              <div>
                Hours to assign<b>{stats.remaining}h</b>
              </div>
              <div>
                Under / over target
                <b>
                  {stats.under} / {stats.over}
                </b>
              </div>
            </div>
          )}
          {reviewError && <p role="alert">{reviewError}</p>}
          <details
            ref={checks}
            className="sc-checks no-print"
            key={preview ? "preview" : "draft"}
          >
            <summary>
              {!visible.priorNeeds.length && "Prior Sunday unknown · "}
              {current
                ? (blocking.length
                    ? blocking.length + " blocking"
                    : "No blockers") +
                  " · " +
                  (exceptions.length
                    ? exceptions.length + " " + exceptionLabel + " · "
                    : "") +
                  warnings.length +
                  " advisories"
                : reviewError
                  ? "Review unavailable"
                  : "Checking changes…"}{" "}
              · Schedule checks
            </summary>
            {!visible.priorNeeds.length && (
              <p>
                No published prior week. Check Sunday and consecutive workdays
                manually.
              </p>
            )}
            {current && (
              <p>
                {blocking.length
                  ? "Resolve the items below before publishing."
                  : final
                    ? "Published copy"
                    : exceptions.length
                      ? "All blockers resolved. Confirm exceptions when finalizing."
                      : "Ready to finalize. Review any advisories first."}
              </p>
            )}
            {[...blocking, ...exceptions, ...warnings].map((i, k) => (
              <div
                className={
                  i.overrideKey ? "sc-exception" : i.blocking ? "sc-block" : ""
                }
                key={k}
              >
                {i.blocking && !i.overrideKey && <b>Required · </b>}
                {!i.blocking && !i.overrideKey && <b>Advisory · </b>}
                {!preview && !final && !!i.missing && (
                  <button onClick={() => jump(i, "find")}>Find crew</button>
                )}
                {!preview && !final && !!i.hoursDelta && (
                  <button onClick={() => jump(i, "hours")}>
                    Review target
                  </button>
                )}
                {i.overrideKey && (
                  <b>{final ? "Accepted" : "Needs approval"} · </b>
                )}
                {(i.slot || i.employee) && (
                  <button onClick={() => jump(i)}>
                    {i.slot ? "Show shift" : "Show employee"}
                  </button>
                )}{" "}
                {i.message.replace(
                  /\b((?:Mon|Tue|Wed|Thu|Fri|Sat|Sun) )HAINES\b/g,
                  "$1GSO support",
                )}
              </div>
            ))}
          </details>
          <div className="no-print">
            {view === "Board" && (
              <Board
                key={epoch}
                week={visible}
                checks={current}
                change={change}
                readOnly={!!preview || final}
              />
            )}
            {view === "Review" && <Matrix week={visible} />}
            {view === "Coverage" && <Coverage week={week} change={change} />}
            {view === "Requests" && <Requests week={week} change={change} />}
          </div>
          <div className="sc-paper">
            <h3>{practice ? "PRACTICE · " : ""}KMCO GSO schedule</h3>
            {(!final || preview) && <strong>Draft · pending review</strong>}
            <Board week={visible} change={() => {}} readOnly />
            <div className="sc-page">
              <h3>
                {practice ? "PRACTICE · " : ""}Individual review ·{" "}
                {range(week.week)}
              </h3>
              <Matrix week={visible} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
