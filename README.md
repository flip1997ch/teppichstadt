# Teppichstadt

Ein entspanntes Aufbauspiel im Look alter Auto-Spielteppiche: Wege frei zeichnen, die Stadt wächst nebenher.

**Spielen:** https://flip1997ch.github.io/teppichstadt/ (am Handy quer halten)

## Entwickeln
```
node tools/build.mjs          # baut dist/index.html
node tools/smoke.cjs          # Kurzcheck im Headless-Browser (braucht playwright)
```
Der Code liegt aufgeteilt in `src/` (siehe `CLAUDE.md`). Jeder Push auf `main` wird automatisch veröffentlicht.
