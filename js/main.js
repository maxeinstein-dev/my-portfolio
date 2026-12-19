import { applyLanguage, resolveLanguage, t, STORAGE_KEY, DEFAULT_LANGUAGE } from './i18n.js';
import { separateTags } from './tag-layout.js';
import { createHeadCycle } from './head-cycle.js';
import { buildBootTimeline, BOOT_LINES } from './boot.js';
import { createTestRun, TEST_RUN_TIMING } from './test-run.js';
import { formatMetric, formatMetricHtml, counterFrames } from './metrics.js';
import { yearsBuilding, GITHUB_STATS } from './stats.js';
import { createDecodeController } from './decode.js';

const doc = document;
const root = doc.documentElement;
root.classList.add('js');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
let lang = DEFAULT_LANGUAGE;

/* ------------------------------------------------------------------ i18n */
const readLang = () => {
  try { return localStorage.getItem(STORAGE_KEY); } catch { return null; }
};
const storeLang = (value) => {
  try { localStorage.setItem(STORAGE_KEY, value); } catch { /* private mode */ }
};
const langListeners = [];
function setLanguage(value, persist = true) {
  lang = applyLanguage(doc, value);
  if (persist) storeLang(lang);
  langListeners.forEach((fn) => fn(lang));
}
doc.querySelectorAll('[data-lang]').forEach((btn) => btn.addEventListener('click', () => setLanguage(btn.dataset.lang)));
const stored = readLang();
setLanguage(resolveLanguage(stored || DEFAULT_LANGUAGE), Boolean(stored));

/* ------------------------------------------------------------------ helpers */
const onVisible = (el, fn, { threshold = 0.2, once = true } = {}) => {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      fn(e.isIntersecting, e);
      if (e.isIntersecting && once) io.disconnect();
    });
  }, { threshold });
  io.observe(el);
  return io;
};
const pickSrc = (srcset, cssWidth) => {
  const want = cssWidth * Math.min(devicePixelRatio || 1, 2);
  const list = srcset.split(',').map((s) => s.trim().split(/\s+/)).map(([url, w]) => ({ url, w: parseInt(w, 10) }));
  return (list.find((c) => c.w >= want) || list[list.length - 1]).url;
};
const loadImage = (src) => new Promise((resolve, reject) => {
  const img = new Image();
  img.decoding = 'async';
  img.onload = () => resolve(img);
  img.onerror = reject;
  img.src = src;
});

/* ------------------------------------------------------------------ nav + menu */
const menuButton = doc.querySelector('.menu-button');
const menu = doc.querySelector('#menu');
function setMenu(open) {
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', t(lang, open ? 'menuClose' : 'menuOpen'));
  menuButton.dataset.i18nAriaLabel = open ? 'menuClose' : 'menuOpen';
  if (open) {
    menu.hidden = false;
    requestAnimationFrame(() => menu.classList.add('is-open'));
    doc.body.style.overflow = 'hidden';
  } else {
    menu.classList.remove('is-open');
    doc.body.style.overflow = '';
    setTimeout(() => { if (!menu.classList.contains('is-open')) menu.hidden = true; }, 320);
  }
}
menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
doc.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') setMenu(false); });
matchMedia('(min-width: 1100px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });

// Scroll spy for the desktop nav links.
const navLinks = [...doc.querySelectorAll('.nav-link')];
const spy = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    navLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === `#${e.target.id}`));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
['about', 'experience', 'projects', 'contact'].forEach((id) => spy.observe(doc.getElementById(id)));

/* ------------------------------------------------------------------ hero: pixel city canvas */
const hero = doc.querySelector('.hero');
const stage = hero.querySelector('.hero-stage');
const canvas = hero.querySelector('.hero-canvas');
const ctx = canvas.getContext('2d');
const mask = doc.createElement('canvas');
const mctx = mask.getContext('2d');
const tmp = doc.createElement('canvas');
const tctx = tmp.getContext('2d');
const scene = { pixel: null, sharp: null, w: 0, h: 0, dpr: 1, lit: 0, litTarget: 0, revealOn: !reduced, last: 0, dirty: true };
const BRUSH = () => Math.max(110, Math.min(170, scene.w * 0.106)); // 170 px on the 1600 desktop
const TRAIL_LIFE = 1.4; // seconds for a stroke to fade (Figma: 1.4 s)

function sizeCanvas() {
  const r = stage.getBoundingClientRect();
  scene.dpr = Math.min(devicePixelRatio || 1, 2);
  scene.w = r.width;
  scene.h = r.height;
  for (const c of [canvas, mask, tmp]) {
    c.width = Math.round(r.width * scene.dpr);
    c.height = Math.round(r.height * scene.dpr);
  }
  mctx.setTransform(scene.dpr, 0, 0, scene.dpr, 0, 0);
  scene.dirty = true;
}
function cover(img, c) {
  const W = c.canvas.width, H = c.canvas.height;
  const s = Math.max(W / img.naturalWidth, H / img.naturalHeight);
  const w = img.naturalWidth * s, h = img.naturalHeight * s;
  c.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
}
function brush(x, y) {
  const R = BRUSH();
  const g = mctx.createRadialGradient(x, y, 0, x, y, R);
  g.addColorStop(0, 'rgba(255,255,255,0.95)');
  g.addColorStop(0.5, 'rgba(255,255,255,0.55)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  mctx.fillStyle = g;
  mctx.beginPath();
  mctx.arc(x, y, R, 0, Math.PI * 2);
  mctx.fill();
  scene.dirty = true;
}
let lastPoint = null;
function paint(e) {
  if (!scene.revealOn) return;
  const r = stage.getBoundingClientRect();
  const p = { x: e.clientX - r.left, y: e.clientY - r.top };
  if (lastPoint) {
    // Interpolate every 30 px so fast moves leave no gaps.
    const dx = p.x - lastPoint.x, dy = p.y - lastPoint.y;
    const steps = Math.max(1, Math.floor(Math.hypot(dx, dy) / 30));
    for (let i = 1; i <= steps; i += 1) brush(lastPoint.x + (dx * i) / steps, lastPoint.y + (dy * i) / steps);
  } else brush(p.x, p.y);
  lastPoint = p;
}
// Pointer events land on the stage; text, buttons and facts sit above it and stay clickable.
hero.addEventListener('pointermove', (e) => {
  if (e.target.closest('a, button, .hero-content p, .hero-content h1')) { lastPoint = null; return; }
  paint(e); // touch: fires only while the finger drags, which paints the trail too
}, { passive: true });
hero.addEventListener('pointerleave', () => { lastPoint = null; });
hero.addEventListener('pointerup', () => { lastPoint = null; });

function frame(now) {
  const dt = Math.min(0.1, (now - (scene.last || now)) / 1000);
  scene.last = now;
  // Light ramps toward its target (in when the tests pass, out after the hold).
  const rate = scene.litTarget > scene.lit ? dt / (TEST_RUN_TIMING.litFadeIn / 1000) : dt / (TEST_RUN_TIMING.litFadeOut / 1000);
  if (scene.lit !== scene.litTarget) {
    scene.lit = scene.litTarget > scene.lit ? Math.min(scene.litTarget, scene.lit + rate) : Math.max(scene.litTarget, scene.lit - rate);
    scene.dirty = true;
  }
  // Each frame erases a share of the mask so the trail fades in ~1.4 s.
  mctx.save();
  mctx.setTransform(1, 0, 0, 1, 0, 0);
  mctx.globalCompositeOperation = 'destination-out';
  mctx.fillStyle = `rgba(0,0,0,${Math.min(1, (dt / TRAIL_LIFE) * 1.6)})`;
  mctx.fillRect(0, 0, mask.width, mask.height);
  mctx.restore();

  if (scene.pixel) {
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    cover(scene.pixel, ctx);
    if (scene.sharp) {
      tctx.globalCompositeOperation = 'source-over';
      tctx.clearRect(0, 0, tmp.width, tmp.height);
      cover(scene.sharp, tctx);
      tctx.globalCompositeOperation = 'destination-in';
      tctx.drawImage(mask, 0, 0);
      ctx.drawImage(tmp, 0, 0);
      if (scene.lit > 0) {
        // Tests passed: the whole city is seen sharp, slightly brighter at the peak.
        const eased = scene.lit * scene.lit * (3 - 2 * scene.lit);
        ctx.globalAlpha = eased;
        ctx.filter = `brightness(${1 + 0.18 * eased}) saturate(${1 + 0.15 * eased})`;
        cover(scene.sharp, ctx);
        ctx.filter = 'none';
        ctx.globalAlpha = 1;
      }
    }
  }
  requestAnimationFrame(frame);
}
async function initScene() {
  sizeCanvas();
  new ResizeObserver(sizeCanvas).observe(stage);
  const w = scene.w;
  scene.pixel = await loadImage(pickSrc(canvas.dataset.pixel, w)).catch(() => null);
  requestAnimationFrame(frame);
  // The sharp photo only matters on interaction; load it right after the base.
  scene.sharp = await loadImage(pickSrc(canvas.dataset.sharp, w)).catch(() => null);
}
initScene();

const compact = () => matchMedia('(max-width: 1099px)').matches;

/* ------------------------------------------------------------------ hero: keep tags clear of the text */
// The tag field starts below the headline, however many lines it wraps to (longer in Portuguese).
const field = hero.querySelector('.hero-field');
const headline = hero.querySelector('h1');
const fieldTags = [...hero.querySelectorAll('.hero-tags .tag')];
function placeField() {
  fieldTags.forEach((tag) => { tag.style.margin = ''; });
  if (compact()) { field.style.top = ''; return; }
  const top = headline.getBoundingClientRect().bottom - hero.getBoundingClientRect().top + 56; // room for the scanner's tag
  field.style.top = `${Math.max(top, hero.clientHeight * 0.44)}px`;
  arrangeTags();
}
// The scanner card has a fixed size, the tags sit in % of the field: on short screens they met.
function arrangeTags() {
  const origin = field.getBoundingClientRect();
  const rel = (r) => ({ left: r.left - origin.left, top: r.top - origin.top, width: r.width, height: r.height });
  const card = rel(hero.querySelector('.scanner').getBoundingClientRect());
  const cardTag = rel(hero.querySelector('.scanner-tag').getBoundingClientRect());
  const scanner = {
    left: Math.min(card.left, cardTag.left), top: Math.min(card.top, cardTag.top),
    width: Math.max(card.left + card.width, cardTag.left + cardTag.width) - Math.min(card.left, cardTag.left),
    height: Math.max(card.top + card.height, cardTag.top + cardTag.height) - Math.min(card.top, cardTag.top),
  };
  const shown = fieldTags.filter((tag) => tag.offsetWidth);
  const boxes = shown.map((tag) => ({ left: tag.offsetLeft, top: tag.offsetTop, width: tag.offsetWidth, height: tag.offsetHeight }));
  separateTags(boxes, scanner, { width: field.clientWidth, height: field.clientHeight }).forEach(({ dx, dy }, i) => {
    // margin, not translate: the drift animation owns the translate property
    shown[i].style.margin = dx || dy ? `${dy}px 0 0 ${dx}px` : '';
  });
}
new ResizeObserver(placeField).observe(hero);
langListeners.push(() => requestAnimationFrame(placeField));
document.fonts?.ready.then(placeField);

/* ------------------------------------------------------------------ hero: TEST scanner */
const scannerBtn = hero.querySelector('.scanner-button');
const scannerLabel = hero.querySelector('.scanner-label');
const scannerText = hero.querySelector('.scanner-text');
const scannerBar = hero.querySelector('.scanner-bar i');
let tick = 0;

function renderRun(state) {
  hero.classList.toggle('is-running', state.phase === 'running');
  hero.classList.toggle('is-passed', state.phase === 'passed');
  hero.classList.toggle('is-lit', state.lit);
  scene.revealOn = state.pointerReveal && !reduced;
  scene.litTarget = state.lit ? 1 : 0;
  if (!state.pointerReveal) lastPoint = null;
  scannerBtn.disabled = state.phase !== 'idle';
  cancelAnimationFrame(tick);
  if (state.phase === 'idle') {
    scannerLabel.dataset.i18n = 'testButton';
    scannerLabel.textContent = t(lang, 'testButton');
    scannerText.textContent = '';
    scannerBar.style.width = '0';
  } else if (state.phase === 'running') {
    scannerLabel.dataset.i18n = 'testRunning';
    scannerLabel.textContent = t(lang, 'testRunning');
    const t0 = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - t0) / TEST_RUN_TIMING.run);
      const e = 1 - (1 - p) ** 2.2;
      scannerBar.style.width = `${e * 100}%`;
      scannerText.textContent = t(lang, 'testProgress', { n: formatMetric(Math.round(23000 * e), {}, lang) }); // career total, not one project
      if (p < 1) tick = requestAnimationFrame(step);
    };
    tick = requestAnimationFrame(step);
  } else {
    const key = compact() ? 'testPassedShort' : 'testPassed';
    scannerLabel.dataset.i18n = key;
    scannerLabel.textContent = t(lang, key);
    scannerText.textContent = t(lang, 'testResult');
  }
}
const testRun = createTestRun({ onChange: renderRun, reducedMotion: reduced });
scannerBtn.addEventListener('click', () => testRun.start());
langListeners.push(() => renderRun(testRun.state));

/* ------------------------------------------------------------------ hero: boot console */
const boot = hero.querySelector('.boot');
const bootTerm = boot.querySelector('.boot-term');
const bootNums = boot.querySelector('.boot-numbers');
const bootTimers = [];
const escapeHtml = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
function renderBootLines(lines) {
  const html = lines.map((l) => {
    const safe = escapeHtml(l);
    return l.includes('WELCOME') ? safe.replace(/\*· WELCOME TO ME² ·\*/, '<span class="hl">*· WELCOME TO ME² ·*</span>') : safe;
  });
  bootTerm.innerHTML = `${html.join('\n')}<span class="cursor"></span>`;
}
function showScene() {
  hero.dataset.phase = 'scene';
  bootTimers.push(setTimeout(() => { hero.dataset.phase = 'done'; }, 700));
}
function readyTags() {
  hero.querySelectorAll('.hero-tags .tag').forEach((tag, i) => {
    tag.style.transitionDelay = `${i * 120}ms`;
    tag.style.setProperty('--delay', `${-i * 0.7}s`);
    tag.style.setProperty('--drift', `${4 + (i % 3)}s`);
  });
  hero.classList.add('is-ready');
}
function finishBoot() {
  bootTimers.splice(0).forEach(clearTimeout);
  showScene();
  readyTags();
}
function playBoot() {
  bootNums.textContent = Array.from({ length: 22 }, (_, i) => String(i + 1).padStart(3, '0')).join('\n');
  const timeline = buildBootTimeline({ reducedMotion: reduced });
  if (reduced) { finishBoot(); return; }
  const shown = [];
  timeline.steps.forEach(({ line, at }) => {
    bootTimers.push(setTimeout(() => {
      // Progress bar lines replace the previous bar, like a real console.
      if (line.startsWith('[') && shown.length && shown[shown.length - 1].startsWith('[')) shown.pop();
      shown.push(line);
      renderBootLines(shown);
    }, at));
  });
  bootTimers.push(setTimeout(showScene, timeline.dissolve));
  bootTimers.push(setTimeout(readyTags, timeline.tags));
}
boot.querySelector('.boot-skip').addEventListener('click', finishBoot);
boot.addEventListener('click', (e) => { if (!e.target.closest('.boot-skip')) finishBoot(); });
doc.addEventListener('keydown', (e) => { if (e.key === 'Escape' && hero.dataset.phase === 'boot') finishBoot(); });
playBoot();

/* ------------------------------------------------------------------ code window typing */
const codeWindow = doc.querySelector('.code-window');
const codeEl = codeWindow.querySelector('.code-text code');
const codeStatus = codeWindow.querySelector('.code-status');
const codePos = codeWindow.querySelector('.code-pos');
function codeTokens() {
  const s = (key) => ['s', t(lang, key)];
  return [
    ['k', 'const'], ['', ' developer = {\n  '], ['p', 'name'], ['', ': '], ['s', '"Maxsuel"'], ['', ',\n  '],
    ['p', 'path'], ['', ': '], s('codePath'), ['', ',\n  '], ['p', 'focus'], ['', ': [\n    '],
    s('codeFocusArchitecture'), ['', ',\n    '], s('codeFocusAi'), ['', ',\n    '], s('codeFocusQuality'), ['', '\n  ]\n};']
  ];
}
function renderCode(count, caret) {
  let left = count;
  let html = '';
  for (const [cls, text] of codeTokens()) {
    if (left <= 0) break;
    const part = escapeHtml(text.slice(0, left));
    left -= text.length;
    html += cls ? `<span class="${cls}">${part}</span>` : part;
  }
  codeEl.innerHTML = html + (caret ? '<span class="caret"></span>' : '');
  const typed = codeTokens().map(([, x]) => x).join('').slice(0, count).split('\n');
  codePos.textContent = `LN ${typed.length}, COL ${typed[typed.length - 1].length + 1}`;
}
function setCodeStatus(typed) {
  codeWindow.classList.toggle('is-typed', typed);
  codeStatus.dataset.i18n = typed ? 'codeTyped' : 'codeTyping';
  codeStatus.textContent = t(lang, codeStatus.dataset.i18n);
}
let codeTimer = 0;
function typeCode() {
  const total = codeTokens().map(([, x]) => x).join('').length;
  let n = 0;
  setCodeStatus(false);
  const step = () => {
    n += 1 + (Math.random() < 0.3 ? 1 : 0);
    renderCode(Math.min(n, total), true);
    if (n < total) codeTimer = setTimeout(step, 34 + Math.random() * 40);
    else {
      setCodeStatus(true);
      codeTimer = setTimeout(typeCode, 3500); // hold 3.5 s, then restart (Figma Code Window)
    }
  };
  renderCode(0, true);
  codeTimer = setTimeout(step, 400);
}
if (reduced) { renderCode(Infinity, false); setCodeStatus(true); }
else onVisible(codeWindow, (v) => { if (v) typeCode(); });
langListeners.push(() => {
  if (reduced || codeWindow.classList.contains('is-typed')) renderCode(Infinity, !reduced);
  setCodeStatus(codeWindow.classList.contains('is-typed'));
});

/* ------------------------------------------------------------------ metric counters */
const metrics = [...doc.querySelectorAll('.metric')];
function renderMetric(el, value) {
  if (!Number(el.dataset.value)) { el.querySelector('.metric-value').textContent = '—'; return; } // GitHub number not loaded yet
  const opts = { decimals: Number(el.dataset.decimals), suffix: el.dataset.suffix || '', compact: true };
  el.querySelector('.metric-value').textContent = formatMetric(value, opts, lang);
  el.querySelector('.metric-bar i').style.setProperty('--fill', `${(value / Number(el.dataset.value)) * 100}%`);
}
function countUp(el) {
  const frames = counterFrames(Number(el.dataset.value));
  frames.forEach((v, i) => setTimeout(() => renderMetric(el, v), i * 220)); // Step 0→4, 0.22 s each
}
metrics.forEach((el) => renderMetric(el, Number(el.dataset.value)));

// Career numbers: years from the start date, the rest from GitHub through /api/github-stats
// (a Cloudflare Pages Function). If it is unavailable the page keeps its fallback values.
const setStat = (name, value) => {
  const el = metrics.find((m) => m.dataset.stat === name);
  if (!el || !Number.isFinite(value) || value <= 0) return;
  el.dataset.value = String(value);
  el.dataset.suffix = name === 'years' ? '+' : '';
  renderMetric(el, value);
};
setStat('years', yearsBuilding());
// Laptop card numbers, formatted per language; the GitHub one gets its live value from the API.
const deviceValues = [...doc.querySelectorAll('.device-card b[data-value]')];
function renderDeviceValue(el) {
  el.innerHTML = formatMetricHtml(Number(el.dataset.value), { suffix: el.dataset.suffix || '', compact: true }, lang);
}
deviceValues.forEach(renderDeviceValue);
fetch('/api/github-stats', { headers: { accept: 'application/json' } })
  .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
  .then((stats) => {
    GITHUB_STATS.forEach((k) => setStat(k, stats[k]));
    deviceValues.filter((el) => el.dataset.githubStat).forEach((el) => {
      const value = stats[el.dataset.githubStat];
      if (!Number.isFinite(value) || value <= 0) return;
      Object.assign(el.dataset, { value: String(value), suffix: '' });
      renderDeviceValue(el);
    });
  })
  .catch(() => { /* keep the fallback numbers */ });
if (!reduced) {
  const wrap = doc.querySelector('.metrics');
  let loop = 0;
  onVisible(wrap, (visible) => {
    clearInterval(loop);
    if (!visible) return;
    metrics.forEach(countUp);
    loop = setInterval(() => metrics.forEach(countUp), 4000); // loops every 4 s while in view
  }, { threshold: 0.3, once: false });
}
langListeners.push(() => metrics.forEach((el) => renderMetric(el, Number(el.dataset.value))));
langListeners.push(() => deviceValues.forEach(renderDeviceValue));

/* ------------------------------------------------------------------ device parallax (desktop) */
const device = doc.querySelector('.device');
const layers = [...device.querySelectorAll('[data-depth]')];
let deviceRaf = 0;
function parallax() {
  deviceRaf = 0;
  if (compact() || reduced) return;
  const r = device.getBoundingClientRect();
  const vh = innerHeight;
  const p = Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / vh)); // -1 above … 1 below
  layers.forEach((el) => {
    const depth = Number(el.dataset.depth);
    const y = p * 24 * depth * 2.2; // layers drift 8–24 px … amplified per depth
    if (el.classList.contains('device-art')) el.style.transform = `translate(-50%, ${y * 1.6}px)`;
    else if (el.classList.contains('device-header')) {
      el.style.transform = `translateY(${y * -1.4}px)`;
      el.style.opacity = String(1 - Math.max(0, -p) * 0.75);
    } else el.style.transform = `translateY(${y * 2.4}px)`;
  });
}
addEventListener('scroll', () => { if (!deviceRaf) deviceRaf = requestAnimationFrame(parallax); }, { passive: true });
addEventListener('resize', parallax);
parallax();

/* ------------------------------------------------------------------ project loops + entrance */
// Each illustration is the project's Magnific MP4 loop. The file is only requested when the
// card scrolls into view, and it pauses when it leaves (mobile carousels show one card at a time).
doc.querySelectorAll('.project').forEach((project) => {
  const video = project.querySelector('video.loop');
  if (!reduced) project.classList.add('is-waiting');
  onVisible(project, (visible) => {
    if (!visible) { video.pause(); return; }
    project.classList.remove('is-waiting');
    if (reduced) return; // poster only
    if (!video.getAttribute('src')) {
      // 480 px file for the mobile cards (240 CSS px), 720 px for tablet/desktop art.
      const need = video.getBoundingClientRect().width * Math.min(devicePixelRatio || 1, 2);
      video.src = need > 520 ? video.dataset.src : video.dataset.srcSmall;
      video.preload = 'auto';
    }
    video.play().catch(() => {});
  }, { threshold: 0.25, once: false });
});

/* ------------------------------------------------------------------ carousels + pagers */
doc.querySelectorAll('.carousel[data-pager]').forEach((track) => {
  const pager = doc.getElementById(track.dataset.pager);
  const items = [...track.children];
  pager.innerHTML = `<span class="count">01 / ${String(items.length).padStart(2, '0')}</span><span class="dots">${items.map(() => '<i></i>').join('')}</span>`;
  const count = pager.querySelector('.count');
  const dots = [...pager.querySelectorAll('.dots i')];
  const update = () => {
    const x = track.scrollLeft;
    let idx = 0;
    items.forEach((it, k) => { if (it.offsetLeft - track.offsetLeft - 24 <= x) idx = k; });
    if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 4) idx = items.length - 1;
    count.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}`;
    dots.forEach((d, k) => d.classList.toggle('on', k === idx));
  };
  track.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
  update();
});

/* ------------------------------------------------------------------ Einstein head (contact) */
const head = doc.querySelector('.head-stage');
let headTimer = 0;
const openHead = () => {
  if (head.dataset.state !== 'closed') return;
  head.dataset.state = 'ajar'; // 0.25 s ease-out
  clearTimeout(headTimer);
  headTimer = setTimeout(() => { head.dataset.state = 'open'; }, reduced ? 0 : 320); // ajar (0.25 s) + hold (0.15 s, Figma)
};
const closeHead = () => { clearTimeout(headTimer); head.dataset.state = 'closed'; };
if (finePointer) {
  head.addEventListener('pointerenter', openHead);
  head.addEventListener('pointerleave', closeHead);
} else {
  // Touch screens have no hover: the head opens by itself after a moment on screen, and cycles while visible.
  const headCycle = createHeadCycle({ open: openHead, close: closeHead });
  new IntersectionObserver(([e]) => headCycle.visible(e.isIntersecting), { threshold: 0.6 }).observe(head);
}
head.addEventListener('focus', openHead);
head.addEventListener('blur', closeHead);

/* ------------------------------------------------------------------ footer name decode */
const footer = doc.querySelector('.footer');
const nameBox = doc.querySelector('.footer-name');
const nameEl = nameBox.querySelector('.name-decode');
const codeLine = nameBox.querySelector('.footer-code');
const setCodeLine = (decodedNow) => {
  nameBox.classList.toggle('is-decoded', decodedNow);
  codeLine.dataset.i18n = decodedNow ? 'footerDecoded' : 'footerEncoded';
  codeLine.textContent = t(lang, codeLine.dataset.i18n);
};
const nameDecoder = createDecodeController({
  onStep: (text) => { nameEl.textContent = text; },
  onChange: setCodeLine
});
if (finePointer && !reduced) {
  // Rest the mouse anywhere on the footer: the name decodes on its own and stays while you are there.
  footer.addEventListener('pointerenter', nameDecoder.enter);
  footer.addEventListener('pointerleave', nameDecoder.leave);
} else if (reduced) {
  onVisible(nameBox, (v) => { if (v) nameDecoder.decodeNow(); }, { threshold: 0.6 });
} else {
  // Touch screens: the same loop runs while the name is on screen.
  onVisible(nameBox, (v) => (v ? nameDecoder.enter() : nameDecoder.leave()), { threshold: 0.6, once: false });
}
nameBox.addEventListener('focus', nameDecoder.decodeNow);
langListeners.push(() => setCodeLine(nameDecoder.decoded));

/* ------------------------------------------------------------------ section entrance */
doc.querySelectorAll('.section, .contact').forEach((section) => {
  const items = [...section.querySelectorAll('.reveal')];
  items.forEach((el, i) => el.style.setProperty('--stagger', `${Math.min(i, 4) * 80}ms`));
  onVisible(section, (v) => { if (v) items.forEach((el) => el.classList.add('is-in')); }, { threshold: 0.12 });
});
