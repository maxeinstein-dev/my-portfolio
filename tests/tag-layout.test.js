import { test } from 'node:test';
import assert from 'node:assert/strict';
import { separateTags } from '../js/tag-layout.js';

const box = (left, top, width, height) => ({ left, top, width, height });
const overlaps = (a, b) => a.left < b.left + b.width && b.left < a.left + a.width && a.top < b.top + b.height && b.top < a.top + a.height;
const moved = (tag, o) => box(tag.left + o.dx, tag.top + o.dy, tag.width, tag.height);
const bounds = { width: 700, height: 300 };
const scanner = box(200, 20, 168, 158);

test('a tag clear of the scanner and of the others stays where it is', () => {
  const tags = [box(10, 10, 140, 28), box(450, 200, 140, 28)];
  assert.deepEqual(separateTags(tags, scanner, bounds), [{ dx: 0, dy: 0 }, { dx: 0, dy: 0 }]);
});

test('a tag under the scanner card moves out of it (the "TEST FIRST" tag on 1366x768)', () => {
  const tags = [box(300, 150, 150, 28)];
  const [o] = separateTags(tags, scanner, bounds);
  assert.ok(!overlaps(moved(tags[0], o), scanner), JSON.stringify(o));
});

test('a moved tag never lands on another tag, nor outside the field', () => {
  const tags = [box(150, 60, 160, 28), box(380, 60, 160, 28), box(380, 100, 160, 28)];
  const offsets = separateTags(tags, scanner, bounds);
  const placed = tags.map((t, i) => moved(t, offsets[i]));
  for (const p of placed) {
    assert.ok(!overlaps(p, scanner), `on the scanner: ${JSON.stringify(p)}`);
    assert.ok(p.left >= 0 && p.top >= 0 && p.left + p.width <= bounds.width && p.top + p.height <= bounds.height, `outside: ${JSON.stringify(p)}`);
  }
  for (let i = 0; i < placed.length; i++) for (let j = i + 1; j < placed.length; j++) {
    assert.ok(!overlaps(placed[i], placed[j]), `tags ${i} and ${j} overlap`);
  }
});

test('it keeps a gap around the scanner, so a tag does not touch the card edge', () => {
  const tags = [box(360, 60, 120, 28)];
  const [o] = separateTags(tags, scanner, bounds, { gap: 12 });
  const p = moved(tags[0], o);
  assert.ok(p.left >= scanner.left + scanner.width + 12 || p.left + p.width <= scanner.left - 12 || p.top >= scanner.top + scanner.height + 12 || p.top + p.height <= scanner.top - 12);
});
