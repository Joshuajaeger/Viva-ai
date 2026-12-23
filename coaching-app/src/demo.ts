import { dataSchema, type Data } from "./schema";
import { today } from "./i18n";

/** Fictional example person, used to try the app. */
export function demoData(now = new Date()): Data {
  const day = (offset: number) => today(new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset));
  const sent = (n: number) => today(new Date(now.getFullYear(), now.getMonth(), Math.max(1, now.getDate() - n)));
  return dataSchema.parse({
    version: 1,
    profile: {
      strengths: ["Analyse", "Kommunikation", "Organisation"],
      values: ["Sinn", "Entwicklung", "Teamarbeit"],
      workload: "80–100 %", region: "Basel", targets: ["HR Business Partnerin", "Leiterin Ausbildung"],
    },
    cv: {
      firstName: "Anna", lastName: "Muster", headline: "HR Business Partnerin", email: "anna.muster@example.ch",
      phone: "+41 00 000 00 00", city: "4051 Basel", nationality: "Schweiz",
      profile: "HR-Fachfrau mit über zehn Jahren Erfahrung in Beratung und Personalentwicklung. Begleitet Führungsteams durch Reorganisationen und baut Lernangebote auf.",
      competencies: "Beratung von Führungskräften\nBegleitung von Veränderungen\nLernkonzepte\nArbeitsrecht",
      skills: "Personalentwicklung, Arbeitsrecht, SAP SuccessFactors",
      jobs: [
        { id: "j1", title: "HR Beraterin", company: "Beispiel AG, Basel", from: "2019-03", to: "", bullets: "Berät 14 Führungskräfte mit 220 Mitarbeitenden\nSenkte die Fluktuation von 14 auf 9 Prozent\nBaute ein Einführungsprogramm für 40 Eintritte pro Jahr auf" },
        { id: "j2", title: "Personalassistentin", company: "Muster Handel GmbH, Liestal", from: "2014-08", to: "2018-06", bullets: "Verantwortlich für die Lohnadministration\nFührte Bewerbungsgespräche mit Lernenden" }],
      education: [{ id: "e1", title: "CAS Personalentwicklung", school: "Fachhochschule", year: "2022" }],
      languages: [{ id: "l1", name: "Deutsch", level: "native" }, { id: "l2", name: "Englisch", level: "C1" }],
    },
    applications: [
      { id: "a1", role: "Projektleiterin HR", company: "Kanton (Beispiel)", location: "Liestal", workload: "80–100 %", status: "saved", deadline: day(6) },
      { id: "a2", role: "HR Business Partner", company: "Beispiel Spital", location: "Basel", workload: "80 %", status: "applied", date: sent(9) },
      { id: "a3", role: "Leiterin Ausbildung", company: "Beispiel Handel", location: "Basel", status: "applied", date: sent(3) },
      { id: "a4", role: "HR Managerin", company: "Beispiel Technik", location: "Reinach", status: "interview", date: sent(12) },
      { id: "a5", role: "Personalberaterin", company: "Beispiel Beratung", location: "Zug", status: "rejected", date: sent(15) },
    ],
  });
}
