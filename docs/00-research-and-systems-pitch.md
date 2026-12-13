# Phase 0 — Research & Systems Pitch
**Project:** *Warband Idle* (working title) — a phone-first, one-thumb, Idleon-inspired idle RPG
**Target:** single-file HTML5, 390×844 portrait, offline-capable, zero monetization
**Author:** Narrative Systems Architect · **Status:** DRAFT v0.1 for 5-bot critique & consensus
**Rule of this doc:** every number below is a *proposal with a reason*; QA/Engineer should try to break them.

---

## 0. TL;DR (30-second read)

1. Idleon's magic = **many heroes working at once + a web where every skill feeds every other + a big AFK payoff + a permanent account-wide layer.** Its pain on phones = **menus, bags, loot pickup, hero switching, a slow start, and gem friction.**
2. We keep the magic and delete each pain with a hard **"Kill on Sight" rule** (§1.3).
3. Screen is a fixed **360 / 88 / 396 px** vertical stack: live stage → hero strip → thumb drawer (§2.1).
4. **Hero 2 joins at ~2:30**, so Session 1 is already multi-hero. Heroes 3–6 arrive across Worlds 1–3 (§2.2).
5. **One shared deterministic sim** drives the focused hero, the 5 unseen heroes, *and* the offline calculator. Offline = the same function with bigger steps (§2.4).
6. Two debate-worthy twists: **A — Formation Duets** (adjacency synergies on the hero strip) and **B — Overnight Pledges** (pre-AFK goals backed by a forecast of the offline calculator) (§3).

---

## 1. Market & Player Research

### 1.1 Method and honesty note
Targeted web searches on (1) why players love *Legends of Idleon*, (2) its mobile/phone complaints, (3) *Melvor Idle* and *Idle Skilling* UX. Findings below come from search syntheses of community threads (r/idleon, r/MelvorIdle, r/incremental_games, Steam bug threads), the official site, a Melvor wiki page and a design-lab write-up. They are **qualitative, forum-grade evidence, not telemetry.** Where a claim is my inference rather than a source, it is marked *(inference)*.

Key sources:
- Official site — "form your own guild of characters, who all continue to play even when you're gone… 38 classes and 600+ skills": https://www.legendsofidleon.com/
- Community: account-wide stamps/statues/alchemy and what carries across characters: https://www.reddit.com/r/idleon/comments/yl4ade/what_carries_over_for_each_character/ · https://idleon.guide/statue-farming/ · https://www.reddit.com/r/idleon/comments/1avyxig/what_makes_idleon_so_fun/
- Complaints (dev AMA thread on launch, QoL wishlist, rage-quit QoL thread): https://www.reddit.com/r/incremental_games/comments/jr7eon/just_released_legends_of_idleon_mmo_i_also_made/ · https://www.reddit.com/r/idleon/comments/x0nfyq/qol_changes_i_would_like_to_see/ · https://www.reddit.com/r/idleon/comments/zga7yu/i_absolutely_love_this_game_but_theres_small_qol/
- Melvor: https://wiki.melvoridle.com/w/Offline_Progression · https://teemo.dev/game-design/melvor-idle/systems/player-controls-and-interaction-model/ · https://incrementalgames.org/guides/how-to-implement-offline-progress
- Idle Skilling: https://idlealmanac.com/games/idle-skilling/ · https://www.backloggd.com/u/CanusAntonius/review/472435

### 1.2 The 6 Dopamine Pillars (what we must keep)

| # | Pillar | Where it comes from | What exactly hooks the player | Our must-keep |
|---|---|---|---|---|
| P1 | **Parallel progress** | Idleon: a guild of characters that "all continue to play even when you're gone" | "While I fight with Hero 1, three other things are advancing." Every glance has something finished. | ≥2 heroes inside the first 3 min; up to 6 |
| P2 | **The interlocking web** | Idleon (Barbarian Fisherman → Druid Alchemist potions → Hunter's crit); Idle Skilling (mining→smithing, fishing/farming→potions) | Cross-dependencies create the "my fisher is secretly why my fighter wins" aha. | Every skill feeds combat; combat gates skill nodes (§2.3) |
| P3 | **The AFK-return payoff** | Idleon, Melvor ("show XP, items, level-ups, unlocks and the cap") | Coming back to a big, readable pile of results = the core reward event. | Juicy, scannable Welcome Back (§2.4) |
| P4 | **Tactile loot & numbers** | Idleon / MapleStory: drops bounce on the ground, floating damage numbers | Seeing the item and *collecting it* gives per-kill micro-dopamine. | Visible bounce **plus** guaranteed vacuum (§2.5) |
| P5 | **Permanent account layer** | Idleon stamps / statues / alchemy: "account-wide bonuses make the whole guild stronger" | Every action permanently raises *everyone*, so no session is wasted. | Town Shrine / Relic Board (§2.3) |
| P6 | **Charm, classes & collection** | MapleStory-style side-scrolling stage, silly monsters, class branches, "a world full of moonwalking carrots" | Identity and collectability; "my build" feels personal. | Cute readable sprites, class specializations with **free respec** |

**Idle Skilling lessons:** a skill web is addictive *but* late-game micromanagement and tedious rebirth resets make it "far less idle than advertised", and it throttles progress when the screen is inactive (~30–35% per its community). → **We use timestamp-based catch-up (never "ticks while backgrounded") and keep prestige to one-tap *(inference from sources)*.**
**Melvor lessons:** make backgrounding automatic (the Android app added "pause on background and award on return" because players had to force-close to get offline XP); show a clear summary including the **cap**; make risky activities opt-in with warnings. → **No "close the app to get rewards" ritual; the popup always states the cap and anything stalled.**

### 1.3 The 6 Biggest Phone Frustrations → "Kill on Sight" Design Rules

| # | Idleon-on-phone frustration (source evidence) | **KILL ON SIGHT RULE** | Hard, testable spec |
|---|---|---|---|
| F1 | **Tiny, dense, confusing menus.** Mobile UI is clunky, multi-step; players keep a QoL wishlist; UI can break after loadout changes. | **KOS-1: "The Thumb Law."** | Every tappable is **≥48×48 px** (primary actions 56 px). **≤2 taps** to any action. One scroll axis max per drawer panel, no nested scrolls, no hover-only tooltips. A persistent **"Next Goal"** chip (one line, tappable) always says what to do next. |
| F2 | **Inventory & storage micromanagement.** Bags/storage too small, forcing item destruction or purchases; moving gear between characters is a multi-step slog. | **KOS-2: "No Bags."** | One **infinite shared Account Stash** (stacked by type). **No per-hero inventories.** Gear is **tier-based, not item-instanced** (a hero has Weapon/Armor/Tool *tiers*; crafting tier N upgrades the slot). Nothing to haul, drop, sell-to-make-room or sort. |
| F3 | **Loot-pickup chores.** "Picking up loot when the game is loaded is unacceptable for an idle game, especially on a phone"; you must watch the screen to collect, otherwise you get barely any XP/loot (launch-day feedback). | **KOS-3: "Nothing Is Ever Lost."** | Ground drops bounce for juice, then **magnetize after 1.5 s** into the stash. Heroes you aren't watching **credit loot instantly** (no ground state). No "must be on-screen" rule anywhere. |
| F4 | **Character switching tedium** (loading, multi-step, crashes reported). | **KOS-4: "One Tap Teleport."** | All heroes live in **one sim**; switching only swaps the camera. **≤100 ms**, no loading screen, no transition that can fail. Tap portrait = jump. |
| F5 | **Slow, clunky early game** (launch feedback: "far too slow paced", combat not fun enough to actively play). | **KOS-5: "Hook in 90 Seconds."** | First level-up ≤ **25 s**; a *new unlock/reward every ≤90 s* for the first 20 min; Hero 2 at ~**2:30**; tapping the stage is meaningfully rewarded (Rally/Fever, §2.4). |
| F6 | **Monetization friction.** Storage/slots pushed behind gem purchases. | **KOS-6: "Zero Paywall."** | No gems, no ads, no IAP, no timers-to-skip-for-money. Every convenience (bulk buy, auto-equip, extra caps) is **earned in-game**. Optional "Support the dev" is out of scope. |

*Bonus rule (Melvor lesson):* **KOS-7 "No Silent Stall."** If any hero is wasting time (zone too hard, missing craft inputs) the strip shows a ⚠ badge and the Welcome Back popup lists it with a 1-tap **Fix** button.

---

## 2. Our "More Fun" Core Loop (390×844 portrait, one thumb)

### 2.1 Portrait Screen Architecture (exact)

```
y=0    ┌──────────────────────────────────────────┐
       │ HUD overlay (36px): ⚙  💰Gold  ⌛Hourglass │  (inside stage, safe-area padded)
       │                                          │
       │   STAGE  390×360  (42.7%)  <canvas>      │
       │   parallax side-scroller, hero + monsters │
       │   floating damage #s, bouncing loot       │
       │   Fever bar (thin, bottom edge of stage)  │
y=360  ├──────────────────────────────────────────┤
       │ HERO STRIP 390×88 (10.4%)  6 slots×65px   │
       │ ring-progress portrait + activity icon    │
y=448  ├──────────────────────────────────────────┤
       │ DRAWER 390×396 (46.9%)                    │
       │  ┌─ panel content: 332px ───────────────┐ │
       │  │ "Next Goal" chip (48px)               │ │
       │  │ big cards / lists / x1 x10 MAX        │ │
       │  └───────────────────────────────────────┘ │
       │ TAB BAR 64px (+ safe-area-inset-bottom)    │
y=844  └──────────────────────────────────────────┘
```

- **Stage (canvas, 390×360 logical, DPR-scaled):** 3-layer parallax, focused hero + 1–4 monsters or the gathering node, damage numbers, bouncing drops. Non-focused heroes are **simulated, not rendered** (fixed 10 Hz logic tick, render interpolated at 60 fps for the focused hero only).
- **Hero Strip (DOM, 88 px):** 6 equal slots (65×88 px, ≥48 px tap target). Each shows a portrait inside a **progress ring** (cycle to next kill/gather/craft), a small **activity icon** badge (⚔ 🪓 ⛏ 🎣 🔨 ⚗), level pip, ⚠ if stalled. Locked slots show a silhouette + unlock hint. **Tap = camera jumps instantly. Tap the already-selected hero = open the 1-sheet Assign picker** (no long-press, no hidden gestures).
- **Drawer (DOM, 396 px):** 5 tabs, each 78×64 px:
  1. **MAP** — Zones & gather nodes as big cards; tap a card → **Assign** the selected hero (a single confirm-free tap; undo toast for 4 s).
  2. **CRAFT** — Anvil (Smithing) + Cauldron (Alchemy): recipe cards, **Craft & Equip Best** big button, `x1 / x10 / MAX`.
  3. **STASH** — grid of stacked materials/consumables, category chips; read-only-ish (nothing to manage).
  4. **SHRINE** — the Relic Board (account-wide upgrades), §2.3.
  5. **WARBAND** — hero sheet: class, level, gear tiers, skill levels, class change (free), plus Settings & Ascension.
- **Rendering split:** Canvas for the stage only; everything else is DOM/CSS (cheap, accessible, crisp text, native scroll and 48 px targets).
- **Reachability:** all primary actions sit in the bottom 60% (thumb zone). The stage top is *display only*, except tap-anywhere Rally.

### 2.2 Multi-Character Warband Roster (fast unlock curve)

| Hero | Unlock | Target time | Starting role | Notes |
|---|---|---|---|---|
| **H1 — Pip** (name TBD by Writer) | Start | 0:00 | Combat in Meadow Edge (Slimes) | Tutorial: auto-fights, taps give Rally |
| **H2 — Mira** | Hero 1 Lv 3 **and** 10 Spiritwood logs (tutorial has H1 chop once) | **~2:30** | Woodcutter | Player immediately sees two rings advancing: P1 achieved in Session 1 |
| **H3 — Bram** | First Shrine pillar level + first Anvil craft | **~10–12 min** | Miner / Smith | Unlocks Mining + Smithing |
| **H4** | **World 1 Boss** (Gorgnuk the Meadow King) cleared | ~1.5–2.5 h | Free pick of role | Free pick of role (all 6 skills already unlocked by now) |
| **H5** | World 2 Boss | ~day 1–3 | Free pick | |
| **H6** | World 3 Boss | ~week 1–2 | Free pick | Full warband |

**Any hero can do any activity at any time** (one activity each; assigning is one tap). Heroes 1–3 are guaranteed free story unlocks; Heroes 4–6 are boss rewards, never purchases.

**Classes (free & instant respec, so there are no dead builds):**
- **Tier 1 at hero Lv 10:** *Combat:* Warrior / Ranger / Mage · *Skilling:* Delver (mining+smith) / Forager (wood+fish) / Artisan (alchemy+craft). A skilling class gives **+50% speed to its skills** and a small passive **aura** to the *adjacent* hero (see Twist A).
- **Tier 2 at Lv 30:** 2 branches each = 12 specializations (e.g., Warrior → Guardian: more Mass/HP, Berserker: more damage; Mage → Pyromancer: AoE kills per cycle, Frost: slows). Each branch is one clear passive + one active modifier; no talent trees on phone in v1.

**Camera jump:** the stage swaps to the new hero's live scene within one frame (scene is generated from sim state; it's a view, not a map load).

### 2.3 Interconnected Skill Web + Town Shrine / Relic Board

**Skills (6):** Combat · Woodcutting · Mining · Fishing/Foraging · Smithing (Anvil) · Alchemy (Cauldron). *(The Shrine is account-wide, not a hero skill.)* **Unlock order:** Combat + Woodcutting at 0:00 → Mining + Smithing with Hero 3 (~10–12 min) → Fishing/Foraging ~35 min → Alchemy ~1 h → all six active well before the World 1 Boss.

```
                      ┌───────────────────────────────────────────┐
                      │            TOWN SHRINE / RELIC BOARD         │
                      │  6 Pillars — each multiplies EVERY hero      │
                      └──▲─────▲──────▲──────▲──────▲──────▲───────┘
   Monster Sigils ───────┘     │      │      │      │      │
   (COMBAT)                    │      │      │      │      │
   Spiritwood Logs ────────────┘      │      │      │      │
   (WOODCUTTING)                      │      │      │      │
   Star-Ore ──────────────────────────┘      │      │      │
   (MINING)                                  │      │      │
   Fish / Herbs ─────────────────────────────┘      │      │
   (FISHING/FORAGING)                               │      │
   Brews ───────────────────────────────────────────┘      │
   (ALCHEMY)                                               │
   Bars ───────────────────────────────────────────────────┘
   (SMITHING)

 RAW LAYER             REFINE LAYER                  PAYOFF LAYER
 Logs ──────┐
 Ore ───────┼──► ANVIL (Smithing) ──► Bars, Weapon/Armor/Tool TIERS ──► COMBAT power (+ gather speed via Tool tiers)
 Fish/Herb ─┼──► CAULDRON (Alchemy) ─► Brews (timed buffs: dmg / drops / gather / xp)
 Monster ───┘    ▲                      │
 drops (gel,     │ (gel/hide/essence    └──► buffs ALL activities (incl. Combat)
 hide, essence)──┘  are required reagents)
        ▲
        │  COMBAT → UNLOCKS: zone clears open better gather nodes (Heartwood, Star-Ore veins),
        │  recipes (tier N weapon needs a boss trophy), Brew recipes, and World bosses open new Worlds.
```

**Every skill feeds combat; combat gates every skill (explicit dependency table):**

| Skill | Produces | Feeds **Combat** via | Is **gated/boosted by Combat** via |
|---|---|---|---|
| Woodcutting | Spiritwood Logs, Heartwood | Logs → Smithing handles/hafts (weapon tiers); Logs → Pillar of Greenwood | Heartwood nodes unlock after clearing *Grove Warden* |
| Mining | Star-Ore, Gems | Ore → Bars (armor/weapons); Gems → Charms | Deeper veins unlock after zone clears; mining tool tiers need Monster Hide |
| Fishing/Foraging | Fish, Herbs | → Cauldron brews (dmg/crit/regen); Pillar of Tides | Ponds/Glades unlock by killing zone elites; bait = Slime Gel |
| Smithing | Bars, gear tiers | **Direct combat power** (Weapon/Armor tier) and gather speed (Tool tier) | Tier N recipe requires a **boss/elite trophy** |
| Alchemy | Brews | Timed buffs on dmg, drops, gather speed, XP (auto-quaffed) | Reagents are monster drops (Gel, Essence) |
| Combat | Gold, Sigils, Hide, Gel, Essence, Relics | — | **Gates**: recipes, nodes, Worlds, hero slots |

**The Town Shrine / Relic Board** — our streamlined replacement for Idleon's *Stamps + Statues + Alchemy bubbles*: **one screen, six pillars, one number each.**

| Pillar | Effect on **every** hero | Fed by (skill → resource) |
|---|---|---|
| **Might** | +2% damage / level | Combat → Monster Sigils |
| **Greenwood** | +2% activity speed (gather & craft) | Woodcutting → Spiritwood Logs |
| **Deep Earth** | +2% gather yield | Mining → Star-Ore |
| **Tides** | +2% drop rate (rare chance & extra items) | Fishing/Foraging → Fish/Herbs |
| **Alembic** | +2% XP | Alchemy → Brews |
| **Anvil** | +2% craft output & −1% craft cost/level (cap −40%) | Smithing → Bars |

- **Level cost:** `cost(n) = base × 1.25^n` (base 20 → L10 = 186, L20 = 1,735, L40 = 150k in that pillar's resource; total to L40 ≈ 602k units). **Level cap 40 in World 1, +20 per later World** (cap 80 by World 3).
- **Stacking:** additive *within* a pillar, **multiplicative across** pillars, so spreading across six skills is always efficient — **this is the force that makes every hero (and every skill) matter**, and it's how a Woodcutter's work boosts the Combat hero.
- **Relics (18):** 6 per World (one per pillar), dropped by bosses/elites; a Relic auto-slots on its pillar and adds a clear, single-line *special* (e.g., "Might Relic: every 10th hit crits"). **No relic inventory, no equipping, just a board that visibly fills in** (collection dopamine, zero clutter).
- **Hearth (special 7th slot, not one of the six multiplier pillars):** raises AFK cap and offline efficiency; fed by Hourglass milestones/boss trophies (see §2.4).

**Gear without bags (KOS-2):** each hero has 3 tier slots: **Weapon / Armor / Tool**, plus **1 Charm** slot (collectible; ~40 Charms across worlds, each one-of-a-kind, auto-equip best by default). **Craft & Equip Best** = for each hero, craft the highest affordable tier upgrade in the order Weapon → Armor → Tool.

**Bulk buy:** `x1 / x10 / MAX` on all upgrades. Geometric-series cost: `sum = c × (r^n − 1)/(r − 1)`; MAX = `floor(log(1 + gold×(r−1)/c) / log r)` (e.g., c=100, r=1.15, n=10 → 2,030 gold). Buy buttons show the **delta** ("+3.2% dmg"), never a raw cost alone.

### 2.4 Offline / AFK Gains Calculator & Active-Idle Harmony

#### Core principle
**One pure simulation function** `simulate(state, dtSeconds, mode)` is used for (a) live play (10 Hz), (b) offline catch-up, (c) hourglass time-warp, (d) Twist B's *forecast* (dry-run, no RNG). **Backgrounding the app never matters** — we store `lastSeen` and compute from `Date.now()` on resume (`visibilitychange` + startup).

#### Rules
- `elapsed = clamp(Date.now() − lastSeen, 0, CAP)`; if `Date.now() < lastSeen` (clock rollback) → elapsed = 0 (and a polite toast). **Base CAP = 8 h**, raised by the Hearth pillar to 16 h, then 24 h *(proposed)*.
- **Offline efficiency:** **75% base** (active play is worth more), raised by Hearth to **100%**. (Hourglasses always run at 100%.)
- **Resolve in 10-minute slices** (8 h = 48 slices × ≤6 heroes = trivial CPU) in this order each slice: *gatherers/combat first, crafters last*, so a log chopped in slice 1 can be smelted in slice 2 (supply chains work offline).
- **Combat** (per hero): `danger ratio = hero_power / zone_danger`; `eff_dps = DPS × min(1, ratio)^2` (a hero who is under-powered clears more slowly, **never dies** — idle-safe, no death-spiral).
  `cycle = max(0.8 s, monsterHP / eff_dps) + 0.7 s` (respawn/walk). `kills = floor(slice × efficiency / cycle)`.
  Worked example: Goblin Hog HP 120, hero eff. DPS 40 → cycle 3.7 s → **8 h × 75% = 5,837 kills**, rare drop 1.5% → **≈ 87 expected rares**.
- **Gathering:** `cycles = floor(slice × efficiency / (T_node / speedMult))`, yield = `base × (1 + yield%)`. Example: Spiritwood T = 4 s → **5,400 logs in 8 h at 75%**.
- **Crafting:** `crafts = min(floor(time / craftTime), floor(stock / cost))` per slice; if stock runs out the hero is marked **stalled** (KOS-7) and the popup says exactly which input.
- **Randomness is honest and un-scummable:** common drops = expected values rounded; **rare drops (<5%) are sampled with a seeded PRNG** (seed = `hash(lastSeen, heroId, slice)`) so closing/reopening the app can't re-roll your loot. Use normal approximation for large n, exact Bernoulli for small.
- **Level-ups during offline:** XP is applied per slice so the hero's stats increase *within* the away window; the popup shows "Lv 14 → 17".
- **Auto-brew:** potions are quaffed automatically if stock exists (no micro).

#### The "Welcome Back!" Loot & XP popup (full-screen sheet, ≤2 taps to dismiss)
```
┌────────────────────────────────┐
│  ☀ Welcome back!               │
│  Away 7h 42m   (cap 8h • 75%)  │
│                                │
│ ┌────────────────────────────┐ │
│ │[Pip] ⚔ 5,837 kills  Lv14→17│ │  one row per hero (56px each)
│ │ ★ Rare: Moon Charm x2      │ │  rare chips glow & pulse
│ │[Mira] 🪓 5,400 logs  Lv9→11│ │
│ │[Bram] ⛏ 3,100 ore → 620 bars│ │
│ │ ⚠ Hero 5 stalled: needs Gel│ │  ⚠ rows have a [Fix] button
│ └────────────────────────────┘ │
│  TOTALS: 💰 48,210  ✨ XP 91k   │  count-up roll 1.2s (tap = skip)
│  [  ✨ CLAIM ALL ✨ ]  (56px)   │  loot burst + coins fly to HUD
└────────────────────────────────┘
```
- Sorted by **excitement**: rare drops & level-ups & new unlocks first, bulk numbers after.
- **Nothing is claimed until the sheet is opened, but nothing can be lost by ignoring it** (the sim result is already persisted; Claim All is the *reveal*).
- **One tap:** Claim All; **optionally** "Re-run same orders" is implicit (heroes simply keep working).

#### Active-Play Hook: Rally → Fever, and Time-Warp Hourglasses
- **Rally Strike:** tap the stage anywhere (≥0.2 s apart) → the focused hero does a bonus action: **1.5× hit** in combat, or **−1 s off the current gather/craft cycle**. Each Rally adds **+1 Spark**; Sparks decay **−2/s**.
- **Fever:** at **50 Sparks** → 12 s of **Fever**: focused hero **×2 output**, *all other heroes ×1.25*. At a sustained 4 taps/s the net gain is +2/s → fills in 25 s → **~32% Fever uptime** ⇒ ≈ +32% to the focused hero and **+8% to the whole warband** for active play. Meaningful, never mandatory (offline at 75% base, still strong).
- **Time-Warp Hourglass:** instantly simulates **1 hour** of *all* heroes at 100% efficiency using the same `simulate()`. **Earned, never sold:** first clear of each zone, every 5th hero level, each Pillar milestone (L10/20/30/40), bosses. Stock cap 10 (Hearth raises). Tapping one shows the same Welcome Back sheet (so it *feels* like a mini-AFK return).
- **Active session target (3 min):** visible hero levels + 1 shrine level + a craft + at least 1 rare chip. **AFK target (8 h):** a satisfying, readable pile that includes ≥1 unlock-worthy event.

### 2.5 Anti-Tedium Phone UX (checklist)
- **Auto-loot vacuum:** drops *bounce* (0.4 s arc), sit 1.5 s, then **magnetize** to the hero with a ding and a stash-icon flourish. Off-focus heroes credit instantly.
- **Infinite Account Stash**, stacked; no sort, no drop, no "stash full".
- **Craft & Equip Best**, **bulk** `x1 / x10 / MAX`; "Upgrade All Affordable" in Shrine (one tap, spreads evenly).
- **Undo toast** (4 s) after Assign, so one-thumb mis-taps cost nothing.
- **Safe-area aware**, no gestures required, no landscape needed, haptics optional (`navigator.vibrate` where available).
- **No monetization, no timers-for-money, no daily-login streak punishments** (no FOMO). Optional notification *(Engineer call)* is "your hero stalled".

### 2.6 3-World Progression Arc & Prestige

| | **World 1 — Sunlit Meadow** | **World 2 — Crystal Caverns** | **World 3 — Sky Citadel** |
|---|---|---|---|
| Mood | Bright, grassy, silly critters | Glowing gems, echo, darker teal/violet | Floating islands, wind, golden ruins |
| Combat zones | 4: Meadow Edge (Slimes), Mushroom Glade, Hogback Hills (Goblin Hogs), Grove (Warden elite) | 4: Glimmer Tunnels, Crystal Bats, Mire of Echoes, Geode Hall | 4: Cloud Steps, Wind Spires, Gilded Gallery, Throne Approach |
| Gather nodes | Spiritwood, Copper-Star Ore, Pond fish, Meadow herbs | Glowroot, Star-Ore veins, Cave fish, Luminous moss | Skybark, Cloudsteel, Sky-fish, Storm herbs |
| World Boss gate | **Gorgnuk the Meadow King** (Hero 4) | **The Geode Tyrant** (Hero 5) | **The Clockwork Seraph** (Hero 6) |
| Heroes available | 1–4 | up to 5 | up to 6 |
| Pillar cap | 40 | 60 | 80 |
| Target clear time (engaged player, *proposal*) | ~2–3 h | ~1–3 days | ~1–2 weeks |

*(Names are Worldbuilder placeholders-to-replace, not canon.)* **Each World adds one new mechanic *twist* to avoid sameness:** W1 plain; W2 **"Hazards"** zones (periodic shimmering that reduces damage unless a Brew is active — a Cauldron reason); W3 **"Gust" nodes** (gather yields spike on timing, which Rally Strike can trigger).
**Boss gate:** each boss is a stage fight (visible in the stage, 60–90 s) that *can't be failed destructively*: if you lose, the boss heals and you keep everything — you just retry after a Pillar/gear upgrade. **No loss states anywhere.**

**Prestige — "Guild Ascension"** (available after World 2 Boss, recommended after World 3 Boss):
- **Resets:** hero levels, zone/boss progress, stash resources, gear tiers.
- **Keeps:** heroes unlocked, classes, Relics, Charms, **Pillar levels reset to 0 but each Pillar keeps a permanent +10% per Ascension tier**, and **Legend Marks**.
- **Legend Marks** `= floor((PowerScore / 1000)^0.6)`, spent in a **flat list (not a tree)** of ~12 cards (e.g., +10% all output per card level; start with Hero 2+3 already recruited; auto-Rally; +1 hourglass cap).
- **Ascension Tier k:** monsters ×6^k HP/ATK, **rewards ×5^k**, resource names gain tier suffixes (Mythic Spiritwood). Net: Tier 1 run ≈ 2–3 days; Tier 2 ≈ 1 day; Tier 3+ ≈ hours — **"numbers explode"** but session length stays comfortable.
- Ascension is **one tap with a preview** ("+142 Marks, you keep: …").

**Pacing table (target, for QA to validate with a headless sim):**
| Beat | Target |
|---|---|
| First level-up | ≈ 22 s (7 Slime kills × 3.1 s, XP 8 each vs 50 needed) |
| Lv 5 | ≈ 90 s |
| Hero 2 joins | ~2:30 |
| Hero 3 + Pillar | ~10–12 min |
| First Welcome Back (cap test) | ~20 min away |
| World 1 Boss | ~2–3 h |

XP curve: `xpToNext(L) = round(50 × 1.2^(L−1))` → L1 50, L5 104, L10 258, L20 1,597, L30 9,891, L40 61k, L50 379k. Hero base ATK `= 5 × 1.12^(L−1)` (L10 13.9, L20 43.1, L30 133.7) before gear/Pillars. *(Both are starting numbers for QA to tune.)*

**First-10-minute script (design target):**
| t | Event | Teaches |
|---|---|---|
| 0:00 | Pip auto-fights Slimes, big "TAP!" pulse on stage | Rally |
| 0:22 | Level-up burst + Next Goal: "Chop 10 logs" | Goals chip |
| 1:00 | Assign Pip to Spiritwood (1 tap); returns to combat auto | Assign |
| 2:30 | **Mira joins** (cutscene ≤3 s, 1 line); she goes to Slimes, Pip stays on wood or swap | Strip, parallel |
| 4:00 | First **Fever** | Active reward |
| 6:00 | Pillar of Might unlocks; first level | Shrine |
| 10–12 | **Bram joins**; Anvil craft; first hourglass | Craft & Equip Best |
| ~20 | Background app 20 min → Welcome Back (small, tutorializes cap and Claim All) | AFK |

---

## 3. Two Distinct Mechanical Hook Twists (for the consensus debate)

### TWIST A — "Formation Duets" (adjacency synergies on the Hero Strip)
**Core mechanic (one thumb):** The six hero slots are *ordered*. Each **adjacent pair** forms a **Duet** with a bonus determined by their *activities* (not classes), shown as a glowing line between the two portraits:
| Adjacent pair | Duet bonus |
|---|---|
| Gatherer + Crafter (e.g., Mira chops, Bram smiths) | +25% speed to both ("Supply Line") |
| Combat + Combat | +15% damage to both ("Shield Wall") |
| Gatherer + Combat | +10% drops to the fighter ("Foraged Feast") |
| Same activity + same activity (non-combat) | none (no penalty) |
| Crafter + Alchemist | Brews last +50% ("Steady Hands") |
A skilling-class hero's **aura** adds +10% to its adjacent partner(s). To rearrange: **tap hero A, tap "Swap ⇄" arrow beside hero B** (2 taps; no dragging). A "Suggest Formation" button auto-sorts for best total; the player can ignore it.
**Why it's more fun:** turns "assign heroes" into a **tiny, readable puzzle** with instant visual feedback on the strip itself, *rewards using multiple heroes in different roles* (the Idleon fantasy), and creates a reason to look at the strip. It's the Balatro "order matters" feel without cards. It gives real, **mathematically distinct** decisions: 6 slots → 720 orders, most near-equal, so a satisfying "good enough vs min-max" range.
**Tech/UI scope (390×844, single file):** pure function `duetMult(order, activities)` O(6); strip draws 5 connector glows (CSS/SVG) between portraits; swap = 2 taps; ~150 LOC + one tooltip-free legend card in WARBAND. Offline sim reads the same multipliers (static per slice). **Low risk.**
**Risks / tradeoffs to debate:** (1) Optimal order may *calcify* → mitigate: duet bonuses are small (≤+25%) and "Suggest Formation" is free. (2) Reassigning an activity may invalidate the formation → show a ⚠ "Formation broken" hint, not a block. (3) Adds a layer to explain → delivered at Hero 3 (3 heroes ⇒ 2 duets), not before. (4) Balance: cap total duet gain at +40% so warband size, not order, stays the main driver.

### TWIST B — "Overnight Pledges" (goal-setting backed by an Away Forecast)
**Core mechanic (one thumb):** Before you leave, tap the moon button (in HUD) → the **Pledge Sheet** shows an **Away Forecast** (a dry-run of `simulate()` for the cap duration, deterministic, no RNG) per hero and in total, e.g., "Pip: ~5,800 kills · Mira: ~5,400 logs · Bram: ~620 bars". Pick **one** of three pledges (each is auto-generated from your forecast, so it's always *possible*):
| Pledge | Offer | Result |
|---|---|---|
| **Steady** (default, auto) | No pledge | Normal rewards |
| **Safe Pledge** "reach 90% of forecast" | **×1.25** rewards if met, **×1.0** if missed | Never lose |
| **Bold Pledge** "reach 105% of forecast" (needs a good Brew/Rally Fever pre-load) | **×2.0** if met, **×0.85** if missed | Small, bounded downside |
The **Fever/Hourglass/Brews you stack before leaving push the real result above/below forecast**, so *prep matters*; at return, the Welcome Back sheet has a **big "PLEDGE FULFILLED ×2.0!" stamp** (or a gentle "So close! ×0.85" with a one-line "what to change next time").
**Why it's more fun:** it converts the **boring AFK check into a bet you *made*** — anticipation, prep ("slam a Brew, chain a Fever, set a formation"), a visible payoff moment, and a reason to open the app *before* sleeping. It uses the calculator as a **player-facing planning tool**, which Idleon doesn't. Active and idle styles both feed it (Fever & hourglass add; AFK delivers).
**Tech/UI scope:** needs `simulate()` to be **pure, dry-runnable, and RNG-free in "forecast" mode** (good architecture anyway, forces testability). One sheet (3 cards) + one stamp on the popup + a persisted `pledge` object (`{ id, hours, forecastBase, threshold, multiplier }`). ~250 LOC. Dry-run of 48 slices × 6 heroes must run **<30 ms**.
**Risks / tradeoffs to debate:** (1) **Forecast ≠ reality** if rare-drop variance is large → forecast only counts *deterministic* resources (kills/logs/bars/XP), *not* rare drops; pledge never depends on luck. (2) Feels like homework → default is *no pledge*, one tap to "Repeat last". (3) Bold ×0.85 might trigger loss aversion → alt: Bold's miss = ×1.0, but hit = ×1.75 (QA to A/B in the open questions). (4) Players could game it by editing the clock → capped by clock-rollback guard and efficiency model; it's single-player so low stakes.

**Can we do both?** They are *orthogonal* (A = spatial/active composition; B = temporal/pre-AFK goal). **My proposal: ship A in v1 (cheap, instantly readable), B in v1 if Engineer confirms a pure `simulate()`, otherwise v1.1.**

---

## 4. Open Questions for the 5-Bot Consensus Round
*(Each has my default so we can converge fast; object with reasons.)*

1. **Worldbuilder — identity of Worlds & the Shrine:** Is the "Town Shrine" a *place with lore* (e.g., a crumbling hearth-shrine you rebuild as the guild grows) and do the 3 Worlds share one **through-line villain**? Default: shrine = "the Guild Hearth", rebuilt Pillar by Pillar, with the Clockwork Seraph as the *last* reveal. Also: **6-hero cast archetypes** and which 3 are the early-game trio (Pip/Mira/Bram are placeholders).
2. **Dialogue Writer — voice & microcopy budget:** Tone (warm-silly, à la MapleStory/Idleon) and **max word counts**: Next-Goal chip ≤ 7 words, hero-join line ≤ 12 words, Welcome Back header ≤ 6 words, rare-drop chip ≤ 3 words. Do we want **per-hero idle barks** (rotating 1-liners in the strip on tap)? Default: yes, 3 per hero, never blocking input.
3. **Engineer — architecture:** (a) Is a **single pure `simulate(state, dt, mode)`** feasible for live + offline + forecast (needed for Twist B)? (b) Sim tick **10 Hz logic / 60 fps render** budget on a mid-range phone with the canvas stage only (target ≤ 4 ms/frame)? (c) Save format: `localStorage` JSON with `version` + `lastSeen`, **atomic write** every 5 s and on `visibilitychange`/`pagehide`; migration plan? (d) Is the **offline 10-min slice order** (gather→craft) correct and deterministic?
4. **QA — validation & exploits:** Build a **headless sim harness** to assert the pacing table (first level-up ≈22 s, Hero 2 ≈2:30, W1 boss 2–3 h) and **no-stall invariants** (every state has a productive assignment reachable in ≤2 taps; no hero can be left with an invalid activity). Decide the **clock-manipulation policy** (rollback = 0; forward-skip is capped by CAP), and **tap-target audit** (all ≥48 px at 390×844 and at 360×640 / 430×932).
5. **All bots — scope call:** (a) Include **both** Twist A *and* B in v1, or A first? (b) **Offline efficiency 75% vs 100%** (does 75% feel punishing, or does 100% make active play pointless)? (c) **Hero cap 6** vs 5 for v1? (d) Prestige after World 2 (earlier, more content loops) vs World 3 (fuller first arc)?

---

## 5. Phase 0 Definition of Done
- [ ] 5 bots have critiqued this doc and recorded objections + resolutions.
- [ ] Twist A/B decision made (ship A, B, both, or neither).
- [ ] KOS-1…7 accepted as **binding acceptance criteria** for QA.
- [ ] The `simulate()` contract and save schema agreed before any game code.
- [ ] Pacing table numbers frozen as "v0 targets" for the headless harness.

