# Phase 1 Consensus Review — Systems & Economy
**Reviewer:** Narrative Systems Architect · **Target:** Phone-First Idle RPG (`390×844`)

---

## 1. Candid Critique of Art & Tone Pitches

### Art & World Pitch (`00-art-and-world-pitch.md`) — Score: 14/16 (ADVANCE with 3 fixes)
- **What rules:** `130×112` @ `3×` (`390×336`) integer pixel-art + 4-layer composable paper-doll sprites (`Base`, `Hat`, `Weapon/Tool`, `VFX`) is a massive retention multiplier. Seeing a crafted Copper Helm or Iron Axe immediately appear on-stage turns Forge numbers into instant visual dopamine.
- **Flag 1 — Zone Skill-Node Skew (Balance Break):** Pitch A's 12 zones have **8 Mining veins, 4 Woodcutting trees, and 0 Fishing/Foraging nodes**. If Pip's side-job or Alchemy relies on fishing/herbs, players have zero zones to farm them, while Mining bloats to 67% of the map.
  - **Fix:** Rebalance to **4 Woodcutting / 4 Mining / 4 Fishing-or-Foraging** (1–2 per World), *or* cut Fishing/Foraging cleanly and drive Alchemy strictly from Wood + Ore + Monster Drops.
- **Flag 2 — Hero Bar Too Cramped (`48px`):** `48px` leaves zero breathing room for a portrait, live activity badge, progress ring, and Duet link indicator. Bump to **`64px`**.
- **Flag 3 — Town Menu Sprawl Risk:** Pitch A names 4 buildings per World (12 stations total). Do **not** build 12 sub-menus. Every World's Town must feed into **one unified `Town` tab** where W2/W3 simply unlock new tiers/cauldron brews in place (strict 2-Tap Depth Limit).

### Fun Audit & Tone Pitch (`00-fun-audit-and-tone-pitch.md`) — Score: 15/16 (ADVANCE with 2 fixes)
- **What rules:** The 8-point Fun Audit, 12-word cap, "Joke first, number second," "Every gate tells you its key," and 1-tap Welcome-Back card are binding UX gold.
- **Flag 1 — "Overflow Becomes Dust" Implies Bag Caps:** With tier-based gear and an infinite shared Account Stash, bags should *never* overflow. Keep Dust strictly as an automatic salvage bonus on duplicate gear drops—never a storage limit.
- **Flag 2 — Offline Efficiency 75% vs 100%:** Tone's Rule #3 ("Zero Mandatory Chores") exposes a flaw in my own Phase 0 pitch: `75%` offline efficiency *feels* like a penalty. Flip it to **`100%` baseline offline efficiency**, with active Rally/Fever taps granting a **bonus `+35%` overdrive** on the focused hero.

---

## 2. Official Votes (Systems & Economy)

| Topic | Vote | Systems Rationale |
|---|---|---|
| **Title** | **Gold Star Heroes** | Best icon, best voice, and **Gold Stars** cleanly replace placeholder "Legend Marks" as our Prestige currency. |
| **World Pitch** | **Pitch A: Blunderwood & The Sundered Isles** | Iconic *MapleStory/Idleon* silhouettes at `16×16` + dramatic biome color shifts (Green → Desert Gold → Frost-Indigo). Requires the 12-zone skill rebalance above. |
| **Roster Size** | **4 Named Dual-Duty Heroes (Bru, Pip, Murt, Pocket)** | Beats 6 slots on a `390px` phone: 4 cards = `94px` wide each (big thumb targets + mood + progress ring + Duet glow). Fast unlock curve: **Bru** `0:00` → **Pip** `~2:30` → **Murt** `~12m` → **Pocket** `W1 Boss`; W2 & W3 unlock **Class Promotions** instead of roster bloat. |
| **Hook Twists** | **SHIP BOTH: Twist A (Formation Duets) + Twist B (Overnight Pledges)** | 4 heroes create **3 crisp adjacency links** (`1-2`, `2-3`, `3-4`) that make 1-tap roster ordering tactical and fun. Overnight Pledges reuses our single pure `simulate(state, dt, mode)` function for free and turns closing the app into an exciting bet. |
| **Graphics Standard** | **YES — `130×112` @ `3×` (`390×336`) Composable Paper-Doll Pixel Sprites** | Integer scaling guarantees zero blur on mobile DPI, tiny code footprint, and instant visual gear payoffs. |
| **5 Bottom Tabs** | **`Heroes` · `Map` · `Craft` · `Town` · `Stash`** | Drops redundant `Skills` tab (skilling nodes live right on `Map` & hero assignment). Keeps every action within 2 taps. |
| **844px Vertical Budget** | **`40` Status + `336` Stage + `64` Hero/Duet Bar + `344` Control Deck + `60` Bottom Nav = `844px`** | Preserves exact `3×` integer stage (`390×336`), upgrades Hero Bar to ergonomic `64px` with Duet indicators, keeps `404px` (48%) in the lower thumb zone. |

---

## 3. Must-Fix / Simplify Before Locking Consensus GDD
1. **Rebalance Pitch A's 12 Zone Skill Nodes** (4 Wood / 4 Ore / 4 Fish-or-Forage — or lock 2 gathering skills + Monster Drops so no hero/craft recipe starves).
2. **Unify Economy Currencies:** Coins (upgrades/gear) + Resources (Wood/Ore/Drops) + **Gold Stars** (Ascension/Prestige) — cut any extra redundant currencies.
3. **Lock 100% Offline Base + `+35%` Active Rally Bonus** (8h base cap, expandable to 16h via Shrine; seeded RNG so reopens can't reroll drops).
4. **Lock Single Pure Sim Contract (`simulate(state, dt, mode)`)** so Live Play, Offline Welcome-Back, Hourglasses, and Overnight Pledge Forecasts never diverge.
