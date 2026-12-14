// main.ts — ABYSSAL RIG harness (best-fishing-game-20261213-1200).
// Copies game/ + screenshots/ to the output dir and writes dossier.json
// via vendor/makefun-game.ts (unchanged from the official kit).
// Outside the grader: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { cpSync, existsSync, mkdirSync, writeFileSync, readFileSync, readdirSync, lstatSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
function countTree(dir: string): { files: number; bytes: number } {
  let files = 0; let bytes = 0;
  const walk = (d: string): void => {
    for (const name of readdirSync(d)) {
      const p = join(d, name); const st = lstatSync(p);
      if (st.isDirectory()) walk(p); else if (st.isFile()) { files += 1; bytes += st.size; }
    }
  };
  if (existsSync(dir)) walk(dir);
  return { files, bytes };
}
mkdirSync(outDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
} else mkdirSync(join(outDir, 'screenshots'), { recursive: true });
try {
  writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`dossier refused: ${err.message}`);
    process.exitCode = 1;
  } else throw err;
}
if (process.exitCode !== 1) {
  const g = countTree(join(outDir, 'game'));
  const s = countTree(join(outDir, 'screenshots'));
  const sha = createHash('sha256').update(readFileSync(join(outDir, 'game', 'index.html'))).digest('hex');
  console.log(`ABYSSAL RIG build ok: game/ ${g.files} files, ${g.bytes} bytes; screenshots/ ${s.files} files, ${s.bytes} bytes; dossier written.`);
  console.log(`game/index.html sha256: ${sha}`);
  console.log('entry: ABYSSAL RIG — brighter lure, richer fish, predator follows the light');
  console.log(`dossier: ${join(outDir, 'dossier.json')}`);
}
