  // ---------- Takt ----------
  let lastTick = 0;
  function tick() {
    if (!ctx || ctx.state !== 'running') return;
    const t = ctx.currentTime, dt = Math.min(.5, t - lastTick || .05); lastTick = t;
    const k = 1 - Math.exp(-dt / 3.5);            // Gegend gleitet über einige Sekunden
    for (const n of ['land', 'dorf', 'wasser']) env[n] += (tgt[n] - env[n]) * k;
    const kj = 1 - Math.exp(-dt / 8);             // Jahreszeit gleitet noch langsamer
    for (const n of JZ) jz[n] += (jzT[n] - jz[n]) * kj;
    for (const n in tz) tz[n] += (tzT[n] - tz[n]) * kj;
    nature(t);
    if (mode === 'stille' && t >= until && !ending) beginMusic(t);
    if (ending && t >= until) ending = false;
    if (mode === 'musik') {
      if (nextStep < t) nextStep = t + .05;
      while (nextStep < t + .3) {
        if (step % 16 === 0 && step > 0 && t >= until) { endMusic(nextStep); break; }
        scheduleStep(nextStep); nextStep += STEP * (1 + .07 * jz.herbst + .12 * jz.winter + .12 * tz.nacht);
      }
    }
  }

  // ---------- Effekte ----------
  const last = {};
  const gate = (n, ms) => { const now = performance.now(); if (last[n] && now - last[n] < ms) return false; last[n] = now; return true; };
  let zeichnenIdx = 0, zeichnenZeit = 0;
  const FX = {
    klick(t, o, e) { holz(t, 1900, .12, e); },
    zeichnen(t, o, e) {
      const now = performance.now();
      zeichnenIdx = now - zeichnenZeit > 900 ? 0 : zeichnenIdx + 1; zeichnenZeit = now;
      const seq = [0, 1, 2, 4, 5, 7, 8, 9, 11, 12, 11, 9, 8, 7, 5, 4, 2, 1];
      const d = seq[zeichnenIdx % seq.length] + [0, 0, 7, 7][(o.stufe || 1)];
      holz(t, 180 + (o.stufe || 1) * 40, .05, e);
      marimba(t, deg2m(d), .09, e, rnd(-.2, .2), .5);
    },
    weg(t, o, e) {
      const st = o.stufe || 1, n = clamp(Math.round((o.laenge || 120) / 120), 1, 4);
      noise(t, .12, 500 + st * 300, .7, .12, e, 'lowpass');
      for (let i = 0; i < n; i++) marimba(t + .03 + i * .06, deg2m([0, 2, 4, 7][i] + (st - 1) * 2), .16, e);
      if (st >= 2) kalimba(t + .05 + n * .06, deg2m(7 + (st - 1) * 2 + 7), .1, e, 0);
    },
    abriss(t, o, e) {
      noise(t, .25, 260, .8, .3, e, 'lowpass', brownBuf);
      marimba(t, deg2m(4), .14, e); marimba(t + .1, deg2m(0), .14, e); marimba(t + .2, deg2m(-3), .12, e);
    },
    gebaeude(t, o, e) {
      const typ = o.typ || 'R';
      const cfg = { F: [-3, [0, 2, 4]], R: [0, [0, 2, 4]], C: [0, [0, 2, 4, 7]], I: [-3, [0, 4, 7]], D: [0, [4, 2, 0]], M: [0, [0, 2, 4, 7, 9]], S: [0, [0, 4, 7, 11]] }[typ] || [0, [0, 2, 4]];
      const root = CH[chord] + cfg[0];
      holz(t, 420, .1, e);
      if (typ === 'I') holz(t + .12, 380, .08, e);
      cfg[1].forEach((d, i) => kalimba(t + .06 + i * .07, deg2m(root + d + 7), .16 - i * .012, e));
      if (typ === 'M' || typ === 'S') glocke(t + .45, mtof(deg2m(root + 14)), .03, e);
      if (typ === 'D') glocke(t + .4, mtof(deg2m(14)), .025, e);
    },
    upgrade(t, o, e) {
      const r = CH[chord];
      marimba(t, deg2m(r), .16, e); marimba(t + .09, deg2m(r + 4), .16, e);
      kalimba(t + .2, deg2m(r + 14), .14, e, 0); kalimba(t + .26, deg2m(r + 16), .08, e, .2);
    },
    lieferung(t, o, e) {
      const r = CH[chord], d = r + pick([0, 2, 4]) + 14;
      kalimba(t, deg2m(d), .09, e, rnd(-.5, .5)); kalimba(t + .08, deg2m(d + 2), .06, e, rnd(-.5, .5));
    },
    boot(t, o, e, v = 1) {   // Boot legt an: Schiffshorn, tuckernder Motor, Wellen, Glocke, Anstossen am Steg
      const T = 5;
      // Schiffshorn: tief, voll, setzt leicht von unten an
      [[0, 1.3]].forEach(([dt, len]) => {
        const hg = gain(0, e), hf = ctx.createBiquadFilter(); hf.type = 'lowpass'; hf.frequency.value = 650; hf.Q.value = 2; hf.connect(hg);
        hg.gain.setValueAtTime(0, t + dt); hg.gain.linearRampToValueAtTime(.1 * v, t + dt + .18);
        hg.gain.setValueAtTime(.1 * v, t + dt + len); hg.gain.exponentialRampToValueAtTime(.0001, t + dt + len + .7);
        const f = mtof(deg2m(-7));
        [1, 1.5, 2.01].forEach((r, i) => {
          const os = ctx.createOscillator(); os.type = i ? 'square' : 'sawtooth';
          os.frequency.setValueAtTime(f * r * .94, t + dt); os.frequency.exponentialRampToValueAtTime(f * r, t + dt + .25);
          os.detune.value = rnd(-6, 6); const og = gain([1, .35, .2][i], hf); os.connect(og);
          os.start(t + dt); os.stop(t + dt + len + .8);
        });
      });
      if (o.kurz) return;
      // Motor: tuckern, wird langsamer und leiser
      const s = ctx.createBufferSource(); s.buffer = brownBuf; s.loop = true;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 240;
      const am = gain(0), mg = gain(0, e);
      const lfo = ctx.createOscillator(); lfo.type = 'square';
      lfo.frequency.setValueAtTime(7, t); lfo.frequency.linearRampToValueAtTime(3.5, t + T);
      const ld = gain(.5); lfo.connect(ld); ld.connect(am.gain); am.gain.value = .5;
      s.connect(lp); lp.connect(am); am.connect(mg);
      mg.gain.setValueAtTime(0, t); mg.gain.linearRampToValueAtTime(.3 * v, t + .8);
      mg.gain.setValueAtTime(.3 * v, t + 2.6); mg.gain.linearRampToValueAtTime(0, t + T);
      s.start(t, Math.random()); lfo.start(t); s.stop(t + T + .1); lfo.stop(t + T + .1);
      // Bugwelle und Plätschern am Rumpf
      for (let i = 0; i < 6; i++) noise(t + .6 + i * .6 + rnd(0, .2), rnd(.4, .7), rnd(700, 1300), .8, .05 * v, e);
      // Schiffsglocke: zwei Schläge
      glocke(t + 2.4, mtof(deg2m(14)), .03 * v, e); glocke(t + 2.75, mtof(deg2m(14)), .025 * v, e);
      // Anstossen am Holzsteg und knarrendes Tau
      tone('sine', 70, t + 3.9, .22 * v, .004, .25, e);
      noise(t + 3.9, .2, 300, 1, .18 * v, e, 'lowpass', brownBuf);
      const kn = ctx.createOscillator(), kg = gain(0, e), kf = ctx.createBiquadFilter();
      kf.type = 'bandpass'; kf.frequency.value = 520; kf.Q.value = 4; kn.type = 'sawtooth';
      kn.frequency.setValueAtTime(48, t + 4.2); kn.frequency.linearRampToValueAtTime(30, t + 4.8);
      kn.connect(kf); kf.connect(kg);
      kg.gain.setValueAtTime(0, t + 4.2); kg.gain.linearRampToValueAtTime(.06 * v, t + 4.35); kg.gain.linearRampToValueAtTime(0, t + 4.85);
      kn.start(t + 4.2); kn.stop(t + 4.9);
    },
    zug(t, o, e) {   // Zug fährt ein: Horn, Rollen, Schienenstösse, Bremsen, Luftzischen
      const T = 5.2;
      if (!o.kurz) {
      // Rollen: tiefes Brummen, schwillt an und bremst ab
      const s = ctx.createBufferSource(); s.buffer = brownBuf; s.loop = true;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 1.5;
      lp.frequency.setValueAtTime(160, t); lp.frequency.linearRampToValueAtTime(520, t + 1.6); lp.frequency.linearRampToValueAtTime(220, t + T);
      const rg = gain(0, e);
      rg.gain.setValueAtTime(0, t); rg.gain.linearRampToValueAtTime(.32, t + 1.6);
      rg.gain.setValueAtTime(.32, t + 3); rg.gain.linearRampToValueAtTime(0, t + T);
      s.connect(lp); lp.connect(rg); s.start(t, Math.random()); s.stop(t + T + .1);
      // Schienenstösse: ta-tam ... ta-tam, immer langsamer
      let tc = t + .5, iv = .34;
      while (tc < t + 4.4) {
        const v = Math.min(1, (tc - t) / 1.4) * (1 - Math.max(0, tc - t - 3) / 1.6);
        for (const d of [0, .1]) {
          tone('sine', 95, tc + d, .16 * v, .002, .07, e);
          noise(tc + d, .045, 1900, 2.5, .22 * v, e);
        }
        tc += iv; iv *= 1.07;
      }
      }
      // Zweiklang-Horn: kurz, lang
      [[.35, .35], [.85, .9]].forEach(([dt, len]) => {
        const hg = gain(0, e), hf = ctx.createBiquadFilter(); hf.type = 'lowpass'; hf.frequency.value = 1400; hf.connect(hg);
        hg.gain.setValueAtTime(0, t + dt); hg.gain.linearRampToValueAtTime(.05, t + dt + .05);
        hg.gain.setValueAtTime(.05, t + dt + len); hg.gain.exponentialRampToValueAtTime(.0001, t + dt + len + .25);
        [deg2m(4 + 7), deg2m(6 + 7)].forEach(m => { const os = ctx.createOscillator(); os.type = 'sawtooth'; os.frequency.value = mtof(m); os.detune.value = rnd(-5, 5); os.connect(hf); os.start(t + dt); os.stop(t + dt + len + .3); });
      });
      if (o.kurz) return;
      // Bremsen: leises Quietschen mit Vibrato
      [2900, 3420].forEach((f, i) => {
        const os = ctx.createOscillator(), lfo = ctx.createOscillator(), ld = gain(25), bg = gain(0, e);
        os.frequency.value = f; lfo.frequency.value = 6 + i; lfo.connect(ld); ld.connect(os.frequency); os.connect(bg);
        const t0 = t + 3.1 + i * .15;
        bg.gain.setValueAtTime(0, t0); bg.gain.linearRampToValueAtTime(.012, t0 + .4); bg.gain.linearRampToValueAtTime(0, t0 + 1.3);
        os.start(t0); lfo.start(t0); os.stop(t0 + 1.4); lfo.stop(t0 + 1.4);
      });
      // Halt: Luft zischt ab
      noise(t + T - .2, .9, 3500, .5, .07, e, 'highpass');
    },
    freischaltung(t, o, e) {
      [0, 1, 2, 4, 5, 7].forEach((d, i) => kalimba(t + i * .11, deg2m(d + 7), .17, e, -.5 + i * .2));
      [0, 2, 4].forEach(d => marimba(t + .7, deg2m(d), .14, e, 0, 2));
      glocke(t + .7, mtof(deg2m(21)), .025, e);
    },
    zurueck(t, o, e) {   // Willkommen zurück: leise, warm, aufsteigend
      [0, 2, 4, 7].forEach((d, i) => kalimba(t + i * .16, deg2m(d + 7), .11, e, -.3 + i * .2));
      [0, 4].forEach(d => marimba(t + .6, deg2m(d), .08, e, 0, 2.2));
    },
    baustelle(t, o, e) {  // Baustelle beginnt: Spaten, ein paar Hammerschläge
      noise(t, .18, 900, .8, .1, e, 'lowpass', brownBuf);
      for (let i = 0; i < 3; i++) holz(t + .3 + i * .22, rnd(330, 360), .09, e);
    },
    saege(t, o, e) {      // Sägerei: kurzes Sägen, hin und her
      for (let i = 0; i < 4; i++) {
        const t0 = t + i * .28, s = ctx.createBufferSource(); s.buffer = noiseBuf;
        const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 3;
        f.frequency.setValueAtTime(i % 2 ? 2600 : 1800, t0); f.frequency.linearRampToValueAtTime(i % 2 ? 1800 : 2600, t0 + .24);
        const g = gain(0, e); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(.07, t0 + .06); g.gain.linearRampToValueAtTime(0, t0 + .25);
        s.connect(f); f.connect(g); s.start(t0, Math.random()); s.stop(t0 + .27);
      }
    },
    holzfaellen(t, o, e) { // Axthiebe, Knarren, Baum fällt dumpf
      for (let i = 0; i < 3; i++) { tone('sine', 210, t + i * .45, .14, .001, .08, e); noise(t + i * .45, .06, 1500, 2, .14, e); }
      const k = ctx.createOscillator(), kf = ctx.createBiquadFilter(), kg = gain(0, e);
      k.type = 'sawtooth'; k.frequency.setValueAtTime(40, t + 1.4); k.frequency.linearRampToValueAtTime(22, t + 2.2);
      kf.type = 'bandpass'; kf.frequency.value = 700; kf.Q.value = 5; k.connect(kf); kf.connect(kg);
      kg.gain.setValueAtTime(0, t + 1.4); kg.gain.linearRampToValueAtTime(.05, t + 1.7); kg.gain.linearRampToValueAtTime(0, t + 2.2);
      k.start(t + 1.4); k.stop(t + 2.3);
      tone('sine', 60, t + 2.3, .25, .005, .4, e); noise(t + 2.3, .5, 400, .7, .2, e, 'lowpass', brownBuf);
    },
    einsatz(t, o, e) {   // Sirene ganz dezent und fern: zwei Wechselton-Zyklen, gefiltert
      const art = o.art || 'feuer', hi = { feuer: [440, 587], polizei: [466, 622], sanitaet: [415, 554] }[art] || [440, 587];
      const g = gain(0, e), f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1200; f.connect(g);
      const o1 = ctx.createOscillator(); o1.type = 'triangle'; o1.connect(f);
      const n = 4, len = .55;
      for (let i = 0; i < n; i++) o1.frequency.setValueAtTime(hi[i % 2], t + i * len);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.035, t + .5); g.gain.setValueAtTime(.035, t + n * len - .6); g.gain.linearRampToValueAtTime(0, t + n * len);
      o1.start(t); o1.stop(t + n * len + .05);
    },
    start(t, o, e) {     // Start-Jingle: warm, kurz, holzig
      const ph = [[0, 0], [.18, 2], [.36, 4], [.54, 7], [.9, 9], [1.08, 7]];
      ph.forEach(([dt, d], i) => kalimba(t + dt, deg2m(d + 7), .16, e, -.4 + i * .16));
      [[.9, 0], [.9, 4], [1.5, -3], [1.5, 2]].forEach(([dt, d]) => marimba(t + dt, deg2m(d), .12, e, 0, 1.8));
      gitarre(t + 1.5, deg2m(0), .14, e, -.2); gitarre(t + 1.58, deg2m(4), .12, e, .2); gitarre(t + 1.66, deg2m(7), .1, e, 0);
      glocke(t + 1.5, mtof(deg2m(21)), .02, e);
    },
    fehler(t, o, e) { holz(t, 200, .14, e); holz(t + .12, 160, .12, e); }
  };
  // Spieler-Aktionen klingen immer (nah); alles andere ist Hintergrund: selten, leise, entfernungsabhängig
  const SPIELER = new Set(['klick', 'zeichnen', 'weg', 'abriss', 'fehler', 'freischaltung', 'zurueck', 'start']);
  const GATE = { klick: 40, zeichnen: 110, lieferung: 2500, gebaeude: 1500, upgrade: 1200, baustelle: 5000, saege: 12000, holzfaellen: 15000, boot: 30000, zug: 30000, zurueck: 5000, einsatz: 20000, start: 3000 };
  const fokus = { x: null, y: null };
  let recent = [];
  function naehe(o) {
    if (typeof o.x !== 'number' || fokus.x === null) return .5;
    const d = Math.hypot(o.x - fokus.x, o.y - fokus.y);
    return d < 200 ? 1 : Math.max(0, 1 - (d - 200) / 450);
  }

