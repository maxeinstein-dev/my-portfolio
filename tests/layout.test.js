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
  assert.match(tablet, /\.hero \{ display: flex; flex-direction: column; height: auto; min-height: calc\(100svh - var\(--nav-h\) - 1px\); max-height: none; overflow: visible; border-bottom: 0; \}/);
  assert.match(tablet, /\.facts \{ width: auto; margin: auto 0 0; justify-self: stretch;/, 'facts at the foot of the hero; recent Chrome applies justify-self: end outside grids and squeezed them to the right');
});

test('on tablets and phones the hero is exactly the visible screen: city behind the text, no floating tags, no TEST button (the effect needs a mouse)', () => {
  const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const main = readFileSync(new URL('../js/main.js', import.meta.url), 'utf8');
  const tabletStart = css.indexOf('.hero { display: flex; flex-direction: column; height: auto;');
  const tablet = css.slice(css.lastIndexOf('@media (max-width: 1099px)', tabletStart));
  assert.ok(tabletStart > 0 && tablet.startsWith('@media (max-width: 1099px)'), 'the fullscreen hero lives in the tablet block');
  assert.match(tablet, /\.hero-stage \{ position: absolute; inset: 0; height: auto; \}/);
  assert.match(tablet, /\.hero-field \{ display: none; \}/);
  assert.match(tablet, /\.hero-content \{ position: relative; flex: 1; display: flex; flex-direction: column;/);
  assert.match(tablet, /\.hero-content > \.eyebrow \{ margin-top: auto; \}/, 'tablets: the text block is centred, no empty half screen');
  assert.match(tablet, /\.hero-side \{ max-width: 640px; margin-top: 24px; margin-bottom: 32px; \}/, 'readable line length');
  const phone = css.slice(css.indexOf('@media (max-width: 639px)', tabletStart));
  assert.match(phone, /\.facts \{ grid-template-columns: repeat\(3, minmax\(0, 1fr\)\);/, 'phones: facts in one compact row');
  assert.match(phone, /\.facts span \{ font-size: 11px; line-height: 15px; \}/, 'phones keep the fact descriptions, smaller');
  assert.match(css, /@media \(max-width: 639px\) and \(max-height: 700px\) \{\s*\.facts span \{ display: none; \}/, 'only very short phones (SE, 360x640) drop them to fit one screen');
  assert.match(phone, /\.hero-content > \.eyebrow \{ margin-top: 0; \}/, 'phones keep the text at the top');
  assert.match(css, /@media \(max-width: 639px\) and \(max-height: 760px\) \{[^}]*\.hero-intro \{ font-size: 14px; line-height: 21px; \}/, 'short phones (SE) still fit');
  const mouse = css.indexOf('@media (max-width: 1099px) and (hover: hover) and (pointer: fine)');
  assert.doesNotMatch(css.slice(0, mouse), /^  \.(tag|scanner)[^{]*\{ [^}]*var\(--c[xy]\)/m, 'touch layouts have no compact tag positions (tags are hidden)');
  assert.doesNotMatch(html + css + main, /btn-test|miniTest/, 'no TEST button on touch layouts');
});

test('on tablets and phones the hero facts span the full width (the desktop align-self: end squeezed them right inside the flex column)', () => {
  const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  const tablet = css.slice(css.indexOf('.hero { display: flex; flex-direction: column; height: auto;'));
  assert.match(tablet, /\.facts \{ width: auto; margin: auto 0 0; justify-self: stretch; align-self: stretch;/);
});

test('on phones the developer.ts window fits the screen: no sideways scroll, no swipe hint', () => {
  const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const phone = css.slice(css.indexOf('@media (max-width: 639px)', css.indexOf('.hero { display: flex; flex-direction: column; height: auto;')));
  assert.doesNotMatch(css, /\.code-scroll \{[^}]*overflow-x: auto/);
  assert.doesNotMatch(css, /zoom: \.8/);
  assert.match(phone, /\.code-window \{ width: 100%; min-height: 0; \}/);
  assert.match(phone, /\.code-body \{[^}]*font-size: clamp\(11px, 3\.3vw, 14px\);/);
  assert.doesNotMatch(html + css, /code-swipe|codeSwipe/);
});

test('on phones the About technologies wrap and are all visible; only the number cards are a carousel', () => {
  const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  assert.doesNotMatch(css, /\.about-copy \.chips \{[^}]*(nowrap|overflow-x)/);
  assert.match(css, /\.metrics \{ display: flex; gap: 12px; overflow-x: auto;/, 'the number cards stay a carousel');
});

test('narrow windows with a mouse keep the city animation, the tags and TEST; only touch screens get the simplified hero', () => {
  const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  const start = css.indexOf('@media (max-width: 1099px) and (hover: hover) and (pointer: fine)');
  assert.ok(start > css.indexOf('.hero { display: flex; flex-direction: column; height: auto;'), 'comes after the touch rules, so it wins');
  const mouse = css.slice(start, css.indexOf('\n}\n', start));
  assert.match(mouse, /\.hero-stage \{ position: relative; height: 560px; overflow: hidden; \}/);
  assert.match(mouse, /\.hero-field \{ display: block; inset: 0; \}/);
  assert.match(mouse, /\.tag \{ left: var\(--cx\); top: var\(--cy\); \}/);
  assert.match(mouse, /\.scanner \{ left: var\(--cx\); top: var\(--cy\);/);
  assert.match(mouse, /\.hero-content \{ display: block; margin-top: -150px;/);
});

test('SGW numbers fit their boxes with the longer Portuguese values ("13,7 mil+", "4,1 mil+"); cards go 2x2 between 1100 and 1439 px', () => {
  const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  assert.match(css, /\.case-stats b \{ font: 900 clamp\(28px, 2\.5vw, 44px\)\/1 var\(--f-pixel\);/);
  assert.match(css, /\.case-metrics \.metric-value:not\(\.metric-value-sm\) \{ font-size: clamp\(34px, 2\.6vw, 44px\); \}/);
  assert.match(css, /@media \(min-width: 1100px\) and \(max-width: 1439px\) \{\s*\.case-metrics \{ grid-template-columns: repeat\(2, minmax\(0, 1fr\)\); \}/, '"95% / 96%" already overflowed at 1280');
  const phone = css.slice(css.indexOf('@media (max-width: 639px)', css.indexOf('.case-stats b')));
  assert.match(phone, /\.case-stats b \{ font-size: clamp\(26px, 7\.4vw, 34px\); \}/);
});

test('laptop card numbers never wrap: "9,3 mil+" and "11,7 mil+" broke onto two lines in Portuguese', () => {
  assert.match(rule('.device-card b'), /white-space: nowrap;/);
  assert.match(rule('.device-card b small'), /font-size: \.5em;/, 'the "mil+" unit at half size fits the 220 px card');
  assert.match(rule('.device-card b small'), /line-height: 1;/, 'the small unit kept the 62 px line and pushed the number 9 px down');
});

test('on mobile the laptop cards snap at the gutter, not glued to the screen edge (like the numbers carousel)', () => {
  assert.match(css, /\.device-cards \{ display: flex;[^}]*padding-inline: var\(--gutter\);[^}]*scroll-padding-inline: var\(--gutter\);/);
});
