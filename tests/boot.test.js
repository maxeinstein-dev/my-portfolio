import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildBootTimeline, BOOT_LINES } from '../js/boot.js';

// Figma "Hero Boot": steps at 0.6 s, 0.7 s and 1.0 s, then a 0.6 s dissolve (2.9 s total).
const FIGMA_TOTAL_MS = 600 + 700 + 1000 + 600;

test('the boot shows every console line, in order', () => {
  const timeline = buildBootTimeline();
  const shown = timeline.steps.map((s) => s.line);
  assert.deepEqual(shown, BOOT_LINES);
  for (let i = 1; i < timeline.steps.length; i += 1) {
    assert.ok(timeline.steps[i].at > timeline.steps[i - 1].at, `line ${i} comes after line ${i - 1}`);
  }
});

test('the boot is slower than the Figma prototype so the lines can be read', () => {
  const timeline = buildBootTimeline();
  assert.ok(timeline.done > FIGMA_TOTAL_MS * 1.5, `boot lasts ${timeline.done} ms`);
});

test('the boot never drags past 8 s', () => {
  assert.ok(buildBootTimeline().done <= 8000);
});

test('readable lines get at least 280 ms on screen before the next one', () => {
  const { steps } = buildBootTimeline();
  for (let i = 1; i < steps.length; i += 1) {
    if (steps[i - 1].line.trim() === '') continue;
    assert.ok(steps[i].at - steps[i - 1].at >= 280, `gap after "${steps[i - 1].line}"`);
  }
});

test('the welcome line stays visible before the console dissolves', () => {
  const { steps, dissolve } = buildBootTimeline();
  const last = steps[steps.length - 1];
  assert.match(last.line, /WELCOME TO ME/);
  assert.ok(dissolve - last.at >= 900);
});

test('the scene tags appear after the console has dissolved', () => {
  const t = buildBootTimeline();
  assert.ok(t.done > t.dissolve);
  assert.ok(t.tags >= t.done);
});

test('reduced motion skips the boot', () => {
  const t = buildBootTimeline({ reducedMotion: true });
  assert.equal(t.done, 0);
  assert.equal(t.tags, 0);
});
