import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { getStaticLocs, SITE_URL } from '../src/utils/sitemap.js';

test('as páginas do Sisu estão no sitemap estático, que também define o prerender', async () => {
    const locs = getStaticLocs(await readFile(new URL('../public/sitemap.xml', import.meta.url), 'utf8'));
    for (const path of ['/sisu/notas-de-corte', '/sisu/calculadora-enem', '/sisu/comparar']) {
        assert.equal(locs.filter((loc) => loc === `${SITE_URL}${path}`).length, 1, path);
    }
});
