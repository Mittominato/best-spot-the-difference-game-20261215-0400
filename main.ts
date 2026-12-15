// Lantern Twins — entrypoint for the make.fun spot-the-difference bounty.
//
// The game itself is the static site in game/ (index.html plus ES
// modules, no build step, no network). This program is only the
// courier: it copies game/ and screenshots/ from beside this file
// into the output directory and writes dossier.json there with the
// vendored make.fun library, so the judge reads exactly the files
// that were play-tested.
//
// Paths resolve from import.meta.url, never from the working
// directory, so `node /path/to/main.ts` behaves identically from
// anywhere. Outside the grader, MAKEFUN_OUTPUT_DIR stands in for
// /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const gameDir = join(here, 'game');
const shotsDir = join(here, 'screenshots');

if (!existsSync(join(gameDir, 'index.html'))) {
  console.error('main.ts: game/index.html is missing beside main.ts; nothing written.');
  process.exit(1);
}

mkdirSync(out, { recursive: true });
cpSync(gameDir, join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(shotsDir)) {
  cpSync(shotsDir, join(out, 'screenshots'), { recursive: true });
}

// The scorer's caps: only text_max_bytes shapes the dossier bytes;
// the rest refuse an entry the scorer would refuse anyway (more than
// 4 screenshots or one over 256 KiB, an oversized game tree, ...).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function treeBytes(dir: string): number {
  let total = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    total += entry.isDirectory() ? treeBytes(path) : statSync(path).size;
  }
  return total;
}

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  const shots = existsSync(shotsDir)
    ? readdirSync(shotsDir).filter((name) => !name.startsWith('.')).sort()
    : [];
  console.log(
    'Lantern Twins dossier written: ' + dossier.byteLength + ' bytes, ' +
    'game/ ' + treeBytes(gameDir) + ' bytes, screenshots: ' +
    (shots.join(', ') || '(none)'));
} catch (err) {
  if (err instanceof DossierError) {
    console.error('main.ts: no dossier.json written: ' + err.message);
    process.exit(1);
  }
  throw err;
}
