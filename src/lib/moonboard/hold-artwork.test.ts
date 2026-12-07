import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { Resvg } from '@resvg/resvg-js';

import { LAYOUTS } from './boards';
import { buildHoldLayerSvg } from './hold-artwork';

/**
 * The pre-rendered MoonBoard hold layers are built from `hold-map.ts` + `hold-artwork.ts`.
 * This test catches drift if anyone edits hold shapes, materials or placements without running
 * `npm run moonboard:layers`.
 */
for (const layout of LAYOUTS) {
  test(`${layout.id}: pre-rendered hold layers match hold-artwork.ts`, () => {
    const dir = `assets/moonboard-layers/${layout.id}`;
    const check = (file: string, setId?: number) => {
      const svg = buildHoldLayerSvg(layout.id, setId);
      const expected = Buffer.from(
        new Resvg(svg, { fitTo: { mode: 'original' } }).render().asPng()
      );
      const actual = readFileSync(`${dir}/${file}`);
      assert.ok(
        expected.equals(actual),
        `${dir}/${file} is stale: run \`npm run moonboard:layers\` and commit the updated PNGs`
      );
    };

    check('all.png');
    for (const setId of layout.holdSets) {
      check(`set-${setId}.png`, setId);
    }
  });
}
