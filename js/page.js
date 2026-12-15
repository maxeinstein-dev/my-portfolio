// Light script for inner pages (case studies, product pages): language, menu, section entrance
// and the footer name loop. The home page uses main.js.
import { applyLanguage, resolveLanguage, registerPageTranslations, t, STORAGE_KEY, DEFAULT_LANGUAGE } from './i18n.js';
import { createDecodeController } from './decode.js';

const doc = document;
doc.documentElement.classList.add('js');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
let lang = DEFAULT_LANGUAGE;

const pageModule = doc.body.dataset.page;
if (pageModule) {
  const mod = await import(`./pages/${pageModule}-i18n.js`);
  registerPageTranslations(mod.pageTranslations);
}

const readLang = () => { try { return localStorage.getItem(STORAGE_KEY); } catch { return null; } };
const storeLang = (v) => { try { localStorage.setItem(STORAGE_KEY, v); } catch { /* private mode */ } };
const listeners = [];
function setLanguage(value, persist = true) {
  lang = applyLanguage(doc, value);
  if (persist) storeLang(lang);
  listeners.forEach((fn) => fn(lang));
}
doc.querySelectorAll('[data-lang]').forEach((b) => b.addEventListener('click', () => setLanguage(b.dataset.lang)));
const stored = readLang();
setLanguage(resolveLanguage(stored || DEFAULT_LANGUAGE), Boolean(stored));

// Screenshots that exist per language (e.g. the Prumo demo screens).
const swapShots = (l) => doc.querySelectorAll('img[data-src-en]').forEach((img) => {
  const src = l === 'pt-BR' ? img.dataset.srcPt : img.dataset.srcEn;
  if (img.getAttribute('src') !== src) img.src = src;
});
swapShots(lang);
listeners.push(swapShots);

// Product loop video: requested only when on screen, 480 px file on small cards, paused off screen.
doc.querySelectorAll('video.loop[data-src]').forEach((video) => {
  new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) { video.pause(); return; }
    if (reduced) return;
    if (!video.getAttribute('src')) {
      const need = video.getBoundingClientRect().width * Math.min(devicePixelRatio || 1, 2);
      video.src = need > 520 ? video.dataset.src : video.dataset.srcSmall;
      video.preload = 'auto';
    }
    video.play().catch(() => {});
  }, { threshold: 0.25 }).observe(video);
});

// Menu (tablet and mobile)
const menuButton = doc.querySelector('.menu-button');
const menu = doc.querySelector('#menu');
function setMenu(open) {
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.dataset.i18nAriaLabel = open ? 'menuClose' : 'menuOpen';
  menuButton.setAttribute('aria-label', t(lang, menuButton.dataset.i18nAriaLabel));
  if (open) { menu.hidden = false; requestAnimationFrame(() => menu.classList.add('is-open')); doc.body.style.overflow = 'hidden'; }
  else { menu.classList.remove('is-open'); doc.body.style.overflow = ''; setTimeout(() => { if (!menu.classList.contains('is-open')) menu.hidden = true; }, 320); }
}
menuButton?.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
menu?.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
doc.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuButton?.getAttribute('aria-expanded') === 'true') setMenu(false); });

// Section entrance: rise 32 px and fade in, 80 ms stagger, once.
doc.querySelectorAll('.section, .case-hero, .contact').forEach((section) => {
  const items = [...section.querySelectorAll('.reveal')];
  items.forEach((el, i) => el.style.setProperty('--stagger', `${Math.min(i, 5) * 80}ms`));
  const io = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) { items.forEach((el) => el.classList.add('is-in')); io.disconnect(); }
  }, { threshold: 0.1 });
  io.observe(section);
});

// Footer name loop (same as the home page).
const footer = doc.querySelector('.footer');
const nameBox = doc.querySelector('.footer-name');
if (footer && nameBox) {
  const nameEl = nameBox.querySelector('.name-decode');
  const codeLine = nameBox.querySelector('.footer-code');
  const setCodeLine = (decoded) => {
    nameBox.classList.toggle('is-decoded', decoded);
    codeLine.dataset.i18n = decoded ? 'footerDecoded' : 'footerEncoded';
    codeLine.textContent = t(lang, codeLine.dataset.i18n);
  };
  const decoder = createDecodeController({ onStep: (s) => { nameEl.textContent = s; }, onChange: setCodeLine });
  if (finePointer && !reduced) {
    footer.addEventListener('pointerenter', decoder.enter);
    footer.addEventListener('pointerleave', decoder.leave);
  } else {
    new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? decoder.enter() : decoder.leave())), { threshold: 0.6 }).observe(nameBox);
  }
  listeners.push(() => setCodeLine(decoder.decoded));
}
