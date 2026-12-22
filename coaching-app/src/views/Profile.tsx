import { useL } from "../i18n";
import { update, useData } from "../store";
import type { Data } from "../schema";
import { Area, Field, Page } from "../components/ui";

const set = (patch: Partial<Data["profile"]>) => update((d) => ({ ...d, profile: { ...d.profile, ...patch } }));

function Chips({ legend, options, chosen, onChange }: { legend: string; options: [string, string][]; chosen: string[]; onChange: (v: string[]) => void }) {
  const L = useL();
  return (
    <fieldset className="chips">
      <legend>{legend}</legend>
      {options.map(([de, en]) => (
        <label key={de}>
          {/* The German term is the stored value, so switching language keeps the selection. */}
          <input type="checkbox" checked={chosen.includes(de)} disabled={!chosen.includes(de) && chosen.length >= 5}
            onChange={(e) => onChange(e.target.checked ? [...chosen, de] : chosen.filter((c) => c !== de))} />
          <span>{L(de, en)}</span>
        </label>
      ))}
    </fieldset>
  );
}

export function Profile() {
  const L = useL();
  const p = useData().profile;
  return (
    <Page title={L("Standort und Richtung", "Profile and direction")} intro={L("Wählen Sie je drei bis fünf, was Sie wirklich ausmacht.", "Pick three to five of each that really describe you.")}>
      <Chips legend={L("Meine Stärken", "My strengths")} chosen={p.strengths} onChange={(strengths) => set({ strengths })}
        options={[["Analyse", "Analysis"], ["Kommunikation", "Communication"], ["Organisation", "Organisation"], ["Führung", "Leadership"], ["Kreativität", "Creativity"], ["Beratung", "Advising"], ["Technisches Verständnis", "Technical skill"], ["Verhandlung", "Negotiation"], ["Sorgfalt", "Care for detail"], ["Lernfreude", "Eagerness to learn"]]} />
      <Chips legend={L("Was mir wichtig ist", "What matters to me")} chosen={p.values} onChange={(values) => set({ values })}
        options={[["Sinn", "Purpose"], ["Sicherheit", "Security"], ["Entwicklung", "Growth"], ["Teamarbeit", "Teamwork"], ["Selbstständigkeit", "Autonomy"], ["Vereinbarkeit", "Work-life fit"], ["Lohn", "Pay"], ["Nähe zum Wohnort", "Short commute"]]} />
      <h2>{L("Zielrollen", "Target roles")}</h2>
      <div className="grid">
        {[0, 1, 2].map((i) => (
          <Field key={i} label={`${L("Zielrolle", "Target role")} ${i + 1}`} value={p.targets[i] ?? ""}
            onChange={(v) => { const targets = [0, 1, 2].map((j) => (j === i ? v : (p.targets[j] ?? ""))); set({ targets }); }} />
        ))}
      </div>
      <h2>{L("Rahmenbedingungen", "Conditions")}</h2>
      <div className="grid">
        <Field label={L("Pensum", "Workload")} value={p.workload} placeholder="80–100 %" onChange={(workload) => set({ workload })} />
        <Field label={L("Region", "Region")} value={p.region} placeholder="Basel, Baselland …" onChange={(region) => set({ region })} />
        <Area label={L("Was muss die Stelle ermöglichen?", "What must the job allow for?")} value={p.constraints} onChange={(constraints) => set({ constraints })} />
      </div>
    </Page>
  );
}
