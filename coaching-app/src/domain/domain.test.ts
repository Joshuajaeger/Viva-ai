import { describe, expect, it } from "vitest";
import { applicationSchema, cvSchema, dataSchema, emptyData } from "../schema";
import { parseData } from "../store";
import { formatDate, today } from "../i18n";
import { checkCv, lines } from "./cv";
import { currentStage, journey } from "./journey";
import { dueDate, effortsIn, toCsv } from "./rav";
import { annualSalary } from "./salary";

const app = (over: object) => applicationSchema.parse({ id: crypto.randomUUID(), ...over });

describe("monthly job-search record", () => {
  it("counts sent applications of the month only, oldest first", () => {
    const list = [
      app({ status: "applied", date: "2026-12-20" }),
      app({ status: "rejected", date: "2026-12-02" }),
      app({ status: "saved", date: "2026-12-03" }),
      app({ status: "applied", date: "2026-11-30" }),
    ];
    expect(effortsIn(list, "2026-12").map((a) => a.date)).toEqual(["2026-12-02", "2026-12-20"]);
  });
  it("is due on the 5th of the following month, across new year", () => {
    expect(dueDate("2026-12")).toBe("2027-01-05");
    expect(dueDate("2027-02")).toBe("2027-03-05");
  });
  it("neutralises spreadsheet formulas and escapes quotes", () => {
    expect(toCsv([['=HYPERLINK("x")', 'a "b"']])).toBe('\uFEFF"\'=HYPERLINK(""x"")";"a ""b"""');
  });
});

describe("stored data", () => {
  it("fills defaults", () => {
    expect(emptyData().settings).toEqual({ lang: "de", layout: "path", monthlyTarget: 10 });
  });
  it("rejects broken or foreign input", () => {
    expect(parseData("not json")).toBeNull();
    expect(parseData('{"version":2}')).toBeNull();
    expect(dataSchema.safeParse({ version: 1, cv: { photo: "https://tracker.example/x.png" } }).success).toBe(false);
  });
});

describe("CV checks", () => {
  const ids = (input: object) => checkCv(cvSchema.parse(input), new Date("2026-12-22")).map((f) => f.id);
  it("asks for Swiss fields only on Swiss templates", () => {
    expect(ids({})).toContain("permit");
    expect(ids({ template: "international_global_clean" })).not.toContain("permit");
    expect(ids({ nationality: "Schweiz" })).not.toContain("permit");
  });
  it("applies the stricter bullet limit to roles that ended 10+ years ago", () => {
    const bullets = "a 1\nb 2\nc 3";
    expect(ids({ jobs: [{ id: "old", to: "2012-01", bullets }] })).toContain("bullets-old");
    expect(ids({ jobs: [{ id: "new", to: "", bullets }] })).not.toContain("bullets-new");
  });
  it("strips list markers", () => expect(lines("- a\n• b\n\n c ")).toEqual(["a", "b", "c"]));
});

describe("journey, salary, dates", () => {
  it("starts at the first stage", () => expect(currentStage(journey(emptyData())).id).toBe("profile"));
  it("scales salary by workload and payments", () => {
    expect(annualSalary(8000, 80, 13)).toBe(83200);
    expect(annualSalary(-1, 80, 13)).toBe(0);
  });
  it("uses the local calendar date", () => {
    expect(today(new Date(2027, 0, 1, 0, 30))).toBe("2027-01-01");
    expect(formatDate("2027-01-05")).toBe("05.01.2027");
  });
});
