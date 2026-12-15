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

test('on tablet and phone the hero grows with its content (the desktop max-height let the facts spill over the next section)', () => {
  const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  const tablet = css.slice(css.indexOf('@media (max-width: 1099px)'));
  assert.match(tablet, /\.hero \{ height: auto; max-height: none; overflow: visible; border-bottom: 0; \}/);
  assert.match(tablet, /\.facts \{ width: auto; margin: 24px 0 0; justify-self: stretch;/, 'recent Chrome applies justify-self: end outside grids and squeezed the facts to the right');
});

test('on phones the hero is exactly the visible screen: city behind the text, no floating tags, no TEST button (the effect needs a mouse)', () => {
  const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const main = readFileSync(new URL('../js/main.js', import.meta.url), 'utf8');
  const phone = css.slice(css.indexOf('@media (max-width: 639px)'));
  assert.match(phone, /\.hero \{ display: flex; flex-direction: column; min-height: calc\(100svh - var\(--nav-h\) - 1px\); \}/, 'the nav has a 1px border');
  assert.match(css, /@media \(max-width: 639px\) and \(max-height: 760px\) \{[^}]*\.hero-intro \{ font-size: 14px; line-height: 21px; \}/, 'short phones (SE) still fit');
  assert.match(phone, /\.hero-stage \{ position: absolute; inset: 0; height: auto; \}/);
  assert.match(phone, /\.hero-field \{ display: none; \}/);
  assert.match(phone, /\.hero-content \{ position: relative; flex: 1; display: flex; flex-direction: column;/);
  assert.match(phone, /\.facts \{ margin-top: auto; grid-template-columns: repeat\(3, minmax\(0, 1fr\)\);/, 'facts in one compact row at the bottom');
  assert.match(phone, /\.facts span \{ display: none; \}/);
  assert.doesNotMatch(html + css + main, /btn-test|miniTest/, 'no TEST button on phones');
});
