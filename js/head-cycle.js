// Einstein head (contact) on touch screens: there is no hover, so the head opens by itself once it has been
// on screen for a moment, holds, closes, rests and opens again while it stays visible (like the footer name loop).
// Leaving the screen closes it and stops the cycle.

export const HEAD_CYCLE = { dwell: 900, hold: 4000, rest: 1600 };

export function createHeadCycle({
  schedule = (fn, ms) => setTimeout(fn, ms),
  cancel = (id) => clearTimeout(id),
  open = () => {},
  close = () => {},
} = {}) {
  let timer = 0;
  const stop = () => { if (timer) cancel(timer); timer = 0; };
  const openNow = () => { open(); timer = schedule(closeNow, HEAD_CYCLE.hold); };
  const closeNow = () => { close(); timer = schedule(openNow, HEAD_CYCLE.rest); };
  return {
    visible(isVisible) {
      stop();
      if (isVisible) timer = schedule(openNow, HEAD_CYCLE.dwell);
      else close();
    },
  };
}
