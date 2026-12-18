// Lanternfall — Ember Court Card Duels: entry program for the make.fun
// "best card game" bounty.
//
// The game itself is the static site in game/ (open game/index.html in a
// desktop browser; it plays offline with no network request). This program
// hands it in: it copies game/ and screenshots/ next to itself into the
// output directory and writes dossier.json there with the vendored
// make.fun library, which is the summary the judge reads.
//
// Local run:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outDir, { recursive: true });
cpSync(join(here, 'game'), join(outDir, 'game'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

// The caps the scorer enforces, so a local run refuses exactly what the
// grader would refuse: at most 4 screenshots of 256 KiB, a game tree of at
// most 993 entries / 48 MiB, and paths under game/ of at most 1000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(outDir, caps);
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  console.log('dossier.json written (' + dossier.length + ' bytes)');
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error('buildDossier refused this entry: ' + err.message);
  process.exitCode = 1;
}
