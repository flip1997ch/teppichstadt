  // ---------- Bausteine ----------
  function tone(type, f, t, peak, att, dec, dest, pan) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + att);
    g.gain.exponentialRampToValueAtTime(.0001, t + att + dec);
    o.connect(g);
    if (pan) { const p = ctx.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(dest); } else g.connect(dest);
    o.start(t); o.stop(t + att + dec + .05);
    return o;
  }
  function noise(t, dur, f, q, peak, dest, type = 'bandpass', buf) {
    const s = ctx.createBufferSource(); s.buffer = buf || noiseBuf;
    const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(peak, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(fl); fl.connect(g); g.connect(dest);
    s.start(t, Math.random() * 2); s.stop(t + dur + .02);
  }

  // Kalimba: Grundton + unharmonischer Zungen-Oberton + kurzer Anschlag
  function kalimba(t, m, v, dest = musikIn, pan = rnd(-.35, .35)) {
    const f = mtof(m);
    tone('sine', f, t, v, .004, 1.9, dest, pan);
    tone('sine', f * 5.95, t, v * .18, .002, .22, dest, pan);
    tone('triangle', f * 2, t, v * .08, .003, .35, dest, pan);
    noise(t, .018, f * 3, 2, v * .25, dest);
  }
  // Marimba: Grundton + 4. Teilton (typisch Holzstab)
  function marimba(t, m, v, dest = musikIn, pan = rnd(-.25, .25), len = 1.1) {
    const f = mtof(m);
    tone('sine', f, t, v, .003, len, dest, pan);
    tone('sine', f * 3.98, t, v * .3, .002, .14, dest, pan);
    tone('sine', f * 9.9, t, v * .06, .001, .04, dest, pan);
    noise(t, .012, 2400, 1, v * .12, dest);
  }
  // Zupfgitarre (Karplus-Strong), Puffer pro Ton gecacht
  const ksCache = {};
  function ksBuf(m) {
    if (ksCache[m]) return ksCache[m];
    const sr = ctx.sampleRate, N = Math.round(sr / mtof(m)), len = Math.floor(sr * 1.8);
    const b = ctx.createBuffer(1, len, sr), d = b.getChannelData(0), ring = new Float32Array(N);
    let lp = 0; for (let i = 0; i < N; i++) { lp = lp * .5 + (Math.random() * 2 - 1) * .5; ring[i] = lp; }
    let p = 0;
    for (let i = 0; i < len; i++) { const nx = (p + 1) % N, v = ring[p]; d[i] = v; ring[p] = .5 * (v + ring[nx]) * .9965; p = nx; }
    return (ksCache[m] = b);
  }
  function gitarre(t, m, v, dest = musikIn, pan = rnd(-.4, .4)) {
    const s = ctx.createBufferSource(); s.buffer = ksBuf(m);
    const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 2200;
    const g = gain(v * 1.4), p = ctx.createStereoPanner(); p.pan.value = pan;
    s.connect(fl); fl.connect(g); g.connect(p); p.connect(dest);
    s.start(t); s.stop(t + 1.8);
  }
  function holz(t, f, v, dest) {           // Holzblock / Klopfen
    tone('sine', f, t, v, .001, .06, dest);
    noise(t, .03, f * 2.2, 3, v * .4, dest);
  }
  function glocke(t, f, v, dest) {         // kleine Kuh-/Marktglocke
    [1, 2.76, 5.4, 8.93].forEach((r, i) => tone('sine', f * r, t, v / (i + 1), .002, 1.6 / (i + 1), dest));
  }

