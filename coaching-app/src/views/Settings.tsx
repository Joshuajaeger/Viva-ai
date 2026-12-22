import { useState } from "react";
import { demoData } from "../demo";
import { download } from "../download";
import { today, useL } from "../i18n";
import { emptyData } from "../schema";
import { parseData, replaceAll, useData } from "../store";
import { Page } from "../components/ui";

export function Settings() {
  const L = useL();
  const data = useData();
  const [message, setMessage] = useState("");
  return (
    <Page title={L("Ihre Daten", "Your data")} intro={L("Alles liegt nur in diesem Browser. Auf einem geteilten Computer: exportieren und danach löschen.", "Everything is stored only in this browser. On a shared computer: export, then delete.")}>
      <div className="row">
        <button className="primary" onClick={() => download(`coaching-${today()}.json`, JSON.stringify(data, null, 2), "application/json")}>{L("Als Datei sichern", "Export to file")}</button>
        <button onClick={() => confirm(L("Ihre Daten durch Beispieldaten ersetzen?", "Replace your data with example data?")) && replaceAll(demoData())}>{L("Beispieldaten laden", "Load example data")}</button>
        <button onClick={() => confirm(L("Wirklich alle Daten löschen?", "Really delete all data?")) && replaceAll(emptyData())}>{L("Alles löschen", "Delete everything")}</button>
      </div>
      <div className="field">
        <label htmlFor="import">{L("Gesicherte Datei laden", "Import a saved file")}</label>
        <input id="import" type="file" accept="application/json,.json" onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file) return;
          const parsed = file.size < 5_000_000 ? parseData(await file.text()) : null;
          if (!parsed) return setMessage(L("Diese Datei ist keine gültige Sicherung.", "This file is not a valid backup."));
          if (confirm(L("Vorhandene Daten ersetzen?", "Replace current data?"))) {
            replaceAll(parsed);
            setMessage(L("Daten geladen.", "Data imported."));
          }
        }} />
      </div>
      <p role="status">{message}</p>
    </Page>
  );
}
