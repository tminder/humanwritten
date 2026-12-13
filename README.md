# Human Written

Ein Editor im Browser, in dem man Texte selbst schreibt. Jede Änderung wird mit Zeit aufgezeichnet, Einfügen von aussen ist gesperrt, grosse Einfügungen und Zeit ausserhalb des Fensters werden vermerkt. Am Ende gibt es ein **Zertifikat über den Schreibverlauf**: eine Datei, die jede Person auf der Prüfseite öffnen, nachrechnen und abspielen kann.

Das Zertifikat bestätigt, wie der Text entstanden ist, nicht dass keine KI genutzt wurde: Abtippen von einem anderen Bildschirm lässt sich nicht verhindern. Es sagt das auch so.

**App:** https://tminder.github.io/humanwritten/ – Texte bleiben nur im eigenen Browser.

## Entwickeln

```bash
npm install
npm run dev        # Entwicklungsserver
npm test           # Unit-Tests (Aufzeichnen, Kennzahlen, Zertifikat, Texte, Datenbank-Schema)
npm run e2e        # Oberflächen-Tests im Browser (Playwright)
npm run lint
npm run build
```

Ein Push auf `main` prüft alles und veröffentlicht auf GitHub Pages.

## Aufbau

- `src/lib/recorder.ts` – Schreibverlauf: Schritte, Abspielen, Kennzahlen
- `src/lib/certificate.ts` – Zertifikat ausstellen, prüfen, herunterladen
- `src/lib/docs.ts` – Texte auf dem Gerät
- `src/ui/` – Editor, Zertifikat, Abspielen
- `supabase/schema.sql` – Datenbank (vorbereitet, noch ohne Daten)

## Planung

Ziele, Entscheidungen, offene Fragen, technische Schulden und regelmässige Prüfungen in [`docs/`](docs/README.md).
