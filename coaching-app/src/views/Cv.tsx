import { useState, type ReactNode } from "react";
import { checkCv, lines, templates, type Section } from "../domain/cv";
import { formatDate, useL, type L } from "../i18n";
import { cefr, templateIds, type Cv, type Job } from "../schema";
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

function Editor({ cv }: { cv: Cv }) {
  const L = useL();
  const t = templates[cv.template];
  const [photoError, setPhotoError] = useState(false);
  const text = (key: "firstName" | "lastName" | "headline" | "email" | "phone" | "city" | "linkedin" | "permit" | "nationality", label: string, type = "text") => (
    <Field label={label} type={type} value={cv[key]} onChange={(v) => set({ [key]: v })} />
  );
  return (
    <div className="editor no-print">
      <h2>{L("Vorlage", "Template")}</h2>
      <Select label={L("Vorlage wählen", "Choose a template")} value={cv.template} onChange={(template) => set({ template })}
        options={templateIds.map((id) => [id, L(...templates[id].name)] as const)} />
      <p className="mute">{L(...t.hint)}</p>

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
      <Area label={L("Kurzprofil", "Profile summary")} value={cv.profile} hint={L("Drei bis vier Zeilen: Erfahrung, Stärke, Beleg.", "Three to four lines: experience, strength, proof.")} onChange={(profile) => set({ profile })} />
      {t.sections.includes("competencies") && <Area label={L("Kernkompetenzen", "Core competencies")} value={cv.competencies} onChange={(competencies) => set({ competencies })} />}

      <h2>{L("Berufserfahrung", "Experience")}</h2>
      {cv.jobs.map((job) => (
        <fieldset key={job.id} className="item">
          <legend>{job.title || L("Neue Stelle", "New role")}</legend>
          <div className="grid">
            <Field label={L("Funktion", "Role")} value={job.title} onChange={(title) => patchItem("jobs", job.id, { title })} />
            <Field label={L("Firma und Ort", "Company and town")} value={job.company} onChange={(company) => patchItem("jobs", job.id, { company })} />
            <Field label={L("Von", "From")} type="month" value={job.from} onChange={(from) => patchItem("jobs", job.id, { from })} />
            <Field label={L("Bis (leer = heute)", "To (empty = today)")} type="month" value={job.to} onChange={(to) => patchItem("jobs", job.id, { to })} />
            <Area label={L("Kontext in einer Zeile", "One line of context")} rows={1} value={job.context} onChange={(context) => patchItem("jobs", job.id, { context })} />
            <Area label={L("Ergebnisse, eines pro Zeile", "Results, one per line")} value={job.bullets} onChange={(bullets) => patchItem("jobs", job.id, { bullets })} />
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
            <Field label={L("Abschluss", "Qualification")} value={e.title} onChange={(title) => patchItem("education", e.id, { title })} />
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
      <button onClick={() => addItem("languages", { id: newId(), name: "", level: "B2" })}>{L("Sprache hinzufügen", "Add language")}</button>
      <Area label={L("Kenntnisse und Werkzeuge", "Skills and tools")} value={cv.skills} onChange={(skills) => set({ skills })} />
      <Area label={L("Engagement und Interessen", "Volunteering and interests")} value={cv.hobbies} onChange={(hobbies) => set({ hobbies })} />
    </div>
  );
}

const period = (L: L, j: Job) => (j.from ? `${formatDate(j.from)} – ${j.to ? formatDate(j.to) : L("heute", "today")}` : "");

function Sheet({ cv }: { cv: Cv }) {
  const L = useL();
  const t = templates[cv.template];
  const block = (title: string, body: ReactNode, show: unknown) => (show ? <section><h3>{title}</h3>{body}</section> : null);
  const sections: Record<Section, ReactNode> = {
    profile: block(L("Profil", "Profile"), <p className="pre">{cv.profile}</p>, cv.profile),
    competencies: block(L("Kernkompetenzen", "Core competencies"), <p className="pre">{cv.competencies}</p>, cv.competencies),
    experience: block(L("Berufserfahrung", "Experience"), cv.jobs.map((j) => (
      <article key={j.id}>
        <div className="between"><b>{j.title}</b><span>{period(L, j)}</span></div>
        <div>{j.company}</div>
        {j.context && <div className="mute">{j.context}</div>}
        <ul>{lines(j.bullets).map((b, i) => <li key={i}>{b}</li>)}</ul>
      </article>
    )), cv.jobs.length),
    education: block(L("Ausbildung", "Education"), cv.education.map((e) => (
      <article key={e.id}><div className="between"><b>{e.title}</b><span>{e.year}</span></div><div>{e.school}</div></article>
    )), cv.education.length),
    skills: block(L("Sprachen und Kenntnisse", "Languages and skills"), (
      <>
        {cv.languages.map((l) => <div key={l.id}>{l.name}: {l.level === "native" ? L("Muttersprache", "native") : l.level}</div>)}
        <p className="pre">{cv.skills}</p>
      </>
    ), cv.languages.length || cv.skills),
    hobbies: block(L("Engagement und Interessen", "Volunteering and interests"), <p className="pre">{cv.hobbies}</p>, cv.hobbies),
  };
  const contact = [cv.city, cv.phone, cv.email, cv.linkedin, t.swissFields && cv.nationality, t.swissFields && cv.permit && `${L("Bewilligung", "Permit")} ${cv.permit}`].filter(Boolean);
  const head = (
    <header className="sheet-head">
      <div>
        <p className="name">{cv.firstName} {cv.lastName.toLocaleUpperCase("de-CH")}</p>
        {cv.headline && <p className="headline">{cv.headline}</p>}
        <ul className="contact">{contact.map((c, i) => <li key={i}>{c}</li>)}</ul>
      </div>
      {t.photo && cv.photo && <img src={cv.photo} alt={L("Bewerbungsfoto", "Application photo")} />}
    </header>
  );
  const side: Section[] = ["skills", "education", "hobbies"];
  return (
    <div className={`sheet t-${cv.template}`} role="region" aria-label={L("Vorschau Lebenslauf", "CV preview")}>
      {head}
      {t.columns === 2 ? (
        <div className="two">
          <div>{t.sections.filter((s) => side.includes(s)).map((s) => <div key={s}>{sections[s]}</div>)}</div>
          <div>{t.sections.filter((s) => !side.includes(s)).map((s) => <div key={s}>{sections[s]}</div>)}</div>
        </div>
      ) : (
        t.sections.map((s) => <div key={s}>{sections[s]}</div>)
      )}
    </div>
  );
}

export function CvView() {
  const L = useL();
  const cv = useData().cv;
  const findings = checkCv(cv);
  return (
    <Page title={L("Lebenslauf", "CV")} intro={L("Links schreiben, rechts sehen. «Als PDF speichern» öffnet den Druckdialog.", "Write on the left, see it on the right. Save as PDF opens the print dialog.")}
      actions={<>
        <button className="to-preview" onClick={() => document.querySelector(".sheet")?.scrollIntoView()}>{L("Zur Vorschau", "Go to preview")}</button>
        <button className="primary" onClick={() => window.print()}>{L("Als PDF speichern", "Save as PDF")}</button>
      </>}>
      <details className="checks no-print" open={findings.length > 0 && findings.length <= 4}>
        <summary>{findings.length ? L(`${findings.length} Hinweise zum Lebenslauf`, `${findings.length} suggestions for your CV`) : L("Keine offenen Hinweise", "No open suggestions")}</summary>
        <ul>{findings.map((f) => <li key={f.id}>{L(f.de, f.en)}</li>)}</ul>
      </details>
      <div className="split">
        <Editor cv={cv} />
        <Sheet cv={cv} />
      </div>
    </Page>
  );
}
