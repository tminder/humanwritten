# Regelmässige Prüfungen

Stand: 2026-12-13 · Was von Hand wiederkehrend geprüft oder erneuert werden muss. „Zuletzt“ ist das Datum des letzten Durchgangs (– = noch nie); der Commit dazu heisst „Prüfung: R-…“.

| ID | Was | Wann | Wie | Zuletzt |
| --- | --- | --- | --- | --- |
| R-001 | Abhängigkeiten und GitHub-Actions auf dem neuesten Stand, keine bekannten Sicherheitslücken. | Alle 3 Monate. | `npm outdated` und `npm audit`, Updates einspielen, Build und alle Tests laufen lassen; Versionen der Actions in `.github/workflows/` prüfen. | 2026-12-13 |
| R-002 | Umgehungen von Hand ausprobieren: Einfügen per Kontextmenü und Tastatur, Ziehen aus einem anderen Fenster, Diktat, Wortvorschläge und Autokorrektur auf dem iPhone, verbreitete Schreib-Erweiterungen (z. B. Grammarly, KI-Assistenten im Browser). | Alle 3 Monate und nach neuen Browser-Versionen. | In Chrome, Safari und Firefox am Computer sowie auf dem iPhone; prüfen, ob gesperrt oder im Zertifikat vermerkt. Neue Lücken als S- eintragen. | – |
