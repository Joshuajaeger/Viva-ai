import { currentStage, journey, type Stage, type StageId } from "../domain/journey";
import { dueDate, effortsIn } from "../domain/rav";
import { demoData } from "../demo";
import { formatDate, today, useL, type L } from "../i18n";
import { layouts, type Data, type Layout } from "../schema";
import { replaceAll, update, useData } from "../store";
import { Progress } from "../components/ui";
import { Board } from "./Applications";

const stageText = (L: L): Record<StageId, { name: string; about: string; next: string; action: string }> => ({
  profile: { name: L("Standort", "Profile"), about: L("Stärken und Werte", "Strengths and values"), next: L("Wählen Sie drei Stärken und drei Werte.", "Pick three strengths and three values."), action: L("Standort bestimmen", "Set your profile") },
  direction: { name: L("Richtung", "Direction"), about: L("Zielrollen wählen", "Choose target roles"), next: L("Halten Sie fest, welche Rolle Sie anstreben.", "Write down the role you are aiming for."), action: L("Zielrolle erfassen", "Add a target role") },
  documents: { name: L("Unterlagen", "Documents"), about: L("Lebenslauf und Anschreiben", "CV and cover letter"), next: L("Vervollständigen Sie Ihren Lebenslauf.", "Complete your CV."), action: L("Lebenslauf bearbeiten", "Edit your CV") },
  apply: { name: L("Bewerben", "Apply"), about: L("Stellen und Fristen", "Jobs and deadlines"), next: L("Erfassen Sie Ihre erste gesendete Bewerbung.", "Record your first application."), action: L("Bewerbung erfassen", "Add an application") },
  interview: { name: L("Gespräch", "Interview"), about: L("Interview und Lohn", "Interview and salary"), next: L("Üben Sie Antworten auf typische Fragen.", "Practise answers to typical questions."), action: L("Gespräch üben", "Practise interview") },
});

const status = (L: L, s: Stage, current: Stage) =>
  s.done === s.total ? L("Erledigt", "Done") : s.id === current.id ? L("Sie sind hier", "You are here") : s.done ? L("In Arbeit", "In progress") : L("Offen", "Open");

type Props = { data: Data; stages: Stage[]; current: Stage };

/** Station positions on the 1000×300 wave, matching the path below. */
const stations: [number, number][] = [[100, 200], [300, 100], [500, 200], [700, 100], [900, 200]];
const wave = "M0 150 C 40 200, 60 200, 100 200 C 200 200, 200 100, 300 100 S 400 200, 500 200 S 600 100, 700 100 S 800 200, 900 200 C 950 200, 970 160, 1000 130";

function PathHome({ stages, current }: Props) {
  const L = useL();
  const text = stageText(L);
  const at = stations[stages.indexOf(current)]![0];
  return (
    <>
      <div className="wave">
        <svg viewBox="0 0 1000 300" aria-hidden="true">
          <defs><clipPath id="walked"><rect x="-50" y="0" width={at + 50} height="300" /></clipPath></defs>
          <path d={wave} className="track" />
          <path d={wave} className="walked" clipPath="url(#walked)" />
        </svg>
        <ol>
          {stages.map((s, i) => (
            <li key={s.id} className={`${i % 2 ? "above" : "below"} ${s.done === s.total ? "done" : ""} ${s.id === current.id ? "now" : ""}`}
              style={{ left: `${stations[i]![0] / 10}%`, top: `${stations[i]![1] / 3}%` }}>
              <a href={s.href} aria-current={s.id === current.id ? "step" : undefined}>
                <span className="dot" />
                <span className="label"><b>{text[s.id].name}</b><span>{status(L, s, current)}</span></span>
              </a>
            </li>
          ))}
        </ol>
      </div>
      <section className="next">
        <div>
          <h2>{L("Als Nächstes", "Next")}: {text[current.id].name}</h2>
          <p>{text[current.id].next}</p>
        </div>
        <a className="button sun" href={current.href}>{text[current.id].action}</a>
      </section>
    </>
  );
}

export function EffortSummary({ data }: { data: Data }) {
  const L = useL();
  const month = today().slice(0, 7);
  const n = effortsIn(data.applications, month).length;
  const target = data.settings.monthlyTarget;
  return (
    <section className="efforts" aria-labelledby="efforts">
      <p className="num">{n} / {target}</p>
      <div>
        <h2 id="efforts">{L("Arbeitsbemühungen diesen Monat", "Job-search efforts this month")}</h2>
        <Progress value={n} max={target} label={L("Arbeitsbemühungen", "Job-search efforts")} />
        <p>{L(`Nachweis bis ${formatDate(dueDate(month))} beim RAV einreichen`, `Submit the record to your RAV by ${formatDate(dueDate(month))}`)}</p>
      </div>
      <a className="button" href="#/applications">{L("Zum Nachweis", "Open the record")}</a>
    </section>
  );
}

function DashboardHome({ data, current }: Props) {
  const L = useL();
  const text = stageText(L);
  return (
    <>
      <EffortSummary data={data} />
      <p className="hint"><b>{L("Als Nächstes", "Next")}:</b> {text[current.id].next} <a href={current.href}>{text[current.id].action}</a></p>
      <Board applications={data.applications} />
    </>
  );
}

function StepHome({ stages, current }: Props) {
  const L = useL();
  const text = stageText(L);
  return (
    <div className="step">
      <section className="focus">
        <h2>{L("Heute nur ein Schritt", "Just one step today")}: {text[current.id].name}</h2>
        <p>{text[current.id].next}</p>
        <a className="button" href={current.href}>{text[current.id].action}</a>
      </section>
      <ul className="tasks">
        {stages.map((s) => (
          <li key={s.id}>
            <a href={s.href}>
              <span><b>{text[s.id].name}</b><span className="mute">{text[s.id].about}</span></span>
              <em className={s.done === s.total ? "done" : s.done ? "going" : "open"}>{status(L, s, current)}</em>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

const views = { path: PathHome, dashboard: DashboardHome, step: StepHome };

export function Home() {
  const L = useL();
  const data = useData();
  const stages = journey(data);
  const current = currentStage(stages);
  const View = views[data.settings.layout];
  const names: Record<Layout, string> = { path: L("Weg", "Path"), dashboard: L("Cockpit", "Dashboard"), step: L("Ein Schritt", "One step") };
  const done = stages.filter((s) => s.done === s.total).length;
  const empty = !data.cv.firstName && data.applications.length === 0 && data.profile.strengths.length === 0;
  return (
    <>
      <header className="hero">
        <h1>{L("Ihr Weg zur nächsten Stelle", "Your path to the next job")}</h1>
        <p className="mute">
          {L("Grüezi", "Hello")}{data.cv.firstName ? ` ${data.cv.firstName}` : ""}. {L(`${done} von ${stages.length} Etappen sind erledigt.`, `${done} of ${stages.length} stages are done.`)}
        </p>
        <fieldset className="switch">
          <legend>{L("Ansicht", "View")}</legend>
          {layouts.map((layout) => (
            <label key={layout}>
              <input type="radio" name="layout" checked={data.settings.layout === layout}
                onChange={() => update((d) => ({ ...d, settings: { ...d.settings, layout } }))} />
              <span>{names[layout]}</span>
            </label>
          ))}
        </fieldset>
        {empty && <button className="link" onClick={() => replaceAll(demoData())}>{L("Mit Beispieldaten ausprobieren", "Try with example data")}</button>}
      </header>
      <View data={data} stages={stages} current={current} />
    </>
  );
}
