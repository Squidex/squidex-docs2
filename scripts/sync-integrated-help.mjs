// @ts-check
/**
 * Mirror the canonical `integrated-help/` folder into `05-integrated/`.
 *
 * The Squidex frontend fetches in-app help from a fixed raw GitHub path:
 *   https://raw.githubusercontent.com/squidex/squidex-docs2/master/05-integrated/<page>.md
 * Raw GitHub URLs cannot redirect, and older/self-hosted Squidex installs are pinned to that
 * path forever, so `05-integrated/` must keep serving the same files. Edit help content only in
 * `integrated-help/`; this script regenerates `05-integrated/` as a byte-for-byte copy.
 *
 * Run `npm run sync-help` after changing anything under `integrated-help/`, and commit both
 * folders. CI runs this and fails if the two are out of sync.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SRC = path.join(ROOT, 'integrated-help');
const DEST = path.join(ROOT, '05-integrated');

if (!fs.existsSync(SRC)) {
  console.error('integrated-help/ not found — run from the repo root.');
  process.exit(1);
}

// Rebuild the mirror from scratch so deletions and renames propagate.
fs.rmSync(DEST, {recursive: true, force: true});

let count = 0;
const copyDir = (src, dest) => {
  fs.mkdirSync(dest, {recursive: true});
  for (const entry of fs.readdirSync(src, {withFileTypes: true})) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else { fs.copyFileSync(s, d); count++; }
  }
};
copyDir(SRC, DEST);

console.log(`Mirrored ${count} file(s): integrated-help/ -> 05-integrated/`);
