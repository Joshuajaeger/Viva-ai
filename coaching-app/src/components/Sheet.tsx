import { useDeferredValue, useEffect, useRef, useState, type ReactNode } from "react";
import { demoData } from "../demo";
import { fieldId, lines, templates, type Section } from "../domain/cv";
import { formatDate, useL, type L } from "../i18n";
import { templateIds, type Cv, type Job, type TemplateId } from "../schema";

/** A4 width in CSS pixels. The sheet is always laid out at this size, so screen, thumbnail and PDF match. */
const A4 = 794;

export const markKey = (field: string, bullet: string) => `${field}\n${bullet}`;

const period = (L: L, j: Job) => (j.from ? `${formatDate(j.from)} – ${j.to ? formatDate(j.to) : L("heute", "today")}` : "");

export function Sheet({ cv, marks }: { cv: Cv; marks?: Set<string> }) {
  const L = useL();
  const t = templates[cv.template];
  const block = (key: Section, title: string, body: ReactNode, show: unknown) => (show ? <section key={key} className={`s-${key}`}><h3>{title}</h3><div>{body}</div></section> : null);
  const bullet = (job: Job, text: string) => (marks?.has(markKey(fieldId("bullets", job.id), text)) ? <mark>{text}</mark> : text);
  const sections: Record<Section, ReactNode> = {
    profile: block("profile", L("Profil", "Profile"), <p className="pre">{cv.profile}</p>, cv.profile),
    competencies: block("competencies", L("Kernkompetenzen", "Core competencies"), <ul>{lines(cv.competencies).map((c, i) => <li key={i}>{c}</li>)}</ul>, cv.competencies.trim()),
    experience: block("experience", L("Berufserfahrung", "Experience"), cv.jobs.map((j) => (
      <article key={j.id}>
        <div className="between"><b>{j.title}</b><span>{period(L, j)}</span></div>
        <div>{j.company}</div>
        {j.context && <div className="mute">{j.context}</div>}
        <ul>{lines(j.bullets).map((b, i) => <li key={i}>{bullet(j, b)}</li>)}</ul>
      </article>
    )), cv.jobs.length),
    education: block("education", L("Ausbildung", "Education"), cv.education.map((e) => (
      <article key={e.id}><div className="between"><b>{e.title}</b><span>{e.year}</span></div><div>{e.school}</div></article>
    )), cv.education.length),
    skills: block("skills", L("Sprachen und Kenntnisse", "Languages and skills"), (
      <>
        {cv.languages.map((l) => <div key={l.id}>{l.name}: {l.level === "native" ? L("Muttersprache", "native") : l.level}</div>)}
        <p className="pre">{cv.skills}</p>
      </>
    ), cv.languages.length || cv.skills),
    hobbies: block("hobbies", L("Engagement und Interessen", "Volunteering and interests"), <p className="pre">{cv.hobbies}</p>, cv.hobbies),
  };
  const items = [cv.city, cv.phone, cv.email, cv.linkedin, t.swissFields && cv.nationality, t.swissFields && cv.permit && `${L("Bewilligung", "Permit")} ${cv.permit}`].filter(Boolean);
  const contact = items.length > 0 && <ul className="contact">{items.map((c, i) => <li key={i}>{c}</li>)}</ul>;
  const photo = t.photo && cv.photo && <img src={cv.photo} alt={L("Bewerbungsfoto", "Application photo")} />;
  const title = (
    <>
      <p className="name">{cv.firstName} {cv.lastName.toLocaleUpperCase("de-CH")}</p>
      {cv.headline && <p className="headline">{cv.headline}</p>}
    </>
  );
  const side: Section[] = ["skills", "education", "hobbies"];
  return (
    <div className={`sheet t-${cv.template}`}>
      {t.columns === 2 ? (
        <>
          <header className="sheet-head">{title}</header>
          <aside>{photo}{contact}{t.sections.filter((s) => side.includes(s)).map((s) => sections[s])}</aside>
          <div className="body">{t.sections.filter((s) => !side.includes(s)).map((s) => sections[s])}</div>
        </>
      ) : (
        <>
          <header className="sheet-head"><div>{title}{contact}</div>{photo}</header>
          {t.sections.map((s) => sections[s])}
        </>
      )}
    </div>
  );
}

/** Scales the A4 sheet to the available width. Printing ignores the scale. */
export function Paper({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setZoom(entry!.contentRect.width / A4));
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);
  return <div ref={ref}><div className="paper" style={{ zoom }}>{children}</div></div>;
}

export function TemplatePicker({ cv, onChange }: { cv: Cv; onChange: (id: TemplateId) => void }) {
  const L = useL();
  // Thumbnails may lag behind while typing.
  const own = useDeferredValue(cv);
  const [example] = useState(() => demoData().cv);
  const shown = own.firstName || own.jobs.length ? own : example;
  return (
    <fieldset className="templates no-print">
      <legend>{L("Vorlage wählen", "Choose a template")}</legend>
      <div>
        {templateIds.map((id) => (
          <label key={id}>
            <input type="radio" name="template" checked={cv.template === id} onChange={() => onChange(id)}
              aria-label={L(...templates[id].name)} aria-describedby={`template-${id}`} />
            <div className="thumb" aria-hidden="true"><Paper><Sheet cv={{ ...shown, template: id }} /></Paper></div>
            <b>{L(...templates[id].name)}</b>
            <small id={`template-${id}`}>{L(...templates[id].hint)}</small>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
