# Phase 1 — Engineering & Graphics Feasibility Critique

**Reviewer:** Lead Engineer & Art Designer
**Target:** Single-file HTML5, `390×844` portrait phone-first, zero external assets, 60 FPS

---

## 1. Graphics Consensus Check (`130×112` @ `3×` + 4-Layer Paper-Doll)

**Verdict: STRONG YES — with 4 mandatory technical upgrades.**

`130×112` @ `3×` (`390×336`) with `#1A1625` 1px ink outlines, `16×16` chibi sprites, `24×24` bosses, and 4-layer composable paper-dolls is the sharpest, most charming *Idleon*-style aesthetic possible in a zero-asset single-file HTML5 build. To make it genuinely flawless on real phones:

1. **Dynamic Integer-Width Stage (No Sidebars, No Shimmer):** Fix logical height at `112px` and scale at exact integer `3×` (`336px` tall), but compute logical width dynamically as `logicalW = Math.round(cssWidth / 3)` (so `360px`→`120`, `390px`→`130`, `430px`→`143`). Render pixel art onto an offscreen `(logicalW × 112)` canvas with `imageSmoothingEnabled = false`, then blit cleanly to the display canvas. Result: razor-sharp `3×` pixels edge-to-edge on *every* phone width, zero fractional scaling blur.
2. **Two-Pass Crisp Text Layer:** Never render floating damage/XP numbers (`42!`, `+18 EXP`) at `130×112` pixel resolution — they turn muddy. Draw terrain/sprites/loot at `3×` integer pixel scale, then draw outlined floating numbers, HP bars, and speech bubbles on a native-DPR overlay pass (`ctx` scaled by `devicePixelRatio`). Pure retro sprites + ultra-legible UI numbers.
3. **Juice & Frame Budget (≤ 3 ms/frame @ 60 FPS, 10 Hz Sim Tick):**
   - Pre-bake 4-layer hero paper-dolls (`base + hat + weapon/tool + frame`) in an offscreen `Map` cache (< 150 tiny `16×16` canvases; zero per-frame pixel loops).
   - Add **3-frame hitstop (50 ms)** on crits/kills, 1-frame white hit-flash, procedural squash/stretch on hops/swings, 1–2px micro-shake on crits/boss hits, and parabolic loot-arc physics (`vy = -75`, `g = 240`, single `0.45` bounce, auto-magnet sweep after 2.5s or instant tap).
4. **True `100dvh` App Lock:** Lock `html, body, #app` to `height: 100dvh; overflow: hidden` with `viewport-fit=cover`, `env(safe-area-inset-*)`, `touch-action: manipulation`, and `overscroll-behavior: none`. **Zero page scroll** — only the bottom Control Deck (`flex: 1; min-height: 0; overflow-y: auto`) scrolls.

---

## 2. 8-Point Fun Rubric Score (Combined Pitch)

```text
PITCH: Combined Phase 0 (Idleon-Style Phone RPG)   CRITIC: Lead Engineer & Art Designer
 1. 3-Second Grin             [2]  🚩 No — Writer's deadpan bathos + 12-word cap hits hard
 2. One-Thumb Rule            [1]  🚩 No — 6-slot hero bar (65px) & phone-shake verb hurt thumb ergonomics
 3. Zero Mandatory Chores     [2]  🚩 No — KOS-1..7 + Rally-as-bonus nails it
 4. Zero Inventory Babysit    [2]  🚩 No — Infinite auto-banked stash is mandatory
 5. Two-Tap Depth Limit       [1]  🚩 No — Dedicated Stash & Skills tabs add redundant menus
 6. Numbers Go Up, Joyfully   [2]  🚩 No — Paper-doll visual upgrades + Shrine multipliers + crits
 7. Characters, Not Columns   [2]  🚩 No — 4 named dual-duty heroes with moods/banter are gold
 8. Welcome-Back Is a Reward  [2]  🚩 No — 1-card AFK modal + Pledge payoff + 1-tap Collect All
 TOTAL: 14 / 16     VERDICT: ADVANCE (with cuts & layout reconciliation below)
```

---

## 3. Explicit Consensus Votes

* **Title & World — VOTE: *Gold Star Heroes* + Pitch A (*Blunderwood & The Sundered Isles*, 3 Worlds / 12 Zones).**
  Mushrooms, Slimes, Grumpy Stumps, Hermit Crabs, Mummies, Cloud Sheep, and Ice Cubes read instantly at `16×16` and deliver huge biome color contrast (Meadow Emerald → Desert Gold → Frost Indigo). Graft Writer's deadpan monster/NPC comedy (Ledgerton the Ghost, Sir Clucksworth, Dennis, 12-word quips) directly onto Pitch A's 3-world roster.
* **Roster Size on 390px — HARD VOTE: 4 Named Dual-Duty Heroes (Cut 6 Slots).**
  On `390px`, 4 slots = `92px` each: chunky pixel portrait, circular progress ring, live activity badge, mood emoji, and zero fat-finger misses (`>48px` target). Six `65px` slots feel cramped and dilute personality. Fast Session-1 cadence (**H2 @ ~2m, H3 @ ~7m, H4 @ ~15m**) lets every player experience the full squad + Duets before closing the app once.
* **Hook Twists — VOTE: SHIP BOTH Twist A (Formation Duets) AND Twist B (Overnight Pledges).**
  - Merge Twist A with Writer's "Buddy Perks": dragging or tapping to reorder the 4-hero strip lights up glowing adjacency connectors (3 pairs total — readable at a glance, zero spreadsheet).
  - Twist B is nearly free engineering-wise: a single pure `simulate(state, dt, mode)` drives live 10 Hz sim, 10-min offline slices (gather → craft order), *and* Pledge forecasts (~30 LOC). It turns the 8-hour AFK return into an active payoff moment.
* **Offline Efficiency & Save Architecture:**
  - **85% base offline efficiency** (upgradeable to 100% via Shrine Pillar) — never feels punishing while keeping active Rally/Fever rewarding.
  - Versioned `localStorage` JSON (`v: 1`, `lastSeen`), atomic save every 5s + `visibilitychange`/`pagehide`, rollback-safe clock clamp (`dt = clamp(now - lastSeen, 0, CAP)`).

---

## 4. Reconciled `844px` Vertical Budget & Exact 5 Bottom Tabs

| Zone | Height | Notes |
| :--- | :---: | :--- |
| **Top Status Strip** | `38px` | Zone/World pill, Coins, Star-Shards, live `/hr` pill, Audio & `⛶` Fullscreen |
| **Living 2D Pixel Stage** | `336px` | `logicalW × 112` @ exact `3×` integer scale; 4px Fever bar along bottom edge |
| **4-Hero Quick-Switch Strip** | `68px` | 4 × `92px` cards with progress ring, activity icon, Duet glow links |
| **One-Thumb Control Deck** | `342px` (`flex: 1`) | **Only** scrollable area; pinned 40px `"Next Goal"` chip at top |
| **Sticky Bottom Nav** | `60px` (+ safe-area) | 5 thumb tabs: **`Heroes`** · **`Map`** · **`Forge`** · **`Town`** · **`Shrine`** |

**Cuts to Eliminate Menu Bloat:**
1. **CUT the `Stash` and `Skills` tabs:** Materials show inline on Forge recipes + a collapsible Stash drawer inside `Town`; skilling nodes live directly on `Map` cards (1-tap Assign).
2. **CUT the 4 bespoke per-hero thumb gestures** (especially phone-shake alchemy, which fails on iOS permissions and is awful in bed). Replace with **ONE universal stage tap verb** (Tap stage = Rally + auto-magnet loot + Fever charge, with a hero-specific visual flourish).

---

## 5. What MUST Be Tightened Before Code

1. **First 60 Seconds:** Boot straight into Bru mid-swing on Dewdrop Trail (zero intro wall). Tapping stage triggers an instant crit + bouncing coin/log arc; Level 2 hits at ~20s; 1-tap Assign tutorial at ~45s; Pip (Hero 2) joins at ~2:00 with a 2-second banter pop.
2. **8-Hour AFK Return:** Strictly **one modal card** — Ledgerton's absence-scaled joke headline, big stamped **PLEDGE COMPLETE** badge if Twist B hit, compact icon loot grid, and one giant `COLLECT ALL` button in the bottom 35% thumb zone.
