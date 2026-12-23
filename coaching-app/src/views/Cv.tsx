import { useState } from "react";
import { Paper, Sheet, TemplatePicker, markKey } from "../components/Sheet";
import { checkCv, fieldId, templates, type Finding } from "../domain/cv";
import { useL, type L } from "../i18n";
import { cefr, type Cv } from "../schema";
import { newId, update, useData } from "../store";
import { Area, Field, Page, Select } from "../components/ui";
import { readPhoto } from "../photo";

const set = (patch: Partial<Cv>) => update((d) => ({ ...d, cv: { ...d.cv, ...patch } }));

type ListKey = "jobs" | "education" | "languages";
function patchItem<K extends ListKey>(key: K, id: string, patch: Partial<Cv[K][number]>) {
  update((d) => ({ ...d, cv: { ...d.cv, [key]: d.cv[key].map((x) => (x.id === id ? { ...x, ...patch } : x)) } }));
}
const addItem = <K extends ListKey>(key: K, item: Cv[K][number]) => update((d) => ({ ...d, cv: { ...d.cv, [key]: [...d.cv[key], item] } }));
function removeItem(L: L, key: ListKey, id: string) {
  if (confirm(L("Eintrag löschen?", "Delete this entry?")))
    update((d) => ({ ...d, cv: { ...d.cv, [key]: d.cv[key].filter((x) => x.id !== id) } }));
}

const dismiss = (id: string) => update((d) => ({ ...d, cv: { ...d.cv, dismissed: [...d.cv.dismissed, id].slice(-200) } }));

function openField(id: string) {
  const el = document.getElementById(id);
  el?.scrollIntoView({ block: "center" });
  el?.focus({ preventScroll: true });
}

function Notes({ items }: { items: Finding[] }) {
  const L = useL();
  return (
    <ul className="notes">
      {items.map((f) => (
        <li key={f.id}>
          {f.quote && <q>{f.quote}</q>}
          <span>{L(f.de, f.en)}</span>
          <button className="link" onClick={() => dismiss(f.id)} aria-label={`${L("Passt so", "Keep as is")}: ${f.quote ?? L(f.de, f.en)}`}>{L("Passt so", "Keep as is")}</button>
        </li>
      ))}
    </ul>
  );
}

function Editor({ cv, findings }: { cv: Cv; findings: Finding[] }) {
  const L = useL();
  /** Stable id for the field plus the suggestions that belong to it. */
  const at = (key: string, item?: string) => {
    const id = fieldId(key, item);
    const items = findings.filter((f) => f.field === id);
    return { id, notes: items.length ? <Notes items={items} /> : undefined };
  };
  const t = templates[cv.template];
  const [photoError, setPhotoError] = useState(false);
  const text = (key: "firstName" | "lastName" | "headline" | "email" | "phone" | "city" | "linkedin" | "permit" | "nationality", label: string, type = "text") => (
    <Field {...at(key)} label={label} type={type} value={cv[key]} onChange={(v) => set({ [key]: v })} />
  );
  return (
    <div className="editor no-print">
      <h2>{L("Kopf", "Header")}</h2>
      <div className="grid">
        {text("firstName", L("Vorname", "First name"))}
        {text("lastName", L("Nachname", "Last name"))}
        {text("headline", L("Zielfunktion", "Target role"))}
        {text("email", L("E-Mail", "Email"), "email")}
        {text("phone", L("Telefon", "Phone"), "tel")}
        {text("city", L("PLZ und Ort", "Postcode and town"))}
        {text("linkedin", "LinkedIn")}
        {t.swissFields && text("nationality", L("Nationalität", "Nationality"))}
        {t.swissFields && text("permit", L("Arbeitsbewilligung (B, C, G)", "Work permit (B, C, G)"))}
      </div>
      {t.photo && (
        <div className="field">
          <label htmlFor="photo">{L("Foto (optional)", "Photo (optional)")}</label>
          <input id="photo" type="file" accept="image/jpeg,image/png,image/webp"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (!file) return;
              try { set({ photo: await readPhoto(file) }); setPhotoError(false); } catch { setPhotoError(true); }
            }} />
          {photoError && <p className="alert" role="alert">{L("Dieses Bild lässt sich nicht lesen. Versuchen Sie JPG oder PNG.", "This image cannot be read. Try JPG or PNG.")}</p>}
          {cv.photo && <button className="link" onClick={() => set({ photo: "" })}>{L("Foto entfernen", "Remove photo")}</button>}
        </div>
      )}

      <h2>{L("Profil", "Profile")}</h2>
      <Area {...at("profile")} label={L("Kurzprofil", "Profile summary")} value={cv.profile} hint={L("Drei bis vier Zeilen: Erfahrung, Stärke, Beleg.", "Three to four lines: experience, strength, proof.")} onChange={(profile) => set({ profile })} />
      {t.sections.includes("competencies") && <Area label={L("Kernkompetenzen", "Core competencies")} value={cv.competencies} hint={L("Eine pro Zeile.", "One per line.")} onChange={(competencies) => set({ competencies })} />}

      <h2>{L("Berufserfahrung", "Experience")}</h2>
      {cv.jobs.map((job) => (
        <fieldset key={job.id} className="item">
          <legend>{job.title || L("Neue Stelle", "New role")}</legend>
          <div className="grid">
            <Field label={L("Funktion", "Role")} value={job.title} onChange={(title) => patchItem("jobs", job.id, { title })} />
            <Field label={L("Firma und Ort", "Company and town")} value={job.company} onChange={(company) => patchItem("jobs", job.id, { company })} />
            <Field {...at("from", job.id)} label={L("Von", "From")} type="month" value={job.from} onChange={(from) => patchItem("jobs", job.id, { from })} />
            <Field label={L("Bis (leer = heute)", "To (empty = today)")} type="month" value={job.to} onChange={(to) => patchItem("jobs", job.id, { to })} />
            <Area label={L("Kontext in einer Zeile", "One line of context")} rows={1} value={job.context} onChange={(context) => patchItem("jobs", job.id, { context })} />
            <Area {...at("bullets", job.id)} label={L("Ergebnisse, eines pro Zeile", "Results, one per line")} value={job.bullets} onChange={(bullets) => patchItem("jobs", job.id, { bullets })} />
          </div>
          <button className="link" onClick={() => removeItem(L, "jobs", job.id)}>{L("Stelle entfernen", "Remove role")}</button>
        </fieldset>
      ))}
      <button onClick={() => addItem("jobs", { id: newId(), title: "", company: "", context: "", from: "", to: "", bullets: "" })}>{L("Stelle hinzufügen", "Add role")}</button>

      <h2>{L("Ausbildung", "Education")}</h2>
      {cv.education.map((e) => (
        <fieldset key={e.id} className="item">
          <legend>{e.title || L("Neue Ausbildung", "New qualification")}</legend>
          <div className="grid">
            <Field {...at("title", e.id)} label={L("Abschluss", "Qualification")} value={e.title} onChange={(title) => patchItem("education", e.id, { title })} />
            <Field label={L("Schule", "Institution")} value={e.school} onChange={(school) => patchItem("education", e.id, { school })} />
            <Field label={L("Jahr", "Year")} value={e.year} onChange={(year) => patchItem("education", e.id, { year })} />
          </div>
          <button className="link" onClick={() => removeItem(L, "education", e.id)}>{L("Ausbildung entfernen", "Remove qualification")}</button>
        </fieldset>
      ))}
      <button onClick={() => addItem("education", { id: newId(), title: "", school: "", year: "" })}>{L("Ausbildung hinzufügen", "Add qualification")}</button>

      <h2>{L("Sprachen und Kenntnisse", "Languages and skills")}</h2>
      {cv.languages.map((lang) => (
        <div key={lang.id} className="grid line">
          <Field label={L("Sprache", "Language")} value={lang.name} onChange={(name) => patchItem("languages", lang.id, { name })} />
          <Select label={L("Niveau", "Level")} value={lang.level} onChange={(level) => patchItem("languages", lang.id, { level })}
            options={cefr.map((c) => [c, c === "native" ? L("Muttersprache", "Native") : c] as const)} />
          <button className="link" onClick={() => removeItem(L, "languages", lang.id)}>{L("Entfernen", "Remove")}</button>
        </div>
      ))}
      <button id={fieldId("add-language")} onClick={() => addItem("languages", { id: newId(), name: "", level: "B2" })}>{L("Sprache hinzufügen", "Add language")}</button>
      {at("add-language").notes}
      <Area label={L("Kenntnisse und Werkzeuge", "Skills and tools")} value={cv.skills} onChange={(skills) => set({ skills })} />
      <Area label={L("Engagement und Interessen", "Volunteering and interests")} value={cv.hobbies} onChange={(hobbies) => set({ hobbies })} />
    </div>
  );
}

export function CvView() {
  const L = useL();
  const cv = useData().cv;
  const findings = checkCv(cv).filter((f) => !cv.dismissed.includes(f.id));
  const marks = new Set(findings.flatMap((f) => (f.field && f.quote ? [markKey(f.field, f.quote)] : [])));
  return (
    <Page title={L("Lebenslauf", "CV")} intro={L("Vorlage wählen, schreiben, als PDF speichern. Ihr Text bleibt beim Wechsel der Vorlage erhalten.", "Choose a template, write, save as PDF. Your text stays when you switch templates.")}
      actions={<>
        <button className="to-preview" onClick={() => document.querySelector(".preview")?.scrollIntoView()}>{L("Zur Vorschau", "Go to preview")}</button>
        <button className="primary" onClick={() => window.print()}>{L("Als PDF speichern", "Save as PDF")}</button>
      </>}>
      <TemplatePicker cv={cv} onChange={(template) => set({ template })} />
      <details className="checks no-print">
        <summary>{findings.length === 0 ? L("Keine offenen Hinweise", "No open suggestions") : findings.length === 1 ? L("1 Hinweis zum Lebenslauf", "1 suggestion for your CV") : L(`${findings.length} Hinweise zum Lebenslauf`, `${findings.length} suggestions for your CV`)}</summary>
        <ul>
          {findings.map((f) => (
            <li key={f.id}>
              {f.quote && <><q>{f.quote}</q> </>}
              {L(f.de, f.en)}{" "}
              {f.field && <button className="link" onClick={() => openField(f.field!)} aria-label={`${L("Zur Stelle", "Go there")}: ${f.quote ?? L(f.de, f.en)}`}>{L("Zur Stelle", "Go there")}</button>}
            </li>
          ))}
        </ul>
        {cv.dismissed.length > 0 && <button className="link" onClick={() => set({ dismissed: [] })}>{L("Ausgeblendete Hinweise wieder zeigen", "Show hidden suggestions again")}</button>}
      </details>
      <div className="split">
        <Editor cv={cv} findings={findings} />
        <div className="preview" role="region" aria-label={L("Vorschau Lebenslauf", "CV preview")} tabIndex={0}>
          {marks.size > 0 && <p className="legend no-print"><mark>{L("Markiert", "Marked")}</mark> {L("heisst: Dazu gibt es einen Hinweis. Im PDF fehlt die Markierung.", "means there is a suggestion. The PDF has no markings.")}</p>}
          <Paper><Sheet cv={cv} marks={marks} /></Paper>
        </div>
      </div>
    </Page>
  );
}
