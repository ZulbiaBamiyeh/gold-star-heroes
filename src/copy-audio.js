/* Gold Star Heroes — copy-audio.js
 * Dialogue & Comedy Writer deliverable.
 * Attaches window.GSH.Copy (every UI string <= 12 words) and window.GSH.Audio
 * (zero-asset chiptune Web Audio synth). Plain browser IIFE, no import/export.
 */
(function () {
  'use strict';
  var root = (typeof window !== 'undefined') ? window : (typeof globalThis !== 'undefined' ? globalThis : this);
  root.GSH = root.GSH || {};

  /* ======================================================================
   * PART A — COPY
   * ====================================================================== */
  var heroBios = {
    bru: "Bru Stumpwell. Chops trees, then apologises to them. Mostly.",
    pip: "Pip Quillfeather. Fishes with arrows. Nothing dignified has been caught.",
    murt: "Murt Fizzlewick. Brews potions. Labels none. Everyone's very brave about it.",
    pocket: "Pocket McGraw. Mines rocks, pockets everything. Calls it 'recovering assets'."
  };

  var promotionLines = {
    timberlord: "Timberlord: owns every tree. Paperwork pending since forever.",
    punisher: "Pun-isher: every swing lands with a groan. Critics wince.",
    baitmaster: "Baitmaster: fish queue politely now. Worms demand hazard pay.",
    sharpshooter: "Sharpshooter Gill: never misses. Still can't spell 'trout'.",
    archmixologist: "Archmixologist: shaken, stirred, occasionally ignited. Garnish included.",
    kaboomancer: "Kaboomancer: solves every problem with a slightly bigger kaboom.",
    gem_goblin: "Gem Goblin: shiny things go in. Shiny things never leave.",
    shadow_acct: "Shadow Accountant: backstabs first, itemises the damage after."
  };

  var monsterQuips = {
    bored_bean: "Bored Bean sighs. Fighting you was on its to-do list.",
    sporesprout: "Sporesprout sneezes. Everyone nearby feels vaguely judged.",
    gelly_bean: "Gelly Bean wobbles menacingly. Menace not included.",
    sir_ribbiton: "Sir Ribbiton demands a duel. Then demands a lily pad.",
    passive_cactus: "Passive-Aggressive Cactus: \"No, no, hit me. I'm fine.\"",
    pinchy_pot: "Pinchy Pot snaps once. Then apologises. Then snaps again.",
    sock_golem: "Soggy Sock Golem squelches closer. Everyone loses a matching one.",
    king_tuttut: "King Tut-Tut disapproves of your tomb etiquette. Loudly.",
    puff_ram: "Puff-Ram bleats. It's very soft. Violence feels rude.",
    tax_wraith: "Tax Season Wraith wails about unfiled forms. Hearts sink.",
    ticktock_owl: "Tick-Tock Owl hoots at precisely 3:07. Always.",
    nebula_jelly: "Grand Nebula Jelly glows smugly. Space is its landlord."
  };

  var cardFlavor = {
    bored_bean: "\"Fights only because the couch was taken.\"",
    sporesprout: "\"Smells like a basement that learned to dream.\"",
    gelly_bean: "\"Jiggles when nervous. Always nervous.\"",
    sir_ribbiton: "\"Ruler of the lily pads. Fears frogs-legs jokes.\"",
    passive_cactus: "\"Hugs available. Hugs not recommended.\"",
    pinchy_pot: "\"Cooks nothing. Pinches everything. Deeply misunderstood.\"",
    sock_golem: "\"The other one is in the dryer. Always.\"",
    king_tuttut: "\"Ruled Egypt-ish for a mild and forgettable decade.\"",
    puff_ram: "\"One hundred percent fluff. Zero percent apology.\"",
    tax_wraith: "\"Died owing. Haunts accordingly.\"",
    ticktock_owl: "\"Always on time. Never says what for.\"",
    nebula_jelly: "\"Has seen the cosmos. Still hates Mondays.\""
  };

  var gearTooltips = {
    weapon_0: "Pointy Stick: technically a weapon. Technically.",
    weapon_1: "Tin Whacker: shiny, dented, and surprisingly rude.",
    weapon_2: "Bronze Bonker: bonks with real conviction. Mild ringing included.",
    weapon_3: "Moonsteel Blade: sharp enough to slice awkward silences.",
    weapon_4: "Gold Star Edge: legendary. Please don't use it on sandwiches.",
    hat_0: "Soggy Cap: smells like adventure and last Tuesday.",
    hat_1: "Tin Pot Helm: keeps rain out, keeps dignity out too.",
    hat_2: "Bronze Bucket: fashionable if you squint very hard.",
    hat_3: "Moon Crown: makes shadows look slightly more impressed.",
    hat_4: "Gold Star Halo: floats. Mostly judges. Excellent for photos.",
    armor_0: "Burlap Tunic: itchy, breathable, historically accurate.",
    armor_1: "Tin Tunic: clanks louder than your hero's confidence.",
    armor_2: "Bronze Vest: stops arrows. Also stops hugging.",
    armor_3: "Moonweave Mail: light as a sigh, tough as a grudge.",
    armor_4: "Gold Star Plate: so shiny, monsters squint and miss.",
    tool_0: "Rusty Gadget: does three jobs badly. Versatile!",
    tool_1: "Tin Toolkit: chops, digs, fishes. Mostly just rattles.",
    tool_2: "Bronze Multi-Tool: Swiss Army Knife's slightly smug cousin.",
    tool_3: "Moonsteel Toolset: twice as fast, thrice as smug.",
    tool_4: "Gold Star Toolbelt: fixes everything except morale. Unionised."
  };

  /* NPC quests: auto-tracked milestones. IDs are q_<npc>_<n>. */
  var npcs = {
    ledgerton: { id: 'ledgerton', name: 'Ledgerton', title: 'Ghost Accountant', greeting: "Ah, a customer. How terribly alive of you." },
    clucksworth: { id: 'clucksworth', name: 'Sir Clucksworth', title: 'Retired Knight (Chicken)', greeting: "Bawk! I mean: halt, citizen. Bawk." },
    bramble: { id: 'bramble', name: 'Forge-Granny Bramble', title: 'Anvil Enthusiast', greeting: "Sit, dearie. Mind the sparks. And the knitting." },
    ooze: { id: 'ooze', name: 'Prof. Ooze', title: 'Unlicensed Alchemist', greeting: "Welcome! Please sign this waiver. Or don't. Fumes." },
    pebble: { id: 'pebble', name: 'Mayor Pebble', title: 'Actual Rock, Elected', greeting: "I'm the mayor. Stop laughing. It's legally binding." }
  };

  var npcQuests = {
    q_ledgerton_1: { npc: 'ledgerton', npcName: 'Ledgerton', title: "Audit the Beans",
      line: "Defeat 25 Bored Beans. Morale metrics are tragically low.",
      toast: "Audit complete. Beans: bored. Ledgerton: thrilled." },
    q_ledgerton_2: { npc: 'ledgerton', npcName: 'Ledgerton', title: "Gold Rush Hour",
      line: "Earn 500 gold. I'd like to see it. Briefly.",
      toast: "Gold counted twice. Both times, impressive." },
    q_ledgerton_3: { npc: 'ledgerton', npcName: 'Ledgerton', title: "Taxing Prospects",
      line: "Defeat a Tax Season Wraith. Colleague. Awkward. Do it.",
      toast: "Wraith filed under 'Resolved'. Ledgerton feels weirdly seen." },
    q_clucksworth_1: { npc: 'clucksworth', npcName: 'Sir Clucksworth', title: "Poultry in Motion",
      line: "Chop 40 logs. My coop needs a moat. Don't ask.",
      toast: "Coop fortified. The moat is dry. Bawk-solutely perfect." },
    q_clucksworth_2: { npc: 'clucksworth', npcName: 'Sir Clucksworth', title: "Frog Diplomacy",
      line: "Defeat Sir Ribbiton. Settle our centuries-old pond disagreement.",
      toast: "Knight's honour restored. Pond rights remain disputed." },
    q_bramble_1: { npc: 'bramble', npcName: 'Forge-Granny Bramble', title: "Hot Metal, Cold Tea",
      line: "Mine 30 ore. I'm knitting a shield. Don't ask.",
      toast: "Ore received. Tea gone cold. Anvil still hungry." },
    q_bramble_2: { npc: 'bramble', npcName: 'Forge-Granny Bramble', title: "First Forge Fumble",
      line: "Craft your first gear. I'll pretend I'm not proud.",
      toast: "Looks sturdy! Mostly. Granny cried. It was soot." },
    q_bramble_3: { npc: 'bramble', npcName: 'Forge-Granny Bramble', title: "Gear Up, Buttercup",
      line: "Craft a tier 3 piece. Impress me or I'll knit.",
      toast: "Impressive! Granny's knitting remains suspended. For now." },
    q_ooze_1: { npc: 'ooze', npcName: 'Prof. Ooze', title: "Catch of the Experiment",
      line: "Catch 30 fish. They're not for eating. Probably.",
      toast: "Fish acquired. Lab smells exactly as expected. Thank you." },
    q_ooze_2: { npc: 'ooze', npcName: 'Prof. Ooze', title: "Bubble, Bubble, Boop",
      line: "Brew a potion. Try not to drink the evidence.",
      toast: "Potion bubbles proudly. Prof. Ooze whispers: \"Beautiful.\"" },
    q_pebble_1: { npc: 'pebble', npcName: 'Mayor Pebble', title: "Roster Rumble",
      line: "Recruit all four heroes. Town budget demands witnesses.",
      toast: "Full squad! Mayor Pebble nods. Rocks nod slowly." },
    q_pebble_2: { npc: 'pebble', npcName: 'Mayor Pebble', title: "Stars in Your Eyes",
      line: "Earn your first Gold Star. Make Stumpkeep proud. Quietly.",
      toast: "A Gold Star! Mayor Pebble leaks a single, gravelly tear." }
  };
  var npcQuestOrder = ['q_ledgerton_1', 'q_ledgerton_2', 'q_ledgerton_3', 'q_clucksworth_1', 'q_clucksworth_2',
    'q_bramble_1', 'q_bramble_2', 'q_bramble_3', 'q_ooze_1', 'q_ooze_2', 'q_pebble_1', 'q_pebble_2'];

  var banterBubbles = {
    bru_pip: [
      "Bru: That fish is looking at me.",
      "Pip: Bru, trees can't be sneaky. Stop hugging.",
      "Bru: I chop. You fish. Balance.",
      "Pip: Did you just apologise to a log?"
    ],
    bru_murt: [
      "Murt: Hold this potion. Don't shake it.",
      "Bru: Why is my axe glowing?",
      "Murt: Perfectly normal. Mostly. Don't lick it.",
      "Bru: Murt, my eyebrows are missing again."
    ],
    bru_pocket: [
      "Pocket: Nice axe. Mine now. Joking. Probably.",
      "Bru: Pocket, why are my pockets lighter?",
      "Pocket: Coincidence. Also, nice boots.",
      "Bru: We share a wallet now. Forever."
    ],
    pip_murt: [
      "Pip: Murt, that potion just winked at me.",
      "Murt: Drink it. Science needs volunteers.",
      "Pip: My arrow is purple. Why?",
      "Murt: Side effect. Possibly a feature."
    ],
    pip_pocket: [
      "Pocket: That fish is shiny. Gimme.",
      "Pip: Pocket, you can't pocket a lake.",
      "Pocket: Watch me. Lake's mine by Tuesday.",
      "Pip: Why's my quiver lighter again?"
    ],
    murt_pocket: [
      "Pocket: Murt, that gem is totally edible.",
      "Murt: Pocket, stop licking the lab equipment.",
      "Pocket: I'm just appraising it. With tongue.",
      "Murt: Add 'tongue' to the waiver."
    ]
  };

  var afkQuips = {
    short: [
      "Quick break! Ledgerton claims it was just a nap.",
      "Back already? The beans barely noticed you left.",
      "Short trip. Plenty gold. Mild sandwich theft.",
      "Welcome back! Nothing exploded. That's a personal best.",
      "Five minutes away. The heroes held a tiny parade.",
      "You blinked. Loot happened. Don't ask how."
    ],
    medium: [
      "Welcome back! Ledgerton has questions. Mostly about taxes.",
      "The heroes worked while you snoozed. Unpaid, they'd like noted.",
      "Hours passed. Pip caught a boot. Murt named it Gerald.",
      "Loot collected. Dignity? Still missing. Search continues.",
      "Bru chopped the same tree twice. It's fine.",
      "Pocket brought snacks. Don't ask where from."
    ],
    long: [
      "Welcome back! Ledgerton filed a missing-person report. On you.",
      "Half a day away. The heroes wrote you a strongly worded song.",
      "Stumpkeep threw you a surprise party. You missed it. Cake remains.",
      "Mayor Pebble aged zero days. Rocks are annoyingly good at that.",
      "Twelve hours! The beans formed a union. Demands: naps.",
      "Your squad worked overtime. Pocket calls it 'creative accounting'."
    ]
  };

  /* ---- helpers ---- */
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function nonEmpty(s, fb) { return (typeof s === 'string' && s.length) ? s : fb; }
  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }

  function getHeroBio(id) { return has(heroBios, id) ? heroBios[id] : "A hero of questionable qualifications. Hired anyway."; }
  function getPromotionLine(id) { return has(promotionLines, id) ? promotionLines[id] : "A brand-new title. Still no dental plan."; }
  function getMonsterQuip(id) { return has(monsterQuips, id) ? monsterQuips[id] : "A monster appears. It seems mildly inconvenienced."; }
  function getCardFlavor(id) { return has(cardFlavor, id) ? cardFlavor[id] : "\"A mystery creature. Probably judging you.\""; }
  function getGearTooltip(slotOrKey, tier) {
    var key = (tier === undefined || tier === null) ? slotOrKey : (slotOrKey + '_' + tier);
    return has(gearTooltips, key) ? gearTooltips[key] : "Gear. It exists. It's mostly decorative.";
  }
  function getNpcQuest(id) {
    var q = has(npcQuests, id) ? npcQuests[id] : null;
    if (q) return q;
    return { npc: 'mayor', npcName: 'Mayor Pebble', title: "Mystery Errand",
      line: "Do something heroic. I'll file the paperwork.", toast: "Quest complete. The mayor looks mildly impressed." };
  }
  function getNpcQuestsFor(npcId) {
    var out = [];
    for (var i = 0; i < npcQuestOrder.length; i++) {
      var q = npcQuests[npcQuestOrder[i]];
      if (q.npc === npcId) out.push({ id: npcQuestOrder[i], quest: q });
    }
    return out;
  }
  function getNpc(id) { return has(npcs, id) ? npcs[id] : { id: id, name: 'Townsfolk', title: 'Local', greeting: "Hello. Please don't ask about the soup." }; }
  function pairKey(a, b) {
    if (b === undefined) return a;
    var order = ['bru', 'pip', 'murt', 'pocket'];
    var ia = order.indexOf(a), ib = order.indexOf(b);
    if (ia < 0 || ib < 0) return a + '_' + b;
    return ia < ib ? (a + '_' + b) : (b + '_' + a);
  }
  function getBanter(a, b) {
    var arr = banterBubbles[pairKey(a, b)];
    if (!arr || !arr.length) return "Heroes bicker. Gently. With feeling.";
    return pick(arr);
  }
  function getAfkQuip(secondsOrBracket) {
    var br = secondsOrBracket;
    if (typeof br === 'number') br = br < 3600 ? 'short' : (br < 6 * 3600 ? 'medium' : 'long');
    var arr = afkQuips[br] || afkQuips.medium;
    return nonEmpty(pick(arr), "Welcome back! Loot happened. Details unclear.");
  }

  root.GSH.Copy = {
    heroBios: heroBios,
    promotionLines: promotionLines,
    monsterQuips: monsterQuips,
    cardFlavor: cardFlavor,
    gearTooltips: gearTooltips,
    npcs: npcs,
    npcQuests: npcQuests,
    npcQuestOrder: npcQuestOrder,
    banterBubbles: banterBubbles,
    afkQuips: afkQuips,
    getHeroBio: getHeroBio,
    getPromotionLine: getPromotionLine,
    getMonsterQuip: getMonsterQuip,
    getCardFlavor: getCardFlavor,
    getGearTooltip: getGearTooltip,
    getNpc: getNpc,
    getNpcQuest: getNpcQuest,
    getNpcQuestsFor: getNpcQuestsFor,
    getBanter: getBanter,
    getAfkQuip: getAfkQuip
  };

  /* ======================================================================
   * PART B — AUDIO (zero-asset chiptune synth)
   * ====================================================================== */
  var Ctor = null, ctx = null, master = null, limiter = null, noiseBuf = null;
  var muted = false, ready = false;
  var voices = [];            // end-times (ctx seconds) of live voices
  var lastPlayed = {};        // sfx -> wall-clock ms
  var MAX_VOICES = 20;
  var SOFT_VOICES = 12;       // low-priority sfx are skipped beyond this
  var MASTER_VOL = 0.5;

  var COOLDOWN = { hit: 55, crit: 110, chop: 80, mine: 80, fish: 130, loot: 55, levelup: 500, craft: 220,
    quest: 500, boss: 900, rally: 140, fever: 700, star: 350, click: 40, afk: 700 };
  var LOW_PRIORITY = { hit: 1, chop: 1, mine: 1, fish: 1, loot: 1, click: 1, rally: 1, crit: 1 };
  var JITTER = { hit: 1, chop: 1, mine: 1, fish: 1, loot: 1 };

  function wallNow() { return (typeof Date !== 'undefined') ? Date.now() : 0; }

  function pruneVoices() {
    var t = ctx.currentTime || 0, out = [];
    for (var i = 0; i < voices.length; i++) if (voices[i] > t) out.push(voices[i]);
    voices = out;
  }

  function tone(type, f0, t0, dur, vol, f1, filt) {
    var o = ctx.createOscillator(), g = ctx.createGain(), node = o;
    o.type = type;
    o.frequency.setValueAtTime(f0, t0);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t0 + dur);
    if (filt) {
      var f = ctx.createBiquadFilter();
      f.type = filt.type; f.frequency.value = filt.freq;
      if (filt.q) f.Q.value = filt.q;
      o.connect(f); f.connect(g);
    } else { o.connect(g); }
    var peak = Math.max(0.0002, vol);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(peak, t0 + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    g.connect(master);
    o.start(t0);
    o.stop(t0 + dur + 0.03);
    voices.push(t0 + dur + 0.03);
    return node;
  }

  function noise(t0, dur, vol, ftype, fFrom, fTo, q) {
    var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf;
    f.type = ftype;
    f.frequency.setValueAtTime(fFrom, t0);
    if (fTo && fTo !== fFrom) f.frequency.exponentialRampToValueAtTime(Math.max(10, fTo), t0 + dur);
    if (q) f.Q.value = q;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(Math.max(0.0002, vol), t0 + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(f); f.connect(g); g.connect(master);
    s.start(t0, Math.random() * 0.5);
    s.stop(t0 + dur + 0.03);
    voices.push(t0 + dur + 0.03);
  }

  // note frequencies
  var N = { C3: 130.81, D3: 146.83, F3: 174.61, A3: 220, C4: 261.63, D4: 293.66, E4: 329.63, G4: 392, A4: 440,
    C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880, C6: 1046.5, E6: 1318.5, G6: 1568, C7: 2093, E7: 2637,
    D2: 73.42, A2: 110, F2: 87.31 };

  // each recipe: (t, p) where p is pitch multiplier (jitter)
  var RECIPES = {
    hit: function (t, p) {
      tone('square', 220 * p, t, 0.09, 0.22, 90 * p);
      noise(t, 0.06, 0.25, 'highpass', 1800, 900);
    },
    crit: function (t, p) {
      tone('square', 260, t, 0.1, 0.24, 80);
      noise(t, 0.08, 0.3, 'highpass', 2200, 800);
      tone('triangle', N.E6, t + 0.04, 0.09, 0.2);
      tone('triangle', N.C7, t + 0.09, 0.16, 0.2);
    },
    chop: function (t, p) {
      tone('square', 190 * p, t, 0.07, 0.2, 70 * p);
      noise(t, 0.05, 0.28, 'bandpass', 1100 * p, 700, 1.2);
      tone('sine', 120 * p, t, 0.1, 0.22, 60);
    },
    mine: function (t, p) {
      noise(t, 0.04, 0.3, 'highpass', 4200, 3000);
      tone('triangle', 1900 * p, t, 0.1, 0.18, 1250 * p);
      tone('sine', 110 * p, t, 0.09, 0.2, 60);
    },
    fish: function (t, p) {
      noise(t, 0.2, 0.22, 'lowpass', 400 * p, 1800, 0.8);
      tone('sine', 420 * p, t + 0.08, 0.12, 0.2, 900 * p);
      tone('sine', 620 * p, t + 0.16, 0.08, 0.12, 1100 * p);
    },
    loot: function (t, p) {
      tone('triangle', 880 * p, t, 0.07, 0.2);
      tone('triangle', 1320 * p, t + 0.06, 0.09, 0.2);
      tone('sine', 1760 * p, t + 0.11, 0.14, 0.12);
    },
    levelup: function (t) {
      var seq = [N.C5, N.E5, N.G5, N.C6, N.E6], i;
      for (i = 0; i < seq.length; i++) {
        tone('square', seq[i], t + i * 0.09, i === 4 ? 0.5 : 0.11, 0.13);
        tone('triangle', seq[i] / 2, t + i * 0.09, i === 4 ? 0.5 : 0.11, 0.16);
      }
      tone('sine', N.G6, t + 0.45, 0.4, 0.1);
    },
    craft: function (t) {
      noise(t, 0.05, 0.3, 'highpass', 4000, 3000);
      tone('triangle', 1200, t, 0.12, 0.2, 1000);
      noise(t + 0.14, 0.05, 0.3, 'highpass', 4000, 3000);
      tone('triangle', 1500, t + 0.14, 0.14, 0.2, 1200);
      tone('triangle', N.G5, t + 0.3, 0.09, 0.16);
      tone('triangle', N.C6, t + 0.38, 0.22, 0.16);
    },
    quest: function (t) {
      var seq = [N.G4, N.C5, N.E5, N.G5], i;
      for (i = 0; i < seq.length; i++) {
        tone('triangle', seq[i], t + i * 0.1, i === 3 ? 0.55 : 0.12, 0.2);
        tone('square', seq[i] * 1.5, t + i * 0.1, i === 3 ? 0.55 : 0.12, 0.05);
      }
    },
    boss: function (t) {
      var chord = [N.D2, N.A2, N.D3, N.F3], i;
      var filt = { type: 'lowpass', freq: 700, q: 1 };
      for (i = 0; i < chord.length; i++) tone('sawtooth', chord[i], t, 1.0, 0.15, chord[i] * 0.94, filt);
      noise(t, 0.9, 0.2, 'lowpass', 220, 90);
      tone('square', N.A3, t + 0.5, 0.5, 0.06, N.A3 * 0.97, filt);
    },
    rally: function (t) {
      tone('square', N.C5, t, 0.07, 0.14);
      tone('square', N.G5, t + 0.07, 0.12, 0.14);
      noise(t, 0.06, 0.12, 'bandpass', 1500, 2500, 1);
    },
    fever: function (t) {
      var seq = [N.C5, N.D5, N.E5, N.G5, N.A5, N.C6, N.E6, N.G6], i;
      for (i = 0; i < seq.length; i++) tone('square', seq[i], t + i * 0.055, 0.1, 0.11);
      tone('triangle', N.C5 / 2, t, 0.5, 0.16);
      tone('sine', N.C7, t + 0.44, 0.35, 0.1);
    },
    star: function (t) {
      tone('sine', N.G6, t, 0.5, 0.2);
      tone('sine', N.C7, t + 0.08, 0.6, 0.18);
      tone('sine', N.E7, t + 0.16, 0.8, 0.16);
      tone('triangle', N.C6, t, 0.4, 0.1);
    },
    click: function (t) {
      tone('square', 1000, t, 0.03, 0.1, 1400);
    },
    afk: function (t) {
      var seq = [N.C5, N.G5, N.E5, N.C6, N.G5, N.E6], i;
      for (i = 0; i < seq.length; i++) tone('triangle', seq[i], t + i * 0.12, i === 5 ? 0.6 : 0.16, 0.18);
      tone('sine', N.C4, t, 0.7, 0.12);
      tone('sine', N.G6, t + 0.72, 0.5, 0.08);
    }
  };

  function buildNoise() {
    var len = Math.floor(ctx.sampleRate * 0.6) || 1;
    var buf = ctx.createBuffer(1, len, ctx.sampleRate);
    var d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }

  function tryResume() {
    try {
      if (ctx && ctx.state === 'suspended' && typeof ctx.resume === 'function') {
        var r = ctx.resume();
        if (r && typeof r.catch === 'function') r.catch(function () {});
      }
    } catch (e) { /* ignore */ }
  }

  var Audio = {
    init: function () {
      try {
        if (ready) { tryResume(); return true; }
        Ctor = root.AudioContext || root.webkitAudioContext || null;
        if (!Ctor) return false;
        ctx = new Ctor();
        master = ctx.createGain();
        master.gain.value = muted ? 0 : MASTER_VOL;
        limiter = ctx.createDynamicsCompressor();
        limiter.threshold.value = -14;
        limiter.knee.value = 24;
        limiter.ratio.value = 12;
        limiter.attack.value = 0.003;
        limiter.release.value = 0.2;
        master.connect(limiter);
        limiter.connect(ctx.destination);
        noiseBuf = buildNoise();
        ready = true;
        tryResume();
        if (typeof document !== 'undefined' && document.addEventListener) {
          var unlock = function () {
            tryResume();
            if (ctx && ctx.state === 'running') {
              document.removeEventListener('pointerup', unlock, true);
              document.removeEventListener('click', unlock, true);
              document.removeEventListener('touchend', unlock, true);
              document.removeEventListener('keydown', unlock, true);
            }
          };
          document.addEventListener('pointerup', unlock, true);
          document.addEventListener('click', unlock, true);
          document.addEventListener('touchend', unlock, true);
          document.addEventListener('keydown', unlock, true);
        }
        return true;
      } catch (e) {
        ready = false; ctx = null;
        return false;
      }
    },
    setMuted: function (m) {
      muted = !!m;
      try {
        if (ready && master) {
          var t = ctx.currentTime || 0;
          master.gain.cancelScheduledValues(t);
          master.gain.setValueAtTime(muted ? 0 : MASTER_VOL, t);
        }
      } catch (e) { /* ignore */ }
    },
    isMuted: function () { return muted; },
    play: function (sfx) {
      try {
        if (!ready || muted || !ctx || !has(RECIPES, sfx)) return false;
        if (ctx.state === 'suspended') return false; /* never resume outside a user-activation event */
        var now = wallNow();
        var cd = COOLDOWN[sfx] || 50;
        if (lastPlayed[sfx] !== undefined && now - lastPlayed[sfx] < cd) return false;
        pruneVoices();
        if (voices.length >= MAX_VOICES) return false;
        if (LOW_PRIORITY[sfx] && voices.length >= SOFT_VOICES) return false;
        lastPlayed[sfx] = now;
        var p = JITTER[sfx] ? (0.94 + Math.random() * 0.12) : 1;
        var t = (ctx.currentTime || 0) + 0.005;
        RECIPES[sfx](t, p);
        return true;
      } catch (e) {
        return false;
      }
    },
    sfxNames: Object.keys(RECIPES)
  };

  root.GSH.Audio = Audio;
})();
