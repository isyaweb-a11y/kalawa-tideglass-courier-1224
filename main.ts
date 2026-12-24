// KALAWA — The Tideglass Courier, handed in for make.fun's open world game
// bounty. The game itself is the static site under game/ (canvas, ES modules,
// no network, no library); this program copies game/ and screenshots/ to the
// output directory and writes dossier.json with the kit's vendored
// buildDossier, byte for byte as the gate rebuilds it.
//
// Run it the way the grader does, with MAKEFUN_OUTPUT_DIR standing in for
// /output:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play it with:  node serve.ts   then open http://localhost:8080

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError, type DossierCaps } from "./vendor/makefun-game.ts";

const entryRoot = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The gate's own caps: at most 4 screenshots of 256 KiB, game/ within 993
// entries and 48 MiB, paths within 1000 bytes, dossier text within 160 KiB.
const gateCaps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyEntryIntoOutput(): void {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(entryRoot, "game"), join(outputDir, "game"), { recursive: true });
  mkdirSync(join(outputDir, "screenshots"), { recursive: true });
  const shots = join(entryRoot, "screenshots");
  if (existsSync(shots)) {
    cpSync(shots, join(outputDir, "screenshots"), { recursive: true });
  }
}

function writeDossier(): boolean {
  try {
    writeFileSync(join(outputDir, "dossier.json"), buildDossier(outputDir, gateCaps));
    return true;
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    console.error(`main.ts: dossier refused: ${err.message}`);
    console.error("main.ts: check screenshots (3-4 images, each at most 256 KiB) and game/ size, then rerun.");
    process.exitCode = 1;
    return false;
  }
}

function countFiles(dir: string): number {
  if (!existsSync(dir)) return 0;
  return readdirSync(dir, { withFileTypes: true }).reduce(
    (total, entry) => total + (entry.isDirectory() ? countFiles(join(dir, entry.name)) : 1),
    0,
  );
}

copyEntryIntoOutput();
if (writeDossier()) {
  const gameFiles = countFiles(join(outputDir, "game"));
  const shotFiles = countFiles(join(outputDir, "screenshots"));
  console.log(
    `KALAWA handed in: ${gameFiles} game files, ${shotFiles} screenshots, dossier.json written.`,
  );
}
