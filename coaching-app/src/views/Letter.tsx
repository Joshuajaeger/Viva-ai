import { useState } from "react";
import { useL } from "../i18n";
import { update, useData } from "../store";
import { Area, Page, Select } from "../components/ui";

export function Letter() {
  const L = useL();
  const data = useData();
  const [id, setId] = useState("general");
  const job = data.applications.find((a) => a.id === id);
  const text = data.letters[id] ?? "";
  const setText = (v: string) => update((d) => ({ ...d, letters: { ...d.letters, [id]: v } }));
  const { cv, profile } = data;

  /** A scaffold from the user's own entries. Anything unknown stays a visible [placeholder]. */
  const scaffold = () => {
    if (text.trim() && !confirm(L("Vorhandenen Text ersetzen?", "Replace the current text?"))) return;
    const role = job?.role || profile.targets[0] || L("[Funktion]", "[role]");
    const company = job?.company || L("[Firma]", "[company]");
    const strengths = profile.strengths.slice(0, 3).join(", ") || L("[drei Stärken]", "[three strengths]");
    const name = `${cv.firstName} ${cv.lastName}`.trim() || L("[Ihr Name]", "[your name]");
    setText(L(
      `Bewerbung als ${role}\n\nSehr geehrte/r [Anrede, Name]\n\n[Warum diese Stelle bei ${company}? Ein konkreter Bezug.]\n\nIch bringe mit: ${strengths}. [Ein Beispiel mit Zahl oder Ergebnis.]\n\n[Was Sie in den ersten Monaten beitragen möchten.]\n\nÜber ein persönliches Gespräch freue ich mich.\n\nFreundliche Grüsse\n${name}`,
      `Application for ${role}\n\nDear [name]\n\n[Why this role at ${company}? One concrete link.]\n\nI bring: ${strengths}. [One example with a figure or result.]\n\n[What you want to contribute in the first months.]\n\nI would welcome the chance to talk.\n\nKind regards\n${name}`,
    ));
  };
  const open = (text.match(/\[[^\]]+\]/g) ?? []).length;
  return (
    <Page title={L("Anschreiben", "Cover letter")} intro={L("Pro Stelle ein eigener Text.", "One text per job.")}
      actions={<><button onClick={scaffold}>{L("Gerüst einfügen", "Insert outline")}</button><button className="primary" disabled={!text} onClick={() => window.print()}>{L("Als PDF speichern", "Save as PDF")}</button></>}>
      <div className="no-print">
        <Select label={L("Für welche Stelle?", "For which job?")} value={id} onChange={setId}
          options={[["general", L("Allgemeine Vorlage", "General draft")], ...data.applications.map((a) => [a.id, `${a.role}, ${a.company}`] as const)]} />
        <Area label={L("Text", "Text")} rows={20} value={text} onChange={setText}
          hint={open ? L(`Noch ${open} Platzhalter in [Klammern] ausfüllen.`, `${open} [placeholders] still to fill in.`) : L("Keine Platzhalter offen.", "No placeholders left.")} />
      </div>
      <div className="print-only pre">{text}</div>
    </Page>
  );
}
