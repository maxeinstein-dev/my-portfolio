// Keeps the hero tags off the TEST scanner card and off each other.
// The tags are placed in % of the field, but the scanner has a fixed size in px, so on short screens
// (1280x720, 1366x768, 1440x800 in Portuguese) the card grew over the tags below it.
// Pure function: boxes in, offsets out. Each tag that collides moves to the nearest free spot in the field.

const hit = (a, b, pad = 0) =>
  a.left < b.left + b.width + pad && b.left < a.left + a.width + pad &&
  a.top < b.top + b.height + pad && b.top < a.top + a.height + pad;

export function separateTags(tags, scanner, bounds, { gap = 12, spacing = 6, step = 8 } = {}) {
  const placed = [];
  return tags.map((tag) => {
    const inside = (b) => b.left >= 0 && b.top >= 0 && b.left + b.width <= bounds.width && b.top + b.height <= bounds.height;
    const free = (b) => inside(b) && !hit(b, scanner, gap) && placed.every((p) => !hit(b, p, spacing));
    const clear = (b) => !hit(b, scanner, gap) && placed.every((p) => !hit(b, p, spacing));
    let best = { ...tag };
    if (!clear(best)) { // a tag already in place may bleed past the field edge on purpose; only collisions move it
      let bestDistance = Infinity;
      for (let top = 0; top + tag.height <= bounds.height; top += step) {
        for (let left = 0; left + tag.width <= bounds.width; left += step) {
          const candidate = { ...tag, left, top };
          if (!free(candidate)) continue;
          const distance = Math.hypot(left - tag.left, (top - tag.top) * 1.5); // prefer sliding sideways
          if (distance < bestDistance) { bestDistance = distance; best = candidate; }
        }
      }
    }
    placed.push(best);
    return { dx: Math.round(best.left - tag.left), dy: Math.round(best.top - tag.top) };
  });
}
