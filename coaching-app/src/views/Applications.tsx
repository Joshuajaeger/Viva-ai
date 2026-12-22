import { useState, type FormEvent } from "react";
import { dueDate, effortsIn, toCsv } from "../domain/rav";
import { download } from "../download";
import { formatDate, today, useL, type L } from "../i18n";
import { applicationSchema, methods, statuses, type Application, type Method, type Status } from "../schema";
import { newId, update, useData } from "../store";
import { Area, Field, Page, Select } from "../components/ui";

export const statusNames = (L: L): Record<Status, string> => ({
  saved: L("Gemerkt", "Saved"), applied: L("Beworben", "Applied"), interview: L("Gespräch", "Interview"), offer: L("Zusage", "Offer"), rejected: L("Absage", "Rejected"),
});
const methodNames = (L: L): Record<Method, string> => ({
  online: L("Elektronisch", "Online"), written: L("Schriftlich", "By post"), phone: L("Telefonisch", "By phone"), personal: L("Persönlich", "In person"),
});

const save = (app: Application) =>
  update((d) => ({
    ...d,
    applications: d.applications.some((a) => a.id === app.id) ? d.applications.map((a) => (a.id === app.id ? app : a)) : [app, ...d.applications],
  }));

/** Moving a job out of "saved" records today as the send date. */
const move = (app: Application, status: Status) => save({ ...app, status, date: app.date || (status === "saved" ? "" : today()) });

export function Board({ applications, onEdit }: { applications: Application[]; onEdit?: (a: Application) => void }) {
  const L = useL();
  const names = statusNames(L);
  return (
    <div className="board">
      {statuses.map((status) => {
        const list = applications.filter((a) => a.status === status);
        return (
          <section key={status} className={`col s-${status}`}>
            <h2>{names[status]} <span className="mute">{list.length}</span></h2>
            {list.map((a) => (
              <article key={a.id} className="card">
                <b>{a.role}</b>
                <span>{[a.company, a.location, a.workload].filter(Boolean).join(", ")}</span>
                <small>
                  {a.status === "saved" && a.deadline ? `${L("Frist", "Deadline")} ${formatDate(a.deadline)}` : a.date ? `${L("Gesendet", "Sent")} ${formatDate(a.date)}` : ""}
                </small>
                <select aria-label={`${L("Status von", "Status of")} ${a.role}`} value={a.status} onChange={(e) => move(a, e.target.value as Status)}>
                  {statuses.map((s) => <option key={s} value={s}>{names[s]}</option>)}
                </select>
                {onEdit && <button className="link" onClick={() => onEdit(a)}>{L("Bearbeiten", "Edit")}<span className="sr"> {a.role}</span></button>}
              </article>
            ))}
          </section>
        );
      })}
    </div>
  );
}

function Form({ initial, onClose }: { initial: Application; onClose: () => void }) {
  const L = useL();
  const [a, setA] = useState(initial);
  const field = (key: keyof Application, label: string, type = "text", required = false) => (
    <Field label={label} type={type} required={required} value={a[key]} onChange={(v) => setA({ ...a, [key]: v })} />
  );
  const submit = (e: FormEvent) => {
    e.preventDefault();
    save({ ...a, date: a.date || (a.status === "saved" ? "" : today()) });
    onClose();
  };
  const remove = () => {
    if (!confirm(L("Bewerbung löschen?", "Delete this application?"))) return;
    update((d) => {
      const { [a.id]: _letter, ...letters } = d.letters;
      return { ...d, letters, applications: d.applications.filter((x) => x.id !== a.id) };
    });
    onClose();
  };
  return (
    <form className="panel no-print" onSubmit={submit} aria-label={L("Bewerbung", "Application")}>
      <div className="grid">
        {field("role", L("Funktion", "Role"), "text", true)}
        {field("company", L("Firma", "Company"), "text", true)}
        {field("location", L("Ort", "Location"))}
        {field("workload", L("Pensum", "Workload"))}
        {field("contact", L("Kontaktperson", "Contact person"))}
        {field("url", L("Link zum Inserat", "Link to the job ad"), "url")}
        <Select label="Status" value={a.status} onChange={(status) => setA({ ...a, status })} options={statuses.map((s) => [s, statusNames(L)[s]] as const)} />
        <Select label={L("Art der Bewerbung", "How you applied")} value={a.method} onChange={(method) => setA({ ...a, method })} options={methods.map((m) => [m, methodNames(L)[m]] as const)} />
        {field("date", L("Gesendet am", "Sent on"), "date")}
        {field("deadline", L("Frist", "Deadline"), "date")}
        <Area label={L("Notizen", "Notes")} value={a.notes} onChange={(notes) => setA({ ...a, notes })} />
      </div>
      {/^https?:\/\//i.test(a.url) && <p><a href={a.url} target="_blank" rel="noopener noreferrer">{L("Inserat öffnen", "Open job ad")}</a></p>}
      <div className="row">
        <button className="primary" type="submit">{L("Speichern", "Save")}</button>
        <button type="button" onClick={onClose}>{L("Abbrechen", "Cancel")}</button>
        {initial.role && <button type="button" className="link" onClick={remove}>{L("Löschen", "Delete")}</button>}
      </div>
    </form>
  );
}

function Record() {
  const L = useL();
  const data = useData();
  const [month, setMonth] = useState(today().slice(0, 7));
  const list = effortsIn(data.applications, month);
  const head = [L("Datum", "Date"), L("Firma, Ort", "Company, town"), L("Kontakt", "Contact"), L("Funktion", "Role"), L("Pensum", "Workload"), L("Art", "Method"), L("Ergebnis", "Result")];
  const rows = list.map((a) => [formatDate(a.date), [a.company, a.location].filter(Boolean).join(", "), a.contact, a.role, a.workload, methodNames(L)[a.method], statusNames(L)[a.status]]);
  return (
    <section className="record" aria-labelledby="record">
      <h2 id="record">{L("Nachweis der Arbeitsbemühungen", "Record of job-search efforts")}</h2>
      {data.cv.firstName && <p>{data.cv.firstName} {data.cv.lastName}</p>}
      <div className="grid no-print">
        <Field label={L("Monat", "Month")} type="month" value={month} onChange={(v) => v && setMonth(v)} />
        <Field label={L("Vereinbarte Anzahl pro Monat", "Agreed number per month")} type="number" min={0} max={60} value={String(data.settings.monthlyTarget)}
          onChange={(v) => update((d) => ({ ...d, settings: { ...d.settings, monthlyTarget: Math.max(0, Math.min(60, Math.trunc(Number(v) || 0))) } }))} />
      </div>
      <p>{formatDate(month)}: {list.length} / {data.settings.monthlyTarget}. {L("Einreichen bis", "Due by")} {formatDate(dueDate(month))}.</p>
      {list.length > 0 && (
        <div className="scroll" tabIndex={0} role="region" aria-label={L("Tabelle der Bewerbungen", "Table of applications")}>
          <table>
            <thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
            <tbody>{rows.map((r, i) => <tr key={list[i]!.id}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
          </table>
        </div>
      )}
      <div className="row no-print">
        <button onClick={() => window.print()} disabled={!list.length}>{L("Als PDF speichern", "Save as PDF")}</button>
        <button onClick={() => download(`arbeitsbemuehungen-${month}.csv`, toCsv([head, ...rows]), "text/csv")} disabled={!list.length}>CSV</button>
      </div>
      <p className="mute no-print">{L("Diese Übersicht ersetzt das Formular 716.007 nicht. Klären Sie mit Ihrer RAV-Beratung, ob sie so akzeptiert wird, oder übertragen Sie die Angaben ins Job-Room.", "This overview does not replace form 716.007. Ask your RAV adviser whether it is accepted, or copy the entries into Job-Room.")}</p>
    </section>
  );
}

export function Applications() {
  const L = useL();
  const data = useData();
  const [editing, setEditing] = useState<Application | null>(null);
  const create = () => setEditing(applicationSchema.parse({ id: newId() }));
  return (
    <Page title={L("Bewerbungen", "Applications")} intro={L("Von der gemerkten Stelle bis zur Zusage.", "From saved job to offer.")}
      actions={<button className="primary" onClick={create}>{L("Stelle erfassen", "Add a job")}</button>}>
      {editing && <Form key={editing.id} initial={editing} onClose={() => setEditing(null)} />}
      <div className="no-print"><Board applications={data.applications} onEdit={setEditing} /></div>
      <Record />
    </Page>
  );
}
