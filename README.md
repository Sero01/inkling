# inkling — your morning, set in type

A journal that reads **how** you write, not just what you write. It analyzes your
punctuation, your upper/lowercase choices, your sentence rhythm, your emotional tone
and the energy behind your words — then sets your own words as a generative
typographic phone wallpaper (1170 × 2532) that reflects exactly how you felt that day.

Built from the idea pitched in `journal-visual.mp4`.

## Run it

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

No build step, no backend, no accounts, no API keys. Everything — analysis, rendering,
history — happens in your browser. Entries are stored only in localStorage.

## How your writing becomes the art

| What it reads | What it changes |
|---|---|
| `!` `?` `…` `—` `,` densities | faint oversized punctuation scattered through the background; energy nudges |
| lowercase devotion vs CAPITALS | whether the wallpaper is typeset all-lowercase or all-caps |
| sentence rhythm (length burstiness) | size contrast between words; the *tide* form draws each sentence as a line of its own length |
| emotional tone (valence lexicon) | mood quadrant → ink palette (radiant / still / storm / ember, 3 palettes each) |
| energy (arousal lexicon + punctuation + caps) | type weight, rotation amplitude, composition choice |

Three compositions, chosen automatically (override with the chips):

- **constellation** — words scattered like stars; calm entries sit level, charged ones tilt
- **broadsheet** — your most charged words set huge, concert-poster style
- **tide** — each sentence one drifting line; your rhythm made visible

Rendering is seeded by the entry text itself: the same words always produce the same
wallpaper. "another pull" re-seeds for a fresh variant.

## Files

- `index.html` · `css/style.css` — the print-studio interface
- `js/analyzer.js` — deterministic writing-style analysis
- `js/generator.js` — seeded canvas wallpaper renderer
- `js/app.js` — UI, lock-screen preview, PNG download, history shelf
