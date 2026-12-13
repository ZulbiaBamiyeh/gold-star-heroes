# GOLD STAR HEROES — Unanimous Studio Consensus Design & Module Contract (v1.0)
> *"Saving the world, pending approval."*

## 1. Locked Studio Consensus (Post-Critique & Redo)
All 4 Phase 1 critiques converged on a tight, zero-bloat, phone-first *Idleon*-style Idle RPG scoring 16/16 on the Fun & Anti-Tedium Rubric:

- **Title & Prestige:** **Gold Star Heroes** — Prestige currency is **Gold Stars**.
- **World:** **Blunderwood & The Sundered Isles** — 3 Worlds / 12 Zones with balanced **4 Wood / 4 Ore / 4 Fish-Forage** gathering nodes + 12 deadpan goofy monsters + 3 World Bosses:
  - **World 1 — Blunderwood Meadows** (Town: *Stumpkeep Village*):
    1. `w1_z1` *Dewey Lawn* — Monster: `bored_bean` (Bored Bean), Skill Node: `wood` (Oak Stump)
    2. `w1_z2` *Spore Hollow* — Monster: `sporesprout` (Sporesprout), Skill Node: `fish` (Puddle Pond)
    3. `w1_z3` *Pebble Creek* — Monster: `gelly_bean` (Gelly Bean), Skill Node: `ore` (Copper Seam)
    4. `w1_z4` *Mossy Throne* (W1 Boss) — Boss: `sir_ribbiton` (Sir Ribbiton), Skill Node: `wood` (Elder Birch)
  - **World 2 — Crumbstone Canyon** (Town: *Oasis Bazaar*):
    5. `w2_z1` *Prickle Pass* — Monster: `passive_cactus` (Passive-Aggressive Cactus), Skill Node: `ore` (Iron Vein)
    6. `w2_z2` *Dune Oasis* — Monster: `pinchy_pot` (Pinchy Pot), Skill Node: `fish` (Mirage Well)
    7. `w2_z3` *Laundry Ruins* — Monster: `sock_golem` (Soggy Sock Golem), Skill Node: `wood` (Canyon Palm)
    8. `w2_z4` *Pyramid of Mild Doom* (W2 Boss) — Boss: `king_tuttut` (King Tut-Tut), Skill Node: `ore` (Gold Lode)
  - **World 3 — Cloudspire Peaks** (Town: *Nimbus Outpost*):
    9. `w3_z1` *Fluff Meadow* — Monster: `puff_ram` (Puff-Ram), Skill Node: `fish` (Cloud Pool)
    10. `w3_z2` *Audit Spire* — Monster: `tax_wraith` (Tax Season Wraith), Skill Node: `wood` (Starwood Tree)
    11. `w3_z3` *Clockwork Ridge* — Monster: `ticktock_owl` (Tick-Tock Owl), Skill Node: `ore` (Astral Crystal)
    12. `w3_z4` *Nebula Crown* (W3 Boss) — Boss: `nebula_jelly` (Grand Nebula Jelly), Skill Node: `fish` (Comet Reef)
- **Roster (4 Named Dual-Duty Heroes, Fast Unlock Curve):**
  1. `bru` — **Bru Stumpwell** (Lumberjack-Warrior, unlocked at `0:00`; Promotions at Lv 10: `timberlord` *Timberlord* / `punisher` *Pun-isher*)
  2. `pip` — **Pip Quillfeather** (Angler-Archer, unlocks at ~2 min / 35 Gold or 12 kills; Promotions: `baitmaster` *Baitmaster* / `sharpshooter` *Sharpshooter Gill*)
  3. `murt` — **Murt Fizzlewick** (Alchemist-Mage, unlocks at ~8 min / Zone 3 or 250 Gold; Promotions: `archmixologist` *Archmixologist* / `kaboomancer` *Kaboomancer*)
  4. `pocket` — **Pocket McGraw** (Miner-Rogue, unlocks on W1 Boss `sir_ribbiton` or 800 Gold; Promotions: `gem_goblin` *Gem Goblin* / `shadow_acct` *Shadow Accountant*)
- **Buddy Perks & Live Banter (Twist A, Refactored):** Every unlocked pair of heroes grants an automatic **Buddy Perk** (zero tedious reordering!) plus occasional 12-word overhead pixel banter bubbles when both are active.
- **Anti-Tedium Guarantees:**
  - **100% base offline efficiency** (`Date.now()` catch-up up to 12h via shared pure `simulate()` function, seeded deterministic RNG, joke-first **Welcome Back** card with big `56px` **CLAIM ALL** button).
  - **+35% Active Rally / Fever Bonus:** 1 universal verb — **Tap Stage** = Rally Strike + Loot Magnet, building a Fever bar for +35% speed/damage burst with class-distinct pixel VFX. Zero shake/flick/long-press gimmicks.
  - **Infinite Auto-Stashed Materials:** Loot pops onto the ground in parabolic arcs and auto-vacuums after 1.5s into infinite shared materials inside `FORGE`. Zero bag tetris!
  - **Earned Hourglasses:** Earn 15m/1h Time-Warp Hourglasses from quests/bosses to fast-forward your whole squad anytime.

## 2. Locked Phone-First Graphics & `390×844` Layout Standard
- **Strict `100dvh` Lock:** Zero outer page scroll, `viewport-fit=cover`, `apple-mobile-web-app-capable`, `theme-color="#1A1625"`, full safe-area insets. **Only the bottom Control Deck scrolls.**
- **Vertical Budget (`390×844`):**
  1. `38px` **Top Status Strip** — Gold, Gold Stars, Next Goal chip, Mute & Fullscreen buttons.
  2. `336px` **Living Pixel-Art Stage** — Exact integer `3×` pixel scaling (`logicalH = 112`, `logicalW = Math.round(cssW / 3)`, `imageSmoothingEnabled = false`) for crisp, chunky *Idleon*/*MapleStory* pixel art with `#1A1625` 1px dark ink outlines, parallax sky/platforms, animated trees/ore/ponds, bouncing heroes/monsters, 3-frame hitstop + white flash, parabolic ground loot drops, and a native-DPR crisp overlay pass for razor-sharp dark-outlined floating damage/crit/XP numbers & banter bubbles!
  3. `68px` **4-Hero Quick-Switch Strip** — 4 chunky ~92px portrait cards showing live mini sprite, current activity badge (`⚔️`/`🪓`/`⛏️`/`🎣`), level & XP ring; 1 tap switches camera instantly!
  4. `flex: 1` (~`342px`) **Scrollable One-Thumb Control Deck** — Cozy dark-fantasy RPG cards, `≥48px` tap targets, zero horizontal scroll.
  5. `60px` **Sticky 5-Tab Bottom Nav:** `HEROES` · `MAP` · `FORGE` · `TOWN` · `SHRINE`.
- **Composable 4-Layer Paper-Doll Pixel Sprites (`16×16` heroes/monsters, `24×24` bosses, `10×10` loot):**
  - Layer 0: Base Hero Body (2–3 frames: idle, walk, action)
  - Layer 1: Hat/Helm (tier 0..4 — **visibly changes on stage** when crafted in Forge!)
  - Layer 2: Weapon/Tool (tier 0..4 — **visibly changes on stage** when crafted in Forge!)
  - Layer 3: Action VFX (slash arc, arrow, potion splash, pickaxe sparks)

## 3. Module File Ownership & Global Contracts (`window.GSH`)
All `src/` files are plain browser IIFE scripts (zero `import`/`export`, zero external assets) assembled by `tools/assemble.js` into `/workspace/gold-star-heroes/index.html`:

1. **`src/game-data.js`** (`Narrative Systems Architect`) -> `window.GSH.DATA`:
   - `worlds` (3), `zones` (12 with balanced 4 wood / 4 ore / 4 fish nodes, monster/boss stats, kill reqs to unlock next zone), `heroes` (4 with stats, unlock cost/condition, 2 promotions each), `buddyPerks` (6 pair perks), `gearTiers` (5 tiers × 4 slots: weapon, hat, armor, tool — craftable from zone drops/wood/ore/fish), `potions` (6 craftable Alchemy boosts), `shrines` (6 account-wide Gold Star Shrine upgrades + Gold Star Ascension prestige math), `quests` (12 bite-sized auto-tracked NPC milestone quests across 5 Town NPCs), `monsterCards` (12 passive auto-slotted card bonuses).
2. **`src/pixel-art.js`** (`Worldbuilder & Lore Master`) -> `window.GSH.Art`:
   - `init()`: Pre-renders all palette-indexed pixel-art sprite matrices (`#1A1625` 1px dark outlines) to offscreen canvases (`imageSmoothingEnabled = false`):
     - 4 Heroes × 3 frames (`idle`, `walk`, `action`) + 5 Hat tiers + 5 Weapon/Tool tiers (composable paper-doll!)
     - 12 Monsters/Bosses (`16×16` mobs, `24×24` bosses) × 2 frames + hit-flash variant
     - 3 Gathering Nodes (`wood`, `ore`, `fish`) × 2 frames + 12 Loot drop icons (`10×10`)
   - `drawStageBg(ctx, logW, logH, worldId, zoneId, time)`: Vibrant *Idleon*/*MapleStory* parallax sky, drifting clouds/stars, tiered grassy/canyon/cloud platform, decorative props, and active gathering node.
   - `drawHero(ctx, x, y, heroId, frame, hatTier, weaponTier, facing, flash)`
   - `drawMonster(ctx, x, y, monsterId, frame, facing, flash)`
   - `drawLoot(ctx, x, y, lootKey)`
   - `getPortraitDataUrl(heroId, hatTier, weaponTier)` (cached crisp 3× portrait for Hero Strip & UI cards).
3. **`src/copy-audio.js`** (`Dialogue & Comedy Writer`) -> `window.GSH.Copy` & `window.GSH.Audio`:
   - `Copy`: `heroBios`, `promotionLines`, `monsterQuips` (12), `cardFlavor` (12), `gearTooltips` (20), `npcQuests` (12 punchy ≤12-word lines across Ledgerton, Sir Clucksworth, Forge-Granny Bramble, Prof. Ooze, Mayor Pebble), `banterBubbles` (18 short pair banter quips), `afkQuips` (`short`, `medium`, `long` — 4+ each).
   - `Audio`: Zero-asset cozy chiptune/RPG Web Audio API foley (`init`, `setMuted`, `isMuted`, `play(sfx)` for `hit`, `crit`, `chop`, `mine`, `fish`, `loot`, `levelup`, `craft`, `quest`, `boss`, `rally`, `fever`, `star`, `click`, `afk`) with voice caps & safe no-op when muted/uninitialized.
4. **`src/sim-engine.js`, `src/ui-app.js`, `tools/template.html`, `tools/assemble.js`** (`Lead Engineer & Art Designer`):
   - `src/sim-engine.js` (`window.GSH.Sim`): Shared pure deterministic simulation (`createInitialState`, `simulateStep(state, dt, isOffline)`, `computeOfflineGains(state, elapsedSec)`, `applyRallyTap`, `craftGear`, `upgradeShrine`, `claimQuest`, `useHourglass`, `ascend`, `saveState`/`loadState` to `localStorage`).
   - `src/ui-app.js` + `tools/template.html`: Full `100dvh` mobile-first UI + 60 FPS `3×` integer pixel-art canvas + native-DPR floating damage/crit/XP/banter overlay + 4-Hero Strip + 5-Tab Control Deck (`HEROES · MAP · FORGE · TOWN · SHRINE`) + Joke-First AFK Welcome Back modal + First-Kill Card Flip toast + `⛶ FULL` toggle.
   - `tools/assemble.js`: Validates & bundles all 5 `src/` modules into `/workspace/gold-star-heroes/index.html` (zero external assets).
