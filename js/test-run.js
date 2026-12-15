// Simulated TEST run on the hero scanner card.
// idle → running (counter climbs) → passed (scene lit, pointer reveal off) → idle.
// It is a simulation: no real test runs.

export const TEST_RUN_TIMING = {
  run: 2600, // counter climbs to the career test total
  litHold: 5200, // whole city shown sharp, tags green
  litFadeIn: 900, // used by the canvas to ramp the light in
  litFadeOut: 1400 // and back out to the pixel mosaic
};

const IDLE = Object.freeze({ phase: 'idle', lit: false, pointerReveal: true });

export function createTestRun({
  schedule = (fn, ms) => setTimeout(fn, ms),
  cancel = (id) => clearTimeout(id),
  onChange = () => {},
  reducedMotion = false
} = {}) {
  let timer = null;
  const run = { state: IDLE };

  const set = (state) => {
    run.state = state;
    onChange(state);
  };

  const pass = () => {
    set({ phase: 'passed', lit: true, pointerReveal: false });
    timer = schedule(() => {
      timer = null;
      set(IDLE);
    }, TEST_RUN_TIMING.litHold);
  };

  run.start = () => {
    if (run.state.phase !== 'idle') return;
    if (reducedMotion) {
      pass();
      return;
    }
    set({ phase: 'running', lit: false, pointerReveal: true });
    timer = schedule(() => {
      timer = null;
      pass();
    }, TEST_RUN_TIMING.run);
  };

  run.reset = () => {
    if (timer !== null) cancel(timer);
    timer = null;
    if (run.state.phase !== 'idle') set(IDLE);
  };

  return run;
}
