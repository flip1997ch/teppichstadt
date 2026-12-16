  // ---------- Musik ----------
  const BPM = 74, STEP = 60 / BPM / 2;     // Achtel
  let mode = 'stille', until = 0, nextStep = 0, step = 0, chord = 'I', motif = null, motifs = [];
  let drone = null, ending = false, lv = {};

  function newMotif(dens) {
    const m = new Array(16).fill(null); let off = pick([0, 2, 4, 7]);
    for (let i = 0; i < 16; i++) {
      const strong = i % 4 === 0 ? 1.6 : i % 2 === 0 ? 1 : .55;
      if (chance(dens * strong)) {
        off = clamp(off + pick([-2, -1, 1, 1, 2, 3, -3, 0]), -3, 9);
        m[i] = off;
      }
    }
    if (m.every(x => x === null)) m[0] = 0;
    return m;
  }
  function mutate(m) {
    const c = m.slice(), i = Math.floor(Math.random() * 16);
    c[i] = c[i] === null ? pick([0, 2, 4]) : chance(.4) ? null : c[i] + pick([-1, 1]);
    return c;
  }
  function melDeg(root, off) {
    let d = root + off;
    const r = ((d % 7) + 7) % 7, tones = [root, root + 2, root + 4].map(x => ((x % 7) + 7) % 7);
    if (!PENTA.has(r) && !tones.includes(r)) d -= 1;
    return d;
  }
  function levels() {
    const e = epoche, d = env.dorf, l = env.land, w = env.wasser;
    return {
      dens: (.2 + .12 * d + .03 * Math.min(e, 4) - .05 * l + .05 * jz.fruehling - .06 * jz.winter) * (1 - .35 * tz.nacht),
      bass: .32,
      marimba: e >= 1 ? (.1 + .25 * d + .08 * l) * (1 - .5 * tz.nacht) : 0,
      gitarre: e >= 2 ? clamp(d * 1.2 - .1) * (e >= 3 ? .26 : .2) * (1 - tz.nacht) : 0,
      shaker: e >= 3 ? clamp(d * 1.6 - .7) * .05 * (e >= 4 ? 1.4 : 1) * (1 - tz.nacht) : 0,
      wasser: w,
      drone: l * .045 + .025 * tz.nacht
    };
  }

  function beginMusic(t) {
    mode = 'musik'; ending = false;
    until = t + rnd(100, 170);
    step = 0; nextStep = t + .1; chord = 'I';
    lv = levels();
    motifs = [newMotif(lv.dens)]; motif = motifs[0];
    phaseG.gain.cancelScheduledValues(t);
    phaseG.gain.setValueAtTime(phaseG.gain.value, t);
    phaseG.gain.linearRampToValueAtTime(1, t + 4);
    startDrone(t);
  }
  function endMusic(t) {
    ending = true;
    const r = CH.I;
    marimba(t, deg2m(r - 7), .34, musikIn, 0, 2.5);
    [r, r + 2, r + 4, r + 7].forEach((d, i) => kalimba(t + i * STEP * 1.5, deg2m(d + 7), .2 - i * .025));
    phaseG.gain.setTargetAtTime(0, t + 5, 1.5);
    stopDrone(t + 4);
    mode = 'stille'; until = t + rnd(35, 75);
  }
  function startDrone(t) {
    stopDrone(t);
    const g = gain(0, musikIn), fl = ctx.createBiquadFilter();
    fl.type = 'lowpass'; fl.frequency.value = 420; fl.connect(g);
    const os = [deg2m(-7), deg2m(-3), deg2m(0)].map((m, i) => {
      const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = mtof(m); o.detune.value = rnd(-6, 6);
      const og = gain([1, .7, .35][i], fl); o.connect(og); o.start(t); return o;
    });
    drone = { g, os };
  }
  function stopDrone(t) {
    if (!drone) return;
    const d = drone; drone = null;
    d.g.gain.cancelScheduledValues(t); d.g.gain.setTargetAtTime(0, t, 1.2);
    d.os.forEach(o => o.stop(t + 8));
  }

  function scheduleStep(t) {
    const s = step % 16;
    t += (step % 2 ? STEP * .06 : 0) + rnd(-.006, .006);   // leichter Swing, menschlich
    if (s === 0) {
      if (step > 0) chord = chance((jz.herbst + jz.winter) * .35) ? pick(['vi', 'ii', 'IV']) : pick(NEXT[chord]);   // Herbst/Winter: mehr Moll
      lv = levels();
      if (chance(.3)) motifs.push(newMotif(lv.dens));
      if (motifs.length > 3) motifs.shift();
      motif = chance(.55) ? pick(motifs) : mutate(pick(motifs));
      if (drone) drone.g.gain.setTargetAtTime(lv.drone, t, 2);
      if (lv.wasser > .3 && chance(lv.wasser * .5)) {      // Wasser: perlendes Arpeggio
        const r = CH[chord];
        [r + 7, r + 9, r + 11, r + 14].forEach((d, i) => kalimba(t + STEP * 3 + i * STEP * .33, deg2m(d + 7), .07 + .03 * lv.wasser));
      }
    }
    const root = CH[chord];
    // Bass auf 1 jedes Takts, im Dorf auch auf 3
    if (s % 8 === 0) marimba(t, deg2m(root - 7), lv.bass, musikIn, 0, 1.6);
    if (s % 8 === 4 && lv.gitarre > .1 && chance(.6)) marimba(t, deg2m(root - 3), lv.bass * .6, musikIn, 0, 1);
    // Melodie
    const off = motif[s];
    if (off !== null) {
      const d = melDeg(root, off);
      if (!(lv.gitarre > .15 && chance(.15))) kalimba(t, deg2m(d + 7 + (chance(.25 * jz.fruehling) ? 7 : 0)), rnd(.16, .24));
    }
    // Marimba-Gegenstimme auf Offbeats
    if (lv.marimba && s % 4 === 2 && chance(lv.marimba * 1.4)) {
      marimba(t, deg2m(root + pick([2, 4, 7])), lv.marimba * .7);
    }
    // Gitarre: gebrochener Akkord
    if (lv.gitarre > .02) {
      const pat = [0, 4, 7, 9, 7, 4, 2, 4];
      if (s % 2 === 0 || chance(.4)) gitarre(t, deg2m(root + pat[s % 8] - (s % 8 === 0 ? 7 : 0)), lv.gitarre * (s % 4 === 0 ? 1 : .7));
    }
    // Shaker
    if (lv.shaker > .003) noise(t, .05, 7000, .8, lv.shaker * (s % 2 ? .6 : 1), musikIn, 'highpass');
    step++;
  }

