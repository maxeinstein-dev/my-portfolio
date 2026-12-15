// Footer "Name Decode": the pixel name starts as symbols and decodes in three scramble steps.

export const DECODED_NAME = 'MAXSUEL EINSTEIN';
export const ENCODED_NAME = '{}1/{}1 *[>/=]1{';

const GLYPHS = '{}[]<>/=*#01';

function scramble(revealCount, seed) {
  return [...DECODED_NAME]
    .map((ch, i) => {
      if (ch === ' ') return ' ';
      if (i < revealCount) return ch;
      return GLYPHS[(i * 7 + seed * 3) % GLYPHS.length];
    })
    .join('');
}

export function scrambleSteps() {
  const n = DECODED_NAME.length;
  return [ENCODED_NAME, scramble(Math.round(n * 0.25), 1), scramble(Math.round(n * 0.5), 2), scramble(Math.round(n * 0.8), 3), DECODED_NAME];
}

// Hover-to-decode: rest the pointer on the footer and the name decodes on its own;
// it stays decoded while you are there and re-encodes a moment after you leave.
export const DECODE_TIMING = { dwell: 600, step: 140, leaveDelay: 1800 };

export function createDecodeController({
  schedule = (fn, ms) => setTimeout(fn, ms),
  cancel = (id) => clearTimeout(id),
  onStep = () => {},
  onChange = () => {}
} = {}) {
  const steps = scrambleSteps();
  let timers = [];
  const clear = () => { timers.forEach(cancel); timers = []; };
  const ctrl = { decoded: false };

  const play = (toDecoded) => {
    clear();
    if (ctrl.decoded === toDecoded) return;
    const order = toDecoded ? steps.slice(1) : [...steps].reverse().slice(1);
    order.forEach((text, i) => {
      timers.push(schedule(() => {
        onStep(text);
        if (i === order.length - 1) {
          ctrl.decoded = toDecoded;
          onChange(toDecoded);
        }
      }, DECODE_TIMING.step * (i + 1)));
    });
  };

  ctrl.enter = () => {
    clear();
    if (ctrl.decoded) return;
    timers.push(schedule(() => play(true), DECODE_TIMING.dwell - DECODE_TIMING.step));
  };
  ctrl.leave = () => {
    clear();
    if (!ctrl.decoded) return;
    timers.push(schedule(() => play(false), DECODE_TIMING.leaveDelay));
  };
  ctrl.decodeNow = () => play(true);
  return ctrl;
}
