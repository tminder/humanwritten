# Technische Schulden

Priorität: **hoch**: vor dem Test mit echten Nutzern beheben · **mittel**: vor einem öffentlichen Start · **niedrig**: wenn es stört

Stand: 2026-12-14 · Nur Schulden, die aktuell im Code bestehen.

| ID | Schuld | Auswirkung | Lösungsidee | Prio |
| --- | --- | --- | --- | --- |
| S-001 | Zertifikate sind nicht signiert. Wer das Format kennt, kann einen Verlauf mit einem Skript erzeugen (z. B. Zeichen für Zeichen mit zufälligen Pausen) und daraus ein gültiges Zertifikat herstellen. Auch ein Programm, das Tastendrücke simuliert, ist nicht von echtem Tippen zu unterscheiden. | Ein Zertifikat beweist heute nur, dass es nachträglich nicht verändert wurde. | Signatur auf dem Server (F-001); bis dahin auf dem Zertifikat ehrlich darauf hinweisen. Auch mit Zeitstempeln während des Schreibens bleibt ein Programm möglich, das in Echtzeit tippt; das verhindert keine Signatur. | hoch |
| S-002 | Eigener Text darf nur eingefügt werden, wenn er genau dem zuletzt im Editor kopierten Text entspricht; die Liste gilt nur bis zum Neuladen. Kopieren und Einfügen im Editor ist nicht automatisch getestet (Zwischenablage im Testbrowser). | Wer nach dem Neuladen einen eigenen Absatz verschieben will, wird abgewiesen. | Eigene Textstücke mit dem Text speichern; Test mit erlaubter Zwischenablage. | mittel |
| S-003 | Der Verlauf liegt vollständig im `localStorage` (etwa 5 MB pro Adresse). Ein langer Text mit Überarbeitungen kann das sprengen; Speicherfehler werden verschluckt, ohne Hinweis. | Bei sehr langen Texten geht der Verlauf beim Neuladen verloren. | Verlauf in IndexedDB, Hinweis bei Speicherfehler, kompaktere Speicherung. | mittel |
| S-005 | Die Prüfung rechnet die Kennzahlen nach. Jede Änderung an `stats()` lässt ältere Zertifikate als „verändert“ erscheinen. | Alte Zertifikate würden nach einer Verbesserung ungültig. | Bei Änderung `version` erhöhen und die alte Berechnung für alte Versionen behalten. | niedrig |
| S-006 | Icon und Logo sind ein schlichter Entwurf (Feder auf Bernstein). | Wirkt unfertig. | Gestalten, sobald der Name feststeht (F-006). | niedrig |
| S-007 | `npm audit` meldet Lücken in `glob` und `minimatch` über `vite-plugin-pwa` → `workbox-build`. Betrifft nur den Build, nicht die App. | Kein Risiko für Nutzer; Bericht bleibt rot. | Bei R-001 prüfen, ob eine neue Version des Plugins sie schliesst. | niedrig |
| S-008 | Die gedruckte oder als PDF gesicherte Urkunde enthält weder Verlauf noch Datei. Wer nur das Papier erhält, kann sie nicht prüfen; der Echtheits-Code lässt sich nur mit der Datei vergleichen. | Eine gedruckte Urkunde ist leicht nachzumachen. | QR-Code mit Link zur Prüfung (F-009) oder PDF mit eingebetteter Zertifikatsdatei, die die Prüfseite annimmt. | mittel |
