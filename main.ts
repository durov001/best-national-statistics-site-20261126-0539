// Tally of Nations — hand-in program (Node 22, standard library only).
//
// The site lives in app/ beside this file: plain static files, no build step,
// nothing fetched from the network at runtime. This program copies app/ and
// screenshots/ into the hand-in directory and writes dossier.json there with
// the vendored make.fun library, so the scorer can rebuild the same dossier
// byte for byte from the same files. vendor/makefun-frontend.ts stays untouched.
//
// v2 (29 Nov 2026): the same 96 verified 2024 figures, plus a world map
// (app/map.js), a findings strip, CSV download and a 2030 projector in
// app/main.js, family-coloured charts in app/charts.js. No figure changed.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

// The directory this file sits in, and the hand-in directory we write to.
const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Caps from the competition's gate: the dossier holds at most 160 KiB of
// source text; at most 4 screenshots of 256 KiB each; app/ at most 993
// files and directories and 16 MiB in all.
const DOSSIER_TEXT_MAX_BYTES = 163840;
const SCREENSHOT_MAX = 4;
const SCREENSHOT_MAX_BYTES = 262144;
const APP_MAX_FILES = 993;
const APP_MAX_BYTES = 16777216;

function copyTree(from: string, to: string): void {
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true });
}

mkdirSync(outDir, { recursive: true });

// Fail fast when the site or its screenshots are missing: a hand-in with no
// screenshots fails the gate, so say so here instead of writing a dossier
// the scorer would refuse.
if (!existsSync(join(repoRoot, "app", "index.html"))) {
  throw new Error("app/index.html is missing — nothing to hand in");
}
if (!existsSync(join(repoRoot, "app", "data.js"))) {
  throw new Error("app/data.js is missing — the site has no figures to hand in");
}
if (!existsSync(join(repoRoot, "app", "map.js"))) {
  throw new Error("app/map.js is missing — the home page map cannot render");
}
const shotDir = join(repoRoot, "screenshots");
if (!existsSync(shotDir)) {
  throw new Error("screenshots/ is missing — the gate needs 3 or 4 screenshots");
}

copyTree(join(repoRoot, "app"), join(outDir, "app"));
copyTree(shotDir, join(outDir, "screenshots"));

writeFileSync(
  join(outDir, "dossier.json"),
  buildDossier(outDir, {
    text_max_bytes: DOSSIER_TEXT_MAX_BYTES,
    screenshots: { max: SCREENSHOT_MAX, max_bytes: SCREENSHOT_MAX_BYTES },
    app_max_files: APP_MAX_FILES,
    app_max_bytes: APP_MAX_BYTES,
  }),
);
