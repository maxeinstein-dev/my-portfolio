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
    'https://rende.maxsueleinstein.dev/',
    'https://github.com/maxeinstein-dev/Stratega',
    'https://github.com/maxeinstein-dev/Cuponomia',
    'https://github.com/maxeinstein-dev/Dockyard',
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

test('the laptop screen text is HTML that follows the language, not baked into the image', () => {
  const screen = html.match(/<div class="device-screen">([\s\S]*?)<!-- \/device-screen -->/);
  assert.ok(screen, 'device screen block');
  for (const key of ['heroEyebrow', 'heroTitleBefore', 'heroTitleEmphasis', 'heroTitleAfter', 'heroText', 'heroPrimary', 'heroSecondary', 'factLayered', 'factTested', 'factAi']) {
    assert.ok(screen[1].includes(`data-i18n="${key}"`), `screen lacks ${key}`);
  }
  assert.match(screen[1], /laptop-screen-bg-/);
  assert.doesNotMatch(html, /laptop-screen-(480|900|1764)\.webp/, 'the old image with English text is gone');
});

test('the About numbers describe the career, mostly from GitHub, not a single project', () => {
  const about = html.match(/<section class="about[\s\S]*?<\/section>/)[0];
  for (const stat of ['commits', 'pullRequests', 'activeDays', 'repositories', 'years']) {
    assert.match(about, new RegExp(`data-stat="${stat}"`), `About lacks the ${stat} number`);
  }
  assert.doesNotMatch(about, /metricApiCoverage|metricMedia|metricOpenapi/, 'SGW-only numbers left the career block');
});

test('the laptop cards show project and GitHub numbers, each naming its project', () => {
  const cards = html.match(/<ul class="device-cards[\s\S]*?<\/ul>/)[0];
  assert.doesNotMatch(cards, /13,358|3,950|92\.6%/, 'no SGW numbers around the laptop');
  for (const key of ['deviceCardPrumo', 'deviceCardDockyard', 'deviceCardLanguages', 'deviceCardContributions']) {
    assert.match(cards, new RegExp(`data-i18n="${key}"`));
  }
  assert.doesNotMatch(cards, /KAFKA/i, 'the Kafka services card was replaced: it says little about the developer');
  assert.doesNotMatch(cards, /deviceCardOpenSource|AI-MEMORY/, 'the open-source PRs card gave its place to the GitHub contributions');
  assert.match(cards, /<em class="device-card-project" data-i18n="deviceCardContributionsPeriod">LAST 12 MONTHS<\/em><b data-github-stat="contributions" data-value="11700" data-suffix="\+">11,700\+<\/b>/,
    'total GitHub contributions, with a fallback under the real number until /api/github-stats answers');
  assert.equal(translations.en.deviceCardContributions, 'GITHUB CONTRIBUTIONS');
  assert.equal(translations['pt-BR'].deviceCardContributions, 'CONTRIBUIÇÕES NO GITHUB');
  assert.equal(translations['pt-BR'].deviceCardContributionsPeriod, 'ÚLTIMOS 12 MESES');
});

test('the hero talks about the developer, not about one project (no SGW-only numbers)', async () => {
  const { BOOT_LINES } = await import('../js/boot.js');
  const hero = html.match(/<section class="hero"[\s\S]*?<\/section>/)[0];
  const contact = html.match(/<section class="contact"[\s\S]*?<\/section>/)[0];
  const heroKeys = Object.keys(translations.en).filter((k) => /^(hero|fact|tag|test)/.test(k));
  const texts = [hero, contact, BOOT_LINES.join('\n'), ...heroKeys.flatMap((k) => [translations.en[k], translations['pt-BR'][k]])];
  for (const sgw of [/13[.,]358/, /92[.,]6/, /91 (OPS|OPERA)/]) {
    for (const text of texts) assert.doesNotMatch(text, sgw);
  }
});

test('laptop card labels fit the 260 px card in both languages; the project name has its own slot', () => {
  for (const key of ['deviceCardPrumo', 'deviceCardDockyard', 'deviceCardLanguages', 'deviceCardContributions']) {
    for (const lang of ['en', 'pt-BR']) {
      const label = translations[lang][key];
      assert.ok(label.length <= 24, `${lang} ${key} "${label}" is ${label.length} chars (max 24 at 10 px mono)`);
      assert.doesNotMatch(label, /·/, 'the project name is not glued to the label');
    }
  }
  const cards = html.match(/<ul class="device-cards[\s\S]*?<\/ul>/)[0];
  assert.equal((cards.match(/class="device-card-project"/g) || []).length, 4, 'every card has its project (or stack) line');
});

test('the career test total is 23,000+ everywhere (Prumo 9,326 + SGW 13,771, both measured on 2026-12-15)', async () => {
  const { readFileSync } = await import('node:fs');
  const { BOOT_LINES } = await import('../js/boot.js');
  const main = readFileSync(new URL('../js/main.js', import.meta.url), 'utf8');
  const all = [html, JSON.stringify(translations), BOOT_LINES.join('\n'), main].join('\n');
  assert.doesNotMatch(all, /20,000|20\.000|20000|20 mil/);
  assert.equal(translations.en.tagTests, '23,000+ TESTS');
  assert.equal(translations['pt-BR'].tagTests, '23.000+ TESTES');
  assert.equal(translations['pt-BR'].factTestedText, 'Mais de 23 mil testes escritos');
  assert.match(html, /data-value="23000"[^>]*>.*?<b class="metric-value">23,000\+<\/b>/);
  assert.match(main, /Math\.round\(23000 \* e\)/);
});

test('the tags around the contact photo follow the language (they stayed in English on the Portuguese page)', () => {
  const tags = [...html.matchAll(/<span class="head-tag"[^>]*>/g)].map((m) => m[0]);
  const keyed = { headTagTests: ['23,000+ TESTS ✓', '23.000+ TESTES ✓'], headTagDomain: ['DOMAIN', 'DOMÍNIO'], headTagLayers: ['LAYERS', 'CAMADAS'], headTagFlaky: ['0 FLAKY', '0 INSTÁVEIS'], headTagLatency: ['LOW LATENCY', 'BAIXA LATÊNCIA'] };
  for (const [key, [en, pt]] of Object.entries(keyed)) {
    assert.ok(tags.some((t) => t.includes(`data-i18n="${key}"`)), `${key} on a contact tag`);
    assert.equal(translations.en[key], en);
    assert.equal(translations['pt-BR'][key], pt);
  }
});

test('static pixel-font numbers say "mil" in Portuguese: laptop card, ai-memory card and the SGW page', async () => {
  const { pageTranslations: sgw } = await import('../js/pages/sgw-i18n.js');
  const pt = translations['pt-BR'];
  assert.match(html, /<em class="device-card-project">PRUMO<\/em><b data-value="9300" data-suffix="\+">9,300\+<\/b>/, '9,326 tests, rendered as "9,3 mil+" in Portuguese');
  assert.ok(!('deviceCardPrumoValue' in pt), 'the number is formatted by the page, not kept as translated text');
  assert.match(html, /<b data-i18n="ossStarsValue">17k\+<\/b>/);
  assert.match(html, /<b data-i18n="ossLinesValue">14\.9k\+<\/b>/, '14,918 lines: never rounded up');
  assert.equal(pt.ossStarsValue, '17 mil+');
  assert.equal(pt.ossLinesValue, '14,9 mil+');
  assert.equal(sgw['pt-BR'].sgwStatCommitsValue, '4,1 mil+', '4,110 commits');
  assert.equal(sgw['pt-BR'].sgwQ2Value, '13,7 mil+', '13,771 tests');
  assert.equal(sgw.en.sgwQ2Value, '13,000+', 'English keeps the comma');
  const ptValues = [...Object.entries(pt), ...Object.entries(sgw['pt-BR'])].filter(([k]) => /Value$/.test(k)).map(([, v]) => v);
  for (const v of ptValues) assert.doesNotMatch(v, /\d\.\d{3}|\dk\+/, `"${v}" should use "mil"`);
});

test('the About counter asks for the compact format', async () => {
  const { readFileSync } = await import('node:fs');
  const main = readFileSync(new URL('../js/main.js', import.meta.url), 'utf8');
  assert.match(main, /compact: true/);
});
