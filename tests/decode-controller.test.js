import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDecodeController, DECODE_TIMING } from '../js/decode.js';

function fakeClock() {
  let now = 0;
  let queue = [];
  return {
    schedule(fn, ms) { const job = { at: now + ms, fn }; queue.push(job); return job; },
    cancel(job) { queue = queue.filter((j) => j !== job); },
    advance(ms) {
      const target = now + ms;
      for (;;) {
        queue.sort((a, b) => a.at - b.at);
        const next = queue[0];
        if (!next || next.at > target) break;
        queue.shift();
        now = next.at;
        next.fn();
      }
      now = target;
    }
  };
}

function setup() {
  const clock = fakeClock();
  const shown = [];
  const ctrl = createDecodeController({ schedule: clock.schedule, cancel: clock.cancel, onStep: (text) => shown.push(text) });
  const fullDecode = DECODE_TIMING.dwell + DECODE_TIMING.step * 4;
  return { clock, shown, ctrl, fullDecode };
}

test('starts encoded and does nothing on a quick pass of the mouse', () => {
  const { clock, ctrl, shown } = setup();
  ctrl.enter();
  clock.advance(DECODE_TIMING.dwell - 1);
  ctrl.leave();
  clock.advance(5000);
  assert.equal(ctrl.decoded, false);
  assert.deepEqual(shown, []);
});

test('resting the mouse on the footer decodes the name by itself, without leaving and coming back', () => {
  const { clock, ctrl, shown, fullDecode } = setup();
  ctrl.enter();
  clock.advance(fullDecode);
  assert.equal(ctrl.decoded, true);
  assert.equal(shown.length, 4, 'three scramble steps and the real name');
  assert.equal(shown.at(-1), 'MAXSUEL EINSTEIN');
});

test('like the hero, the decoded name holds for a while, re-encodes and plays again while the mouse stays', () => {
  const { clock, ctrl, shown, fullDecode } = setup();
  ctrl.enter();
  clock.advance(fullDecode);
  assert.equal(ctrl.decoded, true);
  clock.advance(DECODE_TIMING.hold - 1);
  assert.equal(ctrl.decoded, true, 'holds long enough to read');
  clock.advance(1 + DECODE_TIMING.step * 4);
  assert.equal(ctrl.decoded, false, 're-encodes after the hold');
  clock.advance(DECODE_TIMING.rest + DECODE_TIMING.step * 4);
  assert.equal(ctrl.decoded, true, 'and decodes again');
  assert.ok(shown.filter((t) => t === 'MAXSUEL EINSTEIN').length >= 2);
});

test('the cycle stops once the mouse leaves', () => {
  const { clock, ctrl, fullDecode } = setup();
  ctrl.enter();
  clock.advance(fullDecode);
  ctrl.leave();
  clock.advance(60000);
  assert.equal(ctrl.decoded, false);
});

test('the hold is at least 3 s, so the name can be read', () => {
  assert.ok(DECODE_TIMING.hold >= 3000);
});

test('leaving re-encodes only after a pause, and coming back in time keeps it decoded', () => {
  const { clock, ctrl, fullDecode } = setup();
  ctrl.enter();
  clock.advance(fullDecode);
  ctrl.leave();
  clock.advance(DECODE_TIMING.leaveDelay - 1);
  ctrl.enter();
  clock.advance(DECODE_TIMING.hold - 1);
  assert.equal(ctrl.decoded, true);
  ctrl.leave();
  clock.advance(DECODE_TIMING.leaveDelay + DECODE_TIMING.step * 4);
  assert.equal(ctrl.decoded, false);
});

test('focus with the keyboard (or a touch screen showing the footer) decodes right away', () => {
  const { clock, ctrl } = setup();
  ctrl.decodeNow();
  clock.advance(DECODE_TIMING.step * 4);
  assert.equal(ctrl.decoded, true);
});
