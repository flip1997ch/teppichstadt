  // ---------- Natur ----------
  let nextEule = 0, nextFrosch = 0;
  let wind, wasserN, wasserF, regenG, regenAn = 0, wetterReg = null, nextRegen = 0, nextKraehe = 0, nextBird = 0, nextGlocke = 0, nextHammer = 0, nextGrille = 0, nextJingle = 0;
  function loop(buf, dest) { const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.connect(dest); s.start(); return s; }
  function buildNature() {
    const wf = ctx.createBiquadFilter(); wf.type = 'lowpass'; wf.frequency.value = 380;
    wind = gain(0, bus.natur); wf.connect(wind); loop(brownBuf, wf);
    wasserF = ctx.createBiquadFilter(); wasserF.type = 'bandpass'; wasserF.frequency.value = 1100; wasserF.Q.value = .9;
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 300;
    wasserN = gain(0, bus.natur); wasserF.connect(hp); hp.connect(wasserN); loop(noiseBuf, wasserF);
    const rf = ctx.createBiquadFilter(); rf.type = 'lowpass'; rf.frequency.value = 2800;
    const rh = ctx.createBiquadFilter(); rh.type = 'highpass'; rh.frequency.value = 500;
    regenG = gain(0, bus.natur); rf.connect(rh); rh.connect(regenG); loop(noiseBuf, rf);
  }
  function vogel(t, v) {
    const dest = bus.natur, pan = rnd(-.8, .8), art = Math.floor(rnd(0, 3)), p = ctx.createStereoPanner();
    p.pan.value = pan; const g = gain(v, p); p.connect(dest);
    const chirp = (t0, f0, f1, dur, a) => {
      const o = ctx.createOscillator(), e = ctx.createGain(); o.type = 'sine';
      o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
      e.gain.setValueAtTime(0, t0); e.gain.linearRampToValueAtTime(a, t0 + dur * .2); e.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
      o.connect(e); e.connect(g); o.start(t0); o.stop(t0 + dur + .02);
    };
    const base = rnd(2300, 3600);
    if (art === 0) { const n = Math.floor(rnd(2, 5)); for (let i = 0; i < n; i++) chirp(t + i * rnd(.14, .22), base, base * rnd(1.15, 1.4), .09, 1); }
    else if (art === 1) { const n = Math.floor(rnd(7, 13)); for (let i = 0; i < n; i++) chirp(t + i * .055, base * 1.3, base * 1.15, .04, .7); }
    else { chirp(t, base * .7, base * .62, .28, .9); chirp(t + .38, base * .62, base * .55, .34, .8); }
  }
  function eule(t, v) {   // Waldkauz-artig: huu ... hu-huuuu
    const pan = rnd(-.7, .7), f0 = rnd(360, 400);
    [[0, .45, 1], [1.1, .18, .6], [1.35, .9, .9]].forEach(([dt, len, a]) => {
      const o = ctx.createOscillator(), g = gain(0), p = ctx.createStereoPanner(), t0 = t + dt;
      o.frequency.setValueAtTime(f0 * 1.03, t0); o.frequency.linearRampToValueAtTime(f0 * (dt > 1.2 ? .92 : .97), t0 + len);
      const vib = ctx.createOscillator(), vd = gain(dt > 1.2 ? 9 : 3); vib.frequency.value = 11; vib.connect(vd); vd.connect(o.frequency);
      g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(.035 * a * v, t0 + .06); g.gain.setValueAtTime(.035 * a * v, t0 + len * .7); g.gain.linearRampToValueAtTime(0, t0 + len);
      p.pan.value = pan; o.connect(g); g.connect(p); p.connect(bus.natur);
      o.start(t0); vib.start(t0); o.stop(t0 + len + .05); vib.stop(t0 + len + .05);
    });
  }
  function frosch(t, v) {  // kurzes, knarrendes Quaken
    const o = ctx.createOscillator(), am = gain(0), amO = ctx.createOscillator(), ad = gain(.5), f = ctx.createBiquadFilter(), g = gain(0), p = ctx.createStereoPanner();
    o.type = 'sawtooth'; o.frequency.value = rnd(110, 160); amO.frequency.value = rnd(22, 30); amO.connect(ad); ad.connect(am.gain); am.gain.value = .5;
    f.type = 'bandpass'; f.frequency.value = rnd(500, 750); f.Q.value = 4; p.pan.value = rnd(-.6, .6);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.05 * v, t + .03); g.gain.exponentialRampToValueAtTime(.0001, t + .28);
    o.connect(am); am.connect(f); f.connect(g); g.connect(p); p.connect(bus.natur);
    o.start(t); amO.start(t); o.stop(t + .3); amO.stop(t + .3);
  }
  function nature(t) {
    const l = env.land, w = env.wasser, d = env.dorf;
    const sw = .7 + .3 * Math.sin(t * .13) + .15 * Math.sin(t * .41);
    const he = jz.herbst, wi = jz.winter, so = jz.sommer, fr = jz.fruehling;
    const boe = he * Math.max(0, Math.sin(t * .29) * Math.sin(t * .07)) * .9;   // Herbstböen
    const na = tz.nacht;
    wind.gain.setTargetAtTime((.05 + .12 * l) * sw * (1 + .6 * he + .3 * wi + boe) * (1 - .4 * na), t, .6);
    musikFilter.frequency.setTargetAtTime(1500 + 10500 * (1 - wi) * (1 - .85 * na), t, 2);      // Winter und Nacht: gedämpft
    if (he > .2 && chance(he * .035)) noise(t, rnd(.25, .5), rnd(2500, 4500), .6, .018 * he, bus.natur, 'highpass');   // Laub raschelt
    if (t >= nextGrille) {                                                         // Grillen: Sommer, und jede Nacht ausser im Winter
      const a = (so * (1 - na) * .8 + na * (1 - wi) * (.6 + .8 * so)) * Math.max(l, .3) * (1 - .6 * d);
      if (a > .1) for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) tone('sine', 4500 + r * 40, t + r * .19 + i * .032, .009 * a, .004, .014, bus.natur, r % 2 ? .5 : -.4);
      nextGrille = t + rnd(.6, 1.3);
    }
    if (t >= nextRegen) { regenAn = chance(.55) ? 1 : 0; nextRegen = t + rnd(40, 90); }   // Herbst: Regenschauer kommen und gehen
    const rg = wetterReg !== null ? wetterReg : he * regenAn;   // sichtbares Wetter (SND.setWetter) hat Vorrang vor dem Zufallsschauer
    regenG.gain.setTargetAtTime(.028 * rg, t, 4);
    if (rg > .3 && chance(rg * .25)) tone('sine', rnd(1800, 3200), t, .01 * rg, .001, .03, bus.natur, rnd(-.7, .7));   // Tropfen
    if (t >= nextKraehe) {                                                         // Winter: Krähen in der Ferne
      if (wi > .4 && nextKraehe) {
        const n = Math.floor(rnd(2, 4)), pan = rnd(-.8, .8);
        for (let i = 0; i < n; i++) {
          const t0 = t + i * rnd(.35, .5), o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = gain(0), p = ctx.createStereoPanner();
          o.type = 'sawtooth'; o.frequency.setValueAtTime(rnd(560, 640), t0); o.frequency.linearRampToValueAtTime(rnd(430, 480), t0 + .22);
          f.type = 'bandpass'; f.frequency.value = 1300; f.Q.value = 3; p.pan.value = pan;
          g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(.03 * wi, t0 + .03); g.gain.exponentialRampToValueAtTime(.0001, t0 + .26);
          o.connect(f); f.connect(g); g.connect(p); p.connect(bus.natur); o.start(t0); o.stop(t0 + .3);
        }
      }
      nextKraehe = t + rnd(30, 70);
    }
    if (t >= nextEule) {                                                           // Nacht: Eule ruft
      if (na > .6 && nextEule) eule(t, na);
      nextEule = t + rnd(25, 60);
    }
    if (t >= nextFrosch) {                                                         // Nacht am Wasser: Frösche (nicht im Winter)
      const a = na * env.wasser * (1 - wi);
      if (a > .15 && nextFrosch) for (let i = 0, n = Math.floor(rnd(2, 5)); i < n; i++) frosch(t + i * rnd(.3, .45), a);
      nextFrosch = t + rnd(6, 16);
    }
    if (t >= nextJingle) {                                                         // Winter: Glöckchen
      if (wi > .4 && nextJingle) for (let i = 0; i < 10; i++) { const f = rnd(2600, 3400); tone('sine', f, t + i * rnd(.06, .11), .006 * wi, .001, .25, bus.natur); tone('sine', f * 2.7, t + i * .08, .002 * wi, .001, .1, bus.natur); }
      nextJingle = t + rnd(25, 50);
    }
    wasserN.gain.setTargetAtTime(w * .05 * (1 - .55 * wi) * (.85 + .15 * Math.sin(t * .7)), t, .4);
    wasserF.frequency.setTargetAtTime(900 + 500 * Math.sin(t * .23) + rnd(-150, 150), t, .3);
    if (w > .1 && chance(w * .12)) {           // Plätschern
      const f = rnd(500, 1200), o = ctx.createOscillator(), e = ctx.createGain();
      o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * rnd(1.5, 2.4), t + .05);
      e.gain.setValueAtTime(.025 * w, t); e.gain.exponentialRampToValueAtTime(.0001, t + .06);
      o.connect(e); e.connect(bus.natur); o.start(t); o.stop(t + .08);
    }
    const birdAmt = l * (1 - .6 * d) * Math.max(0, 1 + .6 * fr - .25 * so - .55 * he - .9 * wi) * (1 - na) * (1 + 1.6 * tz.morgen + .5 * tz.abend);   // Morgen: Vogelkonzert
    if (t >= nextBird) {
      if (birdAmt > .08) vogel(t + .05, .04 * birdAmt);
      nextBird = t + rnd(3, 11) / (.4 + birdAmt);
    }
    if (t >= nextGlocke) {
      if (l > .55 && wi < .5 && na < .5 && nextGlocke) { glocke(t, rnd(520, 600), .018, bus.natur); glocke(t + rnd(.3, .6), rnd(520, 600), .012, bus.natur); }
      nextGlocke = t + rnd(35, 80);
    }
    if (t >= nextHammer) {
      if (d > .3 && na < .5 && nextHammer) { const n = Math.floor(rnd(3, 6)); for (let i = 0; i < n; i++) holz(t + i * .42, rnd(260, 300), .05 * d, bus.natur); }
      nextHammer = t + rnd(18, 40);
    }
  }

