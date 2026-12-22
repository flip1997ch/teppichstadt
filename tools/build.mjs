// Baut aus src/index.html und den Modulen eine einzelne Datei dist/index.html.
// Jede Zeile "<!-- @include pfad -->" wird durch den Inhalt von src/pfad ersetzt.
// Danach wird jedes <script> auf Syntaxfehler geprüft (Build bricht dann ab).
// Aufruf: node tools/build.mjs   (keine Abhängigkeiten)
import { readFileSync, writeFileSync, mkdirSync, readdirSync, cpSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { execSync } from 'node:child_process';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'src');
const rx = /^<!-- @include (\S+) -->$/;

const used = new Set();
let out = readFileSync(join(src, 'index.html'), 'utf8')
  .split('\n')
  .map(line => {
    const m = line.match(rx);
    if (!m) return line;
    used.add(m[1]);
    return readFileSync(join(src, m[1]), 'utf8').replace(/\n$/, '');
  })
  .join('\n');

// Module, die im Gerüst fehlen, sind fast immer ein Versehen.
for (const dir of ['ui', 'art', 'anim', 'snd', 'game'])
  for (const f of readdirSync(join(src, dir)))
    if (!used.has(`${dir}/${f}`)) throw new Error(`src/${dir}/${f} wird in src/index.html nicht eingebunden`);

// Syntaxprüfung jedes Skriptblocks
let n = 0;
for (const [, code] of out.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
  n++;
  try { new vm.Script(code, { filename: `script-${n}` }); }
  catch (e) { console.error(`Syntaxfehler in Skriptblock ${n}:`, e.message); process.exit(1); }
}

mkdirSync(join(root, 'dist'), { recursive: true });
// Versionsstempel (Git-Stand + Zeit), im Spiel auf dem Startbildschirm und im Hilfe-Dialog sichtbar
let sha = 'lokal';
try { sha = execSync('git rev-parse --short HEAD', { cwd: root }).toString().trim(); } catch (e) {}
const stamp = `${sha} · ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC`;
out = out.replaceAll('@BUILD@', stamp);
writeFileSync(join(root, 'dist', 'index.html'), out);
// Icons und Web-App-Manifest (src/assets/icon/* -> dist/icon/*, manifest.webmanifest -> dist/)
cpSync(join(src, 'assets', 'icon'), join(root, 'dist', 'icon'), { recursive: true });
cpSync(join(src, 'assets', 'manifest.webmanifest'), join(root, 'dist', 'manifest.webmanifest'));
const hash = createHash('sha1').update(out).digest('hex').slice(0, 8);
console.log(`dist/index.html  ${(out.length / 1024).toFixed(0)} KB  ${n} Skripte ok  sha1 ${hash}`);
