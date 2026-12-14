# Entscheidungen

Stand: 2026-12-14 · Nur aktuell gültige Entscheidungen, nach Bereichen geordnet, innerhalb eines Bereichs nach Nummer. Format: Entscheidung · Begründung · Folgen. Die Nummern bleiben, auch wenn ein Eintrag den Bereich wechselt; Code und Commits verweisen darauf.

## Übersicht

**Produkt** – Was aufgezeichnet, was gesperrt und was bestätigt wird

- D-003 · Schreibverlauf Schritt für Schritt aufzeichnen
- D-004 · Einfügen von aussen und Ablegen gesperrt, grosse Einfügungen und Abwesenheit vermerkt
- D-005 · Zertifikat bestätigt den Schreibverlauf, nicht „ohne KI“
- D-006 · Zertifikat als Datei mit Prüfseite und Abspielen
- D-011 · Zuerst für den Computer
- D-012 · Zertifikat als Urkunde, Details für Prüfende aufklappbar
- D-013 · Zuerst für Lehrpersonen der Sekundarstufe II

**Technik und Betrieb** – Plattform, Speicher, Sprachen, Tests

- D-001 · Web-App (PWA) auf GitHub Pages, gleiches Setup wie Cart on the Road und Infotrain
- D-002 · Neue Versionen automatisch laden, Content-Security-Policy
- D-007 · Texte nur auf dem Gerät, Supabase vorbereitet
- D-008 · Oberfläche auf Deutsch und Englisch
- D-009 · Nicht in Suchmaschinen, solange im Aufbau
- D-010 · Automatische Tests vor jedem Veröffentlichen

## Produkt

### D-003 · Schreibverlauf Schritt für Schritt aufzeichnen

- **Entscheidung:** Jede Änderung im Textfeld wird als Schritt gespeichert: Zeit seit Beginn, Position, Anzahl gelöschter Zeichen, eingefügter Text, Art (getippt, eigener Text eingefügt, grosse Einfügung, Fenster verlassen). Der Schritt entsteht aus dem Unterschied zwischen altem und neuem Text, damit auch Autokorrektur, Rückgängig und Diktat erfasst sind. Aus dem Verlauf lassen sich der Text zu jedem Zeitpunkt und die Kennzahlen berechnen. Logik in `src/lib/recorder.ts`.
- **Begründung:** Der Verlauf ist der eigentliche Nachweis (D-005): Man sieht, wie der Text entstanden ist, mit Pausen, Löschungen und Umstellungen.
- **Folgen:** Der Verlauf wächst mit jedem Tastendruck (etwa 40–60 Byte pro Schritt), lange Texte brauchen viel Speicher (S-003). Ein einfaches Textfeld ohne Formatierung.

### D-004 · Einfügen von aussen und Ablegen gesperrt, grosse Einfügungen und Abwesenheit vermerkt

- **Entscheidung:** Einfügen ist nur für Text erlaubt, der vorher in diesem Editor kopiert oder ausgeschnitten wurde (Umstellen eigener Absätze). Alles andere wird mit einem Hinweis abgewiesen, ebenso Ablegen per Ziehen. Kommen 20 oder mehr Zeichen auf einmal ohne Einfügen-Befehl dazu (z. B. eine Browser-Erweiterung oder ein Textbaustein), wird das als „grosse Einfügung“ vermerkt und im Zertifikat hervorgehoben. Verlässt man das Fenster länger als 2 Sekunden (anderer Tab, anderes Programm), wird die Dauer festgehalten.
- **Begründung:** Wunsch des Inhabers, Nutzung von KI zu erschweren. Einfügen ist der häufigste Weg, fremden Text unterzubringen; was sich nicht sperren lässt, soll wenigstens sichtbar sein.
- **Folgen:** Abtippen von einem anderen Gerät lässt sich nicht verhindern (D-005). Rechtschreibprüfung des Browsers bleibt erlaubt; Autokorrektur ist ausgeschaltet. Ob weitere Massnahmen dazukommen, ist offen (F-004).

### D-005 · Zertifikat bestätigt den Schreibverlauf, nicht „ohne KI“

- **Entscheidung:** Das Zertifikat heisst „Zertifikat über den Schreibverlauf“. Auf der Urkunde (D-012) sagt ein Satz, was es bestätigt und was nicht; ausführlich steht es in zwei Kästen unter „Für Prüfende“: was es bestätigt (Text in diesem Editor entstanden, abspielbar, Einfügen gesperrt, Auffälligkeiten aufgeführt) und was nicht (wer geschrieben hat, ob die Gedanken eigene sind, Abtippen von einem anderen Bildschirm). Dazu Kennzahlen: Länge, getippt, gelöscht, aktive Zeit, Zeitraum, Arbeitsblöcke, Tempo, eigene Einfügungen, grosse Einfügungen, Fenster verlassen. Keine Gesamtnote und keine KI-Wahrscheinlichkeit.
- **Begründung:** Entscheid des Inhabers. Ein Browser-Editor kann nicht beweisen, dass keine KI genutzt wurde; eine solche Behauptung wäre irreführend und riskant. Ein ehrlicher Verlauf ist prüfbar und schafft Vertrauen (Z-2).
- **Folgen:** Empfänger müssen den Verlauf selbst beurteilen. Hinweise auf Abtippen (gleichmässiges Tempo, wenig Überarbeitung, häufiges Verlassen des Fensters) nennt das Zertifikat als Lesehilfe, nicht als Urteil.

### D-006 · Zertifikat als Datei mit Prüfseite und Abspielen

- **Entscheidung:** „Zertifikat“ im Editor zeigt das Zertifikat und lädt es als Datei herunter (`titel-zertifikat.json`: Text, Verlauf, Kennzahlen, SHA-256-Prüfsummen von Text und Verlauf). Auf der Seite „Zertifikat prüfen“ öffnet man die Datei; die Prüfung läuft nur im Browser: Der Verlauf muss genau den Text ergeben, Prüfsummen und Kennzahlen müssen stimmen. Danach lässt sich der Verlauf abspielen (1×, 5×, 25×, lange Pausen auf 1 Sekunde gekürzt). Ein Echtheits-Code (erste 12 Zeichen der Prüfsumme) erleichtert das Vergleichen. Drucken blendet Knöpfe und Abspielen aus.
- **Begründung:** Ohne Server und ohne Konto prüfbar (Z-3, Z-5). Abspielen zeigt anschaulich, wie der Text entstanden ist.
- **Folgen:** Nachträgliche Änderungen an Text oder Kennzahlen fallen auf. Ein von Grund auf künstlich erzeugter Verlauf nicht, solange es keine Signatur gibt (S-001, F-001).

### D-011 · Zuerst für den Computer

- **Entscheidung:** Gestaltet für das Schreiben am Computer (breites Textfeld, Serifenschrift). Auf dem Handy funktioniert alles, die Tests laufen auch im Handy-Format.
- **Begründung:** Längere Texte, für die ein Nachweis gefragt ist (Aufsätze, Bewerbungen), entstehen meist am Computer.
- **Folgen:** Diktat und Wortvorschläge auf dem Handy erzeugen eigene Muster im Verlauf; ob das Handy eine eigene Gestaltung braucht, zeigt der Test (F-008).

### D-012 · Zertifikat als Urkunde, Details für Prüfende aufklappbar

- **Entscheidung:** Das Zertifikat beginnt mit einer Urkunde: Titel, Daten, eine Verlaufskurve (Länge des Texts über die aktive Schreibzeit, mit Strichen für neue Arbeitsblöcke, grosse Einfügungen und Fenster verlassen), drei Zahlen (Schreibzeit, beim Überarbeiten gelöscht, Vermerke) und ein Satz, was es bestätigt und was nicht. Darunter Text und Abspielen, ganz unten aufklappbar „Für Prüfende“ mit allen Kennzahlen und den beiden Kästen (D-005). Einfachere Sprache: „Echtheits-Code“ statt Prüfnummer, keine Dateiformate, Prüfergebnis ohne „Prüfsumme“. Die Kurve berechnet `curve()` in `src/lib/recorder.ts`; sie gehört nicht zum Dateiformat.
- **Begründung:** Wunsch des Inhabers: weniger technisch, schönes Zertifikat. Empfänger (Lehrpersonen, Eltern, Arbeitgeber) sind Laien; die Kurve zeigt auf einen Blick, ob ein Text über Zeit gewachsen und überarbeitet worden ist. Die Nachprüfbarkeit bleibt vollständig erhalten.
- **Folgen:** Die gedruckte Urkunde lässt sich ohne Datei nicht prüfen (S-008). Eine schönere Urkunde wirkt vertrauenswürdiger, ohne sicherer zu sein (S-001). Als Nächstes: Link mit QR-Code auf der Urkunde (F-009).

### D-013 · Zuerst für Lehrpersonen der Sekundarstufe II

- **Entscheidung:** Erste Zielgruppe sind Lehrpersonen der Sekundarstufe II in der Deutschschweiz (Gymnasium, Berufsfachschule) und ihre Schülerinnen und Schüler. Gelegenheitsnutzer (Blog, Bewerbung, Social Media) werden nur günstig nebenbei getestet.
- **Begründung:** Marktanalyse vom 2026-12-14: Dort verlangt jemand einen Nachweis, und die grossen Anbieter zielen auf Hochschulen und Englisch. Gelegenheitsnutzer verlangt niemand einen Nachweis, und Einzelpersonen zahlen kaum. Mitbewerber mit Zertifikat: Turnitin Clarity, Grammarly Authorship, GPTZero Writing Report, TypedTrust, puddin.ai, ValidDraft, Writermark, TypeTrace, Core (meist gratis mit Kontingent, signiert, teilbar per Link). Human Written unterscheidet sich durch gesperrtes Einfügen, kein Konto, Daten nur auf dem Gerät und eine Datei, die ohne Server prüfbar ist.
- **Folgen:** Funktionen wie Aufgabenstellung, Abgabe und Sammelprüfung mehrerer Zertifikate werden wichtiger; Datenschutz für Minderjährige zählt (F-005). Die Urkunde (D-012) richtet sich an Laien als Empfänger.

## Technik und Betrieb

### D-001 · Web-App (PWA) auf GitHub Pages, gleiches Setup wie Cart on the Road und Infotrain

- **Entscheidung:** React 19, Vite, TypeScript, PWA (`vite-plugin-pwa`), später Supabase. Veröffentlicht auf GitHub Pages unter tminder.github.io/humanwritten/ per Push auf `main`. Lint mit oxlint, Tests mit vitest und Playwright. Planung in `docs/01–05`.
- **Begründung:** Bewährtes Setup des Inhabers, ohne Kosten.
- **Folgen:** Eigene Domain und Name offen (F-006).

### D-002 · Neue Versionen automatisch laden, Content-Security-Policy

- **Entscheidung:** Der Service Worker lädt neue Versionen automatisch; zusätzlich vergleicht die App ihre Build-Kennung mit `version.json` und lädt bei Abweichung hart neu, aber nie mitten im Tippen. Im Build gilt eine Content-Security-Policy, die nur die eigene Adresse und Supabase erlaubt.
- **Begründung:** Neueste Version für alle; die CSP verhindert, dass eingeschleuster Code Texte abfliessen lässt.
- **Folgen:** Neue externe Dienste müssen in `vite.config.ts` eingetragen werden.

### D-007 · Texte nur auf dem Gerät, Supabase vorbereitet

- **Entscheidung:** Texte und Verlauf liegen im `localStorage` des Browsers (gespeichert höchstens einmal pro Sekunde und beim Verlassen). `supabase/schema.sql` enthält erst `ping()` und `schema_version()`; der Workflow „Supabase wach halten“ läuft, sobald es ein Supabase-Projekt und `.env.production` gibt.
- **Begründung:** Datensparsam (Z-5); für den MVP genügt das Gerät.
- **Folgen:** Kein Weiterschreiben auf einem anderen Gerät (F-003), Daten weg beim Löschen der Browserdaten.

### D-008 · Oberfläche auf Deutsch und Englisch

- **Entscheidung:** Texte in `src/locales/<sprache>.json` im ICU-Format, Sprache nach Gerät (Deutsch, sonst Englisch). Ein Test prüft Schlüssel und Plural.
- **Begründung:** Zielgruppe zuerst Deutschschweiz; Englisch für internationale Empfänger.
- **Folgen:** Zertifikat erscheint in der Sprache der prüfenden Person.

### D-009 · Nicht in Suchmaschinen, solange im Aufbau

- **Entscheidung:** `noindex` in `index.html`, keine Startseite für Aussenstehende.
- **Begründung:** Noch kein Produkt für die Öffentlichkeit.
- **Folgen:** Vor einem öffentlichen Start: Startseite, Datenschutzerklärung, Impressum (F-005).

### D-010 · Automatische Tests vor jedem Veröffentlichen

- **Entscheidung:** Vor jedem Veröffentlichen prüft GitHub Lint, Unit-Tests (`tests/`: Aufzeichnen, Kennzahlen, Zertifikat, Texte, Schema mit PGlite) und Oberflächen-Tests (`e2e/`: Schreiben, Einfügen gesperrt, grosse Einfügung, Zertifikat ausstellen, prüfen, abspielen, Fälschung erkennen), am Computer und im Handy-Format. Branches und Pull Requests werden ebenfalls geprüft.
- **Begründung:** Ein Fehler in Aufzeichnung oder Prüfung würde falsche Zertifikate erzeugen (Z-2).
- **Folgen:** Neue Funktionen brauchen Tests im selben Commit.
