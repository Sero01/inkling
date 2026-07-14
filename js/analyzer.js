/* analyzer.js — reads a journal entry the way a graphologist reads handwriting.
   Everything is deterministic and computed locally. */

const POSITIVE = new Map(Object.entries({
  love: 3, loved: 3, adore: 3, wonderful: 3, beautiful: 3, amazing: 3, joy: 3,
  joyful: 3, ecstatic: 3, thrilled: 3, grateful: 3, gratitude: 3, blessed: 3,
  happy: 2.5, happiness: 2.5, glad: 2, great: 2, good: 1.5, nice: 1.5,
  excited: 2.5, exciting: 2.5, fun: 2, laughed: 2.5, laughing: 2.5, smile: 2,
  smiled: 2, warm: 1.5, warmth: 2, cozy: 2, calm: 1.5, peaceful: 2, peace: 2,
  serene: 2, gentle: 1.5, soft: 1, sweet: 2, lovely: 2.5, delight: 2.5,
  delighted: 2.5, proud: 2, hope: 1.5, hopeful: 2, hoping: 1.5, dream: 1,
  dreams: 1, free: 1.5, freedom: 2, alive: 2, light: 1, bright: 1.5,
  sunshine: 2, sunny: 2, bloom: 2, blooming: 2, spring: 1, friend: 1.5,
  friends: 1.5, family: 1, home: 1, rest: 1, rested: 1.5, relaxed: 2,
  refreshed: 2, energized: 2, strong: 1.5, brave: 2, win: 2, won: 2,
  success: 2, accomplished: 2.5, finished: 1, finally: 1, yes: 1, best: 2,
  better: 1.5, perfect: 2.5, magic: 2, magical: 2.5, beauty: 2, laugh: 2,
  celebrate: 2.5, celebrating: 2.5, celebration: 2.5, kind: 1.5, kindness: 2, thankful: 2.5,
  comfort: 1.5, comfortable: 1.5, content: 2, easy: 1, easier: 1.5,
  inspired: 2.5, inspiring: 2.5, curious: 1.5, wonder: 1.5, glow: 2,
  glowing: 2, tender: 1.5, healing: 1.5, healed: 2, growth: 1.5, growing: 1,
}));

const NEGATIVE = new Map(Object.entries({
  hate: 3, hated: 3, awful: 3, terrible: 3, horrible: 3, miserable: 3,
  depressed: 3, depressing: 2.5, devastated: 3, heartbroken: 3, grief: 3,
  sad: 2.5, sadness: 2.5, cry: 2.5, cried: 2.5, crying: 2.5, tears: 2,
  angry: 2.5, anger: 2.5, furious: 3, rage: 3, mad: 2, annoyed: 1.5,
  annoying: 1.5, frustrated: 2.5, frustrating: 2.5, frustration: 2.5,
  anxious: 2.5, anxiety: 2.5, worried: 2, worry: 2, worrying: 2, stress: 2.5,
  stressed: 2.5, stressful: 2.5, overwhelmed: 2.5, overwhelming: 2,
  tired: 1.5, exhausted: 2.5, exhausting: 2, drained: 2.5, weary: 2,
  lonely: 2.5, alone: 1.5, isolated: 2, empty: 2, numb: 2, lost: 2,
  hurt: 2, hurts: 2, pain: 2.5, painful: 2.5, ache: 2, aching: 2,
  afraid: 2.5, scared: 2.5, fear: 2.5, dread: 2.5, panic: 2.5, nervous: 1.5,
  hard: 1, harder: 1.5, difficult: 1.5, struggle: 2, struggling: 2,
  failed: 2.5, failure: 2.5, fail: 2, wrong: 1.5, bad: 1.5, worse: 2,
  worst: 2.5, sick: 2, ill: 2, broken: 2, dark: 1.5, darkness: 2,
  heavy: 1.5, gloomy: 2, gray: 1, bored: 1.5, boring: 1.5, stuck: 2,
  trapped: 2.5, hopeless: 3, helpless: 2.5, regret: 2, guilt: 2, guilty: 2,
  shame: 2.5, ashamed: 2.5, sorry: 1, doubt: 1.5, doubts: 1.5, doubting: 1.5,
  terrified: 2.5, ugh: 2, mess: 1.5, messy: 1, chaos: 1.5, angst: 2,
}));

const HIGH_AROUSAL = new Map(Object.entries({
  excited: 3, thrilled: 3, ecstatic: 3, electric: 3, racing: 2.5, rush: 2.5,
  rushed: 2, running: 1.5, ran: 1.5, sprint: 2.5, jump: 2, jumped: 2,
  scream: 3, screamed: 3, shout: 2.5, loud: 2, wild: 2.5, crazy: 2.5,
  insane: 2.5, intense: 2.5, burning: 2.5, fire: 2, explode: 3, burst: 2.5,
  furious: 3, rage: 3, panic: 3, terrified: 3, urgent: 2.5, deadline: 2,
  deadlines: 2, busy: 2, hectic: 2.5, frantic: 3, buzzing: 2.5, alive: 2,
  energy: 2, energized: 2.5, adrenaline: 3, dancing: 2.5, danced: 2.5,
  party: 2.5, fast: 2, quick: 1.5, suddenly: 2, finally: 1.5, now: 1,
  anxious: 2, stress: 2, stressed: 2, overwhelmed: 2, chaos: 2.5,
  storm: 2, thunder: 2.5, restless: 2.5, awake: 1.5, caffeine: 2, coffee: 1,
}));

const LOW_AROUSAL = new Map(Object.entries({
  calm: 3, peaceful: 3, peace: 3, serene: 3, quiet: 2.5, quietly: 2.5,
  still: 2.5, stillness: 3, slow: 2.5, slowly: 2.5, gentle: 2.5, gently: 2.5,
  soft: 2, softly: 2.5, rest: 2.5, rested: 2.5, resting: 2.5, relax: 2.5,
  relaxed: 3, sleepy: 2.5, sleep: 2, drowsy: 2.5, dream: 1.5, dreamy: 2.5,
  drifting: 2.5, float: 2, floating: 2.5, breathe: 2, breathing: 2,
  breath: 2, settled: 2, settle: 2, ease: 2.5, easy: 1.5, mellow: 3,
  lazy: 2, slowness: 2.5, tea: 1.5, morning: 1, dawn: 1.5, dusk: 1.5,
  evening: 1, night: 1, moon: 1.5, fog: 1.5, mist: 2, rain: 1.5, hush: 3,
  tired: 1.5, exhausted: 2, drained: 2, weary: 2.5, numb: 2, empty: 1.5,
  heavy: 1.5, sigh: 2, sighed: 2, lingering: 2, wander: 1.5, wandered: 1.5,
}));

const STOPWORDS = new Set(('a an the and or but if then than so because as of at by for with about into ' +
  'through during before after above below to from up down in out on off over under again further once ' +
  'here there when where why how all any both each few more most other some such only own same too very ' +
  'can will just dont should now i im ive id me my we our you your he she it its they them this that ' +
  'these those am is are was were be been being have has had do does did doing would could shall might ' +
  'must not no nor what which who whom got get go went also lot bit thing things really kind maybe like').split(' '));

function splitSentences(text) {
  return text
    .split(/(?<=[.!?…])\s+|\n{2,}/)
    .map(s => s.trim())
    .filter(s => s.length > 0);
}

function words(text) {
  return (text.match(/[\p{L}'’]+/gu) || []);
}

function count(text, re) {
  return (text.match(re) || []).length;
}

function mean(arr) { return arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0; }

function stdev(arr) {
  if (arr.length < 2) return 0;
  const m = mean(arr);
  return Math.sqrt(mean(arr.map(x => (x - m) ** 2)));
}

const clamp01 = x => Math.max(0, Math.min(1, x));

export function analyze(text) {
  const trimmed = text.trim();
  const sentences = splitSentences(trimmed);
  const allWords = words(trimmed);
  const wordCount = allWords.length || 1;
  const per100 = n => (n / wordCount) * 100;

  // — punctuation profile —
  const punctuation = {
    exclaim: per100(count(trimmed, /!/g)),
    question: per100(count(trimmed, /\?/g)),
    ellipsis: per100(count(trimmed, /\.\.\.|…/g)),
    comma: per100(count(trimmed, /,/g)),
    dash: per100(count(trimmed, /—|–|--/g)),
    period: per100(count(trimmed, /(?<!\.)\.(?!\.)/g)),
  };

  // — case profile —
  const letterWords = allWords.filter(w => /\p{L}/u.test(w));
  const capsWords = letterWords.filter(w => w.length > 1 && w === w.toUpperCase() && /[A-Z]/.test(w));
  const sentenceStarts = sentences.map(s => (s.match(/\p{L}/u) || [''])[0]);
  const lowerStarts = sentenceStarts.filter(c => c && c === c.toLowerCase()).length;
  const lonelyI = count(trimmed, /\bi\b/g); // lowercase "i" — the journaling tell
  const kase = {
    capsRatio: letterWords.length ? capsWords.length / letterWords.length : 0,
    lowercaseStarts: sentences.length ? lowerStarts / sentences.length : 0,
    lonelyI: lonelyI > 0,
    // 0 = formal capitals, 1 = devoted lowercase
    lowercaseDevotion: clamp01((sentences.length ? lowerStarts / sentences.length : 0) * 0.7 + (lonelyI > 0 ? 0.3 : 0)),
  };

  // — rhythm —
  const lengths = sentences.map(s => words(s).length);
  const rhythm = {
    sentenceCount: sentences.length,
    meanLength: mean(lengths),
    // burstiness: variation between short and long sentences, 0..1
    burstiness: lengths.length > 1 ? clamp01(stdev(lengths) / (mean(lengths) || 1)) : 0,
    longestRun: Math.max(0, ...lengths),
    shortestRun: lengths.length ? Math.min(...lengths) : 0,
  };

  // — tone (valence) & energy (arousal) —
  let valScore = 0, valHits = 0, aroScore = 0, aroHits = 0;
  const charged = []; // words that carried feeling, for the wallpaper
  for (const raw of allWords) {
    const w = raw.toLowerCase().replace(/[’']/g, '');
    if (POSITIVE.has(w)) { valScore += POSITIVE.get(w); valHits++; charged.push({ word: raw, weight: POSITIVE.get(w) }); }
    if (NEGATIVE.has(w)) { valScore -= NEGATIVE.get(w); valHits++; charged.push({ word: raw, weight: NEGATIVE.get(w) }); }
    if (HIGH_AROUSAL.has(w)) { aroScore += HIGH_AROUSAL.get(w); aroHits++; }
    if (LOW_AROUSAL.has(w)) { aroScore -= LOW_AROUSAL.get(w); aroHits++; }
  }
  // negation flips nearby valence a little
  const negations = count(trimmed, /\b(not|never|no|can't|cant|won't|wont|didn't|didnt|isn't|isnt)\b/gi);

  let valence = valHits ? valScore / (valHits * 3) : 0;          // -1..1
  valence -= Math.min(0.3, negations * 0.04) * Math.sign(valence || 1);

  let arousal = aroHits ? aroScore / (aroHits * 3) : 0;           // -1..1
  arousal += Math.min(0.5, punctuation.exclaim * 0.12);           // ! raises energy
  arousal += Math.min(0.3, kase.capsRatio * 2.5);                 // CAPS raise energy
  arousal -= Math.min(0.4, punctuation.ellipsis * 0.15);          // … lowers it
  arousal += (rhythm.meanLength && rhythm.meanLength < 7) ? 0.15 : 0; // clipped sentences
  arousal -= (rhythm.meanLength > 22) ? 0.15 : 0;                 // long winding ones
  valence = Math.max(-1, Math.min(1, valence));
  arousal = Math.max(-1, Math.min(1, arousal));

  // mood quadrant
  const mood =
    valence >= 0 && arousal >= 0 ? 'radiant' :   // bright + energetic
    valence >= 0 && arousal < 0 ? 'still' :      // bright + calm
    valence < 0 && arousal >= 0 ? 'storm' :      // dark + energetic
    'ember';                                      // dark + calm (heavy, quiet)

  // — words worth setting in type —
  const freq = new Map();
  for (const raw of allWords) {
    const w = raw.toLowerCase().replace(/[’']/g, '');
    if (STOPWORDS.has(w) || w.length < 3) continue;
    freq.set(w, (freq.get(w) || 0) + 1);
  }
  const chargedSet = new Set(charged.map(c => c.word.toLowerCase()));
  const keywords = [...freq.entries()]
    .map(([w, n]) => ({ word: w, score: n + (chargedSet.has(w) ? 3 : 0) + Math.min(2, w.length / 5) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 48)
    .map(k => k.word);

  return {
    text: trimmed, wordCount: allWords.length, sentences,
    punctuation, kase, rhythm,
    valence, arousal, energy: clamp01((arousal + 1) / 2), mood,
    keywords, charged,
  };
}

/* Editorial descriptions of what was read — shown to the writer. */
export function describe(a) {
  const notes = [];

  // punctuation
  if (a.punctuation.exclaim > 1.2) notes.push({ k: 'punctuation', v: 'exclamatory — the page nearly shouts' });
  else if (a.punctuation.ellipsis > 0.8) notes.push({ k: 'punctuation', v: 'trailing ellipses — thoughts left open' });
  else if (a.punctuation.question > 1.2) notes.push({ k: 'punctuation', v: 'questioning — the entry interrogates itself' });
  else if (a.punctuation.dash > 0.6) notes.push({ k: 'punctuation', v: 'dashed asides — a mind that interrupts itself' });
  else if (a.punctuation.comma > 8) notes.push({ k: 'punctuation', v: 'comma-laden — clauses folded into clauses' });
  else notes.push({ k: 'punctuation', v: 'quiet, even punctuation' });

  // case
  if (a.kase.lowercaseDevotion > 0.6) notes.push({ k: 'case', v: 'devoted lowercase — soft-spoken on purpose' });
  else if (a.kase.capsRatio > 0.04) notes.push({ k: 'case', v: 'CAPITALS deployed — words underlined in voice' });
  else notes.push({ k: 'case', v: 'formal capitals, properly observed' });

  // rhythm
  if (a.rhythm.burstiness > 0.65) notes.push({ k: 'rhythm', v: 'staccato — short bursts against long tides' });
  else if (a.rhythm.meanLength > 20) notes.push({ k: 'rhythm', v: 'long, winding sentences that wander and return' });
  else if (a.rhythm.meanLength < 8 && a.rhythm.sentenceCount > 2) notes.push({ k: 'rhythm', v: 'clipped. quick. telegraphic.' });
  else notes.push({ k: 'rhythm', v: 'a steady, walking pace' });

  // tone
  const toneWord =
    a.mood === 'radiant' ? 'bright and lifted' :
    a.mood === 'still' ? 'soft and settled' :
    a.mood === 'storm' ? 'charged and restless' : 'low and heavy';
  notes.push({ k: 'tone', v: toneWord });

  // energy
  const e = a.energy;
  notes.push({ k: 'energy', v: e > 0.7 ? 'high voltage' : e > 0.55 ? 'humming' : e > 0.4 ? 'steady' : e > 0.25 ? 'subdued' : 'near silence' });

  return notes;
}
