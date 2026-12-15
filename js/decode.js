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

// Hover-to-decode, in a loop like the hero: rest the pointer on the footer and the name decodes on
// its own, holds so it can be read, re-encodes and plays again while you stay; leaving stops it.
export const DECODE_TIMING = { dwell: 600, step: 140, hold: 4000, rest: 900, leaveDelay: 1800 };

export function createDecodeController({
  schedule = (fn, ms) => setTimeout(fn, ms),
  cancel = (id) => clearTimeout(id),
  onStep = () => {},
  onChange = () => {}
} = {}) {
  const steps = scrambleSteps();
  let timers = [];
  let inside = false;
  const clear = () => { timers.forEach(cancel); timers = []; };
  const ctrl = { decoded: false };

  const next = () => {
    if (!inside) return;
    // Decoded: hold, then re-encode. Encoded: short rest, then decode again.
    timers.push(schedule(() => play(!ctrl.decoded), ctrl.decoded ? DECODE_TIMING.hold : DECODE_TIMING.rest));
  };

  function play(toDecoded) {
    clear();
    if (ctrl.decoded === toDecoded) { next(); return; }
    const order = toDecoded ? steps.slice(1) : [...steps].reverse().slice(1);
    order.forEach((text, i) => {
      timers.push(schedule(() => {
        onStep(text);
        if (i === order.length - 1) {
          ctrl.decoded = toDecoded;
          onChange(toDecoded);
          next();
        }
      }, DECODE_TIMING.step * (i + 1)));
    });
  }

  ctrl.enter = () => {
    inside = true;
    clear();
    if (ctrl.decoded) next();
    else timers.push(schedule(() => play(true), DECODE_TIMING.dwell - DECODE_TIMING.step));
  };
  ctrl.leave = () => {
    inside = false;
    clear();
    if (ctrl.decoded) timers.push(schedule(() => play(false), DECODE_TIMING.leaveDelay));
  };
  ctrl.decodeNow = () => play(true);
  return ctrl;
}
