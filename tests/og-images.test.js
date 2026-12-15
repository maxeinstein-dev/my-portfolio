import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const root = (p) => new URL(`../${p}`, import.meta.url);
const PAGES = { home: 'index.html', sgw: 'sgw/index.html', prumo: 'prumo/index.html', stratega: 'stratega/index.html', rende: 'rende/index.html', cuponomia: 'cuponomia/index.html', dockyard: 'dockyard/index.html' };

// JPEG size from the SOF0/SOF2 marker. JPEG keeps the city photo under 300 KB, which WhatsApp needs to show a preview.
const jpegSize = (file) => {
  const b = readFileSync(file);
  assert.ok(b[0] === 0xff && b[1] === 0xd8, `${file} is a JPEG`);
  for (let i = 2; i < b.length;) {
    const marker = b[i + 1];
    if (marker === 0xc0 || marker === 0xc2) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
    i += 2 + b.readUInt16BE(i + 2);
  }
  throw new Error('no size marker');
};

for (const [page, file] of Object.entries(PAGES)) {
  test(`${file} shares its own image in the current look (the old /og.png was from the previous site)`, () => {
    const html = readFileSync(root(file), 'utf8');
    const url = `https://maxsueleinstein.dev/assets/og/${page}.jpg`;
    assert.ok(html.includes(`<meta property="og:image" content="${url}"`), `og:image ${url}`);
    assert.ok(html.includes(`<meta name="twitter:image" content="${url}"`), `twitter:image ${url}`);
    assert.match(html, /<meta property="og:image:type" content="image\/jpeg"/);
    assert.match(html, /<meta property="og:image:width" content="1200"/);
    assert.match(html, /<meta property="og:image:height" content="630"/);
    assert.match(html, /<meta property="og:image:alt" content="[^"]{20,}"/);
    assert.match(html, /<meta name="twitter:card" content="summary_large_image"/);
    assert.doesNotMatch(html, /maxsueleinstein\.dev\/og\.png/);
    assert.ok(existsSync(root(`assets/og/${page}.jpg`)), `assets/og/${page}.jpg`);
    assert.deepEqual(jpegSize(root(`assets/og/${page}.jpg`)), [1200, 630]);
    assert.ok(readFileSync(root(`assets/og/${page}.jpg`)).length < 300 * 1024, 'under 300 KB');
  });
}
