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
