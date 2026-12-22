import type { ReactNode } from "react";
import { useL } from "../i18n";
import { replaceAll, update, useStore } from "../store";
import { emptyData } from "../schema";
import { download } from "../download";

export const brand: string = import.meta.env.VITE_BRAND_NAME || "VivaCoaching";
const logoUrl: string | undefined = import.meta.env.VITE_LOGO_URL || undefined;

export function Wordmark() {
  if (logoUrl) return <img className="logo" src={logoUrl} alt={brand} />;
  const [, first = brand, rest = ""] = /^([A-Z][a-z]+)([A-Z].*)$/.exec(brand) ?? [];
  return (
    <span className="wordmark">
      <span>{first.toLowerCase()}</span>
      <small>{rest.toUpperCase()}</small>
    </span>
  );
}

export function Shell({ route, children }: { route: string; children: ReactNode }) {
  const L = useL();
  const { data, problem, raw } = useStore();
  const nav: [string, string][] = [
    ["", L("Mein Weg", "My path")],
    ["profile", L("Standort", "Profile")],
    ["cv", L("Lebenslauf", "CV")],
    ["letter", L("Anschreiben", "Cover letter")],
    ["applications", L("Bewerbungen", "Applications")],
    ["interview", L("Gespräch", "Interview")],
    ["offer", L("Angebot", "Offer")],
    ["settings", L("Daten", "Data")],
  ];
  const lang = data.settings.lang;
  return (
    <div className={data.settings.layout === "dashboard" ? "shell rail" : "shell"}>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById("main")?.focus(); }}>
        {L("Zum Inhalt", "Skip to content")}
      </a>
      <header className="bar no-print">
        <a href="#/" aria-label={`${brand}, ${L("Startseite", "home")}`}><Wordmark /></a>
        <nav aria-label={L("Hauptnavigation", "Main")}>
          {nav.map(([path, text]) => (
            <a key={path} href={`#/${path}`} aria-current={route === path ? "page" : undefined}>{text}</a>
          ))}
        </nav>
        <button className="lang" lang={lang === "de" ? "en" : "de"}
          onClick={() => update((d) => ({ ...d, settings: { ...d.settings, lang: lang === "de" ? "en" : "de" } }))}>
          {lang === "de" ? "English" : "Deutsch"}
        </button>
      </header>
      <main id="main" tabIndex={-1}>
        {problem === "save-failed" && (
          <p className="alert" role="alert">
            {L("Speichern im Browser ist nicht möglich. Sichern Sie Ihre Daten als Datei unter «Daten».", "The browser cannot save. Export your data to a file under Data.")}
          </p>
        )}
        {problem === "unreadable" && (
          <div className="alert" role="alert">
            <p>{L("Die gespeicherten Daten sind nicht lesbar. Änderungen werden erst gespeichert, wenn Sie neu beginnen.", "The saved data cannot be read. Changes are not saved until you start over.")}</p>
            <div className="row">
              <button onClick={() => download("coaching-backup.json", raw ?? "", "application/json")}>{L("Alte Daten herunterladen", "Download old data")}</button>
              <button onClick={() => confirm(L("Alte Daten ersetzen?", "Replace the old data?")) && replaceAll(emptyData())}>{L("Neu beginnen", "Start over")}</button>
            </div>
          </div>
        )}
        {children}
      </main>
      <footer className="no-print">
        {L("Ihre Angaben bleiben in diesem Browser. Es wird nichts an einen Server gesendet.", "Your entries stay in this browser. Nothing is sent to a server.")}
      </footer>
    </div>
  );
}
