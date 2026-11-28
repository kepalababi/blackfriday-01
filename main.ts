// Black Friday Deal Finder — the entry program (Node 22, standard library
// only). The site lives in app/ next to this file: plain static files that
// a browser opens with no build step and no network request, its deals in
// its own data file. This program hands the site in: it copies app/ and
// screenshots/ into the output directory and writes dossier.json there —
// the summary the judge reads (the screenshots, the first load's files and
// bytes, and the site's source) — using the vendored make.fun library.
// vendor/makefun-frontend.ts must stay exactly as the kit shipped it: the
// scorer rebuilds the dossier with its own copy and compares the two byte
// for byte, so any edit there fails the gate.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const root = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

function copyTree(name) {
  const from = join(root, name);
  if (!existsSync(from)) return;
  mkdirSync(join(out, name), { recursive: true });
  cpSync(from, join(out, name), { recursive: true });
}

mkdirSync(out, { recursive: true });
copyTree("app");
copyTree("screenshots");

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes
// the bytes; the others refuse an entry the scorer would refuse — more
// than 4 screenshots or one over 256 KiB; more than 993 files and
// directories in app/ or 16 MiB of app files. app/ counts beside /output's
// own 1000-entry cap, its screenshots/ and dossier.json.
writeFileSync(
  join(out, "dossier.json"),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
