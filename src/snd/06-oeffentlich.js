  // ---------- Öffentlich ----------
  const SND = {
    start() {
      if (!ctx && !build()) return;
      if (ctx.state === 'suspended') ctx.resume();
      if (!started) {
        started = true;
        lastTick = ctx.currentTime;
        mode = 'stille'; until = ctx.currentTime + 3;      // kurz Natur, dann setzt Musik ein
        nextBird = ctx.currentTime + 1.5;
        timer = setInterval(tick, 50);
        document.addEventListener('visibilitychange', () => {
          if (!ctx) return;
          if (document.hidden) ctx.suspend(); else ctx.resume();
        });
      }
    },
    play(name, opt = {}) {
      if (!ctx || ctx.state !== 'running' || !FX[name]) return;
      const spieler = SPIELER.has(name) || opt.spieler;
      let v = 1;
      if (!spieler) {
        const now = performance.now();
        recent = recent.filter(x => now - x < 4000);
        if (recent.length >= 3) return;                      // höchstens 3 Hintergrund-Effekte in 4 s
        v = naehe(opt) * (1 / (1 + .6 * recent.length));
        if (name === 'lieferung') v *= .6;
        if (v < .15) return;                                  // weit weg: gar nicht
        if (GATE[name] && !gate(name, GATE[name])) return;
        recent.push(now);
        if ((name === 'boot' || name === 'zug') && v < .6) opt = { ...opt, kurz: true };
      } else if (GATE[name] && !gate(name, GATE[name])) return;
      const g = gain(v, bus.effekte);
      FX[name](ctx.currentTime + .01, opt, g);
      setTimeout(() => g.disconnect(), 8000);
    },
    setFokus(x, y) { fokus.x = x; fokus.y = y; },
    setTageszeit(h) {       // Stunde 0..24 (Kommastellen erlaubt), gleitet wie die Jahreszeit
      h = ((+h % 24) + 24) % 24; if (isNaN(h)) return;
      tzT.nacht = h < 5 ? 1 : h < 7 ? 1 - (h - 5) / 2 : h < 19 ? 0 : h < 21 ? (h - 19) / 2 : 1;
      tzT.morgen = Math.max(0, 1 - Math.abs(h - 6) / 1.5);
      tzT.abend = Math.max(0, 1 - Math.abs(h - 20) / 1.5);
    },
    setWetter(w) { wetterReg = w && w.art === 'regen' ? Math.max(0, Math.min(1, +w.staerke || 0)) : 0; },   // {art, staerke} aus WEATHER.get(): Regenton folgt dem Bild
    setJahreszeit(j) {      // 'fruehling'|'sommer'|'herbst'|'winter' oder Zahl 0..4 (Kommastellen blenden, 3.5 = Winter→Frühling)
      if (j && typeof j === 'object') {            // SEASON.get(): {name, w:{fruehling,...}}
        if (j.w && JZ.some(n => typeof j.w[n] === 'number')) { for (const n of JZ) jzT[n] = clamp(+j.w[n] || 0); return; }
        j = j.name;
      }
      let v = typeof j === 'string' ? JZ.indexOf(j) : +j;
      if (!(v >= 0)) return;
      v = v % 4; const a = Math.floor(v), f = v - a;
      for (const n of JZ) jzT[n] = 0;
      jzT[JZ[a]] = 1 - f; jzT[JZ[(a + 1) % 4]] += f;
    },
    setUmgebung(u = {}) { for (const k of ['land', 'dorf', 'wasser']) if (typeof u[k] === 'number') tgt[k] = clamp(u[k]); },
    setEpoche(n) { epoche = clamp(n | 0, 0, 4); },
    setPause(b) { pause = !!b; applyVolumes(); },
    setLautstaerke(v = {}) { for (const k of ['master', 'musik', 'natur', 'effekte']) if (typeof v[k] === 'number') S[k] = clamp(v[k]); save(); applyVolumes(); },
    getLautstaerke() { return { ...S }; },
    setStumm(b) { S.stumm = !!b; save(); applyVolumes(); },
    istStumm() { return S.stumm; },
    weiter() { if (ctx) until = ctx.currentTime; },
    status() {
      const t = ctx ? ctx.currentTime : 0;
      return { tageszeit: { ...tz }, jahreszeit: { ...jz }, laeuft: !!ctx && ctx.state === 'running', phase: mode, rest: Math.max(0, until - t), akkord: chord, epoche, umgebung: { ...env }, master: S.master };
    }
  };
  global.SND = SND;
})(window);

