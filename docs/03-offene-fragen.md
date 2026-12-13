# Offene Fragen

Stand: 2026-12-13 · Nur Fragen, die aktuell offen sind.

| ID | Frage | Warum wichtig |
| --- | --- | --- |
| F-001 | Sollen Zertifikate auf einem Server signiert werden, damit sich kein Verlauf künstlich erzeugen lässt? Variante a: beim Ausstellen signieren (Text verlässt dafür kurz das Gerät). Variante b: Während des Schreibens regelmässig Prüfsummen mit Zeitstempel an den Server senden (Text bleibt auf dem Gerät, der Verlauf ist zeitlich verankert). | Ohne Signatur kann jemand mit Programmierkenntnissen ein gültiges Zertifikat fälschen (S-001). Mitbewerber mit Zertifikat (z. B. TypedTrust) werben mit kryptografischem Nachweis. Mit Server: Datenschutz und Betrieb; Kosten im Gratis-Rahmen von Supabase (500 000 Funktionsaufrufe pro Monat; Variante b mit einer Prüfsumme alle 30 Sekunden reicht für rund 4000 Schreibstunden pro Monat), darüber Pro-Plan 25 Dollar pro Monat. |
| F-002 | Für wen zuerst: Schulen und Hochschulen (Lehrperson stellt Aufgabe, Schüler schreiben, Lehrperson prüft), Bewerbungen, Wettbewerbe, Journalismus? | Bestimmt Funktionen wie Aufgabenstellung, Abgabe, Fristen, Sammelprüfung mehrerer Zertifikate. Für Hochschulen gibt es schon grosse Anbieter mit Schreibverlauf und Abspielen (Turnitin Clarity, Grammarly Authorship, GPTZero Writing Report), dazu kleinere mit Zertifikat aus einem eigenen Editor (TypedTrust, puddin.ai) und Selbstdeklarationen ohne Nachweis (Authors Guild „Human Authored“ für Bücher); Human Written unterscheidet sich durch gesperrtes Einfügen, kein Konto, Daten nur auf dem Gerät und eine Datei, die ohne Server prüfbar ist. |
| F-003 | Sollen Texte auch auf einem Server gespeichert werden können (mit Konto), damit man auf einem anderen Gerät weiterschreiben kann? | Heute geht ein Text verloren, wenn man die Browserdaten löscht (D-007). |
| F-004 | Weitere Massnahmen? Zum Beispiel Vollbild beim Schreiben verlangen, Rechtschreibprüfung ausschalten, Diktat sperren, Tipprhythmus auswerten (Abtippen erkennen), Schreibzeit begrenzen. | Jede Massnahme erschwert Missbrauch, stört aber ehrliche Schreibende (Z-1) oder verspricht mehr, als sie halten kann (Z-2). |
| F-005 | Ab wann braucht es Startseite, Datenschutzerklärung und Impressum? | Vor dem ersten Test mit Aussenstehenden. |
| F-006 | Endgültiger Name und Domain? „Human Written“ ist der Arbeitstitel. | Vor dem ersten Test, damit Zertifikate und Links gültig bleiben. |
| F-007 | Geschäftsmodell: gratis für Schreibende und bezahlt für Schulen? Pro Zertifikat? | Bestimmt Funktionen und Hosting (GitHub Pages erlaubt keine kommerziellen Dienste). |
| F-008 | Braucht das Schreiben auf dem Handy eine eigene Gestaltung oder eigene Regeln (Diktat, Wortvorschläge)? | Handy-Tastaturen fügen ganze Wörter auf einmal ein; das verändert die Kennzahlen (D-011). |
