# 00 — Fun Audit & Tone Pitch
**Project:** Phone-first, one-thumb idle RPG (portrait 390×844) · **Phase 0** · **Author:** Dialogue & Comedy Writer
**Status:** Ready for Round 2 critique. Be mean to it. It can take it.

---

## 1. The Secret Sauce of Idleon's Charm (and Where We Beat It)

### 1.1 Why Idleon makes people grin while numbers go up
*Legends of Idleon* is a spreadsheet wearing a clown nose. The clown nose is the reason people open the spreadsheet. Here is the mechanism, broken into parts we can steal.

| # | Charm mechanic | What it looks like | Why it works |
|---|---|---|---|
| 1 | **Deadpan bathos** | A fantasy world where the monsters are *Green Mushrooms*, *Bored Beans*, *Carrotmen*, *Walking Sticks* and *Wode Boards*. | Epic stakes, zero epic names. The gap between "you are a legendary hero" and "you are hitting a bean" is the joke, and it replays on every kill. |
| 2 | **Mundane life projected onto fantasy** | Beans are *bored*. Quests read like errands, chores and admin. | Everyone has done boring admin. Hearing a sword-and-sorcery world have it too is instantly relatable. |
| 3 | **Names that are the whole joke** | The monster is a vegetable or furniture with one adjective. | No setup, no punchline delay. The joke lands at the speed of reading the name, which is the only speed an idle game gets. |
| 4 | **Cheeky NPCs with one obsession each** | Scripticus-style quest givers who are weirdly specific, put-upon, or mildly unhinged. A Picnic Stowaway who is simply... there. | A one-note character is a *readable* character. One quirk per NPC is memorable; three is a wiki. |
| 5 | **Tooltips that reward tapping** | Item, card and stamp descriptions that are a single sideways sentence. | Tapping costs a thumb. The joke is the payment. Players learn that tapping is *profitable* and start tapping everything. |
| 6 | **Every minor unlock is a punchline** | A tiny stat bump comes wrapped in a flavor line. | Unlock cadence is the heartbeat of an idle game. Putting a joke on each beat turns a number into a moment. |
| 7 | **The 4th wall is a door, not a wall** | The game knows it is a game and tells you so, briefly. | Self-awareness reads as confidence. It only works if it is *short* and never lectures. |
| 8 | **The AFK return screen is a stage** | You were gone; here is what happened. | It is the single moment every session begins with. A good welcome-back is a free laugh, delivered to a captive audience, with loot attached. |

**The recipe in one line:** *Treat trivial things with total seriousness and serious things with total contempt, in under 12 words.*

### 1.2 Where Idleon trips over its own feet on a phone
We love the wit. We do not love the plumbing. Idleon's friction, stated plainly:

- **Text walls.** Jokes need breath. A joke buried in a 6-line paragraph is a tax form.
- **Menu sprawl.** Roughly 47 cluttered sub-menus (conservatively; nobody has finished counting). On a 390-wide screen every menu is a hallway you have to learn.
- **Mandatory tedious active chores.** Idle games are supposed to be about *not* doing things. Being forced to babysit systems defeats the genre's own premise.
- **Inventory and storage babysitting.** "Your bag is full" is the least charming sentence in gaming. It is a to-do list pretending to be a game.
- **Desktop-shaped UI.** Tiny tap targets, hover-dependent info, and multi-step flows that assume a mouse.
- **Spreadsheet gating.** Progress that depends on reading a community wiki is the game admitting it forgot to explain itself.

### 1.3 Our rule: keep 100% of the wit, cut 100% of the friction

| Idleon friction | Our fix |
|---|---|
| Text walls | **12-word rule** for any in-game line. Two lines is a *story*. Three is a bug. |
| Menu sprawl | **Five-tab bottom bar. Nothing is deeper than 2 taps.** One menu named "Stuff" beats forty named after nouns. |
| Tedious chores | **Zero mandatory active chores.** Active play only ever *boosts*; idling always *progresses*. |
| Inventory babysitting | **Auto-stash.** Bags never block loot. Overflow becomes *Dust* (currency), with a joke about it. |
| Desktop UI | **One-thumb zone design.** All primary actions in the lower 40% of the screen. Minimum 48×48 px tap targets. |
| Wiki dependence | **Every gate tells you its key.** "Needs 3 Soggy Boots. Try the Swamp." In the tooltip. |

---

## 2. Tone, Naming & Progression Fantasy

### 2.1 Voice Bible (one paragraph)
We sound like a **tired, brilliant clerk narrating a heroic epic they were assigned to file**. Heroes are competent and slightly ridiculous. Monsters are somebody's problem. The game is on your side but will not pretend the situation is dignified. We are *dry*, never *mean to the player*. We punch at fantasy tropes, bureaucracy, and the nature of grinding, never at the person grinding.

**Do:** specifics ("a slightly damp sock"), understatement, one adjective doing all the work, a callback every so often.
**Don't:** meme references, "lol random", exclamation spam, jokes that need the previous sentence, anything over two lines.

### 2.2 Three Titles + Taglines

**A) Gold Star Heroes** *(⭐ TOP PICK)*
> *"Saving the world, pending approval."*

Pitch: Works as a title *and* a joke: heroes who are constantly being graded for a job that barely exists. It's short, it reads clean at app-icon size, it implies a cute rating system (stars!) that doubles as our prestige/progression currency, and it's instantly legible as "friendly, funny, not edgy." The icon is a wobbly hand-drawn gold star stuck on a sword. Gives us a free progression metaphor: *earn stars, get promoted, regret promotion.*

**B) Mildly Heroic**
> *"Nobody asked. They showed up anyway."*

Pitch: The humblest title in the genre, which is its charm. Perfect for a squad of lovable idiots. Slightly weaker as a progression hook, but the best pure *voice* statement. A strong backup, and a great in-game achievement name.

**C) Idle Hands, Heroic Hearts** *(working title: "Idle Hands")*
> *"Your heroes work. You nap. Everybody wins."*

Pitch: Most explicit about the genre, so it's the best for store search. Tagline sells the core promise: *you are the manager who goes to lunch.* Weaker on distinctiveness; a lot of idle games would happily steal this one.

**Why Gold Star Heroes wins:** best icon, best metaphor for progression, best tone signal in two words, and it generates jokes on its own (*"You received a Gold Star. It's just a sticker. It's a good sticker."*).

### 2.3 Progression Fantasy
**You are the "Guild Manager" of a hopelessly underqualified adventuring guild, and the guild's accountant is a ghost.** Your four heroes fight *and* do side-jobs (chopping, fishing, brewing, mining). You start in a leaky shack called **The Guildish Hall**. Over time it becomes a slightly less leaky mansion. The fantasy is *competence by accident*: nobody planned this, and yet the numbers go up.

**Core loop (thumb-sized):**
1. **Tap a hero** to hand them a job (fight a zone *or* gather a resource). One tap, one confirm.
2. **Close the app.** They work. Combat and skilling both continue offline.
3. **Return.** A welcome-back card pays out loot + a joke. One tap: **Collect All.**
4. **Spend.** One-tap upgrades, one-tap promotions, one-tap "do the sensible thing" button.

**Active-play bonus (never mandatory):** a big friendly **"Rally!"** button that, every few minutes, you can mash for a 30-second hero boost. Skip it and you lose nothing but bragging rights.

### 2.4 The Four Heroes (combat + skilling double duty)

Every hero has a **combat job** and a **side-hustle skill**, because the dual life is the joke. Each also has a **thumb verb**, their one signature tap-interaction, so the roster feels physical rather than tabular.

---

#### 🪓 Hero 1: **Brunhilde "Bru" Stumpwell, the Lumberjack-Warrior**
- **Personality:** Aggressively cheerful. Treats every problem as a tree. Has named all of her axes and is *very* clear on who the favorites are.
- **Combat fantasy:** Frontline tank. Big, slow, satisfying hits.
- **Skilling fantasy:** **Woodcutting.** Her logs fuel the guild's building upgrades.
- **Thumb verb:** *Long-press to wind up a Mega Swing*, release to unleash. (Optional flourish. Auto-swings without it.)
- **Promotion paths (pick one at Lv. 20; respec is cheap, because we are not monsters):**
  1. **Timberlord** *(Tank / Wood Master)*: Gets a bonus the more *trees she has personally wronged*. Blocks damage by standing there loudly. Hook: *"Hasn't lost an argument to a tree since the incident."*
  2. **Pun-isher** *(Damage / Crit)*: Every critical hit is accompanied by an on-screen pun in a comically large font. The pun *is* the damage bonus. Hook: *"Her axe does the talking. Her mouth does the groaning."*

---

#### 🏹 Hero 2: **Pip Quillfeather, the Angler-Archer**
- **Personality:** Chill to the point of concerning. Speaks only in fishing metaphors, none of which are correct.
- **Combat fantasy:** Ranged DPS. Shoots from the back, fishes from anywhere, complains about nothing.
- **Skilling fantasy:** **Fishing.** Catches ingredients and *occasionally* a very upset boot.
- **Thumb verb:** *Flick upward* to cast. A flick-and-forget fishing mini-reaction that auto-plays if ignored.
- **Promotion paths:**
  1. **Baitmaster** *(Debuff / Utility)*: Throws lures that make enemies *want* to be hit. Hook: *"Enemies are not attracted to her. They're attracted to the worm."*
  2. **Sharpshooter Gill** *(Burst DPS)*: Fires arrows that, upon impact, are also somehow fish. Hook: *"Please do not ask what the fish are doing there."*

---

#### 🧪 Hero 3: **Mortimer "Murt" Fizzlewick, the Alchemist-Mage**
- **Personality:** Anxious genius. Apologizes to potions. Has been 'about to publish' for eleven years.
- **Combat fantasy:** Area-of-effect caster. Big splashy spells, small nervous voice.
- **Skilling fantasy:** **Alchemy.** Brews potions that buff the whole squad. Some work.
- **Thumb verb:** *Shake the phone / tap the cauldron* to stir. Optional. Stirring adds a small bonus and a satisfying bloop.
- **Promotion paths:**
  1. **Archmixologist** *(Buffer / Support)*: Turns every potion into a cocktail with a *worse* name and a *better* effect. Hook: *"The 'Cobalt Regret' is surprisingly nutritious."*
  2. **Kaboomancer** *(AoE Nuker)*: Specializes in volatile reagents and unlabeled jars. Hook: *"Has been asked to leave four universities, three of them in flames."*

---

#### ⛏️ Hero 4: **Sly "Pocket" McGraw, the Miner-Rogue**
- **Personality:** Charming, shifty, and always slightly more prepared than you'd like. Calls everyone "boss" including enemies.
- **Combat fantasy:** Fast dual-wield crits and dodge. Hits things where it counts, then apologizes sarcastically.
- **Skilling fantasy:** **Mining.** Finds ore, gems, and things that "fell off a cart".
- **Thumb verb:** *Tap the sparkling rock* to snag a bonus gem before it despawns. Strictly optional; a nice dopamine pinch.
- **Promotion paths:**
  1. **Gem Goblin** *(Loot / Economy)*: More drops, more gold, increased suspicion. Hook: *"Technically legal in three kingdoms."*
  2. **Shadow Accountant** *(Crit / Assassin)*: Backstabs enemies with *paperwork* before the dagger. Hook: *"Audit-lethal."*

---

#### 👥 How the squad interacts (four hearts, zero spreadsheets)
Running the squad should feel like **herding lovable idiots**, not balancing four columns.
- **Banter Bubbles.** When two heroes work in the same zone, they trade a one-line quip in a speech bubble (max 12 words each). Tap the bubble to dismiss it *or* collect a tiny bonus. Reading is rewarded, never required.
- **Pair Bonuses ("Buddy Perks").** Specific pairs unlock a named perk when assigned together: *Bru + Murt = "Fire Hazard Appreciation" (+burn damage)*; *Pip + Pocket = "Dubious Catch" (+rare loot)*.
- **Friction as comedy, not penalty.** Heroes have **moods** shown as one emoji. Mood changes the *flavor text* and gives small bonuses; it never locks you out of anything.
- **Assignment is a card swipe.** Four hero cards in a horizontal swipe. Swipe to a hero, tap a job. Done.
- **The Guild Ghost (accountant).** A floating ghost named **Ledgerton** summarizes squad performance in a single sentence on the home screen. He is the voice of the "numbers" so the UI doesn't have to be.

### 2.5 Cheeky Town NPCs (and their one-or-two-line quests)

Hard rule: **each quest beat is 1–2 lines. Max 12 words per line.** Rewards are shown as icons, not paragraphs.

#### 👻 Ledgerton, the Guild Accountant *(the ghost)*
Dead, still working, mildly bitter. Hands out *economy milestones*.
> **"Earn 500 gold."**
> *"Do it for me. I can't hold a pen. Or gold. Or anything."*
> **Reward:** 🪙 Wallet upgrade. **On complete:** *"I feel something. Possibly joy. Possibly indigestion."*

#### 🧙 Madame Grizelda Moss, the Fortune Teller
Her predictions are always wildly specific and *never* about you. Hands out *exploration milestones.*
> **"Defeat 20 Bored Beans."**
> *"I foresee beans. Many beans. Your involvement is... advisable."*
> **Reward:** 🗺️ New Zone: The Soggy Meadow. **On complete:** *"I was right. I'm always right. It's exhausting."*

#### 🥖 Barnaby Crumb, the Baker Who Is Out of Everything
Runs a bakery with no ingredients. Hands out *skilling milestones.*
> **"Bring me 10 Wheat Bundles."**
> *"For bread. Definitely bread. Don't look in the back."*
> **Reward:** 🍞 +10% AFK gains for an hour. **On complete:** *"Bread! ...Mostly bread."*

#### 🐓 Sir Clucksworth the Third, Retired Knight (Chicken)
A chicken in armor who insists he is "the real hero here." Hands out *combat milestones.*
> **"Defeat 50 monsters without a nap."**
> *"Valor, my boy! Also, there are grubs. Bring valor. And grubs."*
> **Reward:** ⚔️ Weapon Slot Unlocked. **On complete:** *"Magnificent. Peck-tacular. I'll see myself out. Of the coop."*

#### 🧳 Dennis, the Suspicious Stowaway *(a nod to Idleon's Picnic Stowaway energy)*
Appeared in the guild shed one day. Nobody has questioned it. Hands out *secret/odd-job milestones.*
> **"Find me a hat."**
> *"Not for any reason. Don't ask about the reason."*
> **Reward:** 🎩 Mystery Chest. **On complete:** *"Perfect. Now I'm not Dennis. I'm… Dennis in a hat."*

### 2.6 Sample Copy Showcase (ready to steal)

#### 🐾 Monster Names + Monster Card Flavor (10)
*Short enough for a card footer. Formatted as: **Name** — flavor.*

1. **Bored Bean** — *"Has seen things. Mostly the inside of a can."*
2. **Disgruntled Gnome** — *"Will unionize at the first sign of overtime."*
3. **Soggy Sock Golem** — *"Smells like regret. And feet. Mostly feet."*
4. **Passive-Aggressive Cactus** — *"'No, it's fine.' It is not fine."*
5. **Lawn Chair Mimic** — *"Folds when threatened. Also when not threatened."*
6. **Mildly Haunted Mop** — *"Cleans only when you aren't looking. Badly."*
7. **Tax Season Wraith** — *"Appears annually. Drains your will. Asks for receipts."*
8. **Cabbage Knight** — *"Led a revolution. Was immediately outvoted by the salad."*
9. **Overdue Library Book Drake** — *"Breathes fire. Also, fines."*
10. **Moldy Sandwich Sentinel** — *"Guards the fridge. Won't say what's inside it."*

#### 🎒 Loot Drops / Gear Descriptions (10)
*Each fits a phone tooltip: name + one line. Stat icons are separate.*

1. **Slightly Damp Sword** — *"Still sharp. Just emotionally soggy."*
2. **Helm of Moderate Confidence** — *"+3 Defense. +40% 'I've got this.'"*
3. **Boots of Mild Urgency** — *"You're not late. You're just *aware* of time."*
4. **Ring of Plausible Deniability** — *"It wasn't you. Probably."*
5. **Cursed Spatula** — *"Does nothing. Whispers a lot."*
6. **Bucket of Questionable Water** — *"Cures thirst. Introduces other problems."*
7. **Leather Armor (Pre-Loved)** — *"Previous owner: 'Unavailable.'"*
8. **Wand of Technically Fire** — *"It's a lighter. It's always been a lighter."*
9. **Cape of Dramatic Entrances** — *"Flutters on command. Even indoors. Especially indoors."*
10. **Amulet of Passable Luck** — *"+1 Luck. Roughly. Don't audit it."*

#### 💤 "Welcome Back from AFK!" Quips (12)
*One headline + one payoff line. Loot icons sit underneath; one big **Collect All** button.*

**Short break (≈5 minutes)**
1. *"Back already? Your heroes just sat down."* → *"You earned: 🪙 12 gold and a little bit of guilt."*
2. *"Quick one! We barely noticed you left."* → *"Bru chopped a tree. Pip caught a boot. Normal Tuesday."*
3. *"Five minutes. Nobody died. A small win."* → *"Murt only exploded twice."*

**Overnight sleep (≈8 hours)**
4. *"Good morning! The heroes worked all night. Unpaid."* → *"They'd like it noted. Ledgerton's noted it."*
5. *"You slept. They didn't. Rude, honestly."* → *"Loot: 🪙 1,842, 🪵 96 logs, and one (1) mystery stain."*
6. *"Rise and shine! The beans have been defeated."* → *"They were bored anyway. It was a mercy."*
7. *"While you dreamed, Pocket 'found' some gems."* → *"We're not asking where. You shouldn't either."*

**Long absence (≈3 days)**
8. *"THREE DAYS?! We filed a missing-person report."* → *"On you. For the heroes' morale."*
9. *"The guild thought you'd retired. A cake was made."* → *"It was eaten. Sorry. There's a lot of gold, though."*
10. *"Welcome back, stranger. Ledgerton has questions."* → *"Mostly 'where.' And 'why.' And 'also, taxes.'"*
11. *"72 hours. Bru built a second shed. Unprompted."* → *"It's mostly a tree. She's very proud."*
12. *"You've been gone so long Dennis got a promotion."* → *"He's now Senior Stowaway. Nobody knows what that means."*

---

## 3. The "Is It Actually Fun?" Ruthless Checklist (8-Point Rubric)

**How to score:** Each point is **0 / 1 / 2** (0 = fails the pass bar, 1 = meets the pass bar, 2 = beats it with confidence).
- A pitch needs **≥ 12 / 16** to advance **and** zero **Instant-Reject** triggers.
- Any **Instant-Reject Red Flag** = automatic fail on that point and the pitch goes back for a redo, regardless of total.
- All checks are done **mentally on a 390×844 portrait screen, one thumb, bottom 40% reachable.**

---

### ✅ 1. The 3-Second Grin
| | |
|---|---|
| **Pass Bar** | Any new player reads one name/tooltip within 3 seconds and either smiles or exhales through the nose. Funniest lines are ≤ 12 words. |
| **🚩 Instant-Reject** | A joke requiring context, a previous sentence, or a meme reference. "Random" mistaken for funny. |
| **📱 Phone Check** | The line fits on **one screen width in ≤ 2 lines at 16 px** without scrolling or truncation. |

### ✅ 2. One-Thumb Rule
| | |
|---|---|
| **Pass Bar** | Every core action reachable with one thumb in the lower 40% of the screen. Tap targets ≥ 48×48 px. |
| **🚩 Instant-Reject** | Any primary action in the top corners, requires two hands, or needs a pinch/drag precision. |
| **📱 Phone Check** | Hold the phone one-handed, thumb never leaves the bottom arc. Nothing important needs a stretch or a "reach". |

### ✅ 3. Zero Mandatory Chores
| | |
|---|---|
| **Pass Bar** | A player who only opens the app twice a day still progresses meaningfully. Active play *boosts*; idling *progresses*. |
| **🚩 Instant-Reject** | A mechanic that blocks progression until the player manually does a repetitive task (feeding, babysitting timers, sorting). |
| **📱 Phone Check** | The full "daily session" completes in **≤ 60 seconds** of taps without feeling skipped. |

### ✅ 4. Zero Inventory Babysitting
| | |
|---|---|
| **Pass Bar** | Loot never blocks the player. Auto-stash, auto-convert overflow to a joke currency. No "bag full" gates. |
| **🚩 Instant-Reject** | Any "inventory full" popup, manual sorting requirement, or storage-slot puzzle. |
| **📱 Phone Check** | The player **never opens a bag screen to continue playing**. Bag is a browsing feature, not a chore. |

### ✅ 5. Two-Tap Depth Limit
| | |
|---|---|
| **Pass Bar** | Any feature is reachable in **≤ 2 taps from Home**. Bottom nav has **≤ 5 tabs**. Menus are flat. |
| **🚩 Instant-Reject** | A submenu nested 3+ deep, a tab bar with "More…" as a junk drawer, or any screen needing a tutorial to find. |
| **📱 Phone Check** | Cold-start test: a new tester finds "upgrade a hero" with **no help in ≤ 10 seconds**. |

### ✅ 6. Numbers Go Up, Visibly and Joyfully
| | |
|---|---|
| **Pass Bar** | Every upgrade has an immediate, visible, *juicy* feedback (pop, number burst, sound cue, joke). A "next goal" is always in sight and ≤ 5 minutes away early on. |
| **🚩 Instant-Reject** | Hidden multipliers, formulas needing a wiki, or silent stat changes. Early game goals that take >10 min with nothing to look at. |
| **📱 Phone Check** | The next milestone sits in a **sticky goal bar** that fits in one line at the top of Home and never needs scrolling. |

### ✅ 7. Characters, Not Columns
| | |
|---|---|
| **Pass Bar** | Each hero is distinguishable by silhouette, voice, and **one thumb-verb** within 10 seconds. Squad management feels like herding personalities. Squad interactions (banter, buddy perks) exist and are skippable. |
| **🚩 Instant-Reject** | Heroes who differ only by stat sheets or palette swaps. Roster screens that look like a table. Needing a calculator to assign a job. |
| **📱 Phone Check** | The roster is **a horizontal swipe of cards** with a face, one-line mood and one big button, no tables. |

### ✅ 8. The Welcome-Back Is a Reward, Not a Report
| | |
|---|---|
| **Pass Bar** | Return screen is **one card**: a joke headline, an icon-based loot summary, and **one giant "Collect All" button** in the thumb zone. Scales its quip by absence length (5 min / 8 hr / 3 days). |
| **🚩 Instant-Reject** | A multi-page return report, a wall of numbers, a mandatory confirmation per item, or a generic "You were away for X time." |
| **📱 Phone Check** | From app-open to loot collected = **exactly one tap**, with the joke readable in **< 4 seconds**. |

---

### Round 2 Scoreboard (copy this block into each critique)
~~~
PITCH: ________________   CRITIC: ________________
 1. 3-Second Grin             [0 1 2]  🚩?
 2. One-Thumb Rule            [0 1 2]  🚩?
 3. Zero Mandatory Chores     [0 1 2]  🚩?
 4. Zero Inventory Babysit    [0 1 2]  🚩?
 5. Two-Tap Depth Limit       [0 1 2]  🚩?
 6. Numbers Go Up, Joyfully   [0 1 2]  🚩?
 7. Characters, Not Columns   [0 1 2]  🚩?
 8. Welcome-Back Is a Reward  [0 1 2]  🚩?
 TOTAL: __ / 16     VERDICT: ADVANCE / REDO
~~~

---

## Appendix: House Style Cheat Sheet
- **12-word cap** on any tooltip, quest line, or banter bubble.
- **Max 2 lines** of text per beat. Three lines = a cutscene. We do not do cutscenes.
- **One adjective, one noun, one sad truth.** (*"Slightly Damp Sword."*)
- **Name the object, not the feeling.** Specifics beat "wacky."
- **Joke first, number second.** The player reads the joke, *then* sees the stat.
- **Never lecture, never nag.** The game can be smug about trees. It cannot be smug about *you*.
