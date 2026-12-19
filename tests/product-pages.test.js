import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const exists = (p) => existsSync(new URL(`../${p}`, import.meta.url));
const PRODUCTS = ['prumo', 'stratega', 'rende', 'cuponomia', 'dockyard'];

for (const slug of PRODUCTS) {
  test(`/${slug}/ is a product page in the portfolio layout, with its own SEO`, async () => {
    assert.ok(exists(`${slug}/index.html`), `${slug}/index.html`);
    const html = read(`${slug}/index.html`);
    assert.match(html, new RegExp(`<link rel="canonical" href="https://maxsueleinstein\\.dev/${slug}/"`));
    assert.match(html, new RegExp(`property="og:url" content="https://maxsueleinstein\\.dev/${slug}/"`));
    assert.match(html, new RegExp(`<body data-page="${slug}"`));
    assert.match(html, /<script type="module" src="\/js\/page\.js"><\/script>/);
    assert.match(html, /<header class="nav">/, 'shared nav');
    assert.match(html, /<footer class="footer">/, 'shared footer');
    assert.match(html, new RegExp(`data-src="/assets/video/${slug}-720\\.mp4"`), 'the product loop video');
    assert.match(read('sitemap.xml'), new RegExp(`https://maxsueleinstein\\.dev/${slug}/`));
  });

  test(`/${slug}/ has every text in English and Portuguese`, async () => {
    const { pageTranslations } = await import(`../js/pages/${slug}-i18n.js`);
    const { translations } = await import('../js/i18n.js');
    const html = read(`${slug}/index.html`);
    const keys = new Set([...html.matchAll(/data-i18n(?:-aria-label|-alt)?="([^"]+)"/g)].map((m) => m[1]));
    assert.ok(keys.size > 20, `found ${keys.size} keys`);
    for (const key of keys) {
      for (const lang of ['en', 'pt-BR']) {
        assert.ok(key in pageTranslations[lang] || key in translations[lang], `${slug}: ${lang} is missing "${key}"`);
      }
    }
    assert.deepEqual(Object.keys(pageTranslations['pt-BR']).sort(), Object.keys(pageTranslations.en).sort());
  });

  test(`the home page links to /${slug}/`, () => {
    assert.match(read('index.html'), new RegExp(`href="/${slug}/"`));
  });
}

test('the home no longer sends visitors to the old product subdomains', () => {
  const home = read('index.html');
  for (const sub of ['stratega', 'cuponomia', 'dockyard']) {
    assert.doesNotMatch(home, new RegExp(`https://${sub}\\.maxsueleinstein\\.dev`), `${sub} subdomain`);
  }
  assert.doesNotMatch(home, /href="https:\/\/prumo\.maxsueleinstein\.dev\/"/, 'Prumo product page is /prumo/ now (the demo stays on the app)');
});

test('Prumo: the four demo screens open the right demo tab, with screenshots per language, and today\'s test count', async () => {
  const html = read('prumo/index.html');
  for (const tab of ['/demo"', '/demo?tela=/app/transactions', '/demo?tela=/app/credit-cards', '/demo?tela=/app/cash-flow']) {
    assert.ok(html.includes(`https://prumo.maxsueleinstein.dev${tab}`), tab);
  }
  for (const shot of ['inicio', 'extrato', 'cartoes', 'fluxo']) {
    assert.ok(exists(`assets/img/prumo/pt/${shot}.webp`) && exists(`assets/img/prumo/en/${shot}.webp`), shot);
  }
  const { pageTranslations } = await import('../js/pages/prumo-i18n.js');
  const all = JSON.stringify(pageTranslations);
  assert.match(all, /9,300\+|9\.300/, 'measured on 2026-12-15');
  assert.doesNotMatch(all, /7,000|7 mil|7\.332/, 'old count gone');
});

test('Rende: Preact (not React), educational disclaimer, app in Portuguese, opens the app', async () => {
  const { pageTranslations: t } = await import('../js/pages/rende-i18n.js');
  const all = JSON.stringify(t);
  assert.match(all, /Preact/);
  assert.doesNotMatch(all, /\bReact\b/);
  assert.match(t.en.rendeDisclaimer, /not investment advice/i);
  assert.match(t['pt-BR'].rendeDisclaimer, /não é recomendação de investimento/i);
  assert.match(t.en.rendeLanguageNote, /Portuguese/);
  assert.match(read('rende/index.html'), /href="https:\/\/rende\.maxsueleinstein\.dev\/"/);
});

test('Stratega and Cuponomia: run it locally with the real commands', () => {
  assert.match(read('stratega/index.html'), /git clone https:\/\/github\.com\/maxeinstein-dev\/Stratega\.git/);
  assert.match(read('stratega/index.html'), /\.\/mvnw spring-boot:run/);
  assert.match(read('cuponomia/index.html'), /docker compose up --build/);
});

test('Dockyard: download from the releases and a link to the privacy policy (Google OAuth)', () => {
  const html = read('dockyard/index.html');
  assert.match(html, /href="https:\/\/github\.com\/maxeinstein-dev\/Dockyard\/releases\/latest"/);
  assert.match(html, /href="\/dockmax\/privacidade\/"/);
  assert.ok(exists('dockmax/privacidade/index.html'), 'the privacy URL registered with Google stays alive');
});

test('the home shows the Prumo test count measured on 2026-12-15 (9,326 cases)', async () => {
  const home = read('index.html');
  const { translations: t } = await import('../js/i18n.js');
  assert.match(home, /<em class="device-card-project">PRUMO<\/em><b data-value="9300" data-suffix="\+">9,300\+<\/b>/);
  assert.match(t.en.prumoDescription, /9,300\+ automated tests/);
  assert.match(t['pt-BR'].prumoDescription, /mais de 9\.300 testes automatizados/);
  assert.doesNotMatch(home + JSON.stringify(t), /7,000\+|7 mil testes/);
});
