import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
const rule = (selector) => {
  const m = css.match(new RegExp(`(^|\\n)${selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} \\{([^}]*)\\}`));
  return m ? m[2] : '';
};

test('header + hero never go past the visible screen on desktop (the skip button stays in view)', () => {
  const hero = rule('.hero');
  assert.match(hero, /height:\s*calc\(100svh - var\(--nav-h\)( - 1px)?\)/, 'hero height is the viewport minus the nav');
  const min = hero.match(/min-height:\s*(\d+)px/);
  assert.ok(!min || Number(min[1]) <= 560, `min-height ${min && min[1]}px would push the hero past short screens`);
  assert.doesNotMatch(hero, /clamp\(760px/, 'no 760 px floor');
});

test('on short desktop screens the three facts sit in one row instead of a tall column', () => {
  assert.match(css, /@media \(min-width: 1100px\) and \(max-height: \d+px\)\s*\{[\s\S]*?\.facts \{[^}]*grid-template-columns: repeat\(3/, 'facts row for short screens');
});

test('the footer name never gets wider than the space between the gutters (it scrolled sideways from 1180 to 1366 px)', () => {
  const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  const rule = css.match(/\.name-decode \{[^}]*\}/)[0];
  assert.match(rule, /calc\(\(100vw - 2 \* var\(--gutter\)\) \/ 9\.9\)/, rule);
});

test('on tablet and mobile the About column does not grow to the width of the numbers carousel', () => {
  const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  const tablet = css.slice(css.indexOf('@media (max-width: 1099px)'));
  assert.match(tablet, /\.about-grid \{ grid-template-columns: minmax\(0, 1fr\);/);
});

test('on the SGW page the role label wraps on phones instead of widening the hero (398 px at 390)', () => {
  const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  const tablet = css.slice(css.lastIndexOf('@media (max-width: 1099px)', css.indexOf('.case-lead { grid-template-columns')));
  assert.match(tablet, /\.case-lead \{ grid-template-columns: minmax\(0, 1fr\);/);
  assert.match(tablet, /\.case-role \{ white-space: normal; \}/);
});

test('on tablet and phone the contact tags shrink with the photo and the tests tag moves up (it covered OPENAPI and TRUNK-BASED)', () => {
  const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const tablet = css.slice(css.indexOf('@media (max-width: 1099px)'));
  assert.match(tablet, /\.head-tag \{ top: var\(--tc, var\(--t\)\); padding: 3px 6px; font-size: 9px; line-height: 13px; letter-spacing: 0; \}/);
  assert.match(css.slice(css.indexOf('@media (max-width: 639px)')), /\.head-tag \{ padding: 2px 5px; font-size: 8px; line-height: 12px; \}/);
  assert.match(html, /<span class="head-tag" style="[^"]*--tc:9%[^"]*" data-i18n="headTagTests">/);
});

test('the SGW quality cards line their numbers up, whatever the label length (the number followed the label down)', () => {
  const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  assert.match(css, /\.case-metrics \.metric-label \{ flex: 1; \}/);
  assert.match(css, /\.case-metrics \.metric \{ height: auto; min-height: 176px; \}/, 'cards grow to the tallest one in the row instead of clipping the bar');
});

test('the whole AlfamaWeb row opens the SGW case, not only the arrow', () => {
  const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  assert.match(css, /\.xp:has\(\.xp-link\) \{ position: relative; cursor: pointer; \}/);
  assert.match(css, /\.xp-link::after \{ content: ''; position: absolute; inset: 0; \}/);
  assert.match(css, /\.xp:has\(\.xp-link:focus-visible\) \{[^}]*outline/);
});
