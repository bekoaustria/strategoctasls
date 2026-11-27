# Strategic Tasks 2027 – Betrieb auf Cloudflare Pages

Gleicher Aufbau wie beim Aktionskalender: eine Seite + kleine Serverlogik, Daten in Cloudflare KV.

## Einrichtung (einmalig)
| Schritt | Was |
|---|---|
| 1 | Cloudflare → Workers & Pages → KV → Namespace anlegen, z. B. `strategic-tasks` |
| 2 | Pages-Projekt anlegen: **A)** GitHub-Repository mit dem Inhalt von `strategic-tasks-github.zip` (Build output directory: `public`) oder **B)** Direct Upload von `strategic-tasks-cloudflare.zip` |
| 3 | Projekt → Settings → Bindings: KV-Namespace mit dem Namen **`STRATEGIE`** verbinden |
| 4 | Settings → Variables and Secrets: **`ADMIN_PASSWORD`** (Bearbeiten) und optional **`VIEW_PASSWORD`** (nur lesen) als Secret |
| 5 | Neu deployen. Optional eigene Domain, z. B. `strategie.bekoaustria.com` |

Erster Aufruf: mit dem Bearbeiten-Passwort anmelden → „CP-2027-Vorschlag laden“ oder Excel hochladen.
Die Daten aus dem Claude-Artifact werden nicht automatisch übernommen: dort „Team & Einstellungen → Datensicherung (JSON)“ bzw. „Aufgaben → Excel-Export“ und hier per Upload einspielen.

## Funktionen
- Projektpläne je Aufgabe (Upload aus Excel/MS-Project-Export/CSV, danach frei editierbar) und Gesamtsicht aller Pläne
- Übersicht, Zeitplan (Gantt, 16 Monate), Aufgabenliste mit Filter, Forecast-Agenda, Excel-Upload (Vorlage), Excel-Export, .ics
- Forecast-Regel: 8 Wochen Lieferzeit; Forecast-Meeting jeden 2. Dienstag – Mengen für das übernächste Monat. Maßgeblich ist das letzte Meeting im Monat M-2 (oder früher), das mindestens 8 Wochen vor dem Bedarfstermin liegt.
- Jede Speicherung legt eine Sicherung `backup:<Zeit>` im KV an (90 Tage).

## Outlook-Termine über Power Automate
Unter „Team & Einstellungen“ die HTTP-Trigger-URL eintragen. Der Flow erhält dieselbe Struktur wie beim Aktionskalender:
`{ source: "strategic-tasks", version: 1, events: [ { uid, action: "upsert" | "cancel", subject, start, end, allDay, timeZone, attendees, body, aktion, schritt, faellig, verantwortlich } ] }`
Der vorhandene Aktionskalender-Flow kann weiterverwendet werden (Feld `source` unterscheidet die Apps).

## Meilenstein-Mails an das Projektteam (optional über Power Automate)
Wird ein Meilenstein erledigt, öffnet die App automatisch eine bearbeitbare E-Mail an das Projektteam (Outlook, E-Mail-Programm oder direkt senden).
Für den Direktversand einen zweiten Flow anlegen: Trigger „When an HTTP request is received“ → Aktion „Send an email (V2)“ mit
To = `mail.to`, CC = `mail.cc`, Subject = `mail.subject`, Body = `mail.body` (HTML). Payload: `{ source: "strategic-tasks", type: "mail", mail: { to, cc, subject, body, aufgabe, meilenstein } }`.
Die URL unter „Team & Einstellungen → Meilenstein-Mails“ eintragen; optional „Ohne Rückfrage senden“.

## Update
Nur `index.html` ersetzen und neu deployen – der Plan im KV bleibt erhalten.
