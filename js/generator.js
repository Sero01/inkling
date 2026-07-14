/* generator.js — sets the journal's words in type on a 1170×2532 canvas.
   Every visual choice is driven by the analysis; a seeded PRNG keeps the
   same entry producing the same wallpaper. */

export const W = 1170, H = 2532;

// ——— seeded randomness ———
function hashString(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ——— ink & paper: palettes by mood quadrant ———
// Each palette: bg(s), ink, accent, faint. Print-like, never neon.
const PALETTES = {
  radiant: [
    { bg: ['#F6EFE2', '#F2E4C9'], ink: '#2B2118', accent: '#C8472B', faint: '#D8C9A8', name: 'apricot press' },
    { bg: ['#F4EEDF', '#EBD9B4'], ink: '#3A2C14', accent: '#B97A1B', faint: '#DCC68F', name: 'golden hour' },
    { bg: ['#1E2A1F', '#2E4230'], ink: '#F2EAD3', accent: '#E8A33D', faint: '#4A5D44', name: 'meadow dusk' },
  ],
  still: [
    { bg: ['#EFEEE7', '#DFE3DA'], ink: '#33403A', accent: '#7C8F7A', faint: '#C9D0C2', name: 'sage morning' },
    { bg: ['#ECE9E2', '#D9D5CC'], ink: '#3D3A33', accent: '#A98E6F', faint: '#CFC9BC', name: 'unbleached linen' },
    { bg: ['#22262B', '#2D3440'], ink: '#E5E2D6', accent: '#8FA3B0', faint: '#3E4854', name: 'blue evening' },
  ],
  storm: [
    { bg: ['#1B1A1E', '#2A2026'], ink: '#EDE4D8', accent: '#D94F30', faint: '#453A41', name: 'thundercloud' },
    { bg: ['#221F1C', '#33291F'], ink: '#F0E5CF', accent: '#E0B43A', faint: '#4A3E2E', name: 'electric amber' },
    { bg: ['#EFE6DC', '#E4D2C3'], ink: '#27201C', accent: '#B33A2B', faint: '#D4BCA8', name: 'red pencil' },
  ],
  ember: [
    { bg: ['#211D1B', '#2C2522'], ink: '#D9CDBE', accent: '#9C6B4A', faint: '#3D342F', name: 'cooling coals' },
    { bg: ['#26262A', '#1E1E22'], ink: '#CBC7BD', accent: '#7A6F8A', faint: '#39393F', name: 'violet hour' },
    { bg: ['#E9E4DB', '#D8D0C4'], ink: '#4A4138', accent: '#8A7B66', faint: '#C5BBAD', name: 'morning fog' },
  ],
};

const PUNCT_GLYPHS = { exclaim: '!', question: '?', ellipsis: '…', comma: ',', dash: '—' };

function pickPalette(a, rng, variant) {
  const set = PALETTES[a.mood];
  return set[(Math.floor(rng() * set.length) + variant) % set.length];
}

function applyCase(word, a) {
  if (a.kase.lowercaseDevotion > 0.55) return word.toLowerCase();
  if (a.kase.capsRatio > 0.04) return word.toUpperCase();
  return word.toLowerCase();
}

// grain overlay — print texture
function grain(ctx, rng, alpha) {
  const n = 9000;
  ctx.save();
  ctx.globalAlpha = alpha;
  for (let i = 0; i < n; i++) {
    const x = rng() * W, y = rng() * H;
    ctx.fillStyle = rng() > 0.5 ? '#000' : '#fff';
    ctx.fillRect(x, y, 1.4, 1.4);
  }
  ctx.restore();
}

function background(ctx, pal, rng, a) {
  const g = ctx.createLinearGradient(0, 0, W * 0.3, H);
  g.addColorStop(0, pal.bg[0]);
  g.addColorStop(1, pal.bg[1]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // soft breathing blob — bigger & wilder with energy
  const cx = W * (0.25 + rng() * 0.5), cy = H * (0.3 + rng() * 0.45);
  const r = W * (0.45 + a.energy * 0.45);
  const rad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
  rad.addColorStop(0, pal.accent + '26');
  rad.addColorStop(1, pal.accent + '00');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, W, H);
}

// faint scattered punctuation marks — the entry's own marks, enlarged
function punctuationLayer(ctx, a, pal, rng) {
  const marks = [];
  if (a.punctuation.exclaim > 0.3) marks.push(['!', a.punctuation.exclaim]);
  if (a.punctuation.question > 0.3) marks.push(['?', a.punctuation.question]);
  if (a.punctuation.ellipsis > 0.2) marks.push(['…', a.punctuation.ellipsis]);
  if (a.punctuation.dash > 0.2) marks.push(['—', a.punctuation.dash]);
  if (a.punctuation.comma > 4) marks.push([',', a.punctuation.comma / 4]);
  if (!marks.length) return;

  ctx.save();
  for (const [glyph, density] of marks) {
    const n = Math.min(7, Math.round(2 + density * 2));
    for (let i = 0; i < n; i++) {
      const size = 90 + rng() * 240;
      ctx.font = `300 ${size}px Fraunces, serif`;
      ctx.fillStyle = pal.faint;
      ctx.globalAlpha = 0.25 + rng() * 0.3;
      ctx.save();
      ctx.translate(rng() * W, H * 0.15 + rng() * H * 0.8);
      ctx.rotate((rng() - 0.5) * 0.9);
      ctx.fillText(glyph, 0, 0);
      ctx.restore();
    }
  }
  ctx.restore();
}

function footer(ctx, a, pal, dateStr) {
  ctx.save();
  ctx.globalAlpha = 0.85;
  ctx.fillStyle = pal.ink;
  ctx.font = '500 30px "Courier Prime", monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  const y = H - 110;
  ctx.fillText(dateStr.toLowerCase(), 90, y);
  ctx.textAlign = 'right';
  const v = (a.valence >= 0 ? '+' : '') + a.valence.toFixed(2);
  ctx.fillText(`tone ${v} · energy ${a.energy.toFixed(2)} · ${a.mood}`, W - 90, y);
  ctx.globalAlpha = 0.5;
  ctx.fillRect(90, y - 52, W - 180, 2);
  ctx.restore();
}

/* ——— composition 1: constellation ———
   words scattered like the video's frames; rotation amplitude from energy,
   size variance from rhythm burstiness. Top quarter stays calm for the clock. */
function constellation(ctx, a, pal, rng) {
  const wordsToSet = a.keywords.slice(0, Math.min(40, 14 + Math.round(a.wordCount / 10)));
  const placed = [];
  const rotAmp = 0.08 + a.energy * 0.5;            // calm = near-level, energetic = tilted
  const sizeVar = 0.4 + a.rhythm.burstiness * 1.6; // bursty rhythm = wild size contrast

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  wordsToSet.forEach((word, i) => {
    const charged = a.charged.some(c => c.word.toLowerCase() === word);
    const base = 44 + (wordsToSet.length - i) * 2.2;
    const size = Math.round(base * (1 + rng() * sizeVar) * (charged ? 1.5 : 1));
    const italic = a.arousal < -0.15 && rng() > 0.5 ? 'italic ' : '';
    const weight = a.energy > 0.6 ? 700 : a.energy > 0.4 ? 500 : 380;
    ctx.font = `${italic}${weight} ${size}px Fraunces, serif`;

    const text = applyCase(word, a);
    const tw = ctx.measureText(text).width;

    // rejection-sample a spot that doesn't collide
    let x, y, ok = false;
    for (let t = 0; t < 60 && !ok; t++) {
      x = 80 + tw / 2 + rng() * (W - 160 - tw);
      y = H * 0.3 + rng() * (H * 0.58);
      ok = placed.every(p => Math.abs(p.x - x) > (p.w + tw) / 2 + 30 || Math.abs(p.y - y) > (p.h + size) / 2 + 26);
    }
    if (!ok) return;
    placed.push({ x, y, w: tw, h: size });

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((rng() - 0.5) * rotAmp);
    ctx.fillStyle = charged && rng() > 0.4 ? pal.accent : pal.ink;
    ctx.globalAlpha = 0.55 + rng() * 0.45;
    ctx.fillText(text, 0, 0);
    ctx.restore();
  });

  // one whispered line near the top, under the clock zone
  if (a.sentences.length) {
    const first = a.sentences.reduce((s, t) => (t.split(' ').length < s.split(' ').length ? t : s));
    if (first.split(' ').length <= 9) {
      ctx.font = 'italic 400 40px Fraunces, serif';
      ctx.fillStyle = pal.ink;
      ctx.globalAlpha = 0.7;
      ctx.fillText(applyCase(first.replace(/[.!?…]+$/, ''), a), W / 2, H * 0.245);
    }
  }
  ctx.globalAlpha = 1;
}

/* ——— composition 2: broadsheet ———
   poster type: a few keywords set huge, stacked; for loud, energetic entries. */
function broadsheet(ctx, a, pal, rng) {
  const picks = a.keywords.slice(0, 5);
  if (!picks.length) return;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // thin frame rules — concert-poster apparatus
  ctx.strokeStyle = pal.ink;
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 3;
  ctx.strokeRect(70, H * 0.305, W - 140, H * 0.52);
  ctx.globalAlpha = 1;

  const zoneTop = H * 0.33, zoneH = H * 0.47;
  const rowH = zoneH / picks.length;

  picks.forEach((word, i) => {
    const text = applyCase(word, a);
    const charged = a.charged.some(c => c.word.toLowerCase() === word);
    let size = Math.min(rowH * 0.86, (W - 220) / Math.max(1, text.length * 0.52));
    const weight = a.energy > 0.55 ? 900 : 700;
    const wonk = a.rhythm.burstiness > 0.5 && i % 2 === 1;
    ctx.font = `${wonk ? 'italic ' : ''}${weight} ${Math.round(size)}px Fraunces, serif`;
    const y = zoneTop + rowH * (i + 0.5);
    ctx.save();
    ctx.translate(W / 2, y);
    ctx.rotate((rng() - 0.5) * a.energy * 0.06);
    ctx.fillStyle = charged ? pal.accent : pal.ink;
    ctx.globalAlpha = i === 0 ? 1 : 0.92 - i * 0.08;
    ctx.fillText(text, 0, 0);
    ctx.restore();
  });

  // marginalia column — tiny rotated date strip
  ctx.save();
  ctx.translate(W - 92, H * 0.31);
  ctx.rotate(Math.PI / 2);
  ctx.font = '500 26px "Courier Prime", monospace';
  ctx.textAlign = 'left';
  ctx.fillStyle = pal.ink;
  ctx.globalAlpha = 0.6;
  ctx.fillText(`${a.wordCount} words · ${a.rhythm.sentenceCount} sentences · written by hand, set by feeling`, 0, 0);
  ctx.restore();
  ctx.globalAlpha = 1;
}

/* ——— composition 3: tide ———
   each sentence becomes one line whose size and indent follow its length —
   the entry's rhythm made visible. For quiet, low-energy entries. */
function tide(ctx, a, pal, rng) {
  const sents = a.sentences.slice(0, 18);
  if (!sents.length) return;
  const maxLen = Math.max(...sents.map(s => s.split(' ').length), 1);
  const zoneTop = H * 0.32, zoneBot = H * 0.86;
  const rowH = Math.min(120, (zoneBot - zoneTop) / sents.length);

  ctx.textBaseline = 'middle';
  sents.forEach((s, i) => {
    const len = s.split(' ').length;
    const rel = len / maxLen;
    // a short phrase from the sentence, not the whole thing
    const phrase = applyCase(s.replace(/[.!?…"]+/g, '').split(' ').slice(0, 6).join(' '), a);
    const size = Math.round(30 + rel * 64);
    const italic = a.arousal < 0 ? 'italic ' : '';
    ctx.font = `${italic}${rel > 0.7 ? 560 : 400} ${size}px Fraunces, serif`;
    const drift = Math.sin(i * 1.7 + rng() * 2) * W * 0.16;
    const x = W * 0.5 + drift * (0.4 + a.rhythm.burstiness);
    const y = zoneTop + rowH * (i + 0.5);
    ctx.textAlign = 'center';
    ctx.fillStyle = i % 4 === 3 ? pal.accent : pal.ink;
    ctx.globalAlpha = 0.45 + rel * 0.55;
    const maxW = W * 0.6;
    ctx.fillText(phrase, Math.max(W * 0.32, Math.min(x, W * 0.68)), y, maxW);
  });
  ctx.globalAlpha = 1;
}

export function pickComposition(a) {
  if (a.energy > 0.62 || a.kase.capsRatio > 0.05) return 'broadsheet';
  if (a.energy < 0.42 && a.rhythm.sentenceCount >= 4) return 'tide';
  return 'constellation';
}

export const COMPOSITIONS = { constellation, broadsheet, tide };

export function render(canvas, a, { variant = 0, composition } = {}) {
  const comp = composition || pickComposition(a);
  const rng = mulberry32(hashString(a.text + '::' + variant));
  const pal = pickPalette(a, rng, variant);
  const ctx = canvas.getContext('2d');
  canvas.width = W; canvas.height = H;

  background(ctx, pal, rng, a);
  punctuationLayer(ctx, a, pal, rng);
  COMPOSITIONS[comp](ctx, a, pal, rng);
  const dateStr = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  footer(ctx, a, pal, dateStr);
  grain(ctx, rng, 0.05);

  return { palette: pal, composition: comp };
}
