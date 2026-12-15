// Metric counters (Figma "Metric Counter" sets: Step 0 → 4, 0.22 s each, loop every 4 s).

export function formatMetric(value, { decimals = 0, suffix = '' } = {}, lang = 'en') {
  const locale = lang === 'pt-BR' ? 'pt-BR' : 'en-US';
  const text = value.toLocaleString(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
  return text + suffix;
}

// Five frames with an ease-out curve, like the Step 0–4 variants.
export function counterFrames(target, steps = 5) {
  return Array.from({ length: steps }, (_, i) => {
    const p = i / (steps - 1);
    const eased = 1 - (1 - p) ** 2;
    return i === steps - 1 ? target : Math.round(target * eased * 10) / 10;
  });
}
