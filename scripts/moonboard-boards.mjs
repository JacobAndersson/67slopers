/**
 * Imports optional local MoonBoard wall photographs (one per layout) for photorealistic
 * hold overlays without committing third-party Moon Climbing imagery to the repository.
 *
 *   node scripts/moonboard-boards.mjs <2016|2017|2019|mini2020> path/to/board.png
 *   node scripts/moonboard-boards.mjs --ensure
 *   node scripts/moonboard-boards.mjs --clear
 *
 * Imported images live in `assets/moonboard/` and the generated manifest lives in
 * `src/lib/moonboard/generated/board-images.ts` — both are git-ignored. When absent,
 * `MoonBoard` renders its built-in sculpted 3D-shaded vector holds instead.
 */
import fs from 'node:fs';
import path from 'node:path';

const LAYOUTS = ['2016', '2017', '2019', 'mini2020'];
const EXTS = ['.png', '.jpg', '.jpeg', '.webp'];
const ASSETS_DIR = 'assets/moonboard';
const OUT_DIR = 'src/lib/moonboard/generated';
const OUT_FILE = `${OUT_DIR}/board-images.ts`;

function writeManifest() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const entries = [];
  for (const layout of LAYOUTS) {
    const ext = EXTS.find((e) => fs.existsSync(`${ASSETS_DIR}/${layout}${e}`));
    if (ext) {
      entries.push(
        `  '${layout}': require('../../../../${ASSETS_DIR}/${layout}${ext}') as number,`
      );
    }
  }
  const body =
    entries.length > 0
      ? `export const BOARD_IMAGES: Partial<Record<LayoutId, number>> = {\n${entries.join('\n')}\n};\n`
      : `export const BOARD_IMAGES: Partial<Record<LayoutId, number>> = {};\n`;
  const source =
    `import type { LayoutId } from '../types';\n\n` +
    `/** Optional local board photos imported via \`scripts/moonboard-boards.mjs\` (git-ignored). */\n` +
    body;
  fs.writeFileSync(OUT_FILE, source);
}

const arg1 = process.argv[2];
if (!arg1) {
  throw new Error(
    'Usage: node scripts/moonboard-boards.mjs <2016|2017|2019|mini2020> <image-path> | --ensure | --clear'
  );
}

if (arg1 === '--ensure') {
  if (!fs.existsSync(OUT_FILE)) {
    writeManifest();
  }
  process.exit(0);
}

if (arg1 === '--clear') {
  if (fs.existsSync(ASSETS_DIR)) fs.rmSync(ASSETS_DIR, { recursive: true, force: true });
  writeManifest();
  console.log('Cleared local MoonBoard images.');
  process.exit(0);
}

const layout = arg1;
const srcPath = process.argv[3];
if (!LAYOUTS.includes(layout) || !srcPath) {
  throw new Error(`Expected layout (${LAYOUTS.join(', ')}) and an image file path.`);
}
const ext = path.extname(srcPath).toLowerCase();
if (!EXTS.includes(ext)) {
  throw new Error(`Unsupported image extension "${ext}". Use one of: ${EXTS.join(', ')}`);
}
fs.mkdirSync(ASSETS_DIR, { recursive: true });
// Remove any older file with a different extension for this layout.
for (const oldExt of EXTS) {
  const existing = `${ASSETS_DIR}/${layout}${oldExt}`;
  if (fs.existsSync(existing)) fs.rmSync(existing);
}
const dest = `${ASSETS_DIR}/${layout}${ext}`;
fs.copyFileSync(srcPath, dest);
writeManifest();
console.log(`Imported ${dest} and updated ${OUT_FILE}.`);
