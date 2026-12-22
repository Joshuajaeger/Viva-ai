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

export type Finding = { id: string; de: string; en: string };

const filler = /\b(spearheaded|assisted with|responsible for|mithilfe|verantwortlich für|zuständig für)\b/i;

const isOld = (job: Job, now: Date) => {
  const year = Number(job.to.slice(0, 4));
  return !!year && now.getFullYear() - year >= 10;
};

/** Deterministic checks based on common Swiss CV conventions. Never invents content. */
export function checkCv(cv: Cv, now = new Date()): Finding[] {
  const t = templates[cv.template];
  const out: Finding[] = [];
  const add = (id: string, de: string, en: string) => out.push({ id, de, en });

  if (!cv.headline.trim()) add("headline", "Setzen Sie Ihre Zielfunktion als Titel unter den Namen.", "Put your target role as a headline under your name.");
  if (!cv.profile.trim()) add("profile", "Ergänzen Sie ein Kurzprofil mit drei bis vier Zeilen.", "Add a profile of three to four lines.");
  else if (cv.profile.length > 450) add("profile-long", "Das Kurzprofil ist lang. Kürzen Sie auf etwa vier Zeilen.", "The profile is long. Cut it to about four lines.");
  if (!cv.email.trim() || !cv.phone.trim() || !cv.city.trim()) add("contact", "E-Mail, Telefon und Wohnort gehören in den Kopf.", "Email, phone and town belong in the header.");
  if (t.swissFields && !cv.permit.trim() && !/schweiz|swiss|^ch$/i.test(cv.nationality)) add("permit", "Nennen Sie Nationalität oder Arbeitsbewilligung.", "State your nationality or work permit.");
  if (t.swissFields && cv.languages.length === 0) add("languages", "Führen Sie Sprachen mit Niveau (A1 bis C2) auf.", "List languages with their level (A1 to C2).");
  if (!t.photo && (cv.nationality.trim() || cv.photo)) add("intl", "Diese Vorlage lässt Foto und Nationalität weg.", "This template leaves out your photo and nationality.");

  const bullets = cv.jobs.flatMap((j) => lines(j.bullets));
  cv.jobs.forEach((job) => {
    const max = isOld(job, now) ? t.maxBullets.older : t.maxBullets.recent;
    const n = lines(job.bullets).length;
    if (n > max) add(`bullets-${job.id}`, `«${job.title || job.company}»: ${n} Punkte, empfohlen sind höchstens ${max}.`, `"${job.title || job.company}": ${n} bullets, aim for at most ${max}.`);
  });
  const unquantified = bullets.filter((b) => !/\d/.test(b)).length;
  if (bullets.length > 0 && unquantified / bullets.length > 0.6) add("quantify", "Die meisten Punkte nennen keine Zahl. Belegen Sie Ergebnisse, wo Sie es können.", "Most bullets have no figure. Show results with numbers where you can.");
  if (bullets.some((b) => filler.test(b))) add("filler", "Ersetzen Sie Floskeln wie «verantwortlich für» durch das, was Sie erreicht haben.", 'Replace filler such as "responsible for" with what you achieved.');
  const stops = bullets.filter((b) => b.endsWith(".")).length;
  if (stops > 0 && stops < bullets.length) add("punctuation", "Punkte am Zeilenende uneinheitlich: überall setzen oder überall weglassen.", "Full stops are inconsistent: use them on every bullet or none.");
  return out;
}
