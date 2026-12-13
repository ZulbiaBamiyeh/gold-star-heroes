/* =============================================================================
 * GOLD STAR HEROES v1.0 - src/game-data.js   (window.GSH.DATA)
 * Owner: Narrative Systems Architect.  Plain browser IIFE, zero import/export.
 *
 * CONVENTIONS (read me, sim-engine / ui-app):
 *  - All "bonus" numbers are FRACTIONS unless named *Sec / *Mult-as-factor:
 *      0.25 == +25%.  Gear/shrine/card/buddy/potion bonuses ADD together per stat
 *      (additive pool), then the pool is applied as (1 + pool).
 *  - Hero stat at level L (before gear/pool):  base * (1 + perLevel.stat * (L - 1)).
 *  - Gear is ACCOUNT-WIDE (one Forge tier per slot, every unlocked hero wears it;
 *    zero per-hero re-crafting = zero tedium).  hatTier / weaponTier drive sprites.
 *  - Monsters swing every zone.monsterAtkCd seconds for zone.atk damage.
 *    Heroes regen HERO_REGEN_PCT_PER_SEC of max HP; KO = HERO_KO_REVIVE_SEC, no penalty.
 *  - Gold Stars = prestige currency; shrines are bought with Gold Stars.
 *  - Quest condition types: kills{target:monsterId|'any'}, gather{target:'wood'|'ore'|'fish'},
 *    goldEarned (lifetime), bossDefeated{target:monsterId}, craftGear{target:'any'},
 *    craftGearTier{target:tier number, count:1}, potionBrewed, heroesUnlocked, goldStarsEarned (lifetime).
 * ============================================================================= */
(function (global) {
  'use strict';

  var INK = '#1A1625';

  /* ---------------------------------------------------------------- constants */
  var constants = {
    OFFLINE_BASE_CAP_SEC: 43200,   // 12h
    OFFLINE_EFFICIENCY: 1.0,
    FEVER_BONUS: 0.35,
    LOOT_VACUUM_SEC: 1.5,
    HOURGLASS_SHORT_SEC: 900,
    HOURGLASS_LONG_SEC: 3600,
    PROMOTION_LEVEL: 10,
    MAX_HERO_LEVEL: 50,
    XP_BASE: 20,                   // xp for Lv1 -> Lv2
    XP_GROWTH: 1.16,               // x1.16 per level
    RESPAWN_SEC: 0.6,              // delay between a kill and the next monster
    HERO_REGEN_PCT_PER_SEC: 0.04,
    HERO_KO_REVIVE_SEC: 6,
    NEW_HERO_CATCHUP: 0.6,         // newly unlocked hero starts at max(1, floor(avgLevel * 0.6))
    MAX_ACTIVE_POTIONS: 3,
    FEVER_DURATION_SEC: 10,
    RALLY_FEVER_PER_TAP: 0.06,     // fever bar fills 0..1
    SHRINE_COST_GROWTH: 1.35,
    STAR_MULT_PER_LIFETIME_STAR: 0.02, // permanent +2% gold/xp/atk/hp/gather per lifetime Gold Star
    GEAR_SCOPE: 'account',
    GEAR_SLOTS: ['weapon', 'hat', 'armor', 'tool'],
    HERO_IDS: ['bru', 'pip', 'murt', 'pocket'],
    INK_COLOR: INK
  };

  /* ------------------------------------------------------------------- worlds */
  var worlds = [
    { id: 'w1', index: 0, name: 'Blunderwood Meadows', townName: 'Stumpkeep Village',
      zoneIds: ['w1_z1', 'w1_z2', 'w1_z3', 'w1_z4'], bossZoneId: 'w1_z4', bossId: 'sir_ribbiton',
      colors: { skyTop: '#8FD8F7', skyBottom: '#D8F5C8', ground: '#5FBF4A', groundDark: '#3C8A3A', accent: '#FFD54A', ink: INK },
      blurb: 'Emerald hills where everything is mildly inconvenienced.' },
    { id: 'w2', index: 1, name: 'Crumbstone Canyon', townName: 'Oasis Bazaar',
      zoneIds: ['w2_z1', 'w2_z2', 'w2_z3', 'w2_z4'], bossZoneId: 'w2_z4', bossId: 'king_tuttut',
      colors: { skyTop: '#F7B267', skyBottom: '#FFE3A3', ground: '#E0A93B', groundDark: '#B97A22', accent: '#E76F51', ink: INK },
      blurb: 'Warm golden dunes, haunted laundry, and a pyramid of mild doom.' },
    { id: 'w3', index: 2, name: 'Cloudspire Peaks', townName: 'Nimbus Outpost',
      zoneIds: ['w3_z1', 'w3_z2', 'w3_z3', 'w3_z4'], bossZoneId: 'w3_z4', bossId: 'nebula_jelly',
      colors: { skyTop: '#2A2A72', skyBottom: '#7FE5F0', ground: '#BDEFFF', groundDark: '#6FB7D6', accent: '#FFE98A', ink: INK },
      blurb: 'Frost-cyan cloudtops under a starlit indigo sky. Taxes still apply.' }
  ];

  /* ---------------------------------------------------------------- materials */
  function mat(id, name, category, icon, color, lootKey, sourceZoneId, rarity) {
    return { id: id, name: name, category: category, icon: icon, color: color, lootKey: lootKey,
      sourceZoneId: sourceZoneId, rarity: rarity || 'common' };
  }
  var materials = [
    // wood (4)
    mat('oak_log', 'Oak Log', 'wood', '\uD83E\uDEB5', '#B07A4A', 'wood', 'w1_z1'),
    mat('elder_birch_log', 'Elder Birch Log', 'wood', '\uD83E\uDEB5', '#E4D8B8', 'wood', 'w1_z4'),
    mat('canyon_palm_log', 'Canyon Palm Log', 'wood', '\uD83E\uDEB5', '#C98B3C', 'wood', 'w2_z3'),
    mat('starwood_log', 'Starwood Log', 'wood', '\uD83E\uDEB5', '#9A8CFF', 'wood', 'w3_z2'),
    // ore (4)
    mat('copper_ore', 'Copper Ore', 'ore', '\u26CF\uFE0F', '#D9823B', 'ore', 'w1_z3'),
    mat('iron_ore', 'Iron Ore', 'ore', '\u26CF\uFE0F', '#8C97A8', 'ore', 'w2_z1'),
    mat('gold_ore', 'Gold Ore', 'ore', '\u26CF\uFE0F', '#F5C542', 'ore', 'w2_z4'),
    mat('astral_crystal', 'Astral Crystal', 'ore', '\uD83D\uDC8E', '#7DF3FF', 'ore', 'w3_z3'),
    // fish (4)
    mat('puddle_minnow', 'Puddle Minnow', 'fish', '\uD83D\uDC1F', '#6EC6F5', 'fish', 'w1_z2'),
    mat('mirage_perch', 'Mirage Perch', 'fish', '\uD83D\uDC20', '#F2A65A', 'fish', 'w2_z2'),
    mat('cloud_carp', 'Cloud Carp', 'fish', '\uD83D\uDC1F', '#DDF4FF', 'fish', 'w3_z1'),
    mat('comet_eel', 'Comet Eel', 'fish', '\uD83D\uDC0D', '#B58CFF', 'fish', 'w3_z4'),
    // monster drops (12) - one per monster/boss
    mat('bean_fluff', 'Bean Fluff', 'drop', '\u2601\uFE0F', '#F3E9C6', 'drop', 'w1_z1'),
    mat('spore_cap', 'Spore Cap', 'drop', '\uD83C\uDF44', '#C77DFF', 'drop', 'w1_z2'),
    mat('gelly_goo', 'Gelly Goo', 'drop', '\uD83D\uDCA7', '#7CE3A1', 'drop', 'w1_z3'),
    mat('ribbit_crown', 'Ribbit Crown', 'drop', '\uD83D\uDC51', '#6BD16B', 'drop', 'w1_z4', 'boss'),
    mat('cactus_needle', 'Cactus Needle', 'drop', '\uD83C\uDF35', '#4FB36B', 'drop', 'w2_z1'),
    mat('pinchy_claw', 'Pinchy Claw', 'drop', '\uD83E\uDD9E', '#E5533D', 'drop', 'w2_z2'),
    mat('lost_sock', 'Lost Sock', 'drop', '\uD83E\uDDE6', '#E9C46A', 'drop', 'w2_z3'),
    mat('tut_scarab', 'Tut-Tut Scarab', 'drop', '\uD83E\uDEB2', '#3FB8AF', 'drop', 'w2_z4', 'boss'),
    mat('puff_wool', 'Puff Wool', 'drop', '\uD83E\uDDF6', '#FFFFFF', 'drop', 'w3_z1'),
    mat('tax_receipt', 'Tax Receipt', 'drop', '\uD83E\uDDFE', '#CFE8FF', 'drop', 'w3_z2'),
    mat('tick_gear', 'Tick-Tock Gear', 'drop', '\u2699\uFE0F', '#C0C7D1', 'drop', 'w3_z3'),
    mat('nebula_ichor', 'Nebula Ichor', 'drop', '\uD83C\uDF0C', '#B45CFF', 'drop', 'w3_z4', 'boss'),
    // world rares (3) - low-chance drops from any zone of their world, guaranteed from the boss
    mat('dewdrop_pearl', 'Dewdrop Pearl', 'drop', '\uD83D\uDD2E', '#BDF2FF', 'drop', 'w1_z4', 'rare'),
    mat('mirage_ruby', 'Mirage Ruby', 'drop', '\u2764\uFE0F', '#FF4D6D', 'drop', 'w2_z4', 'rare'),
    mat('moonlit_opal', 'Moonlit Opal', 'drop', '\uD83C\uDF11', '#E0D4FF', 'drop', 'w3_z4', 'rare')
  ];

  /* -------------------------------------------------------------------- zones */
  function zone(o) {
    o.monsterAtkCd = o.monsterAtkCd || 1.5;
    o.rareDropChance = o.isBoss ? 0.25 : (o.rareDropChance || 0.02);
    return o;
  }
  var zones = [
    zone({ id: 'w1_z1', worldId: 'w1', index: 0, name: 'Dewey Lawn', isBoss: false,
      monsterId: 'bored_bean', monsterName: 'Bored Bean', hp: 12, atk: 2, xp: 4, gold: 1, killReq: 15,
      dropId: 'bean_fluff', dropChance: 0.35, rareDropId: 'dewdrop_pearl',
      skillType: 'wood', nodeName: 'Oak Stump', nodeId: 'oak_log', nodeTime: 3.0, nodeXp: 2 }),
    zone({ id: 'w1_z2', worldId: 'w1', index: 1, name: 'Spore Hollow', isBoss: false,
      monsterId: 'sporesprout', monsterName: 'Sporesprout', hp: 30, atk: 3, xp: 6, gold: 3, killReq: 40,
      dropId: 'spore_cap', dropChance: 0.30, rareDropId: 'dewdrop_pearl',
      skillType: 'fish', nodeName: 'Puddle Pond', nodeId: 'puddle_minnow', nodeTime: 3.5, nodeXp: 3 }),
    zone({ id: 'w1_z3', worldId: 'w1', index: 2, name: 'Pebble Creek', isBoss: false,
      monsterId: 'gelly_bean', monsterName: 'Gelly Bean', hp: 64, atk: 5, xp: 10, gold: 6, killReq: 50,
      dropId: 'gelly_goo', dropChance: 0.30, rareDropId: 'dewdrop_pearl',
      skillType: 'ore', nodeName: 'Copper Seam', nodeId: 'copper_ore', nodeTime: 4.0, nodeXp: 5 }),
    zone({ id: 'w1_z4', worldId: 'w1', index: 3, name: 'Mossy Throne', isBoss: true,
      monsterId: 'sir_ribbiton', monsterName: 'Sir Ribbiton', hp: 420, atk: 22, xp: 120, gold: 90, killReq: 1,
      dropId: 'ribbit_crown', dropChance: 1.0, rareDropId: 'dewdrop_pearl',
      skillType: 'wood', nodeName: 'Elder Birch', nodeId: 'elder_birch_log', nodeTime: 5.0, nodeXp: 12 }),
    zone({ id: 'w2_z1', worldId: 'w2', index: 4, name: 'Prickle Pass', isBoss: false,
      monsterId: 'passive_cactus', monsterName: 'Passive-Aggressive Cactus', hp: 520, atk: 12, xp: 36, gold: 14, killReq: 40,
      dropId: 'cactus_needle', dropChance: 0.30, rareDropId: 'mirage_ruby',
      skillType: 'ore', nodeName: 'Iron Vein', nodeId: 'iron_ore', nodeTime: 4.5, nodeXp: 14 }),
    zone({ id: 'w2_z2', worldId: 'w2', index: 5, name: 'Dune Oasis', isBoss: false,
      monsterId: 'pinchy_pot', monsterName: 'Pinchy Pot', hp: 680, atk: 17, xp: 52, gold: 22, killReq: 50,
      dropId: 'pinchy_claw', dropChance: 0.30, rareDropId: 'mirage_ruby',
      skillType: 'fish', nodeName: 'Mirage Well', nodeId: 'mirage_perch', nodeTime: 5.0, nodeXp: 20 }),
    zone({ id: 'w2_z3', worldId: 'w2', index: 6, name: 'Laundry Ruins', isBoss: false,
      monsterId: 'sock_golem', monsterName: 'Soggy Sock Golem', hp: 880, atk: 23, xp: 74, gold: 34, killReq: 60,
      dropId: 'lost_sock', dropChance: 0.30, rareDropId: 'mirage_ruby',
      skillType: 'wood', nodeName: 'Canyon Palm', nodeId: 'canyon_palm_log', nodeTime: 5.5, nodeXp: 28 }),
    zone({ id: 'w2_z4', worldId: 'w2', index: 7, name: 'Pyramid of Mild Doom', isBoss: true,
      monsterId: 'king_tuttut', monsterName: 'King Tut-Tut', hp: 5000, atk: 70, xp: 900, gold: 600, killReq: 1,
      dropId: 'tut_scarab', dropChance: 1.0, rareDropId: 'mirage_ruby',
      skillType: 'ore', nodeName: 'Gold Lode', nodeId: 'gold_ore', nodeTime: 7.0, nodeXp: 60 }),
    zone({ id: 'w3_z1', worldId: 'w3', index: 8, name: 'Fluff Meadow', isBoss: false,
      monsterId: 'puff_ram', monsterName: 'Puff-Ram', hp: 1700, atk: 40, xp: 190, gold: 90, killReq: 70,
      dropId: 'puff_wool', dropChance: 0.30, rareDropId: 'moonlit_opal',
      skillType: 'fish', nodeName: 'Cloud Pool', nodeId: 'cloud_carp', nodeTime: 6.0, nodeXp: 70 }),
    zone({ id: 'w3_z2', worldId: 'w3', index: 9, name: 'Audit Spire', isBoss: false,
      monsterId: 'tax_wraith', monsterName: 'Tax Season Wraith', hp: 2200, atk: 52, xp: 270, gold: 140, killReq: 80,
      dropId: 'tax_receipt', dropChance: 0.30, rareDropId: 'moonlit_opal',
      skillType: 'wood', nodeName: 'Starwood Tree', nodeId: 'starwood_log', nodeTime: 6.5, nodeXp: 100 }),
    zone({ id: 'w3_z3', worldId: 'w3', index: 10, name: 'Clockwork Ridge', isBoss: false,
      monsterId: 'ticktock_owl', monsterName: 'Tick-Tock Owl', hp: 2800, atk: 66, xp: 380, gold: 210, killReq: 90,
      dropId: 'tick_gear', dropChance: 0.30, rareDropId: 'moonlit_opal',
      skillType: 'ore', nodeName: 'Astral Crystal', nodeId: 'astral_crystal', nodeTime: 7.5, nodeXp: 140 }),
    zone({ id: 'w3_z4', worldId: 'w3', index: 11, name: 'Nebula Crown', isBoss: true,
      monsterId: 'nebula_jelly', monsterName: 'Grand Nebula Jelly', hp: 40000, atk: 150, xp: 4500, gold: 3500, killReq: 1,
      dropId: 'nebula_ichor', dropChance: 1.0, rareDropId: 'moonlit_opal',
      skillType: 'fish', nodeName: 'Comet Reef', nodeId: 'comet_eel', nodeTime: 9.0, nodeXp: 260 })
  ];
  for (var zi = 0; zi < zones.length; zi++) {
    zones[zi].nextZoneId = zi + 1 < zones.length ? zones[zi + 1].id : null;
  }

  /* ------------------------------------------------------------------- heroes */
  var heroes = [
    { id: 'bru', name: 'Bru Stumpwell', title: 'Lumberjack-Warrior', signatureSkill: 'wood', signatureGatherMult: 1.5,
      unlock: { free: true, gold: 0 }, color: '#D9822B',
      baseHp: 60, baseAtk: 5, atkSpeed: 0.8, critChance: 0.05, critMult: 1.5, gatherSpeed: 1.0,
      perLevel: { hp: 0.16, atk: 0.20, gatherSpeed: 0.01 },
      promotions: [
        { id: 'timberlord', name: 'Timberlord', level: 10, tagline: 'Chops trees. Chops problems. Chops lunch.',
          mult: { hp: 1.3, atk: 1.15, gatherSpeed: 1.25 }, add: { critChance: 0, critMult: 0 }, skillBonus: { wood: 0.5 } },
        { id: 'punisher', name: 'Pun-isher', level: 10, tagline: 'Every swing lands a joke. Several land harder.',
          mult: { hp: 0.9, atk: 1.5 }, add: { critChance: 0.08, critMult: 0.3 }, skillBonus: {} }
      ] },
    { id: 'pip', name: 'Pip Quillfeather', title: 'Angler-Archer', signatureSkill: 'fish', signatureGatherMult: 1.5,
      unlock: { gold: 35, orKills: 12, orKillsMonsterId: 'sporesprout' }, color: '#3FA7D6',
      baseHp: 48, baseAtk: 4, atkSpeed: 1.1, critChance: 0.12, critMult: 1.8, gatherSpeed: 1.0,
      perLevel: { hp: 0.14, atk: 0.20, gatherSpeed: 0.01 },
      promotions: [
        { id: 'baitmaster', name: 'Baitmaster', level: 10, tagline: 'The fish queue up. Politely.',
          mult: { gatherSpeed: 1.3, dropMult: 1.25 }, add: { critChance: 0, critMult: 0 }, skillBonus: { fish: 0.5 } },
        { id: 'sharpshooter', name: 'Sharpshooter Gill', level: 10, tagline: 'Arrows with gills. Do not ask.',
          mult: { atk: 1.35, atkSpeed: 1.2 }, add: { critChance: 0.04, critMult: 0.5 }, skillBonus: {} }
      ] },
    { id: 'murt', name: 'Murt Fizzlewick', title: 'Alchemist-Mage', signatureSkill: 'alchemy', signatureGatherMult: 1.0,
      bonusGather: { skills: ['wood', 'fish'], mult: 1.15 },
      alchemy: { brewSpeedMult: 1.5, potionDurationMult: 1.25 },
      unlock: { gold: 250, orZoneUnlocked: 'w1_z3' }, color: '#B65CFF',
      baseHp: 44, baseAtk: 6, atkSpeed: 0.7, critChance: 0.06, critMult: 1.6, gatherSpeed: 1.0,
      perLevel: { hp: 0.13, atk: 0.22, gatherSpeed: 0.01 },
      promotions: [
        { id: 'archmixologist', name: 'Archmixologist', level: 10, tagline: 'Garnish included. Safety not.',
          mult: { hp: 1.1, xpMult: 1.15 }, add: { critChance: 0, critMult: 0 }, potionDurationMult: 1.5, skillBonus: {} },
        { id: 'kaboomancer', name: 'Kaboomancer', level: 10, tagline: 'Spells with a loud opinion.',
          mult: { atk: 1.6, hp: 0.9 }, add: { critChance: 0.06, critMult: 0.3 }, skillBonus: {} }
      ] },
    { id: 'pocket', name: 'Pocket McGraw', title: 'Miner-Rogue', signatureSkill: 'ore', signatureGatherMult: 1.5,
      unlock: { gold: 800, orBossDefeated: 'sir_ribbiton' }, color: '#5E5CE6',
      baseHp: 52, baseAtk: 3.5, atkSpeed: 1.2, critChance: 0.15, critMult: 2.0, gatherSpeed: 1.0,
      perLevel: { hp: 0.15, atk: 0.20, gatherSpeed: 0.01 },
      promotions: [
        { id: 'gem_goblin', name: 'Gem Goblin', level: 10, tagline: 'If it sparkles, it is already in the pocket.',
          mult: { gatherSpeed: 1.3, goldMult: 1.25 }, add: { critChance: 0, critMult: 0 }, skillBonus: { ore: 0.5 } },
        { id: 'shadow_acct', name: 'Shadow Accountant', level: 10, tagline: 'Backstabs. Then audits the body.',
          mult: { dropMult: 1.15 }, add: { critChance: 0.15, critMult: 0.7 }, skillBonus: {} }
      ] }
  ];

  /* --------------------------------------------------------------- buddyPerks */
  var buddyPerks = [
    { id: 'bru_pip', heroes: ['bru', 'pip'], name: 'Timber & Tackle', effectType: 'gatherSpeed', value: 0.10, appliesTo: 'pair',
      desc: 'Bru and Pip share lunch: both gather 10% faster.' },
    { id: 'bru_murt', heroes: ['bru', 'murt'], name: 'Explosive Firewood', effectType: 'atk', value: 0.12, appliesTo: 'pair',
      desc: 'Murt "seasons" Bru\'s logs: both deal 12% more damage.' },
    { id: 'bru_pocket', heroes: ['bru', 'pocket'], name: 'Strongarm & Sticky Fingers', effectType: 'goldMult', value: 0.10, appliesTo: 'pair',
      desc: 'A tidy arrangement: both earn 10% more gold.' },
    { id: 'pip_murt', heroes: ['pip', 'murt'], name: 'Bait & Brew', effectType: 'potionDuration', value: 0.20, appliesTo: 'account',
      desc: 'Fish-flavored potions keep fresh: all potions last 20% longer.' },
    { id: 'pip_pocket', heroes: ['pip', 'pocket'], name: 'Shiny Bait', effectType: 'dropMult', value: 0.10, appliesTo: 'pair',
      desc: 'Everything shiny gets noticed: both find 10% more drops.' },
    { id: 'murt_pocket', heroes: ['murt', 'pocket'], name: 'Math Rocks', effectType: 'xpMult', value: 0.10, appliesTo: 'pair',
      desc: 'Study group, mostly rocks: both earn 10% more XP.' }
  ];

  /* ---------------------------------------------------------------- gearTiers */
  var gearNames = {
    weapon: ['Pointy Stick', 'Tin Whacker', 'Bronze Bonker', 'Moonsteel Blade', 'Gold Star Edge'],
    hat: ['Soggy Cap', 'Tin Pot Helm', 'Bronze Bucket', 'Moon Crown', 'Gold Star Halo'],
    armor: ['Burlap Tunic', 'Tin Tunic', 'Bronze Vest', 'Moonweave Mail', 'Gold Star Plate'],
    tool: ['Rusty Gadget', 'Tin Toolkit', 'Bronze Multi-Tool', 'Moonsteel Toolset', 'Gold Star Toolbelt']
  };
  var gearBonus = {
    weapon: [{}, { atk: 0.25 }, { atk: 0.60, critChance: 0.02 }, { atk: 1.20, critChance: 0.04 }, { atk: 2.40, critChance: 0.08 }],
    hat:    [{}, { critChance: 0.02, hp: 0.05 }, { critChance: 0.04, hp: 0.10 }, { critChance: 0.07, hp: 0.20 }, { critChance: 0.10, hp: 0.30 }],
    armor:  [{}, { hp: 0.30, goldMult: 0.05 }, { hp: 0.80, goldMult: 0.10 }, { hp: 1.70, goldMult: 0.20 }, { hp: 3.40, goldMult: 0.40 }],
    tool:   [{}, { gatherSpeed: 0.20 }, { gatherSpeed: 0.45, dropMult: 0.05 }, { gatherSpeed: 0.80, dropMult: 0.10 }, { gatherSpeed: 1.40, dropMult: 0.20 }]
  };
  var gearRecipes = {
    weapon: [
      { materials: {}, gold: 0 },
      { materials: { oak_log: 15, copper_ore: 8, bean_fluff: 10 }, gold: 60 },
      { materials: { elder_birch_log: 20, iron_ore: 20, ribbit_crown: 1, cactus_needle: 15 }, gold: 700 },
      { materials: { canyon_palm_log: 30, gold_ore: 25, tut_scarab: 1, lost_sock: 20 }, gold: 8000 },
      { materials: { starwood_log: 40, astral_crystal: 30, nebula_ichor: 1, tick_gear: 30, moonlit_opal: 3 }, gold: 90000 }
    ],
    hat: [
      { materials: {}, gold: 0 },
      { materials: { oak_log: 10, puddle_minnow: 8, spore_cap: 8 }, gold: 45 },
      { materials: { elder_birch_log: 12, iron_ore: 14, pinchy_claw: 14, dewdrop_pearl: 1 }, gold: 550 },
      { materials: { canyon_palm_log: 20, mirage_perch: 25, tut_scarab: 1, mirage_ruby: 1 }, gold: 6500 },
      { materials: { starwood_log: 25, cloud_carp: 30, puff_wool: 30, moonlit_opal: 2 }, gold: 70000 }
    ],
    armor: [
      { materials: {}, gold: 0 },
      { materials: { oak_log: 12, copper_ore: 10, gelly_goo: 10 }, gold: 55 },
      { materials: { iron_ore: 24, elder_birch_log: 10, cactus_needle: 15, puddle_minnow: 20 }, gold: 650 },
      { materials: { gold_ore: 20, canyon_palm_log: 20, lost_sock: 25, mirage_perch: 20 }, gold: 7500 },
      { materials: { astral_crystal: 25, comet_eel: 20, tax_receipt: 30, starwood_log: 20 }, gold: 85000 }
    ],
    tool: [
      { materials: {}, gold: 0 },
      { materials: { oak_log: 10, copper_ore: 6, puddle_minnow: 6, bean_fluff: 6 }, gold: 40 },
      { materials: { elder_birch_log: 15, iron_ore: 15, gelly_goo: 15 }, gold: 500 },
      { materials: { canyon_palm_log: 25, gold_ore: 15, mirage_perch: 15, pinchy_claw: 20 }, gold: 6000 },
      { materials: { starwood_log: 30, astral_crystal: 20, cloud_carp: 20, comet_eel: 15 }, gold: 75000 }
    ]
  };
  var gearTiers = { weapon: [], hat: [], armor: [], tool: [] };
  (function buildGear() {
    for (var si = 0; si < constants.GEAR_SLOTS.length; si++) {
      var slot = constants.GEAR_SLOTS[si];
      for (var t = 0; t < 5; t++) {
        var e = {
          id: slot + '_' + t, slot: slot, tier: t, name: gearNames[slot][t],
          recipe: gearRecipes[slot][t], bonus: gearBonus[slot][t],
          // sprite hooks: pixel-art.js drawHero(..., hatTier, weaponTier, ...)
          spriteTier: t, hatTier: slot === 'hat' ? t : null, weaponTier: (slot === 'weapon' || slot === 'tool') ? t : null,
          starter: t === 0
        };
        gearTiers[slot].push(e);
      }
    }
  })();

  /* ------------------------------------------------------------------ potions */
  var potions = [
    { id: 'double_xp', name: 'Double-Dip Brew', unlockZoneId: 'w1_z2', durationSec: 900, brewSec: 20,
      effectType: 'xpMult', value: 1.0, desc: 'Doubles XP for 15 minutes. Tastes like pond.',
      recipe: { materials: { puddle_minnow: 6, oak_log: 4, spore_cap: 4 }, gold: 25 } },
    { id: 'crit_brew', name: 'Crit Brew', unlockZoneId: 'w1_z3', durationSec: 900, brewSec: 25,
      effectType: 'critChance', value: 0.25, desc: '+25% crit chance for 15 minutes. Mind the sparkles.',
      recipe: { materials: { gelly_goo: 6, copper_ore: 4, puddle_minnow: 4 }, gold: 60 } },
    { id: 'boss_slayer', name: 'Boss Slayer', unlockZoneId: 'w1_z4', durationSec: 600, brewSec: 30,
      effectType: 'bossDamage', value: 1.0, desc: 'Double damage versus bosses for 10 minutes.',
      recipe: { materials: { bean_fluff: 10, spore_cap: 8, gelly_goo: 8, oak_log: 8 }, gold: 150 } },
    { id: 'speed_tonic', name: 'Speed Tonic', unlockZoneId: 'w2_z1', durationSec: 900, brewSec: 30,
      effectType: 'speed', value: 0.30, desc: '+30% attack and gather speed for 15 minutes.',
      recipe: { materials: { mirage_perch: 6, iron_ore: 6, cactus_needle: 8 }, gold: 400 } },
    { id: 'drop_luck', name: 'Drop Luck', unlockZoneId: 'w2_z2', durationSec: 900, brewSec: 30,
      effectType: 'dropMult', value: 0.75, desc: '+75% drop and rare-drop chance for 15 minutes.',
      recipe: { materials: { canyon_palm_log: 6, pinchy_claw: 8, lost_sock: 6 }, gold: 600 } },
    { id: 'fever_surge', name: 'Fever Surge', unlockZoneId: 'w3_z1', durationSec: 1200, brewSec: 40,
      effectType: 'feverBonus', value: 0.25, desc: 'Fever bonus is +25% stronger for 20 minutes (and fills twice as fast).',
      recipe: { materials: { cloud_carp: 6, puff_wool: 8, tax_receipt: 6 }, gold: 5000 } }
  ];
  for (var pi = 0; pi < potions.length; pi++) { potions[pi].offlineActive = true; }

  /* ------------------------------------------------------------------ shrines */
  var shrines = [
    { id: 'might_pillar', name: 'Might Pillar', baseCost: 3, maxLevel: 30, effectType: 'atkHp', perLevel: 0.06,
      desc: '+6% hero damage and HP per level.' },
    { id: 'greed_pillar', name: 'Greed Pillar', baseCost: 3, maxLevel: 30, effectType: 'goldMult', perLevel: 0.08,
      desc: '+8% gold per level.' },
    { id: 'swift_hands', name: 'Swift Hands', baseCost: 4, maxLevel: 30, effectType: 'gatherSpeed', perLevel: 0.05,
      desc: '+5% gather speed per level.' },
    { id: 'lucky_clover', name: 'Lucky Clover', baseCost: 5, maxLevel: 30, effectType: 'dropMult', perLevel: 0.04,
      desc: '+4% drop and rare-drop chance per level.' },
    { id: 'cozy_camp', name: 'Cozy Camp', baseCost: 4, maxLevel: 16, effectType: 'offlineCapSec', perLevel: 1800,
      desc: '+30 minutes of offline cap per level (12h base, up to 20h).' },
    { id: 'star_magnet', name: 'Star Magnet', baseCost: 6, maxLevel: 25, effectType: 'goldStarMult', perLevel: 0.04,
      desc: '+4% Gold Stars from every Ascension per level.' }
  ];
  for (var hi = 0; hi < shrines.length; hi++) { shrines[hi].currency = 'goldStars'; shrines[hi].growth = 1.35; }

  var ascension = {
    currency: 'goldStars',
    // Ascension unlocks the moment the W1 boss falls (or w2_z1 is reached).
    unlock: { orBossDefeated: 'sir_ribbiton', orZoneReached: 'w2_z1' },
    formula: {
      perZoneCleared: 1,          // zones whose killReq is met
      perBossSlain: 5,
      levelsPerStar: 10,          // +1 per 10 total hero levels
      goldStarsPerGoldLog: 2,     // +2 per decade of (totalGoldEarned / 100), only once >= 1000 gold
      goldMinimum: 1000,
      worldMults: { none: 1, w1Boss: 1, w2Boss: 2.5, w3Boss: 6 },  // highest cleared world boss
      starMagnetPerLevel: 0.04
    },
    permanentMultPerLifetimeStar: 0.02,
    keeps: ['goldStars', 'lifetimeGoldStars', 'shrines', 'monsterCardKills', 'claimedQuests', 'hourglasses', 'potionUnlocks', 'settings'],
    resets: ['gold', 'materials', 'zoneKills', 'heroLevels', 'heroXp', 'gearTiers', 'promotions', 'activePotions', 'unlockedHeroes'],
    milestones: [
      { id: 'ms_25', lifetimeStars: 25, name: 'Pip Packs Early', effectType: 'startUnlock', value: 'pip',
        desc: 'Pip starts every run already on the roster.' },
      { id: 'ms_75', lifetimeStars: 75, name: 'Pocket Money', effectType: 'startGold', value: 500,
        desc: 'Every run starts with 500 gold.' },
      { id: 'ms_200', lifetimeStars: 200, name: 'Murt Moves In', effectType: 'startUnlock', value: 'murt',
        desc: 'Murt starts every run already on the roster.' },
      { id: 'ms_500', lifetimeStars: 500, name: 'Forge Heirlooms', effectType: 'keepGearTier', value: 1,
        desc: 'Keep Tier 1 gear in every slot through Ascension.' },
      { id: 'ms_1000', lifetimeStars: 1000, name: 'Gold Star Halo', effectType: 'allMult', value: 0.5,
        desc: '+50% to every hero stat, forever.' }
    ]
  };

  /* ------------------------------------------------------------------- quests */
  function quest(id, npc, order, condition, rewards) {
    return { id: id, npc: npc, order: order, condition: condition,
      rewards: { gold: rewards.gold || 0, hourglass15: rewards.hourglass15 || 0,
        hourglass60: rewards.hourglass60 || 0, goldStars: rewards.goldStars || 0 } };
  }
  var quests = [
    quest('q_ledgerton_1', 'ledgerton', 1, { type: 'kills', target: 'bored_bean', count: 25 }, { gold: 30 }),
    quest('q_clucksworth_1', 'clucksworth', 1, { type: 'gather', target: 'wood', count: 40 }, { gold: 50 }),
    quest('q_bramble_2', 'bramble', 2, { type: 'craftGear', target: 'any', count: 1 }, { gold: 60 }),
    quest('q_ooze_2', 'ooze', 2, { type: 'potionBrewed', target: 'any', count: 1 }, { gold: 90, hourglass15: 1 }),
    quest('q_ooze_1', 'ooze', 1, { type: 'gather', target: 'fish', count: 30 }, { gold: 70 }),
    quest('q_bramble_1', 'bramble', 1, { type: 'gather', target: 'ore', count: 30 }, { gold: 80, hourglass15: 1 }),
    quest('q_ledgerton_2', 'ledgerton', 2, { type: 'goldEarned', target: 'gold', count: 500 }, { gold: 100, hourglass15: 1 }),
    quest('q_clucksworth_2', 'clucksworth', 2, { type: 'bossDefeated', target: 'sir_ribbiton', count: 1 }, { gold: 400, hourglass60: 1 }),
    quest('q_pebble_2', 'pebble', 2, { type: 'goldStarsEarned', target: 'goldStars', count: 1 }, { gold: 500, hourglass60: 1, goldStars: 2 }),
    quest('q_pebble_1', 'pebble', 1, { type: 'heroesUnlocked', target: 'all', count: 4 }, { gold: 1500, hourglass60: 1 }),
    quest('q_bramble_3', 'bramble', 3, { type: 'craftGearTier', target: 3, count: 1 }, { gold: 12000, hourglass60: 2, goldStars: 3 }),
    quest('q_ledgerton_3', 'ledgerton', 3, { type: 'kills', target: 'tax_wraith', count: 1 }, { gold: 6000, hourglass60: 1, goldStars: 2 })
  ];
  var npcs = [
    { id: 'ledgerton', name: 'Ledgerton' }, { id: 'clucksworth', name: 'Sir Clucksworth' },
    { id: 'bramble', name: 'Forge-Granny Bramble' }, { id: 'ooze', name: 'Prof. Ooze' }, { id: 'pebble', name: 'Mayor Pebble' }
  ];

  /* ------------------------------------------------------------- monsterCards */
  var cardThresholds = [1, 15, 50, 150];
  function card(monsterId, stat, perStar, desc) {
    return { id: 'card_' + monsterId, monsterId: monsterId, stat: stat, perStar: perStar,
      thresholds: cardThresholds.slice(), maxStars: 4, desc: desc };
  }
  var monsterCards = [
    card('bored_bean', 'atk', 0.02, '+2% hero damage per star.'),
    card('sporesprout', 'hp', 0.03, '+3% hero HP per star.'),
    card('gelly_bean', 'goldMult', 0.03, '+3% gold per star.'),
    card('sir_ribbiton', 'xpMult', 0.05, '+5% XP per star.'),
    card('passive_cactus', 'critChance', 0.01, '+1% crit chance per star.'),
    card('pinchy_pot', 'atk', 0.03, '+3% hero damage per star.'),
    card('sock_golem', 'gatherSpeed', 0.03, '+3% gather speed per star.'),
    card('king_tuttut', 'goldMult', 0.06, '+6% gold per star.'),
    card('puff_ram', 'hp', 0.04, '+4% hero HP per star.'),
    card('tax_wraith', 'dropMult', 0.04, '+4% drop chance per star.'),
    card('ticktock_owl', 'xpMult', 0.04, '+4% XP per star.'),
    card('nebula_jelly', 'goldStarMult', 0.05, '+5% Gold Stars from Ascension per star.')
  ];

  /* ------------------------------------------------------------------ helpers */
  function xpForLevel(lv) {
    // XP needed to go from level lv to lv+1.
    if (lv >= constants.MAX_HERO_LEVEL) return Infinity;
    return Math.round(constants.XP_BASE * Math.pow(constants.XP_GROWTH, Math.max(1, lv) - 1));
  }
  function shrineCost(shrine, lv) {
    var s = typeof shrine === 'string' ? shrineById(shrine) : shrine;
    return Math.round(s.baseCost * Math.pow(constants.SHRINE_COST_GROWTH, lv));
  }
  function byId(list, id) { for (var i = 0; i < list.length; i++) { if (list[i].id === id) return list[i]; } return null; }
  function shrineById(id) { return byId(shrines, id); }
  function getZone(id) { return byId(zones, id); }
  function getHero(id) { return byId(heroes, id); }
  function getMaterial(id) { return byId(materials, id); }
  function heroBaseStats(heroId, level) {
    var h = getHero(heroId), L = Math.max(1, level || 1);
    return {
      hp: h.baseHp * (1 + h.perLevel.hp * (L - 1)),
      atk: h.baseAtk * (1 + h.perLevel.atk * (L - 1)),
      atkSpeed: h.atkSpeed, critChance: h.critChance, critMult: h.critMult,
      gatherSpeed: h.gatherSpeed * (1 + h.perLevel.gatherSpeed * (L - 1))
    };
  }
  function cardStars(kills) {
    var s = 0;
    for (var i = 0; i < cardThresholds.length; i++) { if (kills >= cardThresholds[i]) s = i + 1; }
    return s;
  }
  function asSet(v) {
    var o = {};
    if (!v) return o;
    if (Array.isArray(v)) { for (var i = 0; i < v.length; i++) o[v[i]] = true; return o; }
    for (var k in v) { if (Object.prototype.hasOwnProperty.call(v, k) && v[k]) o[k] = true; }
    return o;
  }
  function highestWorldMult(bossSet) {
    var m = ascension.formula.worldMults;
    if (bossSet.nebula_jelly) return m.w3Boss;
    if (bossSet.king_tuttut) return m.w2Boss;
    if (bossSet.sir_ribbiton) return m.w1Boss;
    return m.none;
  }
  function canAscend(state) {
    var bosses = asSet(state && state.bossesDefeated);
    if (bosses.sir_ribbiton) return true;
    var zk = (state && state.zoneKills) || {};
    return !!(zk.w2_z1 > 0) || !!asSet(state && state.unlockedZones).w2_z1;
  }
  /* state: { zoneKills:{zoneId:n}, bossesDefeated:[ids]|{id:true}, heroes:{id:{level,unlocked}},
   *          totalGoldEarned:n, shrines:{id:level}, monsterCardKills:{monsterId:n} }  -> integer Gold Stars */
  function calcAscensionStars(state) {
    state = state || {};
    if (!canAscend(state)) return 0;
    var f = ascension.formula, zk = state.zoneKills || {}, cleared = 0, i;
    for (i = 0; i < zones.length; i++) { if ((zk[zones[i].id] || 0) >= zones[i].killReq) cleared++; }
    var bosses = asSet(state.bossesDefeated), bossCount = 0;
    for (i = 0; i < zones.length; i++) { if (zones[i].isBoss && bosses[zones[i].monsterId]) bossCount++; }
    var levels = 0, hs = state.heroes || {};
    for (var hid in hs) { if (Object.prototype.hasOwnProperty.call(hs, hid) && hs[hid] && hs[hid].unlocked !== false) levels += hs[hid].level || 0; }
    var gold = state.totalGoldEarned || 0;
    var goldPart = gold >= f.goldMinimum ? Math.floor(f.goldStarsPerGoldLog * Math.log(gold / 100) / Math.LN10) : 0;
    var base = cleared * f.perZoneCleared + bossCount * f.perBossSlain + Math.floor(levels / f.levelsPerStar) + goldPart;
    var mult = highestWorldMult(bosses);
    var magnet = ((state.shrines && state.shrines.star_magnet) || 0) * f.starMagnetPerLevel;
    var cardMagnet = 0;
    var ck = state.monsterCardKills || {};
    for (i = 0; i < monsterCards.length; i++) {
      if (monsterCards[i].stat === 'goldStarMult') cardMagnet += monsterCards[i].perStar * cardStars(ck[monsterCards[i].monsterId] || 0);
    }
    return Math.max(1, Math.floor(base * mult * (1 + magnet + cardMagnet)));
  }

  var DATA = {
    version: 1, constants: constants,
    worlds: worlds, zones: zones, heroes: heroes, buddyPerks: buddyPerks,
    gearSlots: constants.GEAR_SLOTS.slice(), gearTiers: gearTiers, potions: potions,
    shrines: shrines, ascension: ascension, npcs: npcs, quests: quests,
    monsterCards: monsterCards, cardThresholds: cardThresholds, materials: materials,
    xpForLevel: xpForLevel, shrineCost: shrineCost, calcAscensionStars: calcAscensionStars,
    canAscend: canAscend, heroBaseStats: heroBaseStats, cardStars: cardStars,
    getZone: getZone, getHero: getHero, getMaterial: getMaterial
  };
  // Spec-mandated constants & helpers also live inside DATA.constants for convenience.
  constants.xpForLevel = xpForLevel; constants.shrineCost = shrineCost; constants.calcAscensionStars = calcAscensionStars;

  global.GSH = global.GSH || {};
  global.GSH.DATA = DATA;
})(typeof window !== 'undefined' ? window : globalThis);
