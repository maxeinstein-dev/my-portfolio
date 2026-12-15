import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createTestRun, TEST_RUN_TIMING } from '../js/test-run.js';

// Fake clock: schedule() queues callbacks, advance() runs the ones that are due.
function fakeClock() {
  let now = 0;
  let queue = [];
  return {
    schedule(fn, ms) {
      const job = { at: now + ms, fn };
      queue.push(job);
      return job;
    },
    cancel(job) {
      queue = queue.filter((j) => j !== job);
    },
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
  const events = [];
  const run = createTestRun({
    schedule: clock.schedule,
    cancel: clock.cancel,
    onChange: (state) => events.push(state)
  });
  return { clock, events, run };
}

test('starts idle, with the pointer reveal enabled and the scene not lit', () => {
  const { run } = setup();
  assert.equal(run.state.phase, 'idle');
  assert.equal(run.state.lit, false);
  assert.equal(run.state.pointerReveal, true);
});

test('clicking TEST runs the simulated suite before passing', () => {
  const { clock, run } = setup();
  run.start();
  assert.equal(run.state.phase, 'running');
  assert.equal(run.state.lit, false);
  clock.advance(TEST_RUN_TIMING.run - 1);
  assert.equal(run.state.phase, 'running');
  clock.advance(1);
  assert.equal(run.state.phase, 'passed');
});

test('when the tests pass the whole scene lights up and the pointer reveal turns off', () => {
  const { clock, run } = setup();
  run.start();
  clock.advance(TEST_RUN_TIMING.run);
  assert.equal(run.state.lit, true);
  assert.equal(run.state.pointerReveal, false);
});

test('after the lit hold the scene returns to the original pixel city with the pointer back on', () => {
  const { clock, run } = setup();
  run.start();
  clock.advance(TEST_RUN_TIMING.run + TEST_RUN_TIMING.litHold - 1);
  assert.equal(run.state.lit, true);
  clock.advance(1);
  assert.equal(run.state.phase, 'idle');
  assert.equal(run.state.lit, false);
  assert.equal(run.state.pointerReveal, true);
});

test('the lit hold lasts long enough to look at the image (at least 4 s)', () => {
  assert.ok(TEST_RUN_TIMING.litHold >= 4000);
});

test('a second click while running or lit is ignored', () => {
  const { clock, run, events } = setup();
  run.start();
  run.start();
  clock.advance(TEST_RUN_TIMING.run);
  const before = events.length;
  run.start();
  assert.equal(events.length, before);
  assert.equal(run.state.phase, 'passed');
});

test('reduced motion skips the counting run but still lights the scene', () => {
  const clock = fakeClock();
  const run = createTestRun({ schedule: clock.schedule, cancel: clock.cancel, reducedMotion: true });
  run.start();
  assert.equal(run.state.phase, 'passed');
  assert.equal(run.state.lit, true);
});

test('reset() cancels a pending run and goes back to idle', () => {
  const { clock, run } = setup();
  run.start();
  run.reset();
  assert.equal(run.state.phase, 'idle');
  clock.advance(TEST_RUN_TIMING.run * 3);
  assert.equal(run.state.phase, 'idle');
});
