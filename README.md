# Knochen-Quiz

Ein einfaches 3D-Quiz zum Lernen der menschlichen Knochen.

**Online spielen:** https://nffabio.github.io/knochen-quiz/

- **Quiz:** Am Skelett wird ein Knochen blau markiert, du tippst seinen Namen ein (Deutsch, Latein oder Englisch, kleine Tippfehler sind ok). Kein Zeitlimit. Mit „Lösung“ siehst du die Antwort. Über die Filter kannst du nur Kopf, Rumpf, Arm & Hand oder Becken, Bein & Fuß üben.
- **Erkunden:** Knochen anklicken oder suchen und Namen nachlesen.

> **Hinweis:** Diese App dient ausschließlich dem Gehirntraining und dem spielerischen Lernen. Sie wurde mit Hilfe einer KI erstellt. Knochennamen, Übersetzungen und Zuordnungen beruhen nicht auf fachlich geprüften medizinischen Daten und können Fehler enthalten. Kein medizinisches Lehrmittel, kein Ersatz für Fachliteratur, Unterricht oder ärztliche Beratung. (Das 3D-Modell stammt aus dem Datensatz BodyParts3D.)

## Starten

- **Lokal:** einfach `index.html` doppelklicken. Es braucht keinen Webserver und kein Internet. (Per Doppelklick zeigt Chrome statt Inter evtl. eine Systemschrift, weil Browser Schriften von `file://` blockieren – online passt es.)
- **GitHub Pages:** alle Dateien ins Repo laden (`node_modules` nicht). Dann unter **Settings → Pages → Source: „Deploy from a branch“** den Branch `main` mit Ordner `/ (root)` wählen. Nach ca. einer Minute läuft das Spiel unter `https://<dein-name>.github.io/<repo>/`.

## Dateien

| Datei | Inhalt |
|---|---|
| `index.html` | Layout und Styles |
| `src/app.js` | 3D-Szene (three.js 0.170) und Spiellogik – **hier bearbeiten** |
| `src/bones.js` | Knochen-Datenbank: Namen DE/LAT/EN und Regionen |
| `app.bundle.js` | Gebaute Version von `src/` inkl. three.js (wird von `index.html` geladen) |
| `skeleton.glb` | Skelett, über 250 einzeln benannte Teile, ca. 2,6 MB |
| `model.js` | Dasselbe Modell als Base64, damit es auch per Doppelklick lädt |
| `fonts/` | Schrift Inter, lokal eingebunden (keine Verbindung zu Google) |

Nach Änderungen in `src/` oder an `skeleton.glb` neu bauen:

```bash
npm install
npm run build
```

Weitere Namen für einen Knochen (z. B. Synonyme) trägst du in `src/bones.js` bei `de`, `la` oder `en` ein.

## Impressum & Datenschutz

Stehen im Spiel unter „Impressum“ (`index.html`, Abschnitt `#info`). Es werden keine externen Ressourcen geladen, keine Cookies gesetzt und nichts gespeichert.

## Lizenzen

- **Code** (`index.html`, `src/`, `tools/`): MIT, siehe `LICENSE`. `app.bundle.js` enthält zusätzlich three.js (MIT, © three.js authors).
- **Schrift** (`fonts/`): Inter, SIL Open Font License 1.1, siehe `fonts/OFL.txt`.
- **3D-Modell** (`skeleton.glb`, `model.js`): CC BY-SA 4.0, siehe `LICENSE-MODEL.txt`. Es basiert auf
  - „BodyParts3D – The Database Center for Life Science“, CC BY-SA 2.1 Japan
  - „Z-Anatomy – The libre 3D atlas of anatomy“, CC BY-SA 4.0 (https://github.com/Z-Anatomy/Models-of-human-anatomy)

  Änderungen: nur Knochen behalten (ohne Bänder, Bandscheiben, Kehlkopf- und Nasenknorpel), Netze vereinfacht, Namen vereinheitlicht, als GLB exportiert.

