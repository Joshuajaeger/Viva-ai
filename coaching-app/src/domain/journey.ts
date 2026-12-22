import type { Data } from "../schema";

export type StageId = "profile" | "direction" | "documents" | "apply" | "interview";
export type Stage = { id: StageId; href: string; done: number; total: number };

export function journey(d: Data): Stage[] {
  const count = (checks: boolean[]) => ({ done: checks.filter(Boolean).length, total: checks.length });
  const cv = d.cv;
  return [
    { id: "profile", href: "#/profile", ...count([d.profile.strengths.length >= 3, d.profile.values.length >= 3]) },
    { id: "direction", href: "#/profile", ...count([d.profile.targets.some((t) => t.trim())]) },
    {
      id: "documents",
      href: "#/cv",
      ...count([!!(cv.firstName && cv.lastName), !!cv.headline, !!cv.profile, cv.jobs.length > 0, cv.languages.length > 0]),
    },
    { id: "apply", href: "#/applications", ...count([d.applications.some((a) => a.status !== "saved")]) },
    {
      id: "interview",
      href: "#/interview",
      ...count([Object.values(d.answers).filter((a) => a.trim()).length >= 3]),
    },
  ];
}

/** First unfinished stage; the last one once everything is done. */
export const currentStage = (stages: Stage[]): Stage => stages.find((s) => s.done < s.total) ?? stages.at(-1)!;
