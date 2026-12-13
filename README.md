# Gold Star Heroes

> *"Saving the world, pending approval."*

A phone-first, cozy, zero-chore **Idleon-style multi-hero Idle RPG** built as a single self-contained offline HTML file (`index.html`).

## Play

Open `index.html` in any mobile or desktop browser (works completely offline, saves automatically to `localStorage`, and supports Add to Home Screen / fullscreen on iOS & Android).

## Features

- **4 Simultaneous Dual-Duty Heroes:** Recruit **Bru Stumpwell**, **Pip**, **Murt**, and **Pocket**, each able to fight monsters or gather Wood, Ore, and Fish across **3 Worlds & 12 Zones** (`Blunderwood`, `Crumbstone Canyon`, `Cloudspire Peaks`) with **2 Lv-10 Promotions** per hero, automatic **Buddy Perks**, and live overhead banter bubbles.
- **Living 3× Integer Pixel-Art Stage:** Built for `390×844` portrait phones with a strict `100dvh` lock, crisp `3×` integer-scaled pixel art with `#1A1625` outlines, composable 4-layer paper-doll sprites (Forge weapons, hats, armor tunics, and gathering tools visibly update on stage and in the hero strip), parabolic loot drops with auto-magnet, and native-DPR floating damage/XP numbers.
- **Zero-Chore Idle Design:** 100% offline progress up to 12 hours via a shared deterministic `simulate()` engine with a joke-first **Welcome Back** `CLAIM ALL` screen, active **Tap-to-Rally & Fever (`+35%` for 10s)**, infinite auto-stashed Forge materials, auto-slotted passive **Monster Cards**, 12-word **NPC Quests**, **Alchemy Potions**, **Hourglass Time-Warps**, and **Gold Star Shrine** prestige Ascension.
- **Built-In Chiptune Web Audio:** 15 synthesized cozy chiptune SFX with mute toggle and zero external assets.

## Project Structure

- `index.html` — Single-file playable game (194 KB, assembled via `node tools/assemble.js`)
- `src/game-data.js` — Worlds, zones, heroes, promotions, buddy perks, Forge gear, potions, quests, monster cards, shrines, and Ascension formulas
- `src/pixel-art.js` — Offscreen pixel sprite generator, 3 world backgrounds, composable paper-doll heroes, 12 monsters/bosses, and cached portraits
- `src/copy-audio.js` — 174 UI comedy lines + Web Audio chiptune synthesizer
- `src/sim-engine.js` — Pure deterministic 10 Hz / offline catch-up / Hourglass simulation & `localStorage` persistence
- `src/ui-app.js` — Phone-first `100dvh` UI, stage renderer, particles, toasts, and modals
- `docs/` — Phase 0 research pitches, Phase 1 team critiques, `01-consensus-design.md`, `05-qa-report.md`, and verified `390×844` screenshots
