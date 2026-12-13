# GOLD STAR HEROES v1.0 — Phase 5 QA Report

**VERDICT: NEEDS FIXES** — no P0 blockers, but 5 P1 issues. Each P1 is a cheap, high-value fix that stands between v1.0 and "flawless".

- **Build tested:** \`/workspace/gold-star-heroes/index.html\` (193,748 B). Rebuilt from \`src/*\` + \`tools/template.html\` with \`node tools/assemble.js --out /tmp/…\`; the output is **byte-identical** to the shipped file, so every line number below matches \`src/\`.
- **Harness:** Chrome 157 \`--headless=new\` driven over raw CDP with Node 24's built-in \`WebSocket\`. Mobile runs used \`Emulation.setDeviceMetricsOverride\` (390×844, DPR 2, mobile) plus \`setTouchEmulationEnabled\`, with real \`Input.dispatchTouchEvent\` taps. Desktop ran at 1280×800, DPR 1, using mouse events. Listeners were attached for \`Runtime.exceptionThrown\`, \`Runtime.consoleAPICalled\` (error/warning/assert), \`Log.entryAdded\`, \`Network.loadingFailed\` and \`Network.requestWillBeSent\`.
- **Date:** 14 Dec 2026, about 03:00–03:25 (AEST, UTC+10).

### Test aids I used (disclosed)
I mutated \`window.__GSH_STATE()\` only to reach mid- and late-game content quickly:
- +gold to recruit Murt and Pocket.
- Forced unlocks of \`w1_z2\`, \`w1_z3\` and \`w1_z4\` instead of grinding 40 and 50 kills.
- +1 \`h60\` hourglass.
- Materials and gold for gear tiers 1–2 and the \`double_xp\` potion.
- \`bru.level = 10\` to test Promotion.
- For the 05 screenshot: \`goldStars\`, \`lifetimeGoldStars\`, \`bossesDefeated.sir_ribbiton\` and \`totalGoldEarned\`.

The AFK test rewrote \`lastSeen\` in \`localStorage.gsh_save_v1\` to 7 h ago from a pre-load script (\`Page.addScriptToEvaluateOnNewDocument\`), so the page's own unload save could not overwrite it. Every action itself (recruit, assign, craft, brew, drink, claim, hourglass, promote, boss, ascend, shrine, mute, fullscreen, reset, CLAIM ALL) was a **real tap on the real UI**.

---

## P0 — blocking
None. No crashes, exceptions, NaN/Infinity/undefined values, broken saves or soft-locks in any run.

## P1 — high-value polish (fix before calling it flawless)

| # | Issue | Where | Repro / evidence | Suggested fix |
|---|---|---|---|---|
| P1-1 | **On touch devices the audio unlock runs in \`pointerdown\`, which is not a user-activation event for touch input.** Chrome logs \`The AudioContext was not allowed to start…\` (1–3 warnings per session), so the "0 warnings" gate fails on mobile and the first tap's SFX are lost. Desktop with a mouse is clean (0 warnings). | \`src/ui-app.js:100\` (\`document.addEventListener('pointerdown', unlockAudio, true)\`); \`src/copy-audio.js:446-470\` (\`Audio.init\` creates the context immediately) | Fresh load at 390×844 with touch emulation, tap the stage once → the warning appears in \`Log.entryAdded\`. Reproduced in 4 separate sessions. | Call \`Au.init()\` from \`pointerup\`/\`touchend\`/\`click\` (activation events), or create the context lazily on the first \`touchend\`. Keep the existing resume-on-gesture listeners. |
| P1-2 | **Top-bar Mute 🔊 and Fullscreen ⛶ are 32×32 px**, below the 44 px HIG minimum and the design's own "≥48px tap targets". The Next-Goal pill is 28 px tall. All three sit 5 px apart in the top-right corner, so mis-taps are likely. | \`tools/template.html:33\` (\`.icb{flex:0 0 32px;height:32px…}\`), \`:27\` (\`.pill{height:28px}\`), \`:26\` (\`#top\` 38 px) | Button-size scan on every tab at 390×844: \`mute 32x32\`, \`full 32x32\`, \`goal …x28\`. | Keep the 32 px visual and enlarge the hit area to 44×44 with a transparent \`::after\` inset (\`position:absolute;inset:-6px\`), or make \`#top\` 44 px and take 6 px from \`--stageH\`. |
| P1-3 | **Locked hero cards in the 4-Hero Strip clip their unlock text.** You see "250g / Peb…", "800g / …" and "35g/12 kil…", and the names "🔒 Mu…" and "🔒 Po…" truncate. The player can't read the unlock condition, which is the main reason to look at a locked card. Visible in 01, 04 and 05. | \`src/ui-app.js:385\` (\`cta\` string); \`tools/template.html:57-58\` (\`.hc .nm\`/\`.hc .lv\` ellipsis at 10–11 px in a ~42 px column) | 390×844, fresh save → the clip scan reports \`lv:250g / Pebble Creek [98>42]\`, \`lv:35g/12 kills [56>42]\`, \`nm:🔒 Pocket [56>42]\`. | Short CTA in the strip, e.g. \`🪙250\` (or \`🪙35 · 12⚔️\`), with the full text kept in the HEROES Recruit card. Drop the 🔒 emoji from \`.nm\`, since the greyed portrait already says "locked". |
| P1-4 | **Armor and Tool tiers have no visual on stage or in portraits.** Weapon and hat upgrades show correctly: the canvas sprite and the 4-Hero Strip portrait both change (pixel-diff confirmed and visible in 03). Crafting **Armor** or **Tool** changes nothing visually (diff = identical), so half the Forge feels invisible. | \`src/pixel-art.js:1344\` (\`drawHero(ctx,x,y,heroId,frame,hatTier,weaponTier,…)\` takes no armor/tool), \`:1442\` (\`getPortraitDataUrl\`); \`src/ui-app.js:48,309\` | Craft each slot from tier 0 to 1 and compare \`Art.drawHero\` output and the strip \`<img>.src\`: weapon ✅/✅, hat ✅/✅, **armor ❌/❌, tool ❌/❌**. | Add a cheap armor tint/trim layer (palette swap of the tunic: tin grey → bronze → moon-blue → gold), and draw the tool tier as the gather prop (axe/rod/pick) while \`task==='gather'\`. Pass \`st.gear.armor\`/\`st.gear.tool\` through \`drawHero\` and \`getPortraitDataUrl\`, and add them to the portrait cache key. |
| P1-5 | **The combat monster stands on top of the zone's gathering node**, so they read as one blob: the Gelly Bean merges with the Copper Seam rock (02), the Bored Bean has a bush growing out of its back (01/04/05), and Sir Ribbiton covers the Elder Birch. Gather FX and loot also spawn at 0.62–0.66·W, **left** of the node at 0.72·W, so chips fly out of empty air. | \`src/pixel-art.js:1321\` (node at \`w*0.72\`); \`src/ui-app.js:181\` (\`monX\` = \`0.68\`), \`:172\`, \`:206\`, \`:208\` (FX at 0.62/0.66) | Look at 01, 02, 04 and 05: the monster sprite overlaps the node sprite in every one. | During combat, move the node to about 0.86·W (or hide/dim it). During gather, use the node x for the FX and loot spawn, or put \`nodeX\` on the Art API and read it from there. |

## P2 — nice-to-have
1. **Hourglass and AFK catch-up drop their event toasts.** \`useHourglass\`/\`catchUp\` return \`events\` (zone unlocks, new hero, boss kill, new card), but the UI only calls \`showGains\`, so those moments pass silently (\`src/ui-app.js:63,148\`). Feed \`r.events\` into \`handleEvents\` after CLAIM ALL. The modal does show "+N New zones/cards".
2. **CLAIM ALL is cosmetic.** Offline gains are credited at boot (\`src/ui-app.js:63\`) and the button only closes the modal (\`:156\`). That's harmless and the gold matches the tiles exactly, but it doesn't literally "credit" anything. It's acceptable as long as nobody expects otherwise.
3. **Hard-coded Fever numbers.** The float always says \`FEVER! +35%\` (\`src/ui-app.js:217\`) even though the \`fever_surge\` potion adds +25%. The bar divides by a literal \`10\` (\`:344\`) instead of \`FEVER_DURATION_SEC\`.
4. **The idle bob is dead code:** \`bob = … ? 0 : 0\` (\`src/ui-app.js:294\`), so heroes never bob while idle.
5. **Overlapping floats.** The banter bubble covers the \`LEVEL N!\` float (01), and stacked \`+6 XP\` floats overlap each other. Stagger y by index.
6. **Toast size.** Two NEW HERO toasts cover about 40% of the stage's top-right (05). Consider a max of 2 toasts, or a slimmer layout.
7. **The desktop deck shows a bright default scrollbar** at 1280×800 (white track next to the dark cards). Add \`scrollbar-width:thin;scrollbar-color:#3a3150 transparent\` to \`#deck\` (\`tools/template.html:64\`).
8. **Multi-tab saves clobber each other.** A second open tab keeps autosaving every 5 s (\`src/ui-app.js:75\`) and overwrites the other tab's progress. I hit this in testing. A \`storage\`-event guard or a "newer save detected" check would fix it.
9. **The two-tap confirm can be undone by re-renders.** The ascend/reset confirm (\`data-armed\`, \`src/ui-app.js:152-155\`) only survives while the deck HTML is unchanged. It held for 700 ms in testing, but a level-up re-render between the taps silently disarms it. Consider tracking the armed state in a JS variable.
10. **Balance notes** (pure-sim pacing run of the real \`sim-engine.js\`, auto-play with no crafting):
    - Pip at 1.7 min, Murt at 4.1 min, Sir Ribbiton and Pocket at 6.8 min, King Tut-Tut at 36 min, Nebula Jelly at 143 min, all heroes Lv 43–50 at 3 h, with **zero gear crafted**. The Forge is never *needed*, which weakens the crafting fantasy.
    - The level cap (50) arrives at about 3 h, and a 7 h AFK gave +38/+42 levels.
    - Fine for an idle game. If the Forge should matter, consider a gear gate on the W2/W3 bosses.
11. **Font sizes.** The 10 px labels (strip \`Lv\`, tab labels, \`.h2 small\`) are readable on a 2× display but on the small side.

---

## 1. Multi-viewport matrix

| Check | 390×844 @2× touch | 1280×800 @1× |
|---|---|---|
| Page errors (\`Runtime.exceptionThrown\`) | **0** | **0** |
| Console error/warning/assert | **0** | **0** |
| \`Log.entryAdded\` warnings | ⚠️ AudioContext autoplay warning (P1-1) | **0** |
| External network requests | **0** (only \`file://index.html\` + inline \`data:\` images; CSP \`default-src 'none'\`) | **0** |
| \`Network.loadingFailed\` | 0 | 0 |
| Horizontal overflow (\`scrollWidth<=clientWidth\`), all 5 tabs | ✅ 390/390, deck 390/390 | ✅ 1280/1280, deck 465/465 |
| 100dvh lock | ✅ \`html.scrollHeight=844\`, body \`overflow:hidden\`, \`scrollY=0\` after swipes on the stage and deck; **only \`#deck\` scrolls** (1106 px content in 342 px) | ✅ 800/800 |
| Layout budget | top 38 · stage 336 · strip 68 · deck 342 · tabs 60 = 844 ✅ | 480 px centred phone frame ✅ |
| Canvas | 780×672 backing store (=390×336×2), \`imageSmoothingEnabled=false\`, 3× integer | 480×336, 3× integer |
| Text clipping | P1-3 (locked strip cards), goal pill ellipsis (by design) | none |
| Touch targets <44 px | mute 32, full 32, goal 28 high (P1-2). All deck buttons ≥48 ✅ | n/a |
| ⛶ FULL | ✅ enters and exits \`document.fullscreenElement\`; layout unchanged | ✅ |
| Mute | ✅ toggles 🔊/🔇, \`Audio.isMuted()\` follows, **persists across reload** | ✅ |
| Settings | Settings live in the TOWN tab (autosave note, offline cap, Reset save) ✅ | ✅ |

## 2. Gameplay systems

| System | Result | Evidence |
|---|---|---|
| Pixel stage & juice | ✅ | 3× integer blit with a native-DPR overlay. Damage, crit (\`159!\` in gold) and \`+XP\` numbers are crisp with dark outlines. Hit flash, squash, hitstop, shake, parabolic gold/drop loot that bounces once and auto-vacuums to the top-left after 1.5 s (or instantly on a tap), and banter bubbles ("Pip: Bru, trees can't be sneaky. Stop hugging.", "Bru: Pocket, why are my pockets lighter?"). |
| Tap Rally + Fever | ✅ | +6% fever per tap. Fever fires on the 17th tap, \`feverT=10s\`, \`FEVER! +35%\` float, pink stage pulse, \`FEVER 9s\` countdown. Hero atk rose ×1.337 with the card bonus present (= (1.04+0.35)/1.04 ✔), atkSpeed ×1.35, and went back to normal after 10 s. Works on desktop too. |
| Recruit Pip / Murt / Pocket | ✅ | Real Recruit taps. NEW HERO toast with portrait, catch-up level (60% of the average), and each hero auto-assigned to its signature gather node. |
| Simultaneous multi-zone play | ✅ | Bru ⚔️ Pebble Creek, Pip 🎣 Spore Hollow, Murt 🪓 Dewey Lawn, Pocket ⛏️ Pebble Creek, all running at once. In 12 s: wood +4, ore +5, fish +6, kills +4. Strip badges ⚔️🎣🪓⛏️ correct. |
| Buddy Perks | ✅ | All 6 active with 4 heroes (\`activeBuddyPerks\` = 6, UI shows 6 ✅). |
| Lv 10 Promotion | ✅ | A red dot appears on the HEROES tab and strip card. Picking **Pun-isher**: atk 21.7 → 32.55 (×1.5), crit 5% → 13%, subtitle "Lumberjack-Warrior · Pun-isher", toast "Pun-isher: every swing lands with a groan. Critics wince." |
| Forge | ✅ (P1-4) | Craft weapon/hat/armor/tool 0 → 1 via the Craft buttons, then **Craft & Equip Best** → all slots tier 2. 8 crafts, maxTier 2. The weapon and hat change both the stage sprite and the strip portrait (see 03: steel helm + sword on all 4 heroes). Armor and tool: no visual change. |
| Alchemy | ✅ | Auto-drink toggle works. Brew Double-Dip → stock 1; Drink → \`xpMult 1→2\`, buff timer 17m59s (15 min × 1.2 from the Pip+Murt perk ✔), \`🧪×1\` stage tag. |
| Town quests | ✅ | 7 quests claimed with real taps, each with a joke toast. Rewards credited (gold, ⌛, ⏳). Sorting is claimable → in-progress → done. |
| Monster cards | ✅ | Flip toast "NEW MONSTER CARD! Gelly Bean · +3% Gold" on first kill, "CARD RANK UP ★2 Sporesprout · +6% HP". Bonuses auto-slot into the stat pool (atk pool +0.43 including the Bored Bean ★4). |
| Hourglass 15m / 1h | ✅ | Time-warp modals ("Fifteen minutes, folded neatly. Ledgerton approves." / "One whole hour, skipped. Ledgerton is filing a time-theft report.") with reward tiles. Gold and kills match the tiles exactly, 0 NaN. (Event toasts dropped: P2-1.) |
| Real AFK (7 h via \`lastSeen\`) | ✅ | The joke-first Welcome Back modal appears on load: "Stumpkeep threw you a surprise party. You missed it. Cake remains." Away 7h 0m · 100%. Tiles: 22.6K gold, 13.6K kills, mats, +38/+42 hero levels. CLAIM ALL closes the modal, plays a loot burst and saves; gold matches the tile. 0 NaN. |
| Boss | ✅ | Sir Ribbiton has a named HP bar. "BOSS DEFEATED — +1 ⏳ 1h Hourglass" toast, boss card, and Prickle Pass unlocked. |
| Ascension | ✅ | Two-tap confirm ("Tap again to ASCEND"). +23 ⭐. Reset: gold 0, gear 0, zones 1, heroes Lv 1 with only Bru unlocked, mats cleared. Kept: stars, lifetime 23, shrines, 3 cards, 7 quests, hourglasses. Toast: "+23 Gold Stars. The beans are back." |
| Shrine | ✅ | Bought Might ×2, Greed, Swift Hands and Cozy Camp with real taps. Stars 23 → 5. Atk pool includes +12% Might and +46% lifetime (23 × 2%). Offline cap 12h → 12h30m ✔. |
| Post-ascension loop | ✅ | Kills and gold keep rising, Pip recruited again, 0 NaN in the state JSON and DOM text. |
| Reload persistence | ✅ | Gold, stars, ascensions, levels, unlocks, shrines, quests, cards, gear and focus are identical after reload (gold +2 from catch-up). |
| Save reset | ✅ | TOWN → "🧹 Reset save" → "Tap again: ERASE save" → fresh state (0 gold, 0 stars, 0 ascensions, Lv 1, Pip locked, 0 quests), toast "Ledgerton shredded the paperwork."; still fresh after reload. |

## 3. Screenshot audit (all 780×1688, each inspected by eye)
- **01-stage-heroes.png:** Live Dewey Lawn fight with damage \`27\`, a crit star, \`+6 XP\`, a gold coin arcing, and a banter bubble. Strip and HEROES deck are clean and legible. ⚠️ Locked strip text clipped (P1-3); banter covers a LEVEL float (P2-5); the bean overlaps the bush node (P1-5).
- **02-map-zones.png:** MAP with world header, cleared and in-progress zones, monster icons, mini hero portraits on each zone, and 48 px Fight/Gather buttons. All 4 heroes unlocked with activity badges. ⚠️ Gelly Bean merged with the ore rock (P1-5).
- **03-forge-gear.png:** FORGE shows Bronze Bonker / Bronze Bucket at 2 pips with readable red/green cost chips. **The tier-2 steel helm and sword are visible on stage and on all 4 strip portraits** ✅. The crit \`159!\` pops nicely.
- **04-town-quests-cards.png:** Quest cards (NPC, joke line, progress, rewards, ✓) above the Monster Cards grid (4 discovered with ★ ratings and green bonuses, the rest as silhouettes and ???). Clean.
- **05-shrine-ascend.png:** Shrine upgrades (Cozy Camp, Star Magnet) and the Ascension card with a big gold "⭐ Ascend +13 ⭐" button and clear reset/keep copy. ⚠️ Two NEW HERO toasts cover the top-right of the stage (P2-6).
- **06-welcome-back-afk.png:** Joke-first headline, 7 reward tiles with pixel icons and hero portraits, and a 56 px CLAIM ALL. Dimmed backdrop. Very readable.

Pixel art is crisp everywhere: no smoothing blur, consistent dark ink outlines, and a warm palette.

## 4. Fun / feel
The core loop is genuinely charming. Tapping feels punchy (hitstop, shake, gold crits, loot vacuum), Fever is easy to reach and clearly signalled, and the copy is consistently funny. "Bru Stumpwell. Chops trees, then apologises to them. Mostly."; Ledgerton's "time-theft report"; "The beans are back." Progress is fast and rewarding: there's always a lit-up Next Goal and red-dot tabs. The biggest fun gaps:
- Half the Forge has no visible payoff (P1-4).
- Combat silhouettes clutter against the nodes (P1-5).
- Crafting is optional for progression (P2-10).

Fix P1-1…P1-5 and this is a confident **SHIP IT**.


---

# Verification Addendum: v1.0 patched build (194.1 KB)

**VERDICT: SHIP IT.** All 5 P1 fixes are verified on the rebuilt `/workspace/gold-star-heroes/index.html`, and I found no regressions.

- **Build:** `node tools/assemble.js` output is byte-identical to the shipped `index.html`, so it matches `src/`.
- **Harness:** headless Chrome 157 driven over raw CDP. Mobile: 390×844, DPR 2, touch emulation, real `Input.dispatchTouchEvent` taps. Desktop: 1280×800, DPR 1.
- **Test aids:** I only changed state to reach mid-game content. That covered extra gold and materials for recruits and gear tiers 1–2, zone unlocks up to `w1_z3`, and the shrine/star values for 05. Every craft, assignment, task switch and tap was a real UI tap. Fresh saves were forced with a pre-load script so no leftover tab could write over them.

## P1 verification

| # | Result | Evidence |
|---|---|---|
| **P1-1 audio unlock** | ✅ Fixed | Fresh load at 390×844 with touch emulation, then 13 real stage taps. `Log.entryAdded` had **0** AudioContext warnings (was 1–3 per session), and there were 0 exceptions and 0 console errors or warnings. The fix moved the listener to `pointerup`/`touchend`/`click`/`keydown` (`src/ui-app.js:107`). |
| **P1-2 top-bar targets** | ✅ Fixed | `#top` is now 44 px. Bounding boxes: mute **44×44**, full **44×44**, goal **193×44**. An `elementFromPoint` sweep from each centre reaches the full height of the bar. A tap on the outer edge of the mute button, outside the old 32 px visual, still toggles mute. Mute and fullscreen enter/exit still work. The 100dvh lock holds: `scrollHeight` 844 = `clientHeight` 844, `scrollY` 0 after a deck swipe, and only `#deck` scrolls (1106 px in 336 px). 0 horizontal overflow on all 5 tabs (390/390, deck 390/390). The stage is still 336 px and the canvas is still 780×672 (3× integer). |
| **P1-3 locked strip cards** | ✅ Fixed | The strip now reads "Pip 🪙35", "Murt 🪙250", "Pocket 🪙800" with full names and no ellipsis. The clip scan found **0** clipped or overflowing elements on a fresh save, on every tab, and on desktop. See 01. |
| **P1-4 armor/tool visuals** | ✅ Fixed | Pixel diffs of `Art.drawHero` output and the strip `img.src`: **armor** changes the stage sprite and the strip portrait, both while fighting (Bru) and while gathering (Murt). **Tool** changes both while gathering (Murt 1→2, checked by pixel diff and by eye: the axe head goes from tin grey to bronze). A combat hero keeps holding its weapon, so a tool upgrade shows there through the armor/portrait only when the hero next gathers. That matches the agreed design. Portraits now show each hero's gather prop (Pip's fishing rod, Murt's axe, Pocket's pickaxe). Screenshots: armor 1→2 turns the tunic from tin grey to bronze on the stage and on all 4 portraits, and 03 shows the bronze armor and helms. |
| **P1-5 monster/node overlap** | ✅ Fixed | During combat the node is parked at 0.86·W and drawn at 50% alpha next to the portal, and the monster stands at 0.68·W with a clear gap. Checked on Dewey Lawn, Pebble Creek and desktop. During gathering, the node sits at 0.72·W and the loot log, "+1 Oak Log" float and wood chips all spawn on or just above the stump. The FX and loot spawns now use `nodeX()` (`src/ui-app.js:54,213,215`). |

## Regression check
- **Mobile 390×844:** 0 page errors, 0 console errors/warnings, 0 `Log` warnings, 0 external requests (only `file://` and `data:`). No NaN or undefined in the state or DOM.
- **Desktop 1280×800:** 0 errors or warnings, 0 external requests, 0 overflow on all 5 tabs, page height 800/800, no clipping.
  - Top-bar boxes are 44 px tall.
  - Fever still triggers.
  - The deck scrollbar is now the dark thin style (`scrollbar-width:thin`, `#3a3150` on transparent), and the desktop capture shows it.
- **P2 items I could see fixed:**
  - Fever text and duration read from constants.
  - Idle bob now moves by 1 px.
  - Hourglass/AFK events are queued and shown as toasts after CLAIM ALL.
  - Dark scrollbar.
  - Craft toasts now show complete letters (the missing glyphs seen before were mid-animation frames).

## Screenshots refreshed and inspected
01, 02, 03, 04 and 05 were recaptured at 780×1688 and each checked by eye. 06 (AFK modal) is unchanged apart from the top bar sitting behind the dimmed backdrop, so it was left as is.
- **01:** early game with Fever at 4s, damage and XP numbers, and a gold coin. The locked strip cards are clean ("🪙35 / 🪙250 / 🪙800"). The monster is clearly separate from the dimmed bush. The top bar is roomier.
- **02:** MAP with all 4 heroes assigned. Gatherers' portraits show their props. The ore rock is dimmed and away from the monster's spot. One new-card toast briefly covers part of the "⚔️ Gelly Bean" stage tag. This is a transient overlap, not clipping.
- **03:** FORGE at tier 2. Bronze armor, steel helm and sword are visible on stage and on all strip portraits, and the Gelly Bean is clear of the ore rock.
- **04:** quests and Monster Cards are clean. A banter bubble overlaps a "41" damage number. This was already P2-5 and is still minor.
- **05:** Shrine and Ascension (+14) are clean, with no toast pile-up this time.

## Remaining (non-blocking, P2)
- Banter bubbles can overlap floating numbers (P2-5).
- Toasts can briefly cover the stage info tags.
- Multi-tab saves can still overwrite each other. Two leftover tabs during this pass clobbered a test save, which is why fresh saves were forced.
- Gear is still optional for progression (P2-10).

None of these block v1.0.
