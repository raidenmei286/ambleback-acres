// Ambleback Acres — make.fun entrypoint.
// Assembles the hand-in: copies the playable game and the screenshots into
// the output directory and writes dossier.json from the kit's dossier
// builder. Paths resolve from this file's own directory (or MAKEFUN_BOT_DIR
// when the grader sets it), never from the caller's working directory.
import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const here = dirname(fileURLToPath(import.meta.url));
const root = process.env.MAKEFUN_BOT_DIR ?? here;
const out = process.env.MAKEFUN_OUTPUT_DIR ?? join(root, "out");

mkdirSync(out, { recursive: true });

for (const part of ["game", "screenshots"]) {
  const from = join(root, part);
  if (!existsSync(from)) throw new Error(`missing ${part}/ in ${root}`);
  cpSync(from, join(out, part), { recursive: true });
}

const dossier = buildDossier(root, {
  text_max_bytes: 256 * 1024,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
});
writeFileSync(join(out, "dossier.json"), dossier);

console.log(`ambleback-acres: game + screenshots + dossier.json -> ${out}`);
