import { z } from "zod";

// The Content-Security-Policy forbids eval, which zod would otherwise probe for.
z.config({ jitless: true });

const text = z.string().max(5000).default("");
const list = z.array(z.string().max(200)).max(50).default([]);

export const templateIds = [
  "ch_modern_two_column",
  "ats_single_column_tech_finance",
  "executive_impact_brief",
  "international_global_clean",
  "career_pivot_hybrid",
  "early_career_one_pager",
] as const;

export const methods = ["online", "written", "phone", "personal"] as const;
export const statuses = ["saved", "applied", "interview", "offer", "rejected"] as const;
export const layouts = ["path", "dashboard", "step"] as const;
export const cefr = ["A1", "A2", "B1", "B2", "C1", "C2", "native"] as const;

export const jobSchema = z.object({
  id: z.string(),
  title: text,
  company: text,
  context: text,
  from: text, // YYYY-MM
  to: text, // YYYY-MM, empty = today
  bullets: text, // one per line
});

export const educationSchema = z.object({ id: z.string(), title: text, school: text, year: text });
export const languageSchema = z.object({ id: z.string(), name: text, level: z.enum(cefr).default("B2") });

export const cvSchema = z.object({
  template: z.enum(templateIds).default("ch_modern_two_column"),
  firstName: text,
  lastName: text,
  headline: text,
  email: text,
  phone: text,
  city: text,
  linkedin: text,
  permit: text,
  nationality: text,
  profile: text,
  competencies: text,
  skills: text,
  hobbies: text,
  photo: z
    .string()
    .max(1_500_000)
    .regex(/^(data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]*)?$/)
    .default(""),
  jobs: z.array(jobSchema).max(40).default([]),
  education: z.array(educationSchema).max(30).default([]),
  languages: z.array(languageSchema).max(20).default([]),
  dismissed: z.array(z.string().max(300)).max(200).default([]), // ids of suggestions the person chose to ignore
});

export const applicationSchema = z.object({
  id: z.string(),
  company: text,
  role: text,
  location: text,
  workload: text,
  contact: text,
  url: text,
  notes: text,
  method: z.enum(methods).default("online"),
  status: z.enum(statuses).default("saved"),
  date: text, // YYYY-MM-DD, date the application was sent
  deadline: text, // YYYY-MM-DD
});

export const dataSchema = z.object({
  version: z.literal(1),
  settings: z
    .object({
      lang: z.enum(["de", "en"]).default("de"),
      layout: z.enum(layouts).default("path"),
      monthlyTarget: z.number().int().min(0).max(60).default(10),
    })
    .prefault({}),
  profile: z
    .object({
      strengths: list,
      values: list,
      workload: text,
      region: text,
      constraints: text,
      targets: list,
    })
    .prefault({}),
  cv: cvSchema.prefault({}),
  applications: z.array(applicationSchema).max(1000).default([]),
  letters: z.record(z.string(), text).default({}),
  answers: z.record(z.string(), text).default({}),
  offer: z.record(z.string(), z.boolean()).default({}),
});

export type Data = z.infer<typeof dataSchema>;
export type Cv = z.infer<typeof cvSchema>;
export type Job = z.infer<typeof jobSchema>;
export type Application = z.infer<typeof applicationSchema>;
export type Status = (typeof statuses)[number];
export type Method = (typeof methods)[number];
export type Layout = (typeof layouts)[number];
export type TemplateId = (typeof templateIds)[number];

export const emptyData = (): Data => dataSchema.parse({ version: 1 });
