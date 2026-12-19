import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatMetric, formatMetricHtml, counterFrames } from '../js/metrics.js';
import { scrambleSteps, ENCODED_NAME, DECODED_NAME } from '../js/decode.js';

test('integer metrics use thousands separators per language', () => {
  assert.equal(formatMetric(13358, { decimals: 0 }, 'en'), '13,358');
  assert.equal(formatMetric(13358, { decimals: 0 }, 'pt-BR'), '13.358');
});

test('percent metrics keep one decimal and the % sign', () => {
  assert.equal(formatMetric(92.6, { decimals: 1, suffix: '%' }, 'en'), '92.6%');
  assert.equal(formatMetric(92.6, { decimals: 1, suffix: '%' }, 'pt-BR'), '92,6%');
});

test('the counter climbs in five steps (0 → final), like the Figma Step 0–4 set', () => {
  const frames = counterFrames(3950);
  assert.equal(frames.length, 5);
  assert.equal(frames[0], 0);
  assert.equal(frames[4], 3950);
  for (let i = 1; i < frames.length; i += 1) assert.ok(frames[i] > frames[i - 1]);
});

test('the name decode goes through three scramble steps before the real name', () => {
  const steps = scrambleSteps();
  assert.equal(steps.length, 5);
  assert.equal(steps[0], ENCODED_NAME);
  assert.equal(steps[4], DECODED_NAME);
  for (const s of steps) assert.equal([...s].length, [...DECODED_NAME].length, `"${s}" keeps one line`);
});

test('in Portuguese, big pixel-font numbers read "13 mil+" (the pixel dot looked like a comma); never rounded up', () => {
  const big = (v, suffix = '') => formatMetric(v, { decimals: 0, suffix, compact: true }, 'pt-BR');
  assert.equal(big(23000, '+'), '23 mil+', 'round thousands drop the ",0"');
  assert.equal(big(8695, '+'), '8,6 mil+', 'one decimal, rounded down');
  assert.equal(big(2482), '2,4 mil+', 'rounded down, so the + says "more than"');
  assert.equal(big(9326, '+'), '9,3 mil+');
  assert.equal(big(199), '199');
  assert.equal(formatMetric(23000, { decimals: 0, suffix: '+', compact: true }, 'en'), '23,000+', 'English keeps the comma');
  assert.equal(formatMetric(13358, { decimals: 0 }, 'pt-BR'), '13.358', 'plain text (TEST progress) is unchanged');
});

// The laptop cards are 220 px wide inside: "11,7 mil+" took 281 px at 52 px and wrapped "mil+" onto a
// second line in Portuguese. The unit goes in a <small> at half size so the number stays on one line.
test('laptop card numbers put the "mil" unit in a smaller tag', () => {
  assert.equal(formatMetricHtml(11789, { compact: true }, 'pt-BR'), '11,7<small> mil+</small>');
  assert.equal(formatMetricHtml(9300, { suffix: '+', compact: true }, 'pt-BR'), '9,3<small> mil+</small>');
  assert.equal(formatMetricHtml(11789, { compact: true }, 'en'), '11,789');
  assert.equal(formatMetricHtml(9300, { suffix: '+', compact: true }, 'en'), '9,300+');
});
