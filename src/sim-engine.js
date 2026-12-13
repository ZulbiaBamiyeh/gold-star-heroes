/* GOLD STAR HEROES — src/sim-engine.js  (window.GSH.Sim)
 * Owner: Lead Engineer & Art Designer. Plain browser IIFE.
 * ONE pure deterministic simulation powers: live play (fixed 10 Hz step, rendered at 60 FPS by ui-app),
 * offline catch-up (Date.now() delta, clamp 0..12h(+Cozy Camp), 100% base efficiency, 10-minute slices)
 * and Hourglass Time-Warps (the exact same slice simulator). RNG is seeded mulberry32 stored in state.rng.
 * Data: window.GSH.DATA (src/game-data.js) — bonuses are fractions added into one pool per stat, applied (1+pool).
 */
(function () {
  'use strict';
  var root = typeof window !== 'undefined' ? window : globalThis;
  var GSH = (root.GSH = root.GSH || {});
  var SAVE_KEY = 'gsh_save_v1', VERSION = 1, TICK = 0.1, SLICE = 600;
  var HERO_IDS = ['bru', 'pip', 'murt', 'pocket'];
  var SLOTS = ['weapon', 'hat', 'armor', 'tool'];
  var POOL_KEYS = ['atk', 'hp', 'atkSpeed', 'gatherSpeed', 'goldMult', 'xpMult', 'dropMult', 'critChance', 'critMult', 'bossDamage', 'feverBonus', 'potionDuration', 'goldStarMult', 'offlineCapSec'];

  function D() { return GSH.DATA; }
  function C() { return (GSH.DATA && GSH.DATA.constants) || {}; }
  function num(v, d) { v = Number(v); return isFinite(v) ? v : d; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function byId(arr, id) { for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i]; return null; }
  function hashStr(s) { var h = 2166136261 >>> 0; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h >>> 0; }
  function rand(st) { var t = (st.rng = (st.rng + 0x6D2B79F5) >>> 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  function intAmount(st, x) { if (!(x > 0)) return 0; var f = Math.floor(x); return f + (rand(st) < x - f ? 1 : 0); }
  function zone(id) { return byId(D().zones, id) || D().zones[0]; }
  function hero(id) { return byId(D().heroes, id); }
  function mat(id) { return D().getMaterial ? D().getMaterial(id) : byId(D().materials, id); }
  function matCategory(id) { var m = mat(id); return m ? m.category : 'drop'; }
  function xpReq(lv) { return D().xpForLevel ? D().xpForLevel(lv) : Math.round(20 * Math.pow(1.16, lv - 1)); }
  function maxCap(st) { return num(C().OFFLINE_BASE_CAP_SEC, 43200) + poolAcct(st).offlineCapSec; }

  /* ---------------- state ---------------- */
  function createInitialState(seed, keep) {
    var now = Date.now(), z0 = D().zones[0];
    var st = {
      v: VERSION, seed: (seed >>> 0) || hashStr('gsh' + now + Math.random()), rng: 0, lastSeen: now, created: now,
      gold: 0, goldStars: 0, lifetimeGoldStars: 0, ascensions: 0,
      totalGoldEarned: 0, lifetimeGold: 0,
      materials: {}, gear: { weapon: 0, hat: 0, armor: 0, tool: 0 },
      heroes: {}, focus: 'bru',
      unlockedZones: {}, zoneKills: {}, bossesDefeated: {}, monsterCardKills: {}, monsterKills: {},
      shrines: {}, claimedQuests: {}, potionStock: {}, buffs: {}, autoDrink: true,
      hourglasses: { h15: 1, h60: 0 },
      fever: 0, feverT: 0,
      stats: { kills: 0, crafts: 0, maxCraftTier: 0, potionsBrewed: 0, gathered: { wood: 0, ore: 0, fish: 0 }, taps: 0, fevers: 0, playSec: 0, offlineSec: 0 },
      settings: { muted: false }
    };
    st.rng = st.seed;
    st.unlockedZones[z0.id] = true;
    HERO_IDS.forEach(function (id, i) {
      st.heroes[id] = { id: id, unlocked: i === 0, level: 1, xp: 0, zoneId: z0.id, task: 'combat', promo: null, cd: 0.4, mobHp: z0.hp, respawn: 0, hp: 1, ko: 0, mcd: 1.5, acc: 0, kacc: 0, kills: 0 };
    });
    D().shrines.forEach(function (s) { st.shrines[s.id] = 0; });
    if (keep) { for (var k in keep) st[k] = keep[k]; }
    applyMilestones(st);
    HERO_IDS.forEach(function (id) { st.heroes[id].hp = heroStats(st, id).hp; });
    return st;
  }
  function applyMilestones(st) {
    var ms = (D().ascension && D().ascension.milestones) || [];
    ms.forEach(function (m) {
      if (st.lifetimeGoldStars < m.lifetimeStars) return;
      if (m.effectType === 'startUnlock' && st.heroes[m.value]) st.heroes[m.value].unlocked = true;
      if (m.effectType === 'startGold' && st.totalGoldEarned === 0 && st.gold < m.value) st.gold = m.value;
      if (m.effectType === 'keepGearTier') SLOTS.forEach(function (s) { st.gear[s] = Math.max(st.gear[s], m.value); });
    });
  }
  function repair(st) {
    var base = createInitialState(st.seed || 1);
    for (var k in base) if (st[k] === undefined) st[k] = clone(base[k]);
    for (var s in base.stats) if (st.stats[s] === undefined) st.stats[s] = clone(base.stats[s]);
    SLOTS.forEach(function (g) { st.gear[g] = clamp(num(st.gear[g], 0) | 0, 0, 4); });
    HERO_IDS.forEach(function (id) {
      var h = st.heroes[id] || (st.heroes[id] = base.heroes[id]);
      for (var k2 in base.heroes[id]) if (h[k2] === undefined) h[k2] = base.heroes[id][k2];
      if (!byId(D().zones, h.zoneId) || !st.unlockedZones[h.zoneId]) h.zoneId = D().zones[0].id;
      if (h.task !== 'combat' && h.task !== 'gather') h.task = 'combat';
    });
    D().shrines.forEach(function (s2) { if (st.shrines[s2.id] == null) st.shrines[s2.id] = 0; });
    st.unlockedZones[D().zones[0].id] = true;
    if (!st.heroes[st.focus] || !st.heroes[st.focus].unlocked) st.focus = 'bru';
    st.v = VERSION;
    return st;
  }

  /* ---------------- bonus pools ---------------- */
  function emptyPool() { var p = {}; POOL_KEYS.forEach(function (k) { p[k] = 0; }); return p; }
  function add(p, k, v) { if (k === 'atkHp') { p.atk += v; p.hp += v; return; } if (k === 'speed') { p.atkSpeed += v; p.gatherSpeed += v; return; } if (p[k] === undefined) p[k] = 0; p[k] += v; }
  function addBonus(p, b, scale) { if (!b) return; for (var k in b) if (typeof b[k] === 'number') add(p, k, b[k] * (scale == null ? 1 : scale)); }
  function cardStars(kills) { return D().cardStars ? D().cardStars(kills || 0) : 0; }
  // account-wide pool (shrines, cards, gear, potions, fever, lifetime stars)
  function poolAcct(st) {
    var p = emptyPool();
    D().shrines.forEach(function (s) { var lv = st.shrines[s.id] || 0; if (lv) add(p, s.effectType, s.perLevel * lv); });
    D().monsterCards.forEach(function (c) { var s = cardStars(st.monsterCardKills[c.monsterId]); if (s) add(p, c.stat, c.perStar * s); });
    SLOTS.forEach(function (sl) { var t = (D().gearTiers[sl] || [])[st.gear[sl] || 0]; if (t) addBonus(p, t.bonus); });
    var potD = 0; D().buddyPerks.forEach(function (b) { if (b.appliesTo === 'account' && pairOn(st, b)) add(p, b.effectType, b.value); });
    for (var pid in st.buffs) if (st.buffs[pid] > 0) { var po = byId(D().potions, pid); if (po) add(p, po.effectType, po.value); }
    if (st.feverT > 0) { var fb = num(C().FEVER_BONUS, 0.35) + p.feverBonus; p.atk += fb; p.atkSpeed += fb; p.gatherSpeed += fb; }
    var ls = (st.lifetimeGoldStars || 0) * num(C().STAR_MULT_PER_LIFETIME_STAR, 0.02);
    ['atk', 'hp', 'goldMult', 'xpMult', 'gatherSpeed'].forEach(function (k) { p[k] += ls; });
    var halo = ((D().ascension && D().ascension.milestones) || []).filter(function (m) { return m.effectType === 'allMult' && st.lifetimeGoldStars >= m.lifetimeStars; })[0];
    if (halo) ['atk', 'hp', 'gatherSpeed'].forEach(function (k) { p[k] += halo.value; });
    return p;
  }
  function pairOn(st, b) { return b.heroes.every(function (h) { return st.heroes[h] && st.heroes[h].unlocked; }); }
  function activeBuddyPerks(st) { return D().buddyPerks.filter(function (b) { return pairOn(st, b); }); }
  function heroStats(st, id) {
    var h = st.heroes[id], hd = hero(id), base = D().heroBaseStats(id, h.level), p = poolAcct(st);
    D().buddyPerks.forEach(function (b) { if (b.appliesTo !== 'account' && pairOn(st, b) && b.heroes.indexOf(id) >= 0) add(p, b.effectType, b.value); });
    var pr = h.promo ? byId(hd.promotions, h.promo) : null, m = (pr && pr.mult) || {}, a = (pr && pr.add) || {};
    var z = zone(h.zoneId);
    var skillBonus = pr && pr.skillBonus && pr.skillBonus[z.skillType] || 0;
    var o = {
      hp: base.hp * (1 + p.hp) * (m.hp || 1),
      atk: base.atk * (1 + p.atk) * (m.atk || 1) * (z.isBoss ? 1 + p.bossDamage : 1),
      atkSpeed: base.atkSpeed * (1 + p.atkSpeed) * (m.atkSpeed || 1),
      crit: clamp(base.critChance + p.critChance + (a.critChance || 0), 0, 0.9),
      critMult: base.critMult + p.critMult + (a.critMult || 0),
      gatherSpeed: base.gatherSpeed * (1 + p.gatherSpeed) * (m.gatherSpeed || 1) * (hd.signatureSkill === z.skillType ? (hd.signatureGatherMult || 1) : 1) * (1 + skillBonus),
      goldMult: (1 + p.goldMult) * (m.goldMult || 1), xpMult: (1 + p.xpMult) * (m.xpMult || 1), dropMult: (1 + p.dropMult) * (m.dropMult || 1),
      pool: p
    };
    o.interval = 1 / Math.max(0.1, o.atkSpeed);
    o.dps = o.atk * (1 + o.crit * (o.critMult - 1)) / o.interval;
    o.gatherTime = Math.max(0.4, z.nodeTime / o.gatherSpeed);
    return o;
  }
  function rates(st, id) {
    var h = st.heroes[id], z = zone(h.zoneId), s = heroStats(st, id), R = num(C().RESPAWN_SEC, 0.6);
    if (h.task === 'gather') return { task: 'gather', perSec: 1 / s.gatherTime, xp: (z.nodeXp || 1) * s.xpMult / s.gatherTime, key: z.nodeId, stats: s };
    var hits = Math.max(1, Math.ceil(z.hp / (s.atk * (1 + s.crit * (s.critMult - 1)))));
    var cycle = hits * s.interval + R;
    var dmgIn = (z.atk || 0) / (z.monsterAtkCd || 1.5), regen = s.hp * num(C().HERO_REGEN_PCT_PER_SEC, 0.04);
    var up = 1;
    if (dmgIn > regen) { var T = s.hp / (dmgIn - regen); up = T / (T + num(C().HERO_KO_REVIVE_SEC, 6)); }
    var kps = up / cycle;
    return { task: 'combat', kills: kps, gold: kps * z.gold * s.goldMult, xp: kps * z.xp * s.xpMult, uptime: up, cycle: cycle, stats: s };
  }

  /* ---------------- grants ---------------- */
  function gainXp(st, h, x, ev) {
    h.xp += x; var g = 0, cap = num(C().MAX_HERO_LEVEL, 50);
    while (h.level < cap && h.xp >= xpReq(h.level) && g++ < 200) { h.xp -= xpReq(h.level); h.level++; ev && ev.push({ type: 'levelup', heroId: h.id, level: h.level }); }
    if (h.level >= cap) h.xp = 0;
  }
  function addGold(st, g) { st.gold += g; st.totalGoldEarned += g; st.lifetimeGold += g; }
  function addMat(st, id, n) { if (!(n > 0)) return; st.materials[id] = (st.materials[id] || 0) + n; }
  function grantKills(st, h, z, n, ev, live) {
    if (n <= 0) return;
    var s = heroStats(st, h.id);
    var g = z.gold * s.goldMult * n, gi = live ? Math.max(1, Math.round(g)) : intAmount(st, g);
    addGold(st, gi);
    var drops = intAmount(st, n * Math.min(1, z.dropChance * s.dropMult));
    addMat(st, z.dropId, drops);
    var rare = z.rareDropId ? intAmount(st, n * Math.min(1, (z.rareDropChance || 0) * s.dropMult)) : 0;
    addMat(st, z.rareDropId, rare);
    h.kills += n; st.stats.kills += n;
    st.zoneKills[z.id] = (st.zoneKills[z.id] || 0) + n;
    st.monsterKills[z.monsterId] = (st.monsterKills[z.monsterId] || 0) + n;
    var before = st.monsterCardKills[z.monsterId] || 0, sb = cardStars(before);
    st.monsterCardKills[z.monsterId] = before + n;
    var sa = cardStars(before + n);
    if (ev) {
      if (before === 0) ev.push({ type: 'cardUnlock', monsterId: z.monsterId, zoneId: z.id, stars: sa });
      else if (sa > sb) ev.push({ type: 'cardRankUp', monsterId: z.monsterId, zoneId: z.id, stars: sa });
      if (live) ev.push({ type: 'kill', heroId: h.id, zoneId: z.id, monsterId: z.monsterId, gold: gi, xp: Math.round(z.xp * s.xpMult), drop: drops ? z.dropId : null, rare: rare ? z.rareDropId : null, boss: z.isBoss });
    }
    if (z.isBoss && !st.bossesDefeated[z.monsterId]) { st.bossesDefeated[z.monsterId] = true; st.hourglasses.h60 += 1; ev && ev.push({ type: 'bossKill', heroId: h.id, monsterId: z.monsterId }); }
    gainXp(st, h, z.xp * s.xpMult * n, ev);
    checkUnlocks(st, ev);
  }
  function grantGather(st, h, z, amount, ev, live) {
    h.acc = (h.acc || 0) + amount;
    var n = Math.floor(h.acc); h.acc -= n;
    if (n <= 0) return;
    var s = heroStats(st, h.id);
    addMat(st, z.nodeId, n);
    var cat = matCategory(z.nodeId); if (st.stats.gathered[cat] != null) st.stats.gathered[cat] += n;
    gainXp(st, h, n * (z.nodeXp || 1) * s.xpMult, ev);
    if (ev && live) ev.push({ type: 'gather', heroId: h.id, key: z.nodeId, lootKey: (mat(z.nodeId) || {}).lootKey || z.skillType, n: n });
  }
  function checkUnlocks(st, ev) {
    D().zones.forEach(function (z) {
      if (!st.unlockedZones[z.id] || !z.nextZoneId || st.unlockedZones[z.nextZoneId]) return;
      var ok = z.isBoss ? !!st.bossesDefeated[z.monsterId] : (st.zoneKills[z.id] || 0) >= z.killReq;
      if (ok) { st.unlockedZones[z.nextZoneId] = true; ev && ev.push({ type: 'zoneUnlock', zoneId: z.nextZoneId }); }
    });
    HERO_IDS.forEach(function (id) {
      var h = st.heroes[id], u = hero(id).unlock || {};
      if (h.unlocked || u.free) return;
      var free = (u.orKills && (u.orKillsMonsterId ? (st.monsterKills[u.orKillsMonsterId] || 0) : st.stats.kills) >= u.orKills) ||
        (u.orZoneUnlocked && st.unlockedZones[u.orZoneUnlocked]) || (u.orBossDefeated && st.bossesDefeated[u.orBossDefeated]);
      if (free) unlockHero(st, id, ev);
    });
  }
  function unlockHero(st, id, ev) {
    var h = st.heroes[id]; if (h.unlocked) return false;
    h.unlocked = true;
    var lv = HERO_IDS.filter(function (x) { return st.heroes[x].unlocked && x !== id; }).map(function (x) { return st.heroes[x].level; });
    var avg = lv.length ? lv.reduce(function (a, b) { return a + b; }, 0) / lv.length : 1;
    h.level = Math.max(1, Math.floor(avg * num(C().NEW_HERO_CATCHUP, 0.6)));
    var sig = hero(id).signatureSkill, best = null;
    D().zones.forEach(function (z) { if (st.unlockedZones[z.id] && z.skillType === sig) best = z; });
    if (best) { h.zoneId = best.id; h.task = 'gather'; } else { h.zoneId = st.heroes.bru.zoneId; h.task = 'combat'; }
    h.mobHp = zone(h.zoneId).hp; h.hp = heroStats(st, id).hp;
    ev && ev.push({ type: 'heroUnlock', heroId: id });
    return true;
  }
  function recruitCost(id) { var u = hero(id).unlock || {}; return u.free ? 0 : num(u.gold, 0); }
  function recruitHero(st, id) {
    var h = st.heroes[id], c = recruitCost(id);
    if (!h || h.unlocked || !c || st.gold < c) return null;
    st.gold -= c; var ev = []; unlockHero(st, id, ev); return ev;
  }

  /* ---------------- step ---------------- */
  function tickBuffs(st, dt) {
    for (var k in st.buffs) { st.buffs[k] -= dt; if (st.buffs[k] <= 0) delete st.buffs[k]; }
    if (st.autoDrink) D().potions.forEach(function (p) { if (!(st.buffs[p.id] > 0) && (st.potionStock[p.id] || 0) > 0) drinkPotion(st, p.id); });
  }
  function strike(st, h, z, s, mult, rally, ev) {
    if (h.respawn > 0 || h.ko > 0) return;
    var crit = rand(st) < (rally ? Math.min(0.95, s.crit + 0.35) : s.crit);
    var dmg = Math.max(1, Math.round(s.atk * mult * (crit ? s.critMult : 1) * (0.9 + rand(st) * 0.2)));
    h.mobHp -= dmg;
    ev.push({ type: 'hit', heroId: h.id, dmg: dmg, crit: crit, rally: !!rally, hpLeft: Math.max(0, h.mobHp), hpMax: z.hp });
    if (h.mobHp <= 0) { h.mobHp = 0; h.respawn = num(C().RESPAWN_SEC, 0.6); grantKills(st, h, z, 1, ev, true); }
  }
  function liveStep(st, dt, ev) {
    st.stats.playSec += dt;
    if (st.feverT > 0) { st.feverT = Math.max(0, st.feverT - dt); if (st.feverT === 0) ev.push({ type: 'feverEnd' }); }
    tickBuffs(st, dt);
    HERO_IDS.forEach(function (id) {
      var h = st.heroes[id]; if (!h.unlocked) return;
      var z = zone(h.zoneId), s = heroStats(st, id);
      if (h.task === 'gather') {
        h.hp = Math.min(s.hp, h.hp + s.hp * 0.2 * dt);
        h.cd -= dt;
        if (h.cd <= 0) { h.cd += s.gatherTime; ev.push({ type: 'swing', heroId: id, task: 'gather' }); grantGather(st, h, z, 1, ev, true); }
        return;
      }
      if (h.ko > 0) { h.ko -= dt; if (h.ko <= 0) { h.ko = 0; h.hp = s.hp; ev.push({ type: 'revive', heroId: id }); } return; }
      h.hp = Math.min(s.hp, h.hp + s.hp * num(C().HERO_REGEN_PCT_PER_SEC, 0.04) * dt);
      if (h.respawn > 0) { h.respawn -= dt; if (h.respawn <= 0) { h.respawn = 0; h.mobHp = z.hp; h.mcd = z.monsterAtkCd || 1.5; ev.push({ type: 'spawn', heroId: id, monsterId: z.monsterId }); } return; }
      if (!(h.mobHp > 0) || h.mobHp > z.hp) h.mobHp = z.hp;
      h.mcd -= dt;
      if (h.mcd <= 0) {
        h.mcd += z.monsterAtkCd || 1.5; h.hp -= z.atk || 0;
        ev.push({ type: 'hurt', heroId: id, dmg: z.atk || 0 });
        if (h.hp <= 0) { h.hp = 0; h.ko = num(C().HERO_KO_REVIVE_SEC, 6); ev.push({ type: 'ko', heroId: id }); return; }
      }
      h.cd -= dt;
      if (h.cd <= 0) { h.cd += s.interval; strike(st, h, z, s, 1, false, ev); }
    });
    checkUnlocks(st, ev);
  }
  function bulkAdvance(st, secs, eff, ev) {
    var t = secs * eff;
    st.stats.offlineSec += secs;
    if (st.feverT > 0) st.feverT = Math.max(0, st.feverT - secs);
    HERO_IDS.forEach(function (id) {
      var h = st.heroes[id]; if (!h.unlocked) return;
      var z = zone(h.zoneId), r = rates(st, id);
      if (r.task === 'gather') { grantGather(st, h, z, r.perSec * t, ev, false); return; }
      h.kacc = (h.kacc || 0) + r.kills * t;
      var n = Math.floor(h.kacc); h.kacc -= n;
      if (n > 0) grantKills(st, h, z, n, ev, false);
      h.hp = r.stats.hp; h.ko = 0;
    });
    tickBuffs(st, secs);
    checkUnlocks(st, ev);
  }
  function simulateStep(st, dt, isOffline) {
    var ev = []; dt = Math.max(0, num(dt, 0));
    if (!isOffline) { var n = Math.min(Math.ceil(dt / TICK - 1e-9), 50), step = n ? dt / n : 0; for (var i = 0; i < n; i++) liveStep(st, step, ev); }
    else { var left = dt; while (left > 0) { var s = Math.min(SLICE, left); bulkAdvance(st, s, num(C().OFFLINE_EFFICIENCY, 1), ev); left -= s; } }
    return ev;
  }
  function snap(st) { var o = { gold: st.gold, mats: clone(st.materials), kills: st.stats.kills, levels: {}, cards: Object.keys(st.monsterCardKills).length, zones: Object.keys(st.unlockedZones).length }; HERO_IDS.forEach(function (id) { o.levels[id] = st.heroes[id].unlocked ? st.heroes[id].level : 0; }); return o; }
  function computeOfflineGains(st, elapsedSec, opts) {
    opts = opts || {};
    var req = Math.max(0, num(elapsedSec, 0)), secs = clamp(req, 0, opts.cap || maxCap(st));
    var b = snap(st), ev = [];
    if (!opts.keepRng) st.rng = (hashStr(String(st.lastSeen) + ':' + st.seed) ^ st.rng) >>> 0;
    var eff = opts.efficiency || num(C().OFFLINE_EFFICIENCY, 1), left = secs;
    while (left > 0) { var s = Math.min(SLICE, left); bulkAdvance(st, s, eff, ev); left -= s; }
    var a = snap(st), mats = {}, levels = {};
    for (var k in a.mats) { var d = (a.mats[k] || 0) - (b.mats[k] || 0); if (d > 0) mats[k] = d; }
    for (var h in a.levels) if (b.levels[h] > 0 && a.levels[h] > b.levels[h]) levels[h] = a.levels[h] - b.levels[h];
    return { seconds: secs, requested: req, capped: req > secs, gold: a.gold - b.gold, mats: mats, kills: a.kills - b.kills, levels: levels, cardsNew: a.cards - b.cards, zonesNew: a.zones - b.zones,
      events: ev.filter(function (e) { return e.type !== 'levelup'; }), source: opts.source || 'offline' };
  }
  function catchUp(st, now) {
    now = now || Date.now();
    var elapsed = (now - num(st.lastSeen, now)) / 1000;
    st.lastSeen = now;
    if (!(elapsed >= 1)) return null; // clock rollback (negative) => 0
    return computeOfflineGains(st, elapsed, { source: 'offline' });
  }

  /* ---------------- actions ---------------- */
  function applyRallyTap(st, heroId) {
    var ev = []; heroId = heroId || st.focus;
    var h = st.heroes[heroId]; if (!h || !h.unlocked) return ev;
    st.stats.taps++;
    var z = zone(h.zoneId), s = heroStats(st, heroId);
    ev.push({ type: 'rally', heroId: heroId, task: h.task });
    if (h.task === 'gather') grantGather(st, h, z, 0.5, ev, true);
    else if (h.ko > 0) h.ko = Math.max(0, h.ko - 0.5);
    else if (h.respawn > 0) h.respawn = Math.min(h.respawn, 0.12);
    else strike(st, h, z, s, 1.5, true, ev);
    if (st.feverT <= 0) {
      st.fever = Math.min(1, st.fever + num(C().RALLY_FEVER_PER_TAP, 0.06));
      if (st.fever >= 1) { st.fever = 0; st.feverT = num(C().FEVER_DURATION_SEC, 10); st.stats.fevers++; ev.push({ type: 'fever', duration: st.feverT }); }
    }
    checkUnlocks(st, ev);
    return ev;
  }
  function recipeCost(r) { var c = {}; if (!r) return c; if (r.gold) c.gold = r.gold; for (var k in (r.materials || {})) c[k] = r.materials[k]; return c; }
  function canAfford(st, cost) { for (var k in cost) { var have = k === 'gold' ? st.gold : k === 'goldStars' ? st.goldStars : (st.materials[k] || 0); if (have < cost[k]) return false; } return true; }
  function pay(st, cost) { for (var k in cost) { if (k === 'gold') st.gold -= cost[k]; else if (k === 'goldStars') st.goldStars -= cost[k]; else st.materials[k] = (st.materials[k] || 0) - cost[k]; } }
  function nextGear(st, slot) { var arr = D().gearTiers[slot] || []; return arr[(st.gear[slot] || 0) + 1] || null; }
  function craftGear(st, slot) {
    var g = nextGear(st, slot); if (!g) return null;
    var cost = recipeCost(g.recipe); if (!canAfford(st, cost)) return null;
    pay(st, cost); st.gear[slot] = g.tier; st.stats.crafts++; st.stats.maxCraftTier = Math.max(st.stats.maxCraftTier, g.tier);
    return [{ type: 'craft', slot: slot, tier: g.tier, name: g.name }];
  }
  function craftBest(st) { var ev = [], any = true, guard = 0; while (any && guard++ < 20) { any = false; SLOTS.forEach(function (s) { var r = craftGear(st, s); if (r) { ev = ev.concat(r); any = true; } }); } return ev; }
  function canCraftAny(st) { return SLOTS.some(function (s) { var g = nextGear(st, s); return g && canAfford(st, recipeCost(g.recipe)); }); }
  function potionUnlocked(st, p) { return !p.unlockZoneId || !!st.unlockedZones[p.unlockZoneId]; }
  function brewPotion(st, id) {
    var p = byId(D().potions, id); if (!p || !potionUnlocked(st, p)) return null;
    var cost = recipeCost(p.recipe); if (!canAfford(st, cost)) return null;
    pay(st, cost); st.potionStock[id] = (st.potionStock[id] || 0) + 1; st.stats.potionsBrewed++;
    return [{ type: 'brew', potionId: id }];
  }
  function activePotionCount(st) { return Object.keys(st.buffs).filter(function (k) { return st.buffs[k] > 0; }).length; }
  function drinkPotion(st, id) {
    var p = byId(D().potions, id); if (!p || !(st.potionStock[id] > 0)) return null;
    if (!(st.buffs[id] > 0) && activePotionCount(st) >= num(C().MAX_ACTIVE_POTIONS, 3)) return null;
    var pool = emptyPool(); D().buddyPerks.forEach(function (b) { if (pairOn(st, b)) add(pool, b.effectType, b.value); });
    st.potionStock[id]--;
    st.buffs[id] = (st.buffs[id] > 0 ? st.buffs[id] : 0) + p.durationSec * (1 + pool.potionDuration);
    return [{ type: 'drink', potionId: id }];
  }
  function shrineCost(st, id) { var s = byId(D().shrines, id); if (!s) return Infinity; var lv = st.shrines[id] || 0; if (lv >= s.maxLevel) return Infinity; return D().shrineCost(s, lv); }
  function upgradeShrine(st, id) { var c = shrineCost(st, id); if (!(st.goldStars >= c)) return null; st.goldStars -= c; st.shrines[id] = (st.shrines[id] || 0) + 1; return [{ type: 'shrine', shrineId: id, level: st.shrines[id] }]; }
  function canAscend(st) { return !!D().canAscend(st); }
  function ascensionGain(st) { return canAscend(st) ? D().calcAscensionStars(st) : 0; }
  function ascend(st) {
    var gain = ascensionGain(st); if (gain < 1) return null;
    var keep = { goldStars: st.goldStars + gain, lifetimeGoldStars: st.lifetimeGoldStars + gain, ascensions: st.ascensions + 1, shrines: st.shrines, monsterCardKills: st.monsterCardKills,
      claimedQuests: st.claimedQuests, hourglasses: st.hourglasses, settings: st.settings, autoDrink: st.autoDrink, lifetimeGold: st.lifetimeGold, seed: (st.seed + 7919) >>> 0, stats: st.stats };
    var fresh = createInitialState(keep.seed, keep);
    for (var k in st) delete st[k];
    for (var k2 in fresh) st[k2] = fresh[k2];
    return [{ type: 'ascend', stars: gain }];
  }
  function questProgress(st, q) {
    var c = q.condition || {}, v = 0, t = c.target;
    switch (c.type) {
      case 'kills': v = (t && t !== 'any') ? (st.monsterKills[t] || 0) : st.stats.kills; break;
      case 'gather': v = st.stats.gathered[t] || 0; break;
      case 'goldEarned': v = st.lifetimeGold; break;
      case 'bossDefeated': v = st.bossesDefeated[t] ? 1 : 0; break;
      case 'craftGear': v = st.stats.crafts; break;
      case 'craftGearTier': v = st.stats.maxCraftTier >= num(t, 99) ? 1 : 0; break;
      case 'potionBrewed': v = st.stats.potionsBrewed; break;
      case 'heroesUnlocked': v = HERO_IDS.filter(function (id) { return st.heroes[id].unlocked; }).length; break;
      case 'goldStarsEarned': v = st.lifetimeGoldStars; break;
    }
    var n = num(c.count, 1);
    return { value: Math.min(v, n), target: n, done: v >= n, claimed: !!st.claimedQuests[q.id] };
  }
  function claimQuest(st, id) {
    var q = byId(D().quests, id); if (!q) return null;
    var p = questProgress(st, q); if (!p.done || p.claimed) return null;
    st.claimedQuests[id] = true;
    var r = q.rewards || {};
    if (r.gold) addGold(st, r.gold);
    if (r.hourglass15) st.hourglasses.h15 += r.hourglass15;
    if (r.hourglass60) st.hourglasses.h60 += r.hourglass60;
    if (r.goldStars) { st.goldStars += r.goldStars; st.lifetimeGoldStars += r.goldStars; }
    return [{ type: 'quest', questId: id, rewards: r }];
  }
  function useHourglass(st, kind) {
    var key = String(kind) === 'h60' || /60|1h/.test(String(kind)) && !/15/.test(String(kind)) ? 'h60' : 'h15';
    if (!(st.hourglasses[key] > 0)) return null;
    st.hourglasses[key]--;
    var secs = key === 'h60' ? num(C().HOURGLASS_LONG_SEC, 3600) : num(C().HOURGLASS_SHORT_SEC, 900);
    return computeOfflineGains(st, secs, { source: key, keepRng: true, efficiency: 1, cap: secs });
  }
  function assignHero(st, id, zoneId, task) {
    var h = st.heroes[id], z = byId(D().zones, zoneId);
    if (!h || !h.unlocked || !z || !st.unlockedZones[zoneId]) return false;
    if (h.zoneId !== zoneId) { h.zoneId = zoneId; h.mobHp = z.hp; h.respawn = 0.3; h.cd = 0.3; h.mcd = z.monsterAtkCd || 1.5; }
    if (task && h.task !== task) { h.task = task; h.cd = 0.3; }
    return true;
  }
  function promote(st, id, promoId) {
    var h = st.heroes[id], hd = hero(id), pr = hd && byId(hd.promotions, promoId);
    if (!h || h.promo || !pr || h.level < (pr.level || num(C().PROMOTION_LEVEL, 10))) return null;
    h.promo = promoId; return [{ type: 'promote', heroId: id, promoId: promoId }];
  }

  /* ---------------- goals / notifications ---------------- */
  function frontierZone(st) { var f = D().zones[0]; D().zones.forEach(function (z) { if (st.unlockedZones[z.id]) f = z; }); return f; }
  function notifications(st) {
    var heroes = HERO_IDS.some(function (id) { var h = st.heroes[id]; return (h.unlocked && !h.promo && h.level >= num(C().PROMOTION_LEVEL, 10)) || (!h.unlocked && recruitCost(id) && st.gold >= recruitCost(id)); });
    var town = D().quests.some(function (q) { var p = questProgress(st, q); return p.done && !p.claimed; }) || st.hourglasses.h15 + st.hourglasses.h60 > 0 && st.stats.playSec < 1;
    var forge = canCraftAny(st) || D().potions.some(function (p) { return potionUnlocked(st, p) && !(st.potionStock[p.id] > 0) && canAfford(st, recipeCost(p.recipe)); });
    var shrine = D().shrines.some(function (s) { return st.goldStars >= shrineCost(st, s.id); }) || (canAscend(st) && st.ascensions === 0);
    var fz = frontierZone(st);
    var map = fz.index > 0 && !HERO_IDS.some(function (id) { return st.heroes[id].unlocked && st.heroes[id].zoneId === fz.id; });
    return { heroes: heroes, map: map, forge: forge, town: town, shrine: shrine };
  }
  function first(n) { return String(n).split(' ')[0]; }
  function getNextGoal(st) {
    var n = notifications(st), i, id;
    for (i = 0; i < HERO_IDS.length; i++) { id = HERO_IDS[i]; if (!st.heroes[id].unlocked && recruitCost(id) && st.gold >= recruitCost(id)) return { icon: '🧑‍🤝‍🧑', text: 'Recruit ' + first(hero(id).name) + '!', tab: 'heroes', action: { type: 'recruit', heroId: id } }; }
    if (D().quests.some(function (q) { var p = questProgress(st, q); return p.done && !p.claimed; })) return { icon: '📜', text: 'Claim quest reward', tab: 'town', action: { type: 'quests' } };
    for (i = 0; i < HERO_IDS.length; i++) { id = HERO_IDS[i]; var h = st.heroes[id]; if (h.unlocked && !h.promo && h.level >= num(C().PROMOTION_LEVEL, 10)) return { icon: '🎖️', text: 'Promote ' + first(hero(id).name), tab: 'heroes', action: { type: 'promote', heroId: id } }; }
    if (canCraftAny(st)) return { icon: '🔨', text: 'Craft & Equip Best', tab: 'forge', action: { type: 'craftBest' } };
    if (n.map) { var fz = frontierZone(st); return { icon: '🗺️', text: 'Send a hero to ' + fz.name, tab: 'map', action: { type: 'zone', zoneId: fz.id } }; }
    if (D().shrines.some(function (s) { return st.goldStars >= shrineCost(st, s.id); })) return { icon: '⭐', text: 'Spend Gold Stars', tab: 'shrine', action: { type: 'shrine' } };
    for (i = 0; i < HERO_IDS.length; i++) { id = HERO_IDS[i]; if (!st.heroes[id].unlocked && recruitCost(id)) return { icon: '🪙', text: fmt(recruitCost(id)) + 'g → recruit ' + first(hero(id).name), tab: 'heroes', action: { type: 'hero', heroId: id } }; }
    var f = frontierZone(st);
    if (f.nextZoneId) { if (f.isBoss) return { icon: '👑', text: 'Defeat ' + f.monsterName, tab: 'map', action: { type: 'zone', zoneId: f.id } }; return { icon: '🗺️', text: Math.max(0, f.killReq - (st.zoneKills[f.id] || 0)) + ' kills → ' + zone(f.nextZoneId).name, tab: 'map', action: { type: 'zone', zoneId: f.id } }; }
    if (canAscend(st)) return { icon: '🌟', text: 'Ascend: +' + ascensionGain(st) + ' Gold Stars', tab: 'shrine', action: { type: 'ascend' } };
    return { icon: '👑', text: 'Defeat ' + f.monsterName, tab: 'map', action: { type: 'zone', zoneId: f.id } };
  }
  function fmt(n) {
    n = Math.floor(num(n, 0)); if (n < 10000) return String(n);
    var u = ['K', 'M', 'B', 'T', 'Qa', 'Qi'], i = -1, x = n; while (x >= 1000 && i < u.length - 1) { x /= 1000; i++; }
    return (x >= 100 ? x.toFixed(0) : x >= 10 ? x.toFixed(1) : x.toFixed(2)).replace(/\.?0+$/, '') + u[i];
  }

  /* ---------------- persistence ---------------- */
  function saveState(st, now) { try { st.lastSeen = now || Date.now(); root.localStorage.setItem(SAVE_KEY, JSON.stringify(st)); return true; } catch (e) { return false; } }
  function loadState() {
    try { var raw = root.localStorage.getItem(SAVE_KEY); if (!raw) return null; var o = JSON.parse(raw); if (!o || !o.heroes || num(o.v, 0) > VERSION) return null; return repair(o); }
    catch (e) { return null; }
  }
  function resetSave() { try { root.localStorage.removeItem(SAVE_KEY); } catch (e) {} }

  GSH.Sim = {
    VERSION: VERSION, TICK: TICK, SLICE: SLICE, SAVE_KEY: SAVE_KEY, HERO_IDS: HERO_IDS, GEAR_SLOTS: SLOTS,
    createInitialState: createInitialState, repair: repair,
    simulateStep: simulateStep, computeOfflineGains: computeOfflineGains, catchUp: catchUp, maxOfflineSec: maxCap,
    applyRallyTap: applyRallyTap, craftGear: craftGear, craftBest: craftBest, canCraftAny: canCraftAny, nextGear: nextGear, recipeCost: recipeCost, canAfford: canAfford,
    brewPotion: brewPotion, drinkPotion: drinkPotion, potionUnlocked: potionUnlocked, activePotionCount: activePotionCount,
    upgradeShrine: upgradeShrine, shrineCost: shrineCost, ascend: ascend, ascensionGain: ascensionGain, canAscend: canAscend,
    claimQuest: claimQuest, questProgress: questProgress, useHourglass: useHourglass,
    assignHero: assignHero, promote: promote, recruitHero: recruitHero, recruitCost: recruitCost, unlockHero: unlockHero,
    heroStats: heroStats, rates: rates, poolAcct: poolAcct, xpReq: xpReq, cardStars: cardStars, activeBuddyPerks: activeBuddyPerks,
    notifications: notifications, getNextGoal: getNextGoal, frontierZone: frontierZone, fmt: fmt, zone: zone, hero: hero, mat: mat,
    saveState: saveState, loadState: loadState, resetSave: resetSave
  };
})();
