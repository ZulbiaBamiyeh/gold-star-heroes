# Phase 1 Critique & Consensus Review — Art & World
**Critic:** Worldbuilder & Lore Master · **Target:** `390×844` Portrait Phone, One-Thumb Play

---

## 1. Round 2 Scoreboard (Combined Systems + Tone Pitches)

```text
PITCH: Combined Systems + Tone   CRITIC: Worldbuilder & Lore Master
 1. 3-Second Grin             [0 1 2] -> 2  (Writer's 12-word deadpan voice & NPCs are gold)
 2. One-Thumb Rule            [0 1 2] -> 1  (Systems' Rally tap is great; Writer's shake/flick gestures conflict with mobile browsers)
 3. Zero Mandatory Chores     [0 1 2] -> 2  (Offline parity + optional Rally/Fever hits the exact sweet spot)
 4. Zero Inventory Babysit    [0 1 2] -> 2  (Infinite Auto-Stash + Auto-Loot Vacuum kills Idleon's worst phone pain)
 5. Two-Tap Depth Limit       [0 1 2] -> 1  (Systems' 6 skills + 12 specs + 6 pillars + pledges risks card bloat on 344px deck)
 6. Numbers Go Up, Joyfully   [0 1 2] -> 2  (Visible paper-doll gear + chunky crits + Fever + Ascension)
 7. Characters, Not Columns   [0 1 2] -> 2  (4 named idiots > 6 generic slots; Ledgerton & Clucksworth sell the soul)
 8. Welcome-Back Is a Reward  [0 1 2] -> 2  (One-card sheet + absence-scaled quip + giant Claim All button)
 TOTAL: 14 / 16     VERDICT: ADVANCE (with targeted scope & gesture trims below)
```

### Candid Challenges (What Needs Trimming Before Code)
1. **Cut Systems Bloat for v1.0:** 6 heroes + 6 skills + 12 Tier-2 specs + 6 Shrine Pillars + Hazards + Gusts + Duets + Overnight Pledges is desktop sprawl in disguise. Trim to **4 Named Heroes, 4 Core Skills (Combat, Woodcutting, Mining, Alchemy/Fishing merged cleanly into Town Cauldron/Foraging), and 2 Promotion Paths per Hero at Lv 15** so every card fits cleanly in one thumb scroll.
2. **Kill Per-Hero Shake/Flick Gestures:** Writer's "shake phone" and "flick upward" thumb-verbs will accidentally trigger mobile Safari scroll/pull-to-refresh. Adopt Systems' unified **Tap Stage = Rally Strike → Fever**, and give each of the 4 heroes their own **distinct pixel VFX** on Rally tap (Bru: giant axe cleave, Pip: fish-arrow volley, Murt: neon potion splash, Pocket: twin-dagger crit spark).
3. **Merge the Best Monsters & NPCs:** Systems used placeholders (`Slimes`, `Goblin Hogs`). Fuse Writer's hilarious deadpan names (*Bored Bean*, *Passive-Aggressive Cactus*, *Soggy Sock Golem*, *Tax Season Wraith*) into Blunderwood's 3 Worlds, and put **Ledgerton the Ghost Accountant** & **Sir Clucksworth** directly in Town!

---

## 2. Consensus Votes

| Decision | Vote | Art & Phone-UX Rationale |
| :--- | :--- | :--- |
| **Title** | **`Gold Star Heroes`** (*"Saving the world, pending approval."*) | Best app icon (chunky pixel gold star taped to a sword), instant tone signal, and Gold Stars double as our Ascension/Milestone badge. |
| **World Pitch** | **Pitch A: *Blunderwood & The Sundered Isles*** | Maximum biome color contrast on a phone: W1 Emerald Meadow → W2 Warm Golden Canyon → W3 Frost-Cyan & Starlight Peaks. Every world unlock feels like a visual reward. |
| **Roster Size** | **4 Named Heroes** (Bru, Pip, Murt, Pocket) — **NOT 6 slots** | On a `390px` Hero Strip, 6 portraits = cramped `54px` slivers where hats/weapons turn to mush. **4 portraits** = chunky **`88×56px` cards** showing crisp `3×` pixel portraits with visible gear upgrades, activity badge, and level! Unlock cadence: Bru (0:00), Pip (~2:30), Murt (~10m), Pocket (W1 Boss). |
| **Twist A vs. B** | **Ship Twist A (Formation Duets / Buddy Perks); Defer Twist B (Overnight Pledges)** | Twist A shines visually on a 4-hero strip: adjacent synergy pairs (e.g., Bru+Murt, Pip+Pocket) show a glowing golden pixel chain-link between cards and trade 12-word stage speech bubbles. Twist B adds pre-AFK UI friction; keep only a clean 1-line AFK rate pill. |
| **5 Bottom Tabs** | **`Heroes` · `Skills` · `Forge` · `Town` · `Map`** | `78×60px` each (well above `48px` min). Zero sub-menus deeper than 2 taps. |

---

## 3. Locked Vertical Budget (`390×844` Exact) & Graphics Upgrades

```text
 40px  Top Status Strip     (Zone pill, Coins, Gold Stars, live AFK/hr badge, Audio)
336px  Living 2D Stage      (130×112 logical × integer 3× = 390×336 CSS px, pixelated)
 64px  4-Hero Switch Strip  (4 chunky 88×56px cards + glowing Duet link between adjacent pairs)
344px  One-Thumb Deck       (Vertically scrollable cozy RPG cards, ≥48px buttons, 14px+ text)
 60px  Sticky 5-Tab Nav     (Heroes | Skills | Forge | Town | Map)
-----
844px  EXACT FIT (zero wasted pixels, zero horizontal scroll)
```

### Mandatory Graphics Upgrades for Unanimous Flawlessness
1. **Strict Integer `3×` Pixel Grid (`130×112` → `390×336`):** `imageSmoothingEnabled = false`, `16×16` heroes/monsters (`48×48` CSS px), `24×24` World Bosses (`72×72` CSS px), `10×10` ground loot (`30×30` CSS px). Every sprite gets a mandatory **1px `#1A1625` dark ink outline** so bright flat fills pop against parallax skies.
2. **4-Layer Composable Paper-Doll Cache:** `(Base Body + Class Tunic) → (Hat/Helmet) → (Weapon/Tool at hand anchor) → (Action Slash/Spark VFX)`. Crafting a new hat or weapon in `Forge` immediately changes your hero on stage *and* on the 4-Hero Strip.
3. **Auto-Loot Vacuum Arc:** Kills and skill nodes pop pixel loot upward (`0.4s` bounce arc onto the grass), bob `1.2s` with a sparkle so you feel the drop, then magnetically swoop into the hero's pouch (tapping stage vacuums instantly). Zero bag-full tedium, 100% Idleon loot joy.
4. **Cozy Plum-Slate Frame + Daylight Stages:** Deep `#231D30` / `#312942` bottom deck makes the bright emerald/gold/starlight stage pop like a glowing handheld cartridge—comfortable at 2 AM in bed or in daylight.
