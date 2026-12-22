/* SND – Musik, Natur und Effekte für den Strassenbau-Simulator.
   Reines Web Audio, keine Dateien. Alles klingt holzig (Kalimba, Marimba, Zupfgitarre)
   und in F-Dur, damit Effekte immer zur Musik passen.

   Schnittstelle:
     SND.start()                         im ersten Klick/Tastendruck aufrufen (Autoplay-Sperre)
     SND.play(name, opt)                 'klick' 'zeichnen' 'weg'{stufe,laenge} 'abriss'
                                         'gebaeude'{typ:R|C|I|F|D|M|S} 'upgrade' 'lieferung'
                                         'boot' 'zug' 'freischaltung' 'fehler' 'zurueck'
                                         'baustelle' 'saege' 'holzfaellen'
     SND.setUmgebung({land,dorf,wasser}) je 0..1, Gegend um den Mauszeiger, wird intern geglättet
     SND.setJahreszeit(j)                'fruehling' 'sommer' 'herbst' 'winter' oder 0..4 stufenlos, gleitet über ~20 s
     SND.setWetter({art,staerke})        Regenton folgt dem sichtbaren Wetter (WEATHER.get()), Vorrang vor dem Zufallsschauer
     SND.setTageszeit(h)                 Stunde 0..24: Nacht mit Grillen, Eulen, Fröschen am Wasser, Musik gedämpft;
                                         Morgen mit Vogelkonzert. Noch nicht im Spiel (Tag/Nacht kommt später).
     SND.play('einsatz',{art,x,y})      art feuer|polizei|sanitaet: sehr leise, ferne Sirene (Hintergrund, alle 20 s max.)
     SND.play('start')                   Start-Jingle für den Startbildschirm
     SND.setFokus(x, y)                  Mauszeiger in Weltkoordinaten. Hintergrund-Ereignisse mit opt.x/opt.y
                                         werden mit Abstand leiser, ab ~650 px stumm, Boot/Zug dann nur Horn.
                                         Ohne Position: halbe Lautstärke. opt.spieler=true = vom Spieler ausgelöst.
     SND.setEpoche(n)                    0 Hof, 1 Weiler, 2 Dorf, 3 Kleinstadt, 4 Stadt
     SND.setPause(bool)                  Musik leiser, Natur und Effekte bleiben
     SND.setLautstaerke({master,musik,natur,effekte})  je 0..1, wird gespeichert
     SND.setStumm(bool)
     SND.status()  SND.weiter()          Anzeige und Test (Phase überspringen)
*/
(function (global) {
  'use strict';
  const KEY = 'strassenbau-audio';
  const S = { master: .8, musik: .7, natur: .6, effekte: .8, stumm: false };
  try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const chance = p => Math.random() < p;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

  // ---------- Tonart ----------
  const BASE = 53;                       // F3
  const MAJ = [0, 2, 4, 5, 7, 9, 11];
  const PENTA = new Set([0, 1, 2, 4, 5]); // F G A C D
  const deg2m = d => BASE + 12 * Math.floor(d / 7) + MAJ[((d % 7) + 7) % 7];
  const CH = { I: 0, ii: 1, IV: 3, V: 4, vi: 5 };
  const NEXT = { I: ['vi', 'IV', 'ii', 'IV'], vi: ['IV', 'ii', 'IV'], IV: ['I', 'V', 'ii', 'I'], ii: ['V', 'IV'], V: ['I', 'vi', 'I'] };

  // ---------- Graph ----------
  let ctx = null, master, comp, bus = {}, musikIn, phaseG, rev, noiseBuf, brownBuf;
  let started = false, timer = null;
  const env = { land: 1, dorf: 0, wasser: .3 }, tgt = { land: 1, dorf: 0, wasser: .3 };
  // Jahreszeiten als Gewichte, gleiten langsam ineinander (Frühling, Sommer, Herbst, Winter)
  const JZ = ['fruehling', 'sommer', 'herbst', 'winter'];
  const jz = { fruehling: 0, sommer: 1, herbst: 0, winter: 0 }, jzT = { ...jz };
  let musikFilter = null;
  // Tageszeit: nacht 0..1, morgen/abend = Dämmerungsbuckel
  const tz = { nacht: 0, morgen: 0, abend: 0 }, tzT = { ...tz };
  let epoche = 0, pause = false;

  function makeNoise(sec, brown) {
    const len = ctx.sampleRate * sec, b = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c); let last = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        if (brown) { last = (last + .02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w;
      }
    }
    return b;
  }
  function makeReverb(sec) {
    const len = ctx.sampleRate * sec, b = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c); let lp = 0;
      for (let i = 0; i < len; i++) {
        lp = lp * .6 + (Math.random() * 2 - 1) * .4;   // etwas dumpfer = wärmer
        d[i] = lp * Math.pow(1 - i / len, 3);
      }
    }
    const cv = ctx.createConvolver(); cv.buffer = b; return cv;
  }
  function gain(v, to) { const g = ctx.createGain(); g.gain.value = v; if (to) g.connect(to); return g; }

  function build() {
    const AC = global.AudioContext || global.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16; comp.ratio.value = 3; comp.attack.value = .01; comp.release.value = .3;
    comp.connect(ctx.destination);
    master = gain(0, comp);
    rev = makeReverb(3.2); const revOut = gain(.9, master); rev.connect(revOut);
    for (const k of ['musik', 'natur', 'effekte']) {
      bus[k] = gain(0, master);
      bus[k].connect(gain({ musik: .38, natur: .25, effekte: .18 }[k], rev));
    }
    phaseG = gain(0, bus.musik);
    musikFilter = ctx.createBiquadFilter(); musikFilter.type = 'lowpass'; musikFilter.frequency.value = 12000; musikFilter.connect(phaseG);
    musikIn = gain(1, musikFilter);
    noiseBuf = makeNoise(3, false); brownBuf = makeNoise(4, true);
    applyVolumes(true);
    buildNature();
    return true;
  }

  function applyVolumes(now) {
    if (!ctx) return;
    const t = ctx.currentTime, tc = now ? .01 : .15;
    master.gain.setTargetAtTime(S.stumm ? 0 : S.master * .9, t, tc);
    bus.musik.gain.setTargetAtTime(S.musik * (pause ? .35 : 1), t, pause ? .8 : tc);
    bus.natur.gain.setTargetAtTime(S.natur, t, tc);
    bus.effekte.gain.setTargetAtTime(S.effekte * .5, t, tc);   // Effekte bewusst unter Musik und Natur
  }

