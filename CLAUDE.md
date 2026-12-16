# Teppichstadt – Arbeitsregeln für Claude

Entspanntes Aufbauspiel (Canvas 2D, kein Framework, keine Abhängigkeiten).
Projektsprache Deutsch (Code-Kommentare, Commits, UI-Texte).

## Aufbau
- `src/index.html` – Gerüst. Jede Zeile `<!-- @include pfad -->` wird beim Build durch `src/pfad` ersetzt.
- `src/ui/` – `style.css`, `body.html` (HUD/Dock), `dialoge.html`.
- `src/art/` – ART, Zeichenbibliothek (eine IIFE über alle Dateien verteilt, Kopf in `01-kopf-helfer.js` mit API-Übersicht).
- `src/anim/` – ANIM und Pakete (Leben, Menschen, Jahreszeiten, Nacht, Einsätze).
- `src/snd/` – SND, Web-Audio-Musik und Effekte (eine IIFE).
- `src/game/` – Spiellogik. ALLE Dateien bilden zusammen EINEN Block `{ ... }` (gemeinsame `let`/`const`),
  sie sind nur in sich zusammen gültiges JS. Reihenfolge = Nummer im Dateinamen = Reihenfolge im Gerüst.
- `tools/build.mjs` – baut `dist/index.html` (eine Datei, für Artifact und GitHub Pages) und prüft die Syntax jedes Skripts.
- `tools/smoke.cjs` – Kurzcheck im Headless-Browser.

## Regeln, um Aufwand klein zu halten
- Nie `dist/` lesen oder bearbeiten, nie die ganze Datei laden. Mit `grep -n` die Stelle in `src/` suchen und
  nur die betroffenen Zeilen lesen/ändern.
- Nach jeder Änderung `node tools/build.mjs` (bricht bei Syntaxfehlern ab). Für grössere Änderungen zusätzlich
  `node tools/smoke.cjs dist/index.html`.
- Neue Datei in `src/<modul>/` immer auch in `src/index.html` eintragen (Build meldet vergessene Dateien).
- Spielstand liegt in localStorage `teppichstadt-v3`. Format nur abwärtskompatibel ändern.
- Ein Thema pro Commit, Commit-Nachricht auf Deutsch.

## Veröffentlichen
- Push/Merge auf `main` → GitHub Action `Pages` baut und veröffentlicht automatisch:
  https://flip1997ch.github.io/teppichstadt/
- Das bestehende Claude-Artifact wird aus `dist/index.html` veröffentlicht (publish_files, as `index.html`).
