# Phase 0 — Visual Style, Phone-Native Art Spec & World Pitch

**Project:** Phone-First *Idleon*-Style Idle RPG (v1.0)  
**Author:** Worldbuilder & Lore Master  
**Target Viewport:** Portrait Phone `390×844` (one-handed, zero horizontal scroll, zero external image assets)

---

## 1. Visual DNA Study: Why *Legends of Idleon* (& *MapleStory*) Feel Effortlessly Charming

*Legends of Idleon* succeeds visually—despite tiny indie sprites—because every pixel maximizes **readability, silhouette comedy, and tactile feedback**:

1. **Bold Dark Ink Outlines (`#1A1625`):** Every hero, monster, tree, ore vein, and loot drop has a crisp 1px dark outline. Bright flat-shaded fills *pop* effortlessly off lush parallax skies and grassy/rocky platforms, even on a phone screen at arm's length.
2. **Expressive Chibi Proportions (~1.5 Heads Tall):** Huge readable heads (~55% of sprite height), simple high-contrast dot/arc eyes, compact bouncy bodies, and **oversized weapons/tools**. You can tell a Wooden Club from a Cobalt Battleaxe or Starlight Staff in 0.1 seconds.
3. **Bouncy Squash-and-Stretch Juice:** Nothing slides stiffly. Monsters hop along platforms with a 2-frame squash/stretch arc; heroes lean back on windup and lunge forward with a bright pixel slash/pickaxe spark; trees wobble and shed leaf pixels; ore veins flash white and spray crystal chips.
4. **Physical Loot Drops on the Floor:** Defeated monsters and harvested nodes *pop* items upward in a snappy physics arc (`vy < 0`, gravity, single bounce) onto the platform floor, where they gently bob with a tiny sparkle until tapped or swept up by the Hero / Auto-Loot Magnet.
5. **Chunky Outlined Floating Numbers:** Crisp pixel numbers with thick dark 2px strokes—white normal hits, oversized golden-yellow crits (`42!`), emerald XP pops (`+18 EXP`), and sky-blue resource icons (`+1 Copper`).
6. **Goofy, Memorable Monsters:** Immediately readable silhouettes with personality—bouncing mushrooms, grinning slimes, grumpy walking tree-stumps, crowned frogs, hermit crabs in clay pots.

---

## 2. Phone-Native Graphics & Layout Standard (`390×844` Portrait)

Designed from pixel zero for **one-thumb play** with zero tiny text and zero horizontal scrolling.

### 2.1 Vertical Screen Budget (`390×844`)

| Zone | Height | % of Screen | Contents & Ergonomics |
| :--- | :---: | :---: | :--- |
| **Top Status Strip** | `40px` | ~5% | Current Zone + World badge, Coins, Star-Shards, live AFK rate pill (`142/hr`), Audio/Settings icon. |
| **Living 2D Stage** | `336px` | ~40% | Crisp integer `3×` pixel-art side-scrolling stage (`130×112` logical -> `390×336` CSS px). Parallax sky/clouds/mountains, 2-platform grassy/cavern/cloud terrain, active hero swinging/chopping/mining, 3–5 bouncing monsters with chunky HP bars, 1–2 skill nodes, physical ground loot, floating crits. Tapping the stage collects loot or triggers a tiny active bonus tap! |
| **Quick-Switch Hero Bar** | `48px` | ~5% | Horizontal row of up to 4–6 chunky circular pixel-portrait avatars for your guild roster. Shows live activity badge (`⚔️` / `⛏️` / `🪓` / `💤`) and orange dot when Talents/Bags need attention. One tap warps the camera straight to that hero's zone. |
| **One-Thumb Control Deck** | `360px` | ~43% | Cozy RPG-framed vertically scrollable card panel (big 44px+ buttons, 14px+ body text, crisp progress bars). |
| **Sticky Bottom Nav** | `60px` | ~7% | 5 thumb-reachable tabs: **`Heroes`** · **`Skills`** · **`Forge`** · **`Town`** · **`Map`**. |

*(Top visual stage + status bar = ~45% of screen; bottom one-thumb control deck + nav = ~55% of screen.)*

### 2.2 Procedural Pixel-Art Engine Spec (Zero External Assets)

* **Integer `3×` Pixel Perfection:**
  * Stage logical resolution: **`130×112`** scaled exactly **`3×`** to **`390×336`** with `ctx.imageSmoothingEnabled = false` and CSS `image-rendering: pixelated`.
  * **Heroes:** `16×16` pixel matrix (`48×48` CSS px on stage) — chunky, adorable, razor-sharp.
  * **Standard Monsters:** `14×14` to `16×16` pixel matrix (`42×42` to `48×48` CSS px).
  * **World Bosses / Golems:** `24×24` pixel matrix (`72×72` CSS px) — unmistakably towering.
  * **Loot Drops & Icons:** `10×10` to `12×12` pixel matrix (`30×30` to `36×36` CSS px) — chunky and tappable.
  * **Platform Tiles & Props:** `16×16` repeating pixel tiles (grass top, dirt strata, desert bricks, frost clouds, wooden ladders, portal archway).
* **Compact String-Matrix Offscreen Caching:**
  * Every sprite is authored as a readable array of strings mapped to a semantic color palette (`'.'` transparent, `'#'` `#1A1625` dark ink outline, `'s'` skin, `'a'` primary armor, `'b'` trim, `'w'` weapon material, `'e'` highlight/eyes).
  * Rendered once onto offscreen `<canvas>` tiles and stamped at 60 FPS with `drawImage()`.
* **Visible Paper-Doll Gear Upgrades (Key *Idleon* Thrill):**
  * Heroes are composited from **4 modular pixel layers** cached by `(classId, hatId, armorTier, weaponId, animFrame)`:
    1. **Base Chibi Body + Face + Class Tunic** (Warrior, Archer, Mage, Journeyman)
    2. **Hat / Helmet Overlay** (None -> Leaf Cap -> Copper Helm -> Slime Crown -> Pharaoh Hood -> Starforged Circlet)
    3. **Held Weapon / Tool Overlay** anchored to hand pixel (Wooden Club -> Copper Blade -> Iron Axe -> Mythril Staff -> Cosmic Scythe, automatically swapping to Hatchet/Pickaxe when Chopping/Mining!)
    4. **Action VFX Overlay** (pixel slash arc, pickaxe spark burst, magic bolt, chop leaf-scatter)
  * *Result:* Crafting a new helmet or sword in the Forge **immediately updates your hero's live sprite** on stage and in the Quick-Switch Hero Bar.
* **2–3 Frame Bouncy Animation Set:**
  * `idle` (2 frames: 1px vertical breathe + eye blink)
  * `walk` (3 frames: left-step hop, neutral, right-step hop)
  * `action` (2 frames: windup lean-back + forward swing/cast with weapon arc)
  * `hit` (1 frame: crisp white flash + 2px recoil hop)
* **Cozy High-Contrast UI Palette (Bedtime & Daylight Friendly):**
  * Shell / Frame: Deep Cozy Plum-Slate `#231D30` with warm dark borders `#161220`
  * Card Panels: Warm Slate `#312942` (or warm parchment `#FFF6E5` headers) with crisp off-white text `#FAF4E8`
  * Accents: Burnished Gold `#F5B942` (coins, upgrades, crits), Lush Emerald `#4ADE80` (XP, active skills), Crimson Coral `#FF5C6C` (HP, bosses), Sky Cyan `#38BDF8` (mana, starlight, portals).

---

## 3. Two World Theme Pitches for 5-Bot Consensus

Both pitches deliver **3 Distinct Worlds (12 Zones = 4 Zones/World)** with escalating visual biomes, goofy monsters, skill nodes, boss portals, and memorable Town hubs.

---

### Pitch A (RECOMMENDED): **BLUNDERWOOD & THE SUNDERED ISLES**
*Cozy-Chaotic MapleStory × Idleon Classic Fantasy*

**Elevator Pitch:** You manage a scrappy guild of hopelessly optimistic rookie heroes clearing sealed Monster Portals across three eccentric, sunlit realms connected by a creaky Guild Bridge. Classic fantasy comfort food with dry, goofy humor.

* **World 1: Blunderwood Meadows** *(Lush Emerald Grass, Blue Sky, Cozy Timber)*
  * **Town — Stumpkeep Village:** *The Crooked Anvil* (Forge), *Mayor Turnip's Guild Board* (Quests/Tasks), *The Bottomless Stewpot* (Town Buffs), *Oak Storage Barrel* (Shared Bank).
  * **4 Zones:**
    1. **Dewdrop Trail** — *Sporesprout* (bouncy red-capped mushroom) · Skill: **Oak Trees** (Woodcutting)
    2. **Wobble Bog** — *Gelly Bean* (grinning lime slime with a sprout on its head) · Skill: **Copper Veins** (Mining)
    3. **Bramble Hollow** — *Grumpy Stump* (squinting walking tree-trunk with stubby feet) · Skill: **Birch Trees** (Woodcutting)
    4. **King Croak's Lilypad** *(W1 Boss Portal)* — *Sir Ribbiton* (`24×24` chubby frog wearing a crooked tin crown) · Skill: **Iron Veins** (Mining)

* **World 2: Crumbstone Canyon** *(Warm Golden Dunes, Terracotta Ruins, Amber Sunset)*
  * **Town — Oasis Bazaar:** *Desert Foundry* (Smelting/Forge), *Alchemist's Bubble Cauldron* (Permanent Stat Brews), *Camel Caravan Vault* (Expanded Storage), *Relic Pedestal* (Stamps/Bonuses).
  * **4 Zones:**
    1. **Sunbaked Dunes** — *Pinchy Pot* (hermit crab peeking out of a cracked clay vase) · Skill: **Cactus Palms** (Woodcutting)
    2. **Pebble Quarry** — *Boulder Bro* (massive squinting boulder on tiny stubby legs) · Skill: **Gold Veins** (Mining)
    3. **Mummy's Laundry Room** — *Unraveled Wrap* (clumsy bandage-mummy constantly tripping) · Skill: **Sandstone Pillars** (Mining)
    4. **Pharaoh's Sandbox** *(W2 Boss Portal)* — *King Tut-Tut* (`24×24` smug golden scarab riding a grumpy stone sphinx-cat) · Skill: **Mythril Veins** (Mining)

* **World 3: Cloudspire Peaks** *(Crisp Frost-Blue Clouds, Starlit Indigo Peaks, Glowing Crystals)*
  * **Town — Nimbus Outpost:** *The Starforge* (Endgame Gear), *Astral Library* (Talent Book Upgrades), *Hot-Cocoa Tavern* (Idle Multipliers), *Sky-Vault* (Prestige/Relic Bank).
  * **4 Zones:**
    1. **Fluffdrift Ridge** — *Puff-Ram* (floating cloud sheep with tiny gold lightning horns) · Skill: **Frostpine Trees** (Woodcutting)
    2. **Icicle Cavern** — *Chilly Cube* (translucent ice-cube slime with a frozen fish inside) · Skill: **Cobalt Veins** (Mining)
    3. **Clockwork Belfry** — *Tick-Tock Owl* (wind-up brass owl with glowing eyes) · Skill: **Starlight Ore** (Mining)
    4. **The Astral Summit** *(W3 Boss Portal)* — *Grand Nebula Jelly* (`24×24` cosmic crowned jellyfish floating in a pixel starfield) · Skill: **Void Crystals** (Mining)

---

### Pitch B (ALTERNATIVE): **SKYGUILD ARCHIPELAGO**
*Floating Airship Islands & Steampunk-Fantasy Guild*

**Elevator Pitch:** Your guild operates a creaky wooden tavern-airship climbing through three vertical altitude tiers—from breezy Windmill Atolls up through Rustbolt Reefs to the Starlight Drift.

* **World 1: Windmill Atolls** *(Town: Dockside Perch — Airship Drydock, Brass Forge, Sky-Market, Wind-Post)*
  * **4 Zones:** *Breeze Meadow* (Dandelion Puff), *Turnip Terrace* (Root Goblin), *Gale Cliffs* (Tin Seagull), *Millmaster's Spire* (Boss: **Baron Windbag**).
* **World 2: Rustbolt Reefs** *(Town: Coghaven — Boiler Foundry, Tinkering Bench, Cargo Hold, Steam Cauldron)*
  * **4 Zones:** *Scrap Shoals* (Bucket Crab), *Copper Stacks* (Spark Imp), *Valve Tunnels* (Boiler Golem), *The Brass Foundry* (Boss: **Foreman Clank**).
* **World 3: Astral Drift** *(Town: Starlight Pier — Comet Anvil, Telescope Desk, Nebula Brewery, Vault of Echoes)*
  * **4 Zones:** *Comet Tail* (Stardust Slime), *Mooncheese Crag* (Lunar Moth), *Eclipse Bridge* (Void Lantern), *Crown of the Sky* (Boss: **Admiral Starwhale**).

---

## 4. Recommendation for 5-Bot Consensus

**Strongly recommend Pitch A (*Blunderwood & The Sundered Isles*)**:
1. **Instant Nostalgia & Readability:** Mushrooms, Slimes, Grumpy Stumps, Hermit Crabs, Mummies, Cloud Sheep, and Ice Cubes are instantly iconic at `16×16` pixels and immediately evoke *MapleStory* + *Legends of Idleon*.
2. **Maximum Biome Color Contrast:** World 1 (Bright Meadow Green) -> World 2 (Warm Desert Gold) -> World 3 (Crisp Frost-Cyan & Starlight Indigo) ensures every new world feels like a dramatic visual reward on a phone screen.
3. **Clear Skill-Node Visuals:** Oak/Birch/Frostpine trees and Copper/Iron/Gold/Mythril/Cobalt/Void veins map naturally to visible tool & gear tiers in the Forge.
