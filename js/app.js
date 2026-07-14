import { analyze, describe } from './analyzer.js';
import { render, pickComposition, COMPOSITIONS, W, H } from './generator.js';

const $ = sel => document.querySelector(sel);

const entryEl = $('#entry');
const setBtn = $('#set-type');
const againBtn = $('#again');
const downloadBtn = $('#download');
const canvas = $('#wallpaper');
const phone = $('#phone');
const readingEl = $('#reading');
const notesEl = $('#notes');
const paletteNameEl = $('#palette-name');
const compChips = document.querySelectorAll('[data-comp]');
const shelfEl = $('#shelf');
const wordcountEl = $('#wordcount');
const clockEl = $('#clock');
const dateEl = $('#lock-date');

let state = { analysis: null, variant: 0, composition: null, lastMeta: null };

// ——— lock-screen clock ———
function tickClock() {
  const now = new Date();
  clockEl.textContent = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: false });
  dateEl.textContent = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}
tickClock();
setInterval(tickClock, 30_000);

// ——— masthead date ———
$('#masthead-date').textContent = new Date()
  .toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

// ——— word count ———
entryEl.addEventListener('input', () => {
  const n = (entryEl.value.match(/[\p{L}'’]+/gu) || []).length;
  wordcountEl.textContent = n === 0 ? '' : `${n} word${n === 1 ? '' : 's'}`;
});

// ——— typeset ———
async function typeset({ reseed = false } = {}) {
  const text = entryEl.value.trim();
  if (text.split(/\s+/).length < 5) {
    readingEl.classList.add('reading--nudge');
    notesEl.innerHTML = '<li class="note"><span class="note__k">editor’s note</span><span class="note__v">write a few sentences first — the type needs something to read.</span></li>';
    readingEl.hidden = false;
    return;
  }

  await document.fonts.load('700 100px Fraunces');
  await document.fonts.load('italic 400 100px Fraunces');
  await document.fonts.load('500 30px "Courier Prime"');

  if (reseed) state.variant++;
  else state.variant = 0;

  state.analysis = analyze(text);
  if (!state.composition || !reseed) {
    // fresh entry: let the writing choose its own composition
    setActiveComp(pickComposition(state.analysis), false);
  }

  const meta = render(canvas, state.analysis, {
    variant: state.variant,
    composition: state.composition,
  });
  state.lastMeta = meta;

  // reveal
  phone.classList.remove('phone--live');
  void phone.offsetWidth; // restart animation
  phone.classList.add('phone--live');

  renderReading(state.analysis, meta);
  downloadBtn.disabled = false;
  againBtn.disabled = false;
  saveToShelf(text, canvas);
}

function renderReading(a, meta) {
  const notes = describe(a);
  notesEl.innerHTML = notes
    .map((n, i) => `<li class="note" style="animation-delay:${i * 90}ms">
       <span class="note__k">${n.k}</span><span class="note__v">${n.v}</span></li>`)
    .join('');
  paletteNameEl.textContent = `ink: ${meta.palette.name} · form: ${meta.composition}`;
  readingEl.hidden = false;
  readingEl.classList.remove('reading--nudge');
}

function setActiveComp(name, rerender = true) {
  state.composition = name;
  compChips.forEach(c => c.classList.toggle('chip--on', c.dataset.comp === name));
  if (rerender && state.analysis) {
    const meta = render(canvas, state.analysis, { variant: state.variant, composition: name });
    state.lastMeta = meta;
    renderReading(state.analysis, meta);
  }
}

compChips.forEach(chip =>
  chip.addEventListener('click', () => setActiveComp(chip.dataset.comp)));

setBtn.addEventListener('click', () => typeset());
againBtn.addEventListener('click', () => typeset({ reseed: true }));

entryEl.addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') typeset();
});

// ——— download ———
downloadBtn.addEventListener('click', () => {
  const a = document.createElement('a');
  const d = new Date().toISOString().slice(0, 10);
  a.download = `inkling-${d}.png`;
  a.href = canvas.toDataURL('image/png');
  a.click();
});

// ——— shelf (history in localStorage) ———
const SHELF_KEY = 'inkling.shelf.v1';

function loadShelf() {
  try { return JSON.parse(localStorage.getItem(SHELF_KEY)) || []; }
  catch { return []; }
}

function saveToShelf(text, cnv) {
  const thumb = document.createElement('canvas');
  thumb.width = 144; thumb.height = 312;
  thumb.getContext('2d').drawImage(cnv, 0, 0, 144, 312);
  const shelf = loadShelf().filter(item => item.text !== text);
  shelf.unshift({ text, thumb: thumb.toDataURL('image/jpeg', 0.8), date: new Date().toISOString() });
  while (shelf.length > 12) shelf.pop();
  try { localStorage.setItem(SHELF_KEY, JSON.stringify(shelf)); } catch { /* full — fine */ }
  renderShelf();
}

function renderShelf() {
  const shelf = loadShelf();
  $('#shelf-wrap').hidden = shelf.length === 0;
  shelfEl.innerHTML = shelf.map((item, i) => {
    const d = new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    return `<button class="shelf__item" data-i="${i}" title="reopen this entry">
      <img src="${item.thumb}" alt="wallpaper from ${d}"><span>${d}</span></button>`;
  }).join('');
}

shelfEl.addEventListener('click', e => {
  const btn = e.target.closest('.shelf__item');
  if (!btn) return;
  const item = loadShelf()[+btn.dataset.i];
  if (!item) return;
  entryEl.value = item.text;
  entryEl.dispatchEvent(new Event('input'));
  typeset();
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

renderShelf();

// ——— a starting prompt so the page is never blank ———
const PLACEHOLDERS = [
  'how did this morning actually feel…',
  'what is taking up the most room in your head today?',
  'write it the way you’d say it to yourself.',
];
entryEl.placeholder = PLACEHOLDERS[new Date().getDate() % PLACEHOLDERS.length];
