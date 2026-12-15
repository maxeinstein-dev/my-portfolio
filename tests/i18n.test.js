import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { translations } from '../js/i18n.js';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

const keysIn = (attr) => [...html.matchAll(new RegExp(`${attr}="([^"]+)"`, 'g'))].map((m) => m[1]);

test('English and Portuguese have exactly the same keys', () => {
  const en = Object.keys(translations.en).sort();
  const pt = Object.keys(translations['pt-BR']).sort();
  assert.deepEqual(pt, en);
});

test('every data-i18n key used in the page exists in both languages', () => {
  const used = new Set([...keysIn('data-i18n'), ...keysIn('data-i18n-aria-label'), ...keysIn('data-i18n-html')]);
  assert.ok(used.size > 40, `found ${used.size} keys`);
  for (const key of used) {
    assert.ok(key in translations.en, `en is missing "${key}"`);
    assert.ok(key in translations['pt-BR'], `pt-BR is missing "${key}"`);
  }
});

test('the Portuguese copy is actually translated (no English left behind)', () => {
  // Labels that are the same in both languages on purpose (file name, figure captions, copyright).
  const sameOnPurpose = new Set(['codeIndex', 'prumoFig', 'strategaFig', 'rendeFig', 'cuponomiaFig', 'dockyardFig', 'footerRights']);
  const same = Object.keys(translations.en).filter((k) => {
    if (sameOnPurpose.has(k)) return false;
    const v = translations.en[k];
    return v.length > 18 && v === translations['pt-BR'][k];
  });
  assert.deepEqual(same, []);
});

test('the page links to the real product and repository URLs', () => {
  for (const url of [
    'https://prumo.maxsueleinstein.dev/demo',
    'https://stratega.maxsueleinstein.dev/',
    'https://rende.maxsueleinstein.dev/',
    'https://cuponomia.maxsueleinstein.dev/',
    'https://dockyard.maxsueleinstein.dev/',
    'mailto:maxsueleinstein.dev@gmail.com'
  ]) {
    assert.ok(html.includes(url), `missing ${url}`);
  }
});

test('every image in the page has width/height and a responsive source', () => {
  const imgs = [...html.matchAll(/<img\b[^>]*>/g)].map((m) => m[0]);
  assert.ok(imgs.length > 0);
  for (const img of imgs) {
    assert.match(img, /\bwidth="\d+"/, img);
    assert.match(img, /\bheight="\d+"/, img);
    assert.match(img, /\balt="/, img);
  }
  const pictures = (html.match(/<picture>/g) || []).length;
  assert.ok(pictures >= 2, 'big images are served through <picture>/srcset');
});

test('each project illustration is its Magnific MP4 loop, muted, inline and lazy', () => {
  for (const project of ['prumo', 'stratega', 'rende', 'cuponomia', 'dockyard']) {
    const article = html.match(new RegExp(`<article class="project" data-project="${project}">([\\s\\S]*?)</article>`));
    assert.ok(article, `missing project ${project}`);
    const video = article[1].match(/<video\b[^>]*>/);
    assert.ok(video, `${project} has no <video>`);
    for (const attr of ['muted', 'loop', 'playsinline', 'preload="none"', `data-src="assets/video/${project}-720.mp4"`, `data-src-small="assets/video/${project}-480.mp4"`, `poster="assets/img/loop-${project}-poster-440.webp"`]) {
      assert.ok(video[0].includes(attr), `${project} video lacks ${attr}`);
    }
  }
  assert.doesNotMatch(html, /data-sprite/, 'sprite sheets were replaced by the videos');
});

test('the project videos are re-encoded light enough for mobile', () => {
  // The 960 px Magnific originals weigh ~3 MB each; the site only shows them at 240–440 px.
  for (const project of ['prumo', 'stratega', 'rende', 'cuponomia', 'dockyard']) {
    const big = statSync(new URL(`../assets/video/${project}-720.mp4`, import.meta.url)).size;
    const small = statSync(new URL(`../assets/video/${project}-480.mp4`, import.meta.url)).size;
    assert.ok(big < 1200 * 1024, `${project}-720.mp4 is ${Math.round(big / 1024)} KB`);
    assert.ok(small < 600 * 1024, `${project}-480.mp4 is ${Math.round(small / 1024)} KB`);
  }
});

test('every local asset referenced by the page exists', () => {
  const refs = [...html.matchAll(/(?:src|srcset|href|data-src|data-src-small)="([^"]+)"/g)]
    .flatMap((m) => m[1].split(',').map((p) => p.trim().split(/\s+/)[0]))
    .filter((p) => p.startsWith('assets/') || p.startsWith('js/') || p.endsWith('.css'));
  for (const ref of refs) {
    assert.doesNotThrow(() => readFileSync(new URL(`../${ref}`, import.meta.url)), `missing file ${ref}`);
  }
});
