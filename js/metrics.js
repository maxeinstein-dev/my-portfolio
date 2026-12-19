// Metric counters (Figma "Metric Counter" sets: Step 0 → 4, 0.22 s each, loop every 4 s).

// compact: big pixel-font numbers in Portuguese read "9,3 mil+" (the pixel dot looked like a comma).
// One decimal, always rounded down, so "+" keeps saying "more than"; round thousands drop the ",0".
export function formatMetric(value, { decimals = 0, suffix = '', compact = false } = {}, lang = 'en') {
  if (compact && lang === 'pt-BR' && value >= 1000) {
    const tenths = Math.floor(value / 100);
    const text = (tenths / 10).toLocaleString('pt-BR', { maximumFractionDigits: 1 });
    const plus = tenths * 100 < value && !suffix.includes('+') ? '+' : '';
    return `${text} mil${plus}${suffix}`;
  }
  const locale = lang === 'pt-BR' ? 'pt-BR' : 'en-US';
  const text = value.toLocaleString(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
  return text + suffix;
}

// Laptop cards (220 px inside): the Portuguese "mil+" unit goes in a <small> at half size, so
// "11,7 mil+" stays on one line. Only digits and separators come from formatMetric, so it is safe HTML.
export function formatMetricHtml(value, opts = {}, lang = 'en') {
  return formatMetric(value, opts, lang).replace(/ (mil\+?)$/, '<small> $1</small>');
}

// Five frames with an ease-out curve, like the Step 0–4 variants.
export function counterFrames(target, steps = 5) {
  return Array.from({ length: steps }, (_, i) => {
    const p = i / (steps - 1);
    const eased = 1 - (1 - p) ** 2;
    return i === steps - 1 ? target : Math.round(target * eased * 10) / 10;
  });
}
