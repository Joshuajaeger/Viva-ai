import type { Cv, Job, TemplateId } from "../schema";

export type Section = "profile" | "competencies" | "experience" | "education" | "skills" | "hobbies";

export type Template = {
  name: [de: string, en: string];
  hint: [de: string, en: string];
  columns: 1 | 2;
  photo: boolean;
  swissFields: boolean;
  sections: Section[];
  maxBullets: { recent: number; older: number };
};

export const templates: Record<TemplateId, Template> = {
  ch_modern_two_column: {
    name: ["Schweiz modern, zwei Spalten", "Swiss modern, two columns"],
    hint: ["Für KMU und direkte Bewerbungen per E-Mail.", "For SMEs and applications sent by email."],
    columns: 2, photo: true, swissFields: true,
    sections: ["profile", "experience", "skills", "education", "hobbies"],
    maxBullets: { recent: 5, older: 2 },
  },
  ats_single_column_tech_finance: {
    name: ["Eine Spalte für Online-Portale", "One column for online portals"],
    hint: ["Für Konzerne mit Bewerbungssoftware: Technik, Finanzen, Pharma.", "For large employers with applicant software: tech, finance, pharma."],
    columns: 1, photo: true, swissFields: true,
    sections: ["profile", "skills", "experience", "education", "hobbies"],
    maxBullets: { recent: 5, older: 2 },
  },
  executive_impact_brief: {
    name: ["Führungsprofil", "Executive brief"],
    hint: ["Für Leitungsrollen: Verantwortung und Ergebnisse zuerst.", "For leadership roles: scope and results first."],
    columns: 1, photo: true, swissFields: true,
    sections: ["profile", "competencies", "experience", "education", "skills"],
    maxBullets: { recent: 5, older: 1 },
  },
  international_global_clean: {
    name: ["International (UK/US)", "International (UK/US)"],
    hint: ["Ohne Foto und ohne persönliche Angaben.", "No photo and no personal details."],
    columns: 1, photo: false, swissFields: false,
    sections: ["profile", "experience", "skills", "education"],
    maxBullets: { recent: 5, older: 2 },
  },
  career_pivot_hybrid: {
    name: ["Neuorientierung", "Career change"],
    hint: ["Übertragbare Kompetenzen und Weiterbildung vor dem Werdegang.", "Transferable skills and retraining before history."],
    columns: 1, photo: true, swissFields: true,
    sections: ["profile", "competencies", "skills", "education", "experience", "hobbies"],
    maxBullets: { recent: 4, older: 2 },
  },
  early_career_one_pager: {
    name: ["Berufseinstieg, eine Seite", "Early career, one page"],
    hint: ["Unter fünf Jahren Erfahrung: Ausbildung zuerst.", "Under five years of experience: education first."],
    columns: 1, photo: true, swissFields: true,
    sections: ["profile", "education", "experience", "skills", "hobbies"],
    maxBullets: { recent: 4, older: 2 },
  },
};

export const lines = (value: string) => value.split("\n").map((l) => l.replace(/^\s*[-•*]\s*/, "").trim()).filter(Boolean);

/** DOM id of the editor field a suggestion belongs to. */
export const fieldId = (key: string, item?: string) => (item ? `cv-${item}-${key}` : `cv-${key}`);

export type Finding = {
  id: string;
  /** Editor field to open, if there is one. */
  field?: string;
  /** The exact bullet the suggestion is about. */
  quote?: string;
  de: string;
  en: string;
};

const filler = /\b(spearheaded|assisted with|responsible for|helped with|mithilfe|verantwortlich für|zuständig für)\b/i;
const basicSchool = /\b(primarschule|volksschule|hauptschule|sekundarschule|realschule|primary school|middle school|high school)\b/i;
const longBullet = 180;
const gapMonths = 6;

const monthIndex = (iso: string) => {
  const m = /^(\d{4})-(\d{2})/.exec(iso);
  return m ? Number(m[1]) * 12 + Number(m[2]) - 1 : null;
};

/** Roles that began at least six full months after every earlier role had ended. */
export function gaps(jobs: Job[], now: Date): { before: Job; months: number }[] {
  const dated = jobs
    .flatMap((job) => {
      const from = monthIndex(job.from);
      const to = job.to ? monthIndex(job.to) : now.getFullYear() * 12 + now.getMonth();
      return from === null || to === null ? [] : [{ job, from, to }];
    })
    .sort((a, b) => a.from - b.from);
  const out: { before: Job; months: number }[] = [];
  let end = dated[0]?.to ?? 0;
  for (const { job, from, to } of dated) {
    const months = from - end - 1;
    if (months >= gapMonths) out.push({ before: job, months });
    end = Math.max(end, to);
  }
  return out;
}

const isOld = (job: Job, now: Date) => {
  const year = Number(job.to.slice(0, 4));
  return !!year && now.getFullYear() - year >= 10;
};

/** Deterministic checks based on common Swiss CV conventions. Never invents content. */
export function checkCv(cv: Cv, now = new Date()): Finding[] {
  const t = templates[cv.template];
  const out: Finding[] = [];
  const add = (id: string, field: string | undefined, de: string, en: string, quote?: string) =>
    out.push({ id: quote ? `${id}:${quote.slice(0, 120)}` : id, field, quote, de, en });

  if (!cv.headline.trim()) add("headline", fieldId("headline"), "Setzen Sie Ihre Zielfunktion als Titel unter den Namen.", "Put your target role as a headline under your name.");
  const missing = (["email", "phone", "city"] as const).find((k) => !cv[k].trim());
  if (missing) add("contact", fieldId(missing), "E-Mail, Telefon und Wohnort gehören in den Kopf.", "Email, phone and town belong in the header.");
  if (t.swissFields && !cv.permit.trim() && !/schweiz|swiss|^ch$/i.test(cv.nationality)) add("permit", fieldId("permit"), "Nennen Sie Nationalität oder Arbeitsbewilligung.", "State your nationality or work permit.");
  if (!t.photo && (cv.nationality.trim() || cv.photo)) add("intl", undefined, "Diese Vorlage lässt Foto und Nationalität weg.", "This template leaves out your photo and nationality.");
  if (!cv.profile.trim()) add("profile", fieldId("profile"), "Ergänzen Sie ein Kurzprofil mit drei bis vier Zeilen.", "Add a profile of three to four lines.");
  else if (cv.profile.length > 450) add("profile-long", fieldId("profile"), "Das Kurzprofil ist lang. Kürzen Sie auf etwa vier Zeilen.", "The profile is long. Cut it to about four lines.");

  const all = cv.jobs.flatMap((j) => lines(j.bullets));
  const stops = all.filter((b) => b.endsWith(".")).length;
  const mixedStops = stops > 0 && stops < all.length;
  const breaks = gaps(cv.jobs, now);

  for (const job of cv.jobs) {
    const field = fieldId("bullets", job.id);
    const bullets = lines(job.bullets);
    const max = isOld(job, now) ? t.maxBullets.older : t.maxBullets.recent;
    const gap = breaks.find((g) => g.before === job);
    if (gap) add(`gap-${job.id}`, fieldId("from", job.id), `Vor dieser Stelle liegen ${gap.months} Monate ohne Eintrag. Benennen Sie die Zeit, zum Beispiel als Weiterbildung oder Familienzeit.`, `There are ${gap.months} months without an entry before this role. Name that time, for example as training or family care.`);
    if (bullets.length > max) add(`bullets-${job.id}`, field, `${bullets.length} Punkte, empfohlen sind höchstens ${max}. Behalten Sie die stärksten.`, `${bullets.length} bullets, aim for at most ${max}. Keep the strongest.`);

    for (const b of new Set(bullets)) {
      const phrase = filler.exec(b)?.[0];
      if (phrase) add(`filler-${job.id}`, field, `«${phrase}» beschreibt eine Aufgabe. Schreiben Sie, was Sie getan und erreicht haben.`, `"${phrase}" describes a duty. Write what you did and achieved.`, b);
      if (b.length > longBullet) add(`long-${job.id}`, field, "Dieser Punkt ist lang. Kürzen Sie ihn auf höchstens zwei Zeilen.", "This bullet is long. Cut it to two lines at most.", b);
    }
    // One example per role is enough to act on, and duties are already flagged above.
    const plain = bullets.filter((b) => !/\d/.test(b));
    const example = plain.find((b) => !filler.test(b));
    if (example && plain.length / bullets.length > 0.6) add(`quantify-${job.id}`, field, "Belegen Sie das, wo Sie es können: Wie viele, wie oft, mit welchem Ergebnis?", "Back this up where you can: how many, how often, with what result?", example);
    if (mixedStops) {
      const b = bullets.find((x) => x.endsWith("."));
      if (b) add(`punctuation-${job.id}`, field, "Punkt am Zeilenende uneinheitlich: überall weglassen wirkt ruhiger.", "Full stops are inconsistent: leaving them all out looks calmer.", b);
    }
  }

  const school = cv.education.length > 1 ? cv.education.find((e) => basicSchool.test(`${e.title} ${e.school}`)) : undefined;
  if (school) add(`school-${school.id}`, fieldId("title", school.id), "Die obligatorische Schule können Sie weglassen, sobald ein höherer Abschluss dasteht.", "You can leave out compulsory school once a higher qualification is listed.");
  if (t.swissFields && cv.languages.length === 0) add("languages", fieldId("add-language"), "Führen Sie Sprachen mit Niveau (A1 bis C2) auf.", "List languages with their level (A1 to C2).");
  return out;
}
