// Skyline Courier — hand-in program for the make.fun flight game bounty.
//
// Node 22, standard library only. It takes the game and its screenshots
// from beside this file and hands them in: game/ and screenshots/ are
// copied into the output directory, and dossier.json is written there
// with the vendored make.fun library, so the judge can read the entry.
//
// The output directory is /output in the grader. Anywhere else, set
// MAKEFUN_OUTPUT_DIR to point at a folder instead:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The program only writes inside the output directory, never back into
// the repository, so it runs the same way when the repository is
// mounted read-only. Running it twice writes the same bytes.

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

function freshDir(path: string): void {
  rmSync(path, { recursive: true, force: true });
  mkdirSync(path, { recursive: true });
}

function copyTree(name: string): void {
  const from = join(repoRoot, name);
  const to = join(outDir, name);
  if (!existsSync(from)) {
    throw new Error(`missing ${name}/ beside main.ts`);
  }
  cpSync(from, to, { recursive: true });
}

function handIn(): void {
  freshDir(outDir);
  copyTree("game");
  copyTree("screenshots");
  const dossier = buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  });
  writeFileSync(join(outDir, "dossier.json"), dossier);
  console.log(`handed in Skyline Courier to ${outDir}`);
}

handIn();
