import { useState } from "react";
import { api } from "@/lib/api";
import {
  days,
  nameOf,
  type Employee,
  type Nest,
  type Pref,
} from "@/lib/scheduling";
import { ArrowUp, ArrowDown, GripVertical, Plus } from "lucide-react";
import axios from "axios";

export function message(e: unknown): string {
  if (axios.isAxiosError(e))
    return e.response?.status === 401
      ? "Session expired. Sign in again."
      : e.response?.data?.error || "Could not reach the API. Try again.";
  return e instanceof Error ? e.message : "Could not save.";
}
export function DayPicker({
  selected,
  onChange,
}: {
  selected: number[];
  onChange: (a: number[]) => void;
}) {
  return (
    <div className="sc-days">
      {days.map((day, i) => (
        <button
          type="button"
          key={day}
          aria-pressed={selected.includes(i + 1)}
          onClick={() =>
            onChange(
              selected.includes(i + 1)
                ? selected.filter((n) => n !== i + 1)
                : [...selected, i + 1],
            )
          }
        >
          {day}
        </button>
      ))}
    </div>
  );
}
const base = "/api/admin/";
export default function Directory({
  team,
  people,
  sites,
  reload,
}: {
  team: boolean;
  people: Employee[];
  sites: Nest[];
  reload: () => Promise<void>;
}) {
  const [edit, setEdit] = useState<number | null>(null);
  const [prefs, setPrefs] = useState<Pref[]>([]);
  const [off, setOff] = useState<number[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [drag, setDrag] = useState<number | null>(null);
  const person = people.find((e) => e.id === edit),
    site = sites.find((n) => n.id === edit);
  async function run(fn: () => Promise<void>) {
    setError("");
    setBusy(true);
    try {
      await fn();
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }
  async function open(id: number) {
    await run(async () => {
      const p = people.find((e) => e.id === id);
      setPrefs(
        team && id
          ? (await api.get(base + "employees/" + id + "/nests")).data
          : [],
      );
      setOff(p?.preferredDaysOff ?? []);
      setEdit(id);
    });
  }
  async function order(from: number, to: number) {
    if (from === to || to < 0 || to >= sites.length || busy) return;
    const ids = sites.map((n) => n.id);
    ids.splice(to, 0, ...ids.splice(from, 1));
    await run(async () => {
      await api.put(base + "nests/order", { ids });
      await reload();
    });
  }
  function save(form: HTMLFormElement) {
    const f = new FormData(form);
    const value = (k: string) => String(f.get(k) ?? "").trim();
    const data = team
      ? {
          firstName: value("first"),
          lastName: value("last"),
          generalArea: value("area"),
          role: value("role"),
          preferredShift: value("shift"),
          preferredDaysOff: off,
          weeklyHours: Number(value("hours")),
          willingBothWeekendDays: f.has("weekend"),
          isTraining: f.has("training"),
          notes: value("notes"),
        }
      : { name: value("name"), color: value("color") };
    const url = base + (team ? "employees" : "nests");
    run(async () => {
      let id = edit;
      if (id)
        await api.patch(url + "/" + id, { ...data, active: f.has("active") });
      else {
        id = (await api.post(url, data)).data.id as number;
        setEdit(id);
      }
      if (team) {
        const choices = sites.flatMap((n) => {
          const rank = value("nest" + n.id);
          return rank
            ? [
                {
                  nestId: n.id,
                  eligible: rank !== "no",
                  preference: rank === "no" ? 3 : Number(rank),
                },
              ]
            : [];
        });
        try {
          await api.put(url + "/" + id + "/nests", choices);
        } catch (e) {
          throw Error(
            "Employee saved. Eligibility was not saved. Retry here. " +
              message(e),
          );
        }
      }
      await reload();
      setEdit(null);
    });
  }
  return (
    <div className="sc-panel">
      {error && <p role="alert">{error}</p>}
      {edit === null ? (
        <>
          <div className="sc-bar">
            <h2>
              {team ? "Employees" : "Nests"} ·{" "}
              {team ? people.length : sites.length}
            </h2>
            <button className="primary" disabled={busy} onClick={() => open(0)}>
              <Plus size={16} />
              Add {team ? "employee" : "nest"}
            </button>
          </div>
          <p className="hint">
            {team
              ? "Set nest eligibility for each employee. Unconfirmed locations are excluded from generation."
              : "Drag a row or use the arrows to set the order on the weekly board."}
          </p>
          {team
            ? people.map((e) => (
                <div key={e.id} className="sc-line">
                  <b>{nameOf(e)}</b>
                  <span>
                    {e.role} · {e.weeklyHours}h ·{" "}
                    {e.preferredShift.toLowerCase()}
                    {e.active ? "" : " · Inactive"}
                  </span>
                  <button disabled={busy} onClick={() => open(e.id)}>
                    Edit
                  </button>
                </div>
              ))
            : sites.map((n, i) => (
                <div
                  className="sc-line"
                  key={n.id}
                  draggable={!busy}
                  onDragStart={() => setDrag(i)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (drag !== null) order(drag, i);
                  }}
                  onDragEnd={() => setDrag(null)}
                >
                  <GripVertical size={16} />
                  <i style={{ background: n.color }} />
                  <b>{n.name}</b>
                  {!n.active && "Inactive"}
                  <button
                    aria-label={"Move " + n.name + " up"}
                    disabled={busy || !i}
                    onClick={() => order(i, i - 1)}
                  >
                    <ArrowUp size={15} />
                  </button>
                  <button
                    aria-label={"Move " + n.name + " down"}
                    disabled={busy || i === sites.length - 1}
                    onClick={() => order(i, i + 1)}
                  >
                    <ArrowDown size={15} />
                  </button>
                  <button disabled={busy} onClick={() => open(n.id)}>
                    Edit
                  </button>
                </div>
              ))}
        </>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            save(e.currentTarget);
          }}
        >
          <fieldset disabled={busy} className="sc-form">
            <h2>
              {edit ? "Edit" : "New"} {team ? "employee" : "nest"}
            </h2>
            {team ? (
              <>
                <div className="sc-fields">
                  <label>
                    First name
                    <input
                      name="first"
                      required
                      maxLength={100}
                      defaultValue={person?.firstName}
                    />
                  </label>
                  <label>
                    Last name
                    <input
                      required
                      name="last"
                      maxLength={100}
                      defaultValue={person?.lastName}
                    />
                  </label>
                  <label>
                    General area
                    <input
                      name="area"
                      maxLength={150}
                      defaultValue={person?.generalArea}
                    />
                  </label>
                  <label>
                    Role
                    <select name="role" defaultValue={person?.role}>
                      <option>T1</option>
                      <option>T2</option>
                    </select>
                  </label>
                  <label>
                    Shift preference
                    <select name="shift" defaultValue={person?.preferredShift}>
                      <option>ANY</option>
                      <option>OPEN</option>
                      <option>CLOSE</option>
                    </select>
                  </label>
                  <label>
                    Weekly hours
                    <input
                      type="number"
                      min={0}
                      max={56}
                      step={8}
                      required
                      name="hours"
                      defaultValue={person?.weeklyHours ?? 40}
                    />
                  </label>
                </div>
                Preferred days off
                <DayPicker selected={off} onChange={setOff} />
                <label>
                  <input
                    type="checkbox"
                    name="weekend"
                    defaultChecked={person?.willingBothWeekendDays}
                  />{" "}
                  Will work both weekend days
                </label>
                <label>
                  <input
                    type="checkbox"
                    name="training"
                    defaultChecked={person?.isTraining}
                  />{" "}
                  Training · shadow only
                </label>
                <h3>Eligibility & preference</h3>
                <div className="sc-fields">
                  {sites.map((n) => {
                    const p = prefs.find((v) => v.nestId === n.id);
                    return (
                      <label key={n.id}>
                        {n.name}
                        <select
                          name={"nest" + n.id}
                          defaultValue={
                            !p ? "" : p.eligible ? p.preference : "no"
                          }
                        >
                          <option value="">Unconfirmed</option>
                          <option value="no">Ineligible</option>
                          {[
                            "First choice",
                            "Preferred",
                            "Neutral",
                            "Less desirable",
                            "Last resort",
                          ].map((v, i) => (
                            <option key={v} value={i + 1}>
                              {i + 1} · {v}
                            </option>
                          ))}
                        </select>
                      </label>
                    );
                  })}
                </div>
                <label>
                  Private notes
                  <textarea name="notes" defaultValue={person?.notes} />
                </label>
              </>
            ) : (
              <>
                <label>
                  Name
                  <input
                    name="name"
                    maxLength={100}
                    required
                    defaultValue={site?.name}
                  />
                </label>
                <label>
                  Board color
                  <input
                    type="color"
                    name="color"
                    defaultValue={site?.color ?? "#9dd9fa"}
                  />
                </label>
              </>
            )}
            {!!edit && (
              <label>
                <input
                  type="checkbox"
                  name="active"
                  defaultChecked={(team ? person : site)?.active ?? true}
                />{" "}
                Active
              </label>
            )}
            <div className="sc-actions">
              <button className="primary">
                Save {team ? "employee" : "nest"}
              </button>
              <button type="button" onClick={() => setEdit(null)}>
                Cancel
              </button>
            </div>
          </fieldset>
        </form>
      )}
    </div>
  );
}
