// SUNSPOOL submission entry point.
// Copies the playable game and its four screenshots into the output
// folder in a stable sorted order, then asks the supplied make.fun kit
// to build dossier.json. Node standard library only; no network use.
// For local play run `node serve.ts` and open the printed address.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const rootDir = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// Submission limits handed to the kit dossier builder.
const limits = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// Plain code-unit ordering keeps every run byte-for-byte identical.
function compareNames(a: string, b: string): number {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}

// Recursively copy one folder, refusing symbolic links, and report
// how many regular files were copied.
function copyTree(source: string, target: string): number {
  fs.mkdirSync(target, { recursive: true });
  let copied = 0;
  const names = fs.readdirSync(source).sort(compareNames);
  for (const name of names) {
    const from = path.join(source, name);
    const to = path.join(target, name);
    const info = fs.lstatSync(from);
    if (info.isSymbolicLink()) {
      throw new Error(`Symbolic link not allowed: ${from}`);
    }
    if (info.isDirectory()) {
      copied += copyTree(from, to);
    } else if (info.isFile()) {
      fs.copyFileSync(from, to);
      copied += 1;
    }
  }
  return copied;
}

fs.mkdirSync(outputDir, { recursive: true });
const gameCount = copyTree(
  path.join(rootDir, 'game'),
  path.join(outputDir, 'game'),
);
const shotCount = copyTree(
  path.join(rootDir, 'screenshots'),
  path.join(outputDir, 'screenshots'),
);

try {
  const dossier = buildDossier(outputDir, limits);
  fs.writeFileSync(path.join(outputDir, 'dossier.json'), dossier, 'utf8');
  const size = Buffer.byteLength(dossier, 'utf8');
  console.log(
    `SUNSPOOL ready: ${gameCount} game files, ` +
      `${shotCount} screenshots, dossier.json ${size} bytes.`,
  );
} catch (error) {
  if (!(error instanceof DossierError)) throw error;
  console.error(`main.ts: dossier not written: ${error.message}`);
  process.exitCode = 1;
}
