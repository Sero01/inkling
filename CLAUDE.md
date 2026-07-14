# CLAUDE.md

## Session Start
Before doing anything else:
1. Read `tasks/lessons.md` — internalize all active rules before touching any code
2. Read the last 3 files in `memory/` — understand current project state and open questions
3. Read `user/preferences.md` — re-establish user context and working style
4. Summarize active context and open questions to yourself in 2–3 lines before proceeding

## Project: inkling
A fully client-side journaling web app ("inkling") that analyzes HOW a journal entry is
written — punctuation, upper/lowercase choices, sentence rhythm, emotional tone, energy —
and renders the entry's own words as a generative typographic phone wallpaper
(1170×2532 canvas, downloadable PNG). The idea comes from `journal-visual.mp4` in the
project root.

## Architecture
- `index.html` — single page, no build step, no backend, no API keys
- `css/style.css` — print-studio editorial aesthetic (cream paper, Fraunces + Courier Prime)
- `js/analyzer.js` — deterministic text analysis: punctuation/case/rhythm profiles,
  valence+arousal lexicons → mood quadrant (radiant / still / storm / ember)
- `js/generator.js` — seeded-PRNG canvas renderer; 3 compositions (constellation,
  broadsheet, tide); palettes per mood quadrant
- `js/app.js` — UI glue, lock-screen mockup, PNG download, localStorage history ("shelf")

## Run
`python3 -m http.server <port>` in the project root, open `/`. ES modules require http://,
not file://.

## Project Structure
- `memory/` — daily logs: decisions, bugs, learnings, open questions
- `user/` — user preferences and working style
- `skills/` — registry of reusable code and prompt patterns
- `tasks/` — lessons log (distilled rulebook) and task tracking
- `plans/` — implementation plans with checkable steps
- `.tmp/` — intermediate files, never committed, always regeneratable
