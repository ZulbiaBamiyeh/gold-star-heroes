# Phase 1 Review: Fun Critic & Tone
**Reviewer:** Dialogue & Comedy Writer · **Scores:** 0/1/2 per point on the 8-Point Rubric · advance at ≥12/16 with no 🚩

**Verdict:** Both pitches have strong plumbing and weak personality (Systems), or strong charm with leftover storage clutter (Art). Both advance **only after** the targeted fixes below; none of the fixes needs a redesign.

## 1. Rubric Scores

| # | Rubric Point | Systems | Art / World |
|---|---|:-:|:-:|
| 1 | 3-Second Grin | **0** | **2** |
| 2 | One-Thumb Rule | **2** | **1** |
| 3 | Zero Mandatory Chores | **2** | **1** |
| 4 | Zero Inventory Babysitting | **2** | **0** 🚩 |
| 5 | Two-Tap Depth Limit | **1** | **2** |
| 6 | Numbers Go Up, Joyfully | **2** | **1** |
| 7 | Characters, Not Columns | **0** 🚩 | **1** |
| 8 | Welcome-Back Is a Reward | **1** | **0** |
| | **TOTAL** | **10/16, REDO** | **8/16, REDO** |

### Systems pitch: what's wrong and the fix
- **#1 = 0.** The prose is technical and the names are plain: "Slimes", "Spiritwood", "Gorgnuk the Meadow King", "Mira/Bram (placeholder)". Nothing here makes anyone grin. **Fix:** use the Blunderwood names, Bored Beans and friends, plus Ledgerton as the voice of the Next Goal chip. *(Every stand-in name needs comedy.)*
- **#5 = 1.** STASH is a whole tab for something the pitch itself calls "read-only-ish". A tab you never need to open is wasted thumb space, and it pushes out Town/NPCs. Settings and Ascension are also "stuffed into" WARBAND, which is a nesting smell. **Fix:** drop STASH as a tab and put the stash inside FORGE. Give Settings a ⚙ icon only. Show Ascension as one card at the top of the hero sheet.
- **#7 = 0 🚩.** "Any hero can do any activity," the strip has 6 progress rings, and H4–H6 are a "free pick of role". These heroes differ only by stat and assignment, which is the instant-reject "heroes who differ only by stat sheets". **Fix:** give each hero a name, a voice, a signature job (a bonus only, never a lock), a promotion fork and one optional thumb-verb.
- **#8 = 1.** The mock-up is a per-hero table ("5,837 kills Lv14→17"), and the header is generic ("☀ Welcome back!"). That reads like a report, not a reward. **Fix:** put a joke headline scaled to how long you were away at the top, then a row of icon totals, with rare chips glowing. Keep per-hero rows collapsed behind an optional "Details" chevron. **CLAIM ALL** stays one tap.
- **Good, keep it:** KOS-1…7, no bags, loot vacuum, 90-second hook, no loss states, one-tap Ascension, undo toast.

### Art/World pitch: what's wrong and the fix
- **#2 = 1.** It specs "big 44px+ buttons", but the minimum is **48 px**. The top status strip puts "Audio/Settings" at the top, which is fine only because settings isn't a primary action. **Fix:** make every button ≥48 px and primary actions 56 px.
- **#3 = 1.** "Physical ground loot … until tapped or swept up" and "Tapping the stage collects loot" could bring back Idleon's pickup chore. **Fix:** the loot magnet is **always on** after 1.5 s. A stage tap is Rally, and the vacuum is never manual.
- **#4 = 0 🚩.** The towns have "Oak Storage Barrel (Shared Bank)", "Camel Caravan Vault (Expanded Storage)", "Sky-Vault", and the hero bar shows an "orange dot when Talents/**Bags** need attention". Storage expansions and bag alerts are exactly the babysitting we're cutting. **Fix:** delete every bank and vault building, and replace them with the infinite Account Stash. The attention dot is only for "upgrade affordable".
- **#6 = 1.** There's no Next Goal chip and no goal bar anywhere in the layout. **Fix:** put the 48 px Next Goal chip at the top of the control deck.
- **#7 = 1.** Heroes are described as class paper-dolls ("Warrior, Archer, Mage, Journeyman"), and hats are an extra layer on gear that is supposed to be tier-only. **Fix:** one named hero per class identity, and paper-doll layers limited to Weapon/Armor/Tool tier.
- **#8 = 0.** There's no welcome-back screen design at all. **Fix:** adopt the §3 popup spec below.
- **Good, keep it:** ink outlines, chibi sprites, squash-and-stretch, chunky outlined numbers, the plum/gold palette, and Pitch A's biome colour arc.

## 2. Consensus Votes
- **Title: Gold Star Heroes**, *"Saving the world, pending approval."* It fits on an app icon, the star doubles as a progression metaphor, and it signals comedy right away. "Warband Idle" is generic.
- **World: Pitch A, Blunderwood & the Sundered Isles.** It has instant MapleStory/Idleon readability, strong biome contrast, and names that are already jokes (Unraveled Wrap, King Tut-Tut, Mummy's Laundry Room). Bring over Pitch B's best monster, *Mooncheese Crag*'s Lunar Moth, as an optional rare.
- **Roster: 4 named dual-duty heroes** (Bru, Pip, Murt, Pocket), unlocking at 0:00, ~2:30, ~10–12 min, and the W1 boss. Six interchangeable slots make the strip a table of columns and shrink each slot to 65 px. Four slots give each hero a 97 px slot with room for a face, a mood emoji and a bark.
- **Twist: A, reshaped as Buddy Perks + live Banter Bubbles.** Same-zone or adjacent pairs get a *named, comedic* perk ("Fire Hazard Appreciation"), shown by a glow line, and they trade ≤12-word bubbles. **Cut** the 720-order optimisation, the "Suggest Formation" solver and the "Formation broken ⚠" hints, because those are calculators. **Cut Twist B (Overnight Pledges)**: a pre-sleep bet is homework, and Bold ×0.85 punishes you for being away, which breaks "the Welcome-Back is a reward".
- **Graphics:** Art's procedural pixel spec: 3× integer scaling from a 130×112 stage, ink outlines, chibi sprites, paper-doll gear, squash-and-stretch, plum/gold palette. Use the Systems vertical stack (stage / hero strip / drawer) with **≥48 px targets** throughout.
- **5 bottom tabs, exactly: MAP · HEROES · FORGE · TOWN · SHRINE.** MAP assigns zones. HEROES holds class, promotions and gear tiers. FORGE covers the Anvil, Cauldron and Stash. TOWN holds NPCs, quests and the Card Album. SHRINE is the Relic Board.

## 3. One-Thumb Integration Spec (390×844)
**NPC quests (Town):**
- Town shows a vertical list of 5 NPC cards, each ≥72 px tall. A card has the face, a name, one quest line (≤12 words) and a reward icon. That's 1 tap to reach Town.
- Quests track milestones automatically, so there's no "accept" step. When one is done, the Town tab gets a dot and the Next Goal chip says "Quest ready: Ledgerton".
- Claiming takes **2 taps** from home: Town, then CLAIM. The reward pops, and the NPC's completion line (≤12 words) shows as a 2 s toast that never blocks input.
- There's no quest log, no dialogue tree and no scrolling text.

**Monster cards (Card Album inside Town):**
- Cards drop automatically and slot themselves. There's no equipping: each card gives its bonus when it drops (e.g. "+1% vs Bored Beans"), so there's nothing to manage.
- The first kill of a species shows a 1.5 s card flip on the stage with its name and flavour line, and it never pauses the fight.
- Browsing is optional: Town, then Album is 2 taps, then tap a card to see its ≤12-word line.
- Album completion milestones feed the Town NPCs.

**AFK Welcome-Back popup:**
- It appears on open only if you were away ≥2 min. It's one card: a joke headline plus a payoff line, both ≤12 words, scaled to 5 min / 8 hr / 3 days.
- Below that is an icon grid of totals (max 8 icons, "+N more") and glowing rare chips. The cap is shown in one small line, and any stall gets one ⚠ line with a 56 px **Fix** button.
- The **CLAIM ALL** button is 56 px, sits in the bottom thumb zone, and claims everything in **1 tap** with a coin burst. Tapping outside also claims, so loot can never be lost.
- Per-hero rows live behind an optional "Details" chevron and are never required. That's **1 tap from app-open to loot collected**.

## 4. Fun-Critic House Rules for Phase 2
- Every in-game line is ≤12 words; any beat is at most 2 lines.
- The 4 heroes' optional thumb-verbs must be plain taps. No long-press, flick or shake gestures, because those break the One-Thumb Rule.
- Hero moods are one emoji and change flavour text only. They never gate anything.
