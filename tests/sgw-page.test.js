import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('the SGW case page exists at /sgw/ with its own SEO', () => {
  assert.ok(existsSync(new URL('../sgw/index.html', import.meta.url)), 'sgw/index.html');
  const html = read('sgw/index.html');
  assert.match(html, /<link rel="canonical" href="https:\/\/maxsueleinstein\.dev\/sgw\/"/);
  assert.match(html, /property="og:url" content="https:\/\/maxsueleinstein\.dev\/sgw\/"/);
  assert.match(html, /<script type="module" src="\/js\/page\.js"><\/script>/, 'uses the light page script, not the home one');
  assert.match(read('sitemap.xml'), /https:\/\/maxsueleinstein\.dev\/sgw\//);
});

test('every text on the SGW page has English and Portuguese', async () => {
  const { pageTranslations } = await import('../js/pages/sgw-i18n.js');
  const { translations } = await import('../js/i18n.js');
  const html = read('sgw/index.html');
  const keys = new Set([...html.matchAll(/data-i18n(?:-aria-label|-alt)?="([^"]+)"/g)].map((m) => m[1]));
  assert.ok(keys.size > 40, `found ${keys.size} keys`);
  for (const key of keys) {
    for (const lang of ['en', 'pt-BR']) {
      assert.ok(key in pageTranslations[lang] || key in translations[lang], `${lang} is missing "${key}"`);
    }
  }
  assert.deepEqual(Object.keys(pageTranslations['pt-BR']).sort(), Object.keys(pageTranslations.en).sort());
});

test('nothing confidential leaks into the SGW page (only the agency is named)', async () => {
  const { pageTranslations } = await import('../js/pages/sgw-i18n.js');
  const text = read('sgw/index.html') + JSON.stringify(pageTranslations);
  for (const secret of [/lake ?village/i, /\bSENAI\b/, /\bSESI\b/, /\bFIES\b/, /\bIEL\b/, /sergipe/i, /gabriel/i, /cv ?wallet/i,
    /mariadb ?10/i, /plesk/i, /sgw_tk_/, /sgw_token/, /x-health-token/i, /13[.,]358/, /1[.,]393/, /aw-senai-sgw/, /altcha|turnstile|recaptcha/i]) {
    assert.doesNotMatch(text, secret, `confidential: ${secret}`);
  }
  assert.match(text, /AlfamaWeb/);
});

test('the SGW page carries the decisions the user made', async () => {
  const { pageTranslations } = await import('../js/pages/sgw-i18n.js');
  assert.match(pageTranslations.en.sgwMotto, /The API only grows/i);
  assert.match(pageTranslations['pt-BR'].sgwMotto, /A API só cresce/i);
  assert.match(pageTranslations.en.sgwRoleText, /designed .*process.*decisions.*reviewed/i);
});

test('the home Experience row for AlfamaWeb links to the SGW case', () => {
  const home = read('index.html');
  assert.match(home, /<a class="xp-link" href="\/sgw\/"/);
});

test('the SGW numbers are the ones measured on 2026-12-15: 13,771 tests and 95.46% / 96.14% line coverage', async () => {
  const { translations: t } = await import('../js/i18n.js');
  const { pageTranslations: p } = await import('../js/pages/sgw-i18n.js');
  const home = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(t.en.alfamaDescription, /13,000\+ automated tests, line coverage of about 95% on the API and 96% on the front-end \(December 2026\)/);
  assert.match(t['pt-BR'].alfamaDescription, /mais de 13 mil testes automatizados, cobertura de linhas de cerca de 95% na API e 96% no front-end \(dezembro de 2026\)/);
  assert.equal(p.en.sgwQ2Value, '13,000+');
  assert.equal(p['pt-BR'].sgwQ2Value, '13,7 mil+');
  assert.equal(p.en.sgwQ3Value, '95% / 96%');
  assert.equal(p['pt-BR'].sgwQ3Value, '95% / 96%');
  assert.match(p.en.sgwQ3Label, /DECEMBER 2026/);
  assert.match(p['pt-BR'].sgwQ3Label, /DEZEMBRO DE 2026/);
  const all = home + JSON.stringify(t) + JSON.stringify(p) + read('sgw/index.html');
  assert.doesNotMatch(all, /13[.,]358|10,000\+|10\.000\+|10 mil|92[.,]6% \/ 91[.,]8%|91[.,]8|August measurement|MEDIÇÃO DE AGOSTO/);
});

test('the AlfamaWeb experience matches the SGW history: about 4,100 commits and 222 API operations under contract', async () => {
  const { translations: t } = await import('../js/i18n.js');
  assert.match(t.en.alfamaDescription, /about 4,100 commits in four months/);
  assert.match(t['pt-BR'].alfamaDescription, /cerca de 4\.100 commits em quatro meses/);
  assert.match(t.en.alfamaDescription, /222 API operations under contract in OpenAPI/);
  assert.match(t['pt-BR'].alfamaDescription, /222 operações da API sob contrato na OpenAPI/);
  for (const text of [t.en.alfamaDescription, t['pt-BR'].alfamaDescription]) {
    assert.doesNotMatch(text, /3[.,]950|\b91 op/);
  }
});

test('the 4th SGW quality card shows the API growing 3.9x since August while coverage went up (4,304 -> 16,593 lines, 92.6% -> 95.5%)', async () => {
  const { pageTranslations: p } = await import('../js/pages/sgw-i18n.js');
  assert.equal(p.en.sgwQ4Value, '×3.9');
  assert.equal(p['pt-BR'].sgwQ4Value, '×3,9');
  assert.equal(p.en.sgwQ4Label, 'API CODE SINCE AUGUST (COVERAGE 92.6% → 95.5%)');
  assert.equal(p['pt-BR'].sgwQ4Label, 'CÓDIGO DA API DESDE AGOSTO (COBERTURA 92,6% → 95,5%)');
  assert.doesNotMatch(JSON.stringify(p) + read('sgw/index.html'), /PHPStan|PHPSTAN|BASELINE DA ANÁLISE|STATIC ANALYSIS BASELINE/);
});

test('the SGW guard count is 132 distinct guards (the table listed one guard twice), from tabela-de-guards.md @ c6dd5506e', async () => {
  const { pageTranslations: p } = await import('../js/pages/sgw-i18n.js');
  for (const lang of ['en', 'pt-BR']) {
    assert.equal(p[lang].sgwStatGuardsValue, '132');
    assert.equal(p[lang].sgwQ1Value, '132');
  }
  const html = read('sgw/index.html');
  assert.match(html, /data-i18n="sgwStatGuardsValue">132</);
  assert.match(html, /data-i18n="sgwQ1Value">132</);
  assert.doesNotMatch(html + JSON.stringify(p), /\b133\b/);
});
