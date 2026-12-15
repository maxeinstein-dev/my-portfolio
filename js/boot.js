// Hero boot console. Same sequence as the Figma "Hero Boot" (Boot0 → Boot1 → Boot2 → Done),
// slowed down on purpose so each line can be read.

export const BOOT_LINES = [
  '',
  'LOAD domain    // layered',
  'LOAD tests     // 20,000+',
  'LOAD scope     // production',
  '',
  '>>> LOAD UI $SLOT_01',
  '[░░░░░░░░░░░░░░░░░░]   0%',
  '[████████░░░░░░░░░░]  45%',
  '[██████████████████] 100%',
  '',
  '>>> Boot Complete',
  '    Exit Code 0',
  '',
  '>>> *· WELCOME TO ME² ·*'
];

const PAUSE_BLANK = 160; // blank lines are spacing, not content
const PAUSE_LINE = 420; // time to read a console line
const PAUSE_PROGRESS = 520; // progress bar steps
const HOLD_WELCOME = 1200; // welcome line before the console dissolves
const DISSOLVE = 600; // Figma: overlay dissolves in 0.6 s
const SCENE_DELAY = 400; // pixel city settles before the tags float in

export function buildBootTimeline({ reducedMotion = false } = {}) {
  if (reducedMotion) {
    return { steps: BOOT_LINES.map((line) => ({ line, at: 0 })), dissolve: 0, done: 0, tags: 0 };
  }
  let at = 200;
  const steps = BOOT_LINES.map((line, i) => {
    const step = { line, at };
    if (line.trim() === '') at += PAUSE_BLANK;
    else if (line.startsWith('[')) at += PAUSE_PROGRESS;
    else at += PAUSE_LINE;
    return step;
  });
  const last = steps[steps.length - 1];
  const dissolve = last.at + HOLD_WELCOME;
  const done = dissolve + DISSOLVE;
  return { steps, dissolve, done, tags: done + SCENE_DELAY };
}
