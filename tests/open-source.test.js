import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { translations } from '../js/i18n.js';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const section = () => {
  const start = html.indexOf('<section class="open-source');
  assert.ok(start > 0, 'open-source section exists');
  return html.slice(start, html.indexOf('</section>', start));
};

test('the open-source section sits between projects and contact, numbered in order', () => {
  const at = (s) => html.indexOf(s);
  assert.ok(at('id="projects"') < at('id="open-source"') && at('id="open-source"') < at('id="contact"'));
  assert.equal(translations.en.openSourceIndex, '/ 07 — OPEN SOURCE');
  assert.equal(translations['pt-BR'].openSourceIndex, '/ 07 — OPEN SOURCE');
  assert.equal(translations.en.contactIndex, '/ 08 — CONTACT');
  assert.equal(translations['pt-BR'].contactIndex, '/ 08 — CONTATO');
});

test('ai-memory: the numbers checked on GitHub on 2026-12-15 and links to the repo and to the merged PRs', () => {
  const s = section();
  assert.match(s, /href="https:\/\/github\.com\/akitaonrails\/ai-memory"/);
  assert.match(s, /href="https:\/\/github\.com\/akitaonrails\/ai-memory\/pulls\?q=is%3Apr\+author%3Amaxeinstein-dev\+is%3Amerged"/);
  assert.match(s, /<b>18<\/b>/, '18 merged PRs');
  assert.match(s, /<b data-i18n="ossStarsValue">17k\+<\/b>/, 'stars');
  assert.match(s, /RUST/);
  for (const pr of [945, 957, 963, 919, 921, 1008, 1030, 1068, 1070, 956, 979]) {
    assert.match(s, new RegExp(`href="https://github\\.com/akitaonrails/ai-memory/pull/${pr}"`), `#${pr}`);
  }
});

test('every text of the open-source section exists in English and Portuguese', () => {
  const keys = [...section().matchAll(/data-i18n(?:-aria-label)?="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(keys.length >= 12, `${keys.length} keys`);
  for (const k of keys) {
    assert.ok(translations.en[k], `en ${k}`);
    assert.ok(translations['pt-BR'][k], `pt ${k}`);
  }
});

test('the nav links to the open-source section', () => {
  assert.match(html, /<a class="nav-link" href="#open-source"><i aria-hidden="true"><\/i><span data-i18n="navOpenSource">/, 'top nav');
  assert.match(html, /<a href="#open-source"><small>04<\/small><span data-i18n="menuOpenSource">/, 'mobile menu');
  assert.match(html, /<a href="#contact"><small>05<\/small>/, 'contact renumbered in the menu');
  assert.match(html, /<a class="footer-link" href="#open-source">/, 'footer');
});

test('the ai-memory card shows the size of the work, not a 9-day window (it read as if the work had stopped)', () => {
  const s = section();
  assert.match(s, /<li><b data-i18n="ossLinesValue">14\.9k\+<\/b><span data-i18n="ossStatLines">LINES ADDED<\/span><\/li>/);
  assert.equal(translations['pt-BR'].ossStatLines, 'LINHAS ADICIONADAS');
  assert.doesNotMatch(s + JSON.stringify(translations), /ossStatDays|SEP 25 TO OCT 3|25\/09 A 03\/10/);
});

test('the ai-memory numbers sit one per row, value then label, so "14,9 mil+" fits the narrow card', async () => {
  const { readFileSync: read } = await import('node:fs');
  const css = read(new URL('../styles.css', import.meta.url), 'utf8');
  assert.match(css, /\.oss-stats \{ display: grid; grid-template-columns: 1fr; gap: 12px;/);
  assert.match(css, /\.oss-stats li \{ display: flex; align-items: baseline; gap: 14px; \}/);
  assert.match(css, /\.oss-stats b \{ flex: none; font: 900 32px\/1 var\(--f-pixel\); color: var\(--text\); white-space: nowrap; \}/);
});
