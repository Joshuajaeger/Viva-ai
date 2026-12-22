import { useEffect, useState } from "react";
import { useL } from "../i18n";
import { update, useData } from "../store";
import { Area, Page } from "../components/ui";

const questions: [id: string, de: string, en: string][] = [
  ["intro", "Erzählen Sie etwas über sich.", "Tell me about yourself."],
  ["why-us", "Warum möchten Sie bei uns arbeiten?", "Why do you want to work here?"],
  ["change", "Warum orientieren Sie sich neu?", "Why are you changing direction?"],
  ["gap", "Wie haben Sie die Zeit ohne Anstellung genutzt?", "How have you used your time between jobs?"],
  ["success", "Nennen Sie einen Erfolg, auf den Sie stolz sind.", "Describe a success you are proud of."],
  ["conflict", "Wie sind Sie mit einem Konflikt im Team umgegangen?", "How did you handle a conflict in a team?"],
  ["weakness", "Woran arbeiten Sie bei sich?", "What are you working to improve?"],
  ["salary", "Was sind Ihre Lohnvorstellungen?", "What are your salary expectations?"],
  ["ask", "Welche Fragen haben Sie an uns?", "What questions do you have for us?"],
];

function Timer() {
  const L = useL();
  const [end, setEnd] = useState<number | null>(null);
  const [left, setLeft] = useState(120);
  useEffect(() => {
    if (!end) return;
    const id = setInterval(() => {
      const s = Math.max(0, Math.round((end - Date.now()) / 1000));
      setLeft(s);
      if (!s) setEnd(null);
    }, 250);
    return () => clearInterval(id);
  }, [end]);
  return (
    <div className="row">
      <button onClick={() => { if (end) setEnd(null); else { setLeft(120); setEnd(Date.now() + 120_000); } }}>
        {end ? L("Stopp", "Stop") : L("2 Minuten laut antworten", "Answer aloud for 2 minutes")}
      </button>
      <span role="timer">{Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</span>
    </div>
  );
}

export function Interview() {
  const L = useL();
  const answers = useData().answers;
  return (
    <Page title={L("Gespräch üben", "Practise the interview")} intro={L("Antworten Sie in vier Teilen: Situation, Aufgabe, Ihr Handeln, Ergebnis.", "Answer in four parts: situation, task, your action, result.")}>
      <Timer />
      {questions.map(([id, de, en]) => (
        <Area key={id} label={L(de, en)} value={answers[id] ?? ""} onChange={(v) => update((d) => ({ ...d, answers: { ...d.answers, [id]: v } }))} />
      ))}
    </Page>
  );
}
