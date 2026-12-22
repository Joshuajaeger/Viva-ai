import { useState } from "react";
import { annualSalary } from "../domain/salary";
import { formatChf, useL } from "../i18n";
import { update, useData } from "../store";
import { Field, Page, Select } from "../components/ui";

const items: [id: string, de: string, en: string][] = [
  ["13th", "13. Monatslohn oder Bonus ist schriftlich geregelt.", "13th month or bonus is set out in writing."],
  ["workload", "Pensum, Arbeitstage und Homeoffice stimmen.", "Workload, working days and home office are right."],
  ["trial", "Dauer der Probezeit ist klar.", "Length of the probation period is clear."],
  ["notice", "Kündigungsfristen sind genannt.", "Notice periods are stated."],
  ["holiday", "Ferienanspruch ist genannt.", "Holiday entitlement is stated."],
  ["pension", "Pensionskasse: Reglement und Arbeitgeberanteil sind bekannt.", "Pension fund: rules and employer share are known."],
  ["insurance", "Krankentaggeld und Unfallversicherung sind geklärt.", "Daily sickness benefit and accident cover are clear."],
  ["clause", "Konkurrenzverbot geprüft.", "Any non-compete clause has been checked."],
  ["rav", "RAV über die Zusage informiert.", "RAV has been told about the offer."],
];

export function Offer() {
  const L = useL();
  const offer = useData().offer;
  const [monthly, setMonthly] = useState("");
  const [workload, setWorkload] = useState("100");
  const [payments, setPayments] = useState<"12" | "13">("13");
  const annual = annualSalary(Number(monthly), Number(workload), payments === "13" ? 13 : 12);
  return (
    <Page title={L("Angebot prüfen", "Check an offer")} intro={L("Vergleichen Sie Jahreslöhne, nicht Monatslöhne.", "Compare annual salaries, not monthly ones.")}>
      <div className="grid">
        <Field label={L("Monatslohn brutto bei 100 % (CHF)", "Gross monthly salary at 100% (CHF)")} type="number" min={0} value={monthly} onChange={setMonthly} />
        <Field label={L("Pensum in %", "Workload in %")} type="number" min={1} max={100} value={workload} onChange={setWorkload} />
        <Select label={L("Auszahlungen pro Jahr", "Payments per year")} value={payments} onChange={setPayments} options={[["12", "12"], ["13", "13"]]} />
      </div>
      <p className="result" aria-live="polite">{annual ? `${L("Jahreslohn brutto", "Gross annual salary")}: ${formatChf(annual)}` : ""}</p>
      <h2>{L("Vor der Unterschrift", "Before you sign")}</h2>
      <ul className="checklist">
        {items.map(([id, de, en]) => (
          <li key={id}><label><input type="checkbox" checked={!!offer[id]} onChange={(e) => update((d) => ({ ...d, offer: { ...d.offer, [id]: e.target.checked } }))} /> {L(de, en)}</label></li>
        ))}
      </ul>
    </Page>
  );
}
