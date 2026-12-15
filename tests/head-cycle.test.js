import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHeadCycle, HEAD_CYCLE } from '../js/head-cycle.js';

// A fake clock: run(ms) fires every timer due within that time, in order.
function clock() {
  let now = 0; let id = 0; const timers = new Map();
  return {
    schedule: (fn, ms) => { timers.set(++id, { at: now + ms, fn }); return id; },
    cancel: (i) => timers.delete(i),
    run(ms) {
      const end = now + ms;
      for (;;) {
        const due = [...timers.entries()].filter(([, t]) => t.at <= end).sort((a, b) => a[1].at - b[1].at)[0];
        if (!due) break;
        timers.delete(due[0]); now = due[1].at; due[1].fn();
      }
      now = end;
    },
  };
}

function setup() {
  const c = clock(); const log = [];
  const cycle = createHeadCycle({ schedule: c.schedule, cancel: c.cancel, open: () => log.push('open'), close: () => log.push('close') });
  return { c, log, cycle };
}

test('on touch screens the head opens by itself after being on screen for a moment (no tap needed)', () => {
  const { c, log, cycle } = setup();
  cycle.visible(true);
  c.run(HEAD_CYCLE.dwell - 1);
  assert.deepEqual(log, [], 'not before the dwell');
  c.run(1);
  assert.deepEqual(log, ['open']);
});

test('it keeps cycling while visible: open, hold, close, rest, open again', () => {
  const { c, log, cycle } = setup();
  cycle.visible(true);
  c.run(HEAD_CYCLE.dwell + HEAD_CYCLE.hold);
  assert.deepEqual(log, ['open', 'close']);
  c.run(HEAD_CYCLE.rest);
  assert.deepEqual(log, ['open', 'close', 'open']);
});

test('scrolling it out of view closes it and stops the cycle; a quick pass does not open it', () => {
  const { c, log, cycle } = setup();
  cycle.visible(true);
  c.run(HEAD_CYCLE.dwell / 2);
  cycle.visible(false);
  c.run(10_000);
  assert.deepEqual(log, ['close'], 'a quick pass only makes sure it is closed');
  cycle.visible(true);
  c.run(HEAD_CYCLE.dwell);
  cycle.visible(false);
  assert.deepEqual(log, ['close', 'open', 'close']);
  c.run(20_000);
  assert.equal(log.length, 3, 'nothing runs while out of view');
});

test('main.js drives the head with the cycle on touch screens, from what is on screen, instead of a tap', async () => {
  const { readFileSync } = await import('node:fs');
  const main = readFileSync(new URL('../js/main.js', import.meta.url), 'utf8');
  assert.match(main, /import \{ createHeadCycle \} from '\.\/head-cycle\.js';/);
  assert.match(main, /const headCycle = createHeadCycle\(\{ open: openHead, close: closeHead \}\);/);
  assert.match(main, /new IntersectionObserver\(\(\[e\]\) => headCycle\.visible\(e\.isIntersecting\), \{ threshold: 0\.6 \}\)\.observe\(head\)/);
  assert.doesNotMatch(main, /head\.addEventListener\('click'/, 'no tap toggle anymore');
});
