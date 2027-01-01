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

## Wichtig für neue Threads (Stand 17.12.2026)
- Arbeitsweise: Branch `claude/<thema>` ab `main`, PR, Philipp mergt. Tests nur auf Abruf (Test-Thread nicht automatisch anstossen), eigene Kurzchecks: `node tools/build.mjs`, `node tools/smoke.cjs dist/index.html`.
- Headless-Test: `dist/index.html` kopieren und vor `addEventListener('beforeunload',save);` den Haken `window.__ev=s=>eval(s);` einfügen, dann mit Playwright + `/usr/bin/google-chrome` laden und per `__ev('...')` Spielzustand lesen. Test-Spielstände (localStorage `teppichstadt-v3`): `/mnt/project-files/tests/saves/`.
- Neuzeichnen: Änderungen am Netz/an Gebäuden nur mit `netDirty=true` melden; `netLocal()` (04-wegnetz.js) zeichnet dann nur betroffene Rechtecke. `dirty=true` nur, wenn wirklich alles neu muss.
- Leistung: `dpr` sinkt automatisch bei Ruckeln (`perfTick`, 23-schleife.js), Taste F zeigt Messwerte.
- Felder: `src/game/03b-felder.js` (Polygon-Felder `f.poly`, `growField`/`fieldsFix` formen sie um Strassen, Wasser, Wald, Gebäude; ältere Rechteck-Felder werden beim Anfassen umgeformt).
- Hof-Ausbau: `src/game/18b-hof-ausbau.js` (Preise `HOF_UP`, Ernte/Fahrzeug, Menü `#hm`). Markt: `07b-marktplatz.js` (Polygon, `ART.plaza`).
- Grafik kommt vom Visuals-Thread (`/mnt/project-files/visuals/art.js`) und wird in `src/art/` übernommen; neue ART-Funktionen im `return{...}` von `src/art/15-deko-menschen.js` eintragen.
- Artifact (slug 1a643345-b367-4d16-81b9-f4685c57e8df) NICHT mehr nach Merges aktualisieren: Philipp nutzt es nie (18.12.). Nur auf ausdrücklichen Wunsch.
- Kreisel (18.12.): feste Fläche `RFOOT(n)` (06-fahrzeuge.js) = Mittellinie `RR` + Fahrbahn + Gehweg; Häuser/Markt/Blockrand fragen sie ab. `ringPlan/ringApply/placeCtrl` in 04-wegnetz.js (Radius je nach Platz, `n.rr` gespeichert; Häuser weichen nur nach Vorschau+Bestätigung), Vorschau `ringGhost` in 16-zeichnen.js.
- Höfe (22.12.): Grundhof = `ART.building('F',1,seed)` bleibt unverändert, Ausbauten werden in `src/art/09b-hof-anbauten.js` (`ART.farmBuild`, Platz `FARM_ADD` 140x112, `b.fu===2`) an feste Plätze angebaut; alter Grosshof `farmUp` (`b.fu===1`) wird bei Gelegenheit umgestellt. Reihenfolge der Ausbauten je Hof zufällig (`hofOrder`), Preis nach Stufe (`HOF_P`). Wirkungen in 18b-hof-ausbau.js.
- App-Icon (22.12.): Kreisel mit Auto (Variante B). Quellen/PNGs in `src/assets/icon/` (icon.svg, hintergrund/vordergrund für adaptives Android-Icon), `src/assets/manifest.webmanifest`; der Build kopiert beides nach `dist/`.
- App installieren (22.12.): `src/game/27-installieren.js` fängt `beforeinstallprompt` ab, eigener Hinweis `#inst` (Fenstersystem-Optik), erst der Tipp ruft `prompt()` auf. Kein Service Worker (Chrome braucht ihn nicht mehr; vermeidet veraltete Versionen). localStorage `teppichstadt-inst`: 'ok' = nie wieder, sonst Zeit des Wegtippens (7 Tage Pause). Nicht auf Startbild/Tutorial/Rückkehr-Fenster/andere Fenster.
- Parks (25.12.): `src/art/14e-parks.js` (`ART.park/parkSize/parkSd`, Typen PKS Spielplatz, PKR Rosengarten, PKH Hundewiese, PKP Pocketpark, PKM Picknickwiese, PKT Stadtpark, PKU Stadtpark am Teich; Modi static/dyn/light, Schatten über `a`) und `src/game/13e-parks.js` (entstehen selten von selbst, Schwellen `PK_RULES`, höchstens 1 Park je 48 EW, Platzsuche `pkLot/pkFree/pkShore`, Wirkung +3 % Steuern je Park-Art, Spielplatz +3 % Wachstum). `ART.animal` dreht das Tier nicht: vorher `g.rotate(Richtung)`. Entwurfsbilder und Szene: /mnt/project-files/parks/.
- Häuser am Wasser (1.1.2027): `src/art/12c-wasserhaeuser.js` (`ART.waterHouse`, Arten F Fischerhaus, S Speicher, V Uferhaus, B Bootshaus, P Pfahlhaus, G Gasthaus; im Spiel als Typ `'W'+Art` über `b.wh`), Platzsuche `waterLots`/`wasserHinten` in `07-entwicklung.js`. Nur neue Wohnhäuser, Wasser muss hinter dem Haus liegen (Steg endet bei Tiefe/2+22). Kein Garten, nicht zu Blöcken verschmelzbar.
