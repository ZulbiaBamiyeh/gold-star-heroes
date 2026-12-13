/* GOLD STAR HEROES — src/ui-app.js
 * Owner: Lead Engineer & Art Designer. Phone-first 100dvh UI: 38px status strip, 3× integer pixel stage
 * (+ native-DPR overlay pass), 68px hero strip, scrollable control deck, 60px 5-tab nav, AFK modal, card toasts.
 */
(function () {
  'use strict';
  var GSH = window.GSH || {}, S = GSH.Sim, D = GSH.DATA, Art = GSH.Art, Copy = GSH.Copy || {};
  var Au = GSH.Audio || { init: function () {}, play: function () {}, setMuted: function () {}, isMuted: function () { return false; } };
  var HIDS = S.HERO_IDS, SLOTS = S.GEAR_SLOTS, fmt = S.fmt;
  var $ = function (id) { return document.getElementById(id); };
  var st, tab = 'heroes', scale = 3, LOGH = 112, logW = 130, cssW = 390, cssH = 336, dpr = 1;
  var cv, cx, pix, px, deck, lastDeck = '', pointerDown = false, pendingRender = false, modalOpen = false;
  var tAnim = 0, hitstop = 0, shake = 0, floats = [], loot = [], parts = [], bubble = null, nextBanter = 18;
  var heroFx = { action: 0, flash: 0, lunge: 0 }, monFx = { flash: 0, squash: 0, dead: 0, spawn: 0 };
  var GROUND = 84, lastSave = 0, touched = false;
  var ACT = { combat: '⚔️', wood: '🪓', ore: '⛏️', fish: '🎣' };
  var TAB_DEF = [['heroes', '🛡️', 'HEROES'], ['map', '🗺️', 'MAP'], ['forge', '🔨', 'FORGE'], ['town', '🏘️', 'TOWN'], ['shrine', '⭐', 'SHRINE']];
  var STAT_NAME = { atk: 'Damage', hp: 'HP', atkHp: 'Damage & HP', atkSpeed: 'Attack Speed', speed: 'Speed', gatherSpeed: 'Gather Speed', goldMult: 'Gold', xpMult: 'XP', dropMult: 'Drops', critChance: 'Crit', critMult: 'Crit Dmg', bossDamage: 'Boss Dmg', feverBonus: 'Fever', potionDuration: 'Potion Time', goldStarMult: 'Gold Stars', offlineCapSec: 'AFK Cap' };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pct(v) { return (v > 0 ? '+' : '') + Math.round(v * 100) + '%'; }
  function effText(k, v) { if (k === 'offlineCapSec') return '+' + Math.round(v / 60) + 'm ' + STAT_NAME[k]; return pct(v) + ' ' + (STAT_NAME[k] || k); }
  function bonusText(b) { var o = []; for (var k in (b || {})) if (typeof b[k] === 'number' && b[k]) o.push(effText(k, b[k])); return o.join(', '); }
  function dur(s) { s = Math.floor(s); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? h + 'h ' + m + 'm' : m ? m + 'm ' + (s % 60) + 's' : (s % 60) + 's'; }
  function heroName(id) { return (S.hero(id) || {}).name || id; }
  function first(id) { return heroName(id).split(' ')[0]; }
  function lootKeyOf(id) { if (id === 'gold' || id === 'star' || id === 'hourglass' || id === 'potion' || id === 'card') return id; var m = S.mat(id); return m ? m.lootKey : 'drop'; }
  var iconCache = {};
  function lootIcon(key) {
    key = lootKeyOf(key);
    if (iconCache[key]) return iconCache[key];
    var c = document.createElement('canvas'); c.width = 36; c.height = 36; var g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    var m = document.createElement('canvas'); m.width = 12; m.height = 12; var mg = m.getContext('2d'); mg.imageSmoothingEnabled = false;
    try { Art.drawLoot(mg, 6, 11, key); } catch (e) {}
    g.drawImage(m, 0, 0, 36, 36);
    return (iconCache[key] = c.toDataURL());
  }
  function monIcon(mid, lock) {
    var k = 'm:' + mid; if (iconCache[k]) return iconCache[k];
    var z = D.zones.filter(function (x) { return x.monsterId === mid; })[0] || {};
    var sz = z.isBoss ? 26 : 18;
    var m = document.createElement('canvas'); m.width = sz; m.height = sz; var mg = m.getContext('2d'); mg.imageSmoothingEnabled = false;
    try { Art.drawMonster(mg, sz / 2, sz - 1, mid, 0, 1, false); } catch (e) {}
    var c = document.createElement('canvas'); c.width = 54; c.height = 54; var g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    g.drawImage(m, 0, 0, 54, 54);
    return (iconCache[k] = c.toDataURL());
  }
  function portrait(id) {
    try {
      var h = st.heroes[id], gk = h && h.unlocked && h.task === 'gather' ? (S.zone(h.zoneId) || {}).skillType : null;
      return Art.getPortraitDataUrl(id, st.gear.hat, st.gear.weapon, st.gear.armor, st.gear.tool, gk);
    } catch (e) { return ''; }
  }
  function nodeX() { var h = st.heroes[st.focus]; try { return Art.nodeX(logW, h.task); } catch (e) { return Math.round(logW * 0.72); } }
  function costChips(cost) {
    var o = [];
    for (var k in cost) {
      var have = k === 'gold' ? st.gold : (st.materials[k] || 0), ok = have >= cost[k];
      var nm = k === 'gold' ? 'Gold' : ((S.mat(k) || {}).name || k);
      o.push('<span class="chip ' + (ok ? 'ok' : 'no') + '" title="' + esc(nm) + '"><img alt="" src="' + lootIcon(k) + '">' + fmt(Math.min(have, cost[k])) + '/' + fmt(cost[k]) + '</span>');
    }
    return '<div class="chips">' + o.join('') + '</div>';
  }

  /* ---------------- boot ---------------- */
  function boot() {
    try { Art && Art.init && Art.init(); } catch (e) { console.warn('Art.init', e); }
    st = S.loadState() || S.createInitialState();
    var away = S.catchUp(st);
    Au.setMuted(!!st.settings.muted);
    cv = $('cv'); cx = cv.getContext('2d'); pix = document.createElement('canvas'); px = pix.getContext('2d'); deck = $('deck');
    buildTabs(); bindUI(); resize();
    window.addEventListener('resize', resize);
    if (window.visualViewport) window.visualViewport.addEventListener('resize', resize);
    renderAll(true);
    if (away && away.seconds >= 60) showGains(away);
    if (st.stats.taps < 3) $('hint').hidden = false;
    S.saveState(st);
    lastT = performance.now();
    requestAnimationFrame(frame);
    setInterval(function () { if (!modalOpen) S.saveState(st); }, 5000);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) S.saveState(st);
      else { var g = S.catchUp(st); lastT = performance.now(); if (g && g.seconds >= 60) showGains(g); renderAll(true); }
    });
    window.addEventListener('pagehide', function () { S.saveState(st); });
    window.addEventListener('beforeunload', function () { S.saveState(st); });
    window.__GSH_STATE = function () { return st; };
  }

  function resize() {
    var stage = $('stage');
    cssW = Math.max(120, Math.round(stage.clientWidth));
    cssH = Math.round(stage.clientHeight);
    scale = cssH >= 336 ? 3 : 2;
    logW = Math.round(cssW / scale);
    dpr = Math.max(1, Math.min(3, Math.round(window.devicePixelRatio || 1)));
    pix.width = logW; pix.height = LOGH;
    cv.width = cssW * dpr; cv.height = cssH * dpr;
    px.imageSmoothingEnabled = false;
  }

  /* ---------------- input ---------------- */
  function bindUI() {
    // AudioContext may only start inside a user-activation event (pointerdown is NOT one for touch)
    var unlockAudio = function () { if (!touched) { touched = true; try { Au.init(); } catch (e) {} } };
    ['pointerup', 'touchend', 'click', 'keydown'].forEach(function (n) { document.addEventListener(n, unlockAudio, true); });
    $('stage').addEventListener('pointerdown', function (e) { e.preventDefault(); rally(e); });
    $('mute').addEventListener('click', function () { st.settings.muted = !st.settings.muted; Au.setMuted(st.settings.muted); renderTop(); });
    var de = document.documentElement, canFS = !!(de.requestFullscreen || de.webkitRequestFullscreen) && document.fullscreenEnabled !== false;
    if (!canFS) $('full').style.display = 'none';
    $('full').addEventListener('click', function () {
      try {
        var fe = document.fullscreenElement || document.webkitFullscreenElement;
        if (fe) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); }
        else { var p = (de.requestFullscreen || de.webkitRequestFullscreen).call(de, { navigationUI: 'hide' }); if (p && p.catch) p.catch(function () {}); }
      } catch (e) {}
    });
    $('goal').addEventListener('click', function () { var g = S.getNextGoal(st); Au.play('click'); warpGoal(g); });
    deck.addEventListener('pointerdown', function () { pointerDown = true; });
    var up = function () { setTimeout(function () { pointerDown = false; if (pendingRender) renderDeck(); }, 60); };
    window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    document.addEventListener('click', onAct);
  }
  function warpGoal(g) {
    setTab(g.tab);
    var a = g.action || {}, sel = null;
    if (a.heroId && st.heroes[a.heroId] && st.heroes[a.heroId].unlocked && a.type !== 'recruit') st.focus = a.heroId;
    if (a.type === 'craftBest') sel = '[data-anchor="craftbest"]';
    else if (a.type === 'zone') sel = '[data-anchor="z_' + a.zoneId + '"]';
    else if (a.type === 'recruit' || a.type === 'hero') sel = '[data-anchor="h_' + a.heroId + '"]';
    else if (a.type === 'quests') sel = '[data-anchor="quests"]';
    else if (a.type === 'ascend') sel = '[data-anchor="ascend"]';
    else if (a.type === 'promote') sel = '[data-anchor="promo"]';
    renderAll(true);
    if (sel) { var el = deck.querySelector(sel); if (el) { el.scrollIntoView({ block: 'center' }); el.classList.remove('hl'); void el.offsetWidth; el.classList.add('hl'); } }
  }
  function setTab(t) { if (tab !== t) { tab = t; deck.scrollTop = 0; } renderAll(true); }
  function onAct(e) {
    var b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
    var a = b.getAttribute('data-act'), v = b.getAttribute('data-v'), w = b.getAttribute('data-w'), r = null, snd = 'click';
    switch (a) {
      case 'tab': setTab(v); Au.play('click'); return;
      case 'hero': st.focus = v; floats.length = 0; loot.length = 0; Au.play('click'); renderAll(true); return;
      case 'task': S.assignHero(st, st.focus, st.heroes[st.focus].zoneId, v); break;
      case 'assign': S.assignHero(st, st.focus, v, w); floats.length = 0; loot.length = 0; break;
      case 'recruit': r = S.recruitHero(st, v); if (r) { snd = 'levelup'; handleEvents(r); } break;
      case 'promote': r = S.promote(st, st.focus, v); if (r) { snd = 'levelup'; toast('🎖️', 'PROMOTED!', (Copy.getPromotionLine ? Copy.getPromotionLine(v) : v)); } break;
      case 'craft': r = S.craftGear(st, v); if (r) { snd = 'craft'; craftToast(r); } break;
      case 'craftbest': r = S.craftBest(st); if (r && r.length) { snd = 'craft'; craftToast(r); } break;
      case 'brew': r = S.brewPotion(st, v); if (r) snd = 'craft'; break;
      case 'drink': r = S.drinkPotion(st, v); if (r) snd = 'quest'; break;
      case 'autodrink': st.autoDrink = !st.autoDrink; break;
      case 'claim': r = S.claimQuest(st, v); if (r) { snd = 'quest'; var q = Copy.getNpcQuest ? Copy.getNpcQuest(v) : null; toast('📜', 'QUEST COMPLETE', q && q.toast || 'Reward claimed!'); } break;
      case 'hourglass': r = S.useHourglass(st, v); if (r) { Au.play('afk'); showGains(r); } break;
      case 'shrine': r = S.upgradeShrine(st, v); if (r) snd = 'star'; break;
      case 'ascend':
        if (b.getAttribute('data-armed') !== '1') { b.setAttribute('data-armed', '1'); b.textContent = 'Tap again to ASCEND'; pendingRender = false; return; }
        r = S.ascend(st); if (r) { snd = 'star'; toast('🌟', 'ASCENDED!', '+' + r[0].stars + ' Gold Stars. The beans are back.'); S.saveState(st); } break;
      case 'reset':
        if (b.getAttribute('data-armed') !== '1') { b.setAttribute('data-armed', '1'); b.textContent = 'Tap again: ERASE save'; return; }
        S.resetSave(); st = S.createInitialState(); S.saveState(st); toast('🧹', 'FRESH START', 'Ledgerton shredded the paperwork.'); break;
      case 'claimall': closeModal(); return;
      default: return;
    }
    Au.play(snd);
    renderAll(true);
  }
  function craftToast(r) { var last = r[r.length - 1]; toast('🔨', r.length > 1 ? r.length + ' UPGRADES CRAFTED' : 'CRAFTED!', last.name + (Copy.getGearTooltip ? ' — ' + Copy.getGearTooltip(last.slot, last.tier) : '')); }

  function rally(e) {
    if (modalOpen) return;
    $('hint').hidden = true;
    var ev = S.applyRallyTap(st, st.focus);
    Au.play('rally');
    // instant loot magnet
    loot.forEach(function (l) { l.magnet = true; });
    var h = st.heroes[st.focus], col = { bru: '#FFB347', pip: '#7DD3FC', murt: '#C084FC', pocket: '#FDE047' }[st.focus];
    var hx = heroX(), tx = h.task === 'gather' ? nodeX() : monX();
    for (var i = 0; i < 10; i++) parts.push({ x: tx, y: GROUND - 10, vx: (Math.random() - 0.5) * 90, vy: -40 - Math.random() * 60, life: 0.45, c: col, s: 1 });
    if (st.focus === 'pip') for (var j = 0; j < 3; j++) parts.push({ x: hx + 6, y: GROUND - 10 - j * 3, vx: 160, vy: -10 + j * 8, life: 0.25, c: '#E0F2FE', s: 2, arrow: true });
    if (e && e.clientX != null) { var rc = cv.getBoundingClientRect(); floats.push({ x: e.clientX - rc.left, y: e.clientY - rc.top, t: 0, txt: '✦', col: col, sz: 18, css: true }); }
    handleEvents(ev);
  }

  /* ---------------- events -> juice ---------------- */
  function heroX() { return Math.round(logW * 0.36); }
  function monX() { return Math.round(logW * 0.68); }
  function handleEvents(ev) {
    for (var i = 0; i < ev.length; i++) {
      var e = ev[i], f = e.heroId === st.focus;
      switch (e.type) {
        case 'hit':
          if (!f) break;
          heroFx.action = 0.14; heroFx.lunge = 0.14; monFx.flash = 0.08; monFx.squash = 0.18;
          floats.push({ x: monX() + (Math.random() * 8 - 4), y: GROUND - 22, t: 0, txt: e.crit ? e.dmg + '!' : String(e.dmg), col: e.crit ? '#F5B942' : '#FFFFFF', sz: e.crit ? 22 : 15 });
          if (e.crit) { hitstop = 0.05; shake = 0.12; Au.play('crit'); } else Au.play('hit');
          break;
        case 'kill':
          if (!f) break;
          hitstop = 0.05; monFx.dead = 0.6; shake = Math.max(shake, e.boss ? 0.3 : 0.08);
          spawnLoot('gold', monX(), 1 + Math.min(3, Math.floor(e.gold / 10)));
          if (e.drop) spawnLoot(e.drop, monX(), 1);
          if (e.rare) spawnLoot(e.rare, monX(), 1);
          floats.push({ x: monX(), y: GROUND - 34, t: 0, txt: '+' + e.xp + ' XP', col: '#4ADE80', sz: 13 });
          for (var p = 0; p < 14; p++) parts.push({ x: monX(), y: GROUND - 8, vx: (Math.random() - 0.5) * 120, vy: -30 - Math.random() * 80, life: 0.5, c: ['#FAF4E8', '#F5B942', '#FF5C6C'][p % 3], s: 1 });
          break;
        case 'spawn': if (f) { monFx.dead = 0; monFx.spawn = 0.3; } break;
        case 'swing':
          if (!f) break;
          heroFx.action = 0.18; heroFx.lunge = 0.1;
          var z = S.zone(st.heroes[st.focus].zoneId); Au.play(z.skillType === 'wood' ? 'chop' : z.skillType === 'ore' ? 'mine' : 'fish');
          for (var q = 0; q < 5; q++) parts.push({ x: nodeX() - 4, y: GROUND - 12, vx: (Math.random() - 0.5) * 60, vy: -30 - Math.random() * 40, life: 0.4, c: z.skillType === 'wood' ? '#86EFAC' : z.skillType === 'ore' ? '#FDE68A' : '#7DD3FC', s: 1 });
          break;
        case 'gather': if (f) { spawnLoot(e.key, nodeX() - 4, 1); floats.push({ x: nodeX() - 4, y: GROUND - 30, t: 0, txt: '+' + e.n + ' ' + ((S.mat(e.key) || {}).name || ''), col: '#38BDF8', sz: 12 }); } break;
        case 'hurt': if (f) heroFx.flash = 0.08; break;
        case 'ko': if (f) toast('💫', 'KNOCKED OUT', first(e.heroId) + ' is having a little lie-down.'); break;
        case 'levelup': if (f || e.level % 5 === 0) { Au.play('levelup'); if (f) floats.push({ x: heroX(), y: GROUND - 30, t: 0, txt: 'LEVEL ' + e.level + '!', col: '#F5B942', sz: 16 }); } break;
        case 'cardUnlock': cardToast(e.monsterId, true, e.stars); break;
        case 'cardRankUp': cardToast(e.monsterId, false, e.stars); break;
        case 'zoneUnlock': toast('🗺️', 'NEW ZONE', S.zone(e.zoneId).name + ' unlocked!'); break;
        case 'heroUnlock': Au.play('levelup'); toast('<img alt="" src="' + portrait(e.heroId) + '">', 'NEW HERO!', heroName(e.heroId) + ' joined the squad.', true); nextBanter = Math.min(nextBanter, 3); break;
        case 'bossKill': Au.play('boss'); toast('👑', 'BOSS DEFEATED', S.zone(D.zones.filter(function (z2) { return z2.monsterId === e.monsterId; })[0].id).monsterName + ' — +1 ⏳ 1h Hourglass'); break;
        case 'fever': Au.play('fever'); shake = 0.25; floats.push({ x: logW / 2, y: 30, t: 0, txt: 'FEVER! +' + Math.round(((D.constants && D.constants.FEVER_BONUS) || 0.35) * 100) + '%', col: '#FF5C6C', sz: 24 }); break;
      }
    }
  }
  function spawnLoot(key, x, n) {
    for (var i = 0; i < n; i++) loot.push({ key: lootKeyOf(key), x: x, y: GROUND - 12, vx: (Math.random() * 2 - 1) * 28 - 6, vy: -70 - Math.random() * 30, t: 0, bounced: false, rest: false, magnet: false });
    if (loot.length > 40) loot.splice(0, loot.length - 40);
  }
  var toastQ = [];
  function toast(icon, title, body, isImg) {
    var box = $('toasts'); while (box.children.length >= 2) box.removeChild(box.firstChild);
    var d = document.createElement('div'); d.className = 'toast';
    d.innerHTML = (isImg || /^<img/.test(icon) ? icon : '<span style="font-size:22px">' + icon + '</span>') + '<div><b>' + esc(title) + '</b>' + esc(body) + '</div>';
    box.appendChild(d);
    setTimeout(function () { d.classList.add('out'); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 320); }, 2800);
  }
  function cardToast(mid, isNew, stars) {
    var c = D.monsterCards.filter(function (x) { return x.monsterId === mid; })[0] || {};
    var z = D.zones.filter(function (x) { return x.monsterId === mid; })[0] || {};
    var box = $('toasts'); if (box.children.length >= 3) box.removeChild(box.firstChild);
    var d = document.createElement('div'); d.className = 'toast card';
    d.innerHTML = '<img alt="" src="' + monIcon(mid) + '"><div><b>' + (isNew ? 'NEW MONSTER CARD!' : 'CARD RANK UP ★' + stars) + '</b>' + esc(z.monsterName || mid) + ' · ' + esc(effText(c.stat, (c.perStar || 0) * Math.max(1, stars || 1))) + '</div>';
    box.appendChild(d); Au.play('star');
    setTimeout(function () { d.classList.add('out'); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 320); }, 3000);
  }

  /* ---------------- loop + stage render ---------------- */
  var lastT = 0, acc = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    var dt = Math.min(0.25, Math.max(0, (now - lastT) / 1000)); lastT = now;
    if (!modalOpen) {
      acc += dt;
      while (acc >= S.TICK) { acc -= S.TICK; handleEvents(S.simulateStep(st, S.TICK, false)); }
    }
    if (hitstop > 0) { hitstop -= dt; } else { tAnim += dt; updateFx(dt); }
    drawStage();
    uiTick += dt; if (uiTick > 0.25) { uiTick = 0; renderAll(false); }
  }
  var uiTick = 0;
  function updateFx(dt) {
    heroFx.action = Math.max(0, heroFx.action - dt); heroFx.lunge = Math.max(0, heroFx.lunge - dt); heroFx.flash = Math.max(0, heroFx.flash - dt);
    monFx.flash = Math.max(0, monFx.flash - dt); monFx.squash = Math.max(0, monFx.squash - dt); monFx.spawn = Math.max(0, monFx.spawn - dt); shake = Math.max(0, shake - dt);
    if (monFx.dead > 0) monFx.dead = Math.max(0, monFx.dead - dt);
    for (var i = floats.length - 1; i >= 0; i--) { floats[i].t += dt; if (floats[i].t > 0.9) floats.splice(i, 1); }
    for (var j = parts.length - 1; j >= 0; j--) { var p = parts[j]; p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; if (!p.arrow) p.vy += 260 * dt; if (p.life <= 0) parts.splice(j, 1); }
    var vac = (D.constants && D.constants.LOOT_VACUUM_SEC) || 1.5;
    for (var k = loot.length - 1; k >= 0; k--) {
      var l = loot[k]; l.t += dt;
      if (l.t > vac) l.magnet = true;
      if (l.magnet) {
        var tx = 6, ty = 4, dx = tx - l.x, dy = ty - l.y, d = Math.sqrt(dx * dx + dy * dy);
        var sp = 120 + l.t * 160; l.x += dx / d * sp * dt; l.y += dy / d * sp * dt;
        if (d < 6) { loot.splice(k, 1); Au.play('loot'); }
        continue;
      }
      if (!l.rest) {
        l.vy += 240 * dt; l.x += l.vx * dt; l.y += l.vy * dt;
        if (l.y >= GROUND) { l.y = GROUND; if (!l.bounced) { l.bounced = true; l.vy *= -0.45; l.vx *= 0.6; } else { l.rest = true; } }
      }
    }
    if (bubble) { bubble.t -= dt; if (bubble.t <= 0) bubble = null; }
    nextBanter -= dt;
    if (nextBanter <= 0) {
      nextBanter = 22 + Math.random() * 14;
      var others = HIDS.filter(function (x) { return x !== st.focus && st.heroes[x].unlocked; });
      if (others.length && Copy.getBanter) { var o = others[Math.floor(Math.random() * others.length)]; bubble = { txt: Copy.getBanter(st.focus, o), t: 4.5 }; }
    }
  }
  function drawStage() {
    var h = st.heroes[st.focus], z = S.zone(h.zoneId);
    px.setTransform(1, 0, 0, 1, 0, 0); px.imageSmoothingEnabled = false;
    var sx = shake > 0 ? Math.round((Math.random() - 0.5) * 2) : 0, sy = shake > 0 ? Math.round((Math.random() - 0.5) * 2) : 0;
    px.save(); px.translate(sx, sy);
    try { Art.drawStageBg(px, logW, LOGH, z.worldId, z.id, tAnim * 1000, h.task); } catch (e) { px.fillStyle = '#5FBF4A'; px.fillRect(0, 0, logW, LOGH); }
    var walk = Math.floor(tAnim * 4) % 2;
    var frameName = h.ko > 0 ? 'idle' : heroFx.action > 0 ? 'action' : (walk ? 'walk' : 'idle');
    var hx = heroX() + (heroFx.lunge > 0 ? 3 : 0), bob = (frameName === 'idle' && Math.floor(tAnim * 2) % 2) ? 1 : 0;
    // monster
    if (h.task === 'combat') {
      var mx = monX(), my = GROUND;
      if (monFx.dead <= 0 && h.respawn <= 0) {
        var hop = Math.abs(Math.sin(tAnim * 3)) * 2 | 0;
        px.save(); px.translate(mx, my);
        var sq = monFx.squash > 0 ? monFx.squash / 0.18 * 0.18 : (monFx.spawn > 0 ? -monFx.spawn : 0);
        px.scale(1 + sq, 1 - sq);
        try { Art.drawMonster(px, 0, -hop, z.monsterId, Math.floor(tAnim * 3), -1, monFx.flash > 0); } catch (e) {}
        px.restore();
      }
    }
    px.save();
    if (h.ko > 0) { px.globalAlpha = 0.5 + 0.3 * Math.sin(tAnim * 8); }
    try { Art.drawHero(px, hx, GROUND - bob, st.focus, frameName, st.gear.hat, st.gear.weapon, 1, heroFx.flash > 0, st.gear.armor, st.gear.tool, h.task === 'gather' ? z.skillType : null); } catch (e) {}
    px.restore();
    for (var i = 0; i < loot.length; i++) { var l = loot[i]; var by = l.rest ? Math.round(Math.sin(tAnim * 5 + i) * 1) : 0; try { Art.drawLoot(px, Math.round(l.x), Math.round(l.y + by), l.key); } catch (e) {} }
    for (var j = 0; j < parts.length; j++) { var p = parts[j]; px.fillStyle = p.c; px.fillRect(Math.round(p.x), Math.round(p.y), p.arrow ? 4 : p.s, p.s); }
    if (st.feverT > 0) { px.fillStyle = 'rgba(255,92,108,' + (0.08 + 0.05 * Math.sin(tAnim * 10)) + ')'; px.fillRect(0, 0, logW, LOGH); }
    px.restore();
    // blit 3x integer
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.imageSmoothingEnabled = false;
    cx.fillStyle = '#1A1625'; cx.fillRect(0, 0, cv.width, cv.height);
    var k = scale * dpr;
    cx.drawImage(pix, 0, 0, logW, LOGH, Math.round((cv.width - logW * k) / 2), 0, logW * k, LOGH * k);
    // native-DPR overlay pass
    cx.setTransform(dpr, 0, 0, dpr, (cv.width - logW * k) / 2 / 1, 0);
    var S3 = scale;
    if (h.task === 'combat' && monFx.dead <= 0 && h.respawn <= 0) {
      var bw = z.isBoss ? 84 : 54, bx = monX() * S3 - bw / 2, byy = (GROUND - (z.isBoss ? 30 : 22)) * S3 - 14;
      cx.fillStyle = '#1A1625'; cx.fillRect(bx - 2, byy - 2, bw + 4, 9);
      cx.fillStyle = '#4a1d26'; cx.fillRect(bx, byy, bw, 5);
      cx.fillStyle = '#FF5C6C'; cx.fillRect(bx, byy, Math.max(0, bw * h.mobHp / z.hp), 5);
      if (z.isBoss) text(z.monsterName, monX() * S3, byy - 8, 11, '#F5B942');
    }
    // hero hp
    var hs = S.heroStats(st, st.focus);
    if (h.task === 'combat') { var hbw = 34, hbx = heroX() * S3 - hbw / 2, hby = (GROUND - 20) * S3 - 10; cx.fillStyle = '#1A1625'; cx.fillRect(hbx - 2, hby - 2, hbw + 4, 7); cx.fillStyle = '#4ADE80'; cx.fillRect(hbx, hby, Math.max(0, hbw * h.hp / hs.hp), 3); }
    for (var f = 0; f < floats.length; f++) {
      var fl = floats[f], a = 1 - Math.max(0, fl.t - 0.55) / 0.35, pop = fl.t < 0.1 ? 1 + (0.1 - fl.t) * 4 : 1;
      cx.globalAlpha = Math.max(0, a);
      if (fl.css) text(fl.txt, fl.x - (cv.width - logW * k) / 2 / dpr, fl.y - fl.t * 30, fl.sz, fl.col);
      else text(fl.txt, fl.x * S3, fl.y * S3 - fl.t * 40, fl.sz * pop, fl.col);
      cx.globalAlpha = 1;
    }
    if (bubble) drawBubble(bubble.txt, heroX() * S3, (GROUND - 24) * S3);
    // fever bar along bottom edge
    var W = logW * S3, fy = cssH - 6;
    cx.fillStyle = '#1A1625'; cx.fillRect(0, fy - 1, W, 7);
    var fv = st.feverT > 0 ? st.feverT / ((D.constants && D.constants.FEVER_DURATION_SEC) || 10) : st.fever;
    var gr = cx.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, '#F5B942'); gr.addColorStop(1, '#FF5C6C');
    cx.fillStyle = st.feverT > 0 ? (Math.floor(tAnim * 8) % 2 ? '#FF5C6C' : '#FFE27A') : gr; cx.fillRect(0, fy, W * fv, 5);
    text(st.feverT > 0 ? 'FEVER ' + Math.ceil(st.feverT) + 's' : 'FEVER', W - 34, fy - 7, 10, st.feverT > 0 ? '#FF5C6C' : '#FAF4E8');
  }
  function text(t, x, y, sz, col) {
    cx.font = '900 ' + Math.round(sz) + 'px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
    cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.lineJoin = 'round';
    cx.lineWidth = Math.max(3, sz / 4); cx.strokeStyle = '#1A1625'; cx.strokeText(t, x, y);
    cx.fillStyle = col; cx.fillText(t, x, y);
  }
  function drawBubble(t, x, y) {
    cx.font = '800 11px system-ui,-apple-system,sans-serif';
    var w = Math.min(cssW - 16, cx.measureText(t).width + 14), bx = Math.max(8, Math.min(cssW - 8 - w, x - w / 2)), by = y - 34;
    cx.fillStyle = '#1A1625'; cx.fillRect(bx - 2, by - 2, w + 4, 24);
    cx.fillStyle = '#FAF4E8'; cx.fillRect(bx, by, w, 20);
    cx.fillRect(x - 3, by + 20, 6, 4);
    cx.fillStyle = '#1A1625'; cx.textAlign = 'left'; cx.textBaseline = 'middle';
    var tt = t; while (cx.measureText(tt).width > w - 12 && tt.length > 4) tt = tt.slice(0, -2);
    if (tt !== t) tt = tt.slice(0, -1) + '…';
    cx.fillText(tt, bx + 7, by + 10);
  }

  /* ---------------- DOM render ---------------- */
  function buildTabs() {
    $('tabs').innerHTML = TAB_DEF.map(function (t) { return '<button class="tab" data-act="tab" data-v="' + t[0] + '" id="tab_' + t[0] + '"><span class="ic">' + t[1] + '</span>' + t[2] + '<i class="dot" hidden></i></button>'; }).join('');
  }
  function renderAll(force) { renderTop(); renderStrip(); renderTabs(); renderInfo(); if (force) { lastDeck = ''; } renderDeck(); }
  function renderTop() {
    $('gold').lastChild.textContent = fmt(st.gold);
    $('stars').lastChild.textContent = fmt(st.goldStars);
    var g = S.getNextGoal(st);
    $('goal').firstChild.textContent = g.icon; $('goal').lastChild.textContent = g.text;
    $('goal').classList.toggle('pulse', /Recruit|Claim|Craft|Promote|Spend|Ascend/.test(g.text));
    $('mute').textContent = st.settings.muted ? '🔇' : '🔊';
  }
  var lastStrip = '';
  function renderStrip() {
    var html = HIDS.map(function (id) {
      var h = st.heroes[id], hd = S.hero(id), z = S.zone(h.zoneId);
      if (!h.unlocked) {
        var u = hd.unlock || {}, cta = '🪙' + fmt(u.gold || 0), ready = !!(u.gold && st.gold >= u.gold);
        return '<button class="hc lock" data-act="tab" data-v="heroes"><img alt="" src="' + portrait(id) + '"><div class="meta"><div class="nm">' + esc(first(id)) + '</div><div class="lv' + (ready ? ' rdy' : '') + '">' + esc(cta) + '</div></div>' + (ready ? '<i class="dot"></i>' : '') + '</button>';
      }
      var badge = h.ko > 0 ? '💫' : h.task === 'combat' ? ACT.combat : ACT[z.skillType];
      var xp = Math.min(100, h.xp / S.xpReq(h.level) * 100);
      var promo = !h.promo && h.level >= ((D.constants && D.constants.PROMOTION_LEVEL) || 10);
      return '<button class="hc' + (st.focus === id ? ' on' : '') + '" data-act="hero" data-v="' + id + '" aria-label="' + esc(hd.name) + '"><img alt="" src="' + portrait(id) + '"><span class="badge">' + badge + '</span><div class="meta"><div class="nm">' + esc(first(id)) + '</div><div class="lv">Lv ' + h.level + '</div><div class="bar"><i style="width:' + xp.toFixed(0) + '%"></i></div></div>' + (promo ? '<i class="dot"></i>' : '') + '</button>';
    }).join('');
    if (html !== lastStrip) { $('strip').innerHTML = html; lastStrip = html; }
  }
  function renderTabs() {
    var n = S.notifications(st);
    TAB_DEF.forEach(function (t) { var b = $('tab_' + t[0]); b.classList.toggle('on', tab === t[0]); b.querySelector('.dot').hidden = !n[t[0]] || tab === t[0]; });
  }
  var lastInfo = '';
  function renderInfo() {
    var h = st.heroes[st.focus], z = S.zone(h.zoneId);
    var act = h.task === 'combat' ? ACT.combat + ' ' + z.monsterName : ACT[z.skillType] + ' ' + z.nodeName;
    var prog = z.nextZoneId && !st.unlockedZones[z.nextZoneId] && h.task === 'combat' ? '<span class="tag">' + Math.min(st.zoneKills[z.id] || 0, z.killReq) + '/' + z.killReq + '</span>' : '';
    var bf = Object.keys(st.buffs).length ? '<span class="tag">🧪×' + Object.keys(st.buffs).length + '</span>' : '';
    var html = '<span class="tag">' + esc(first(st.focus)) + ' · ' + esc(z.name) + '</span><span class="tag">' + esc(act) + '</span>' + prog + bf;
    if (html !== lastInfo) { $('sinfo').innerHTML = html; lastInfo = html; }
  }
  function renderDeck() {
    var html;
    try { html = ({ heroes: deckHeroes, map: deckMap, forge: deckForge, town: deckTown, shrine: deckShrine })[tab](); }
    catch (e) { console.error(e); html = '<div class="card">Oops: ' + esc(e.message) + '</div>'; }
    if (html === lastDeck) return;
    if (pointerDown) { pendingRender = true; return; }
    pendingRender = false;
    var top = deck.scrollTop; deck.innerHTML = html; deck.scrollTop = top; lastDeck = html;
  }
  function deckHeroes() {
    var id = st.focus, h = st.heroes[id], hd = S.hero(id), z = S.zone(h.zoneId), s = S.heroStats(st, id), PL = (D.constants && D.constants.PROMOTION_LEVEL) || 10;
    var o = '<div class="card"><div class="row"><img class="bigp" alt="" src="' + portrait(id) + '"><div class="col"><div class="ttl">' + esc(hd.name) + '</div><div class="sub">' + esc(hd.title) + (h.promo ? ' · <b style="color:#F5B942">' + esc((hd.promotions.filter(function (p) { return p.id === h.promo; })[0] || {}).name) + '</b>' : '') + '</div>' +
      '<div class="sub">Lv ' + h.level + ' · ' + fmt(h.xp) + '/' + fmt(S.xpReq(h.level)) + ' XP</div><div class="bar"><i style="width:' + Math.min(100, h.xp / S.xpReq(h.level) * 100).toFixed(0) + '%"></i></div></div></div>' +
      '<div class="sub" style="margin:8px 0">' + esc(Copy.getHeroBio ? Copy.getHeroBio(id) : '') + '</div>' +
      '<div class="chips"><span class="chip">⚔️ ' + fmt(s.atk) + ' dmg</span><span class="chip">⏱️ ' + s.atkSpeed.toFixed(2) + '/s</span><span class="chip">💥 ' + Math.round(s.crit * 100) + '% crit</span><span class="chip">❤️ ' + fmt(s.hp) + '</span><span class="chip">' + ACT[z.skillType] + ' ' + (1 / s.gatherTime * 60).toFixed(0) + '/min</span></div></div>';
    o += '<div class="h2">Task <small>in ' + esc(z.name) + '</small></div><div class="grid2" style="margin-bottom:8px"><button class="btn ' + (h.task === 'combat' ? 'on go' : '') + '" data-act="task" data-v="combat">⚔️ Fight ' + esc(z.monsterName) + '</button><button class="btn ' + (h.task === 'gather' ? 'on sky' : '') + '" data-act="task" data-v="gather">' + ACT[z.skillType] + ' ' + esc(z.nodeName) + '</button></div>';
    if (!h.promo) {
      o += '<div class="card" data-anchor="promo"><div class="h2">🎖️ Promotion <small>' + (h.level >= PL ? 'ready!' : 'at Lv ' + PL) + '</small></div>' + hd.promotions.map(function (p) {
        var b = []; for (var k in (p.mult || {})) if (p.mult[k] !== 1) b.push(effText(k, p.mult[k] - 1)); for (var k2 in (p.add || {})) if (p.add[k2]) b.push(effText(k2, p.add[k2])); for (var k3 in (p.skillBonus || {})) b.push('+' + Math.round(p.skillBonus[k3] * 100) + '% ' + k3);
        return '<div class="row" style="margin-bottom:8px"><div class="col"><div class="ttl">' + esc(p.name) + '</div><div class="sub">' + esc(p.tagline || '') + '</div><div class="fx">' + esc(b.join(', ')) + '</div></div><button class="btn gold" data-act="promote" data-v="' + p.id + '"' + (h.level >= PL ? '' : ' disabled') + '>Pick</button></div>';
      }).join('') + '</div>';
    }
    o += '<div class="h2">🤝 Buddy Perks</div><div class="card">' + D.buddyPerks.map(function (b) {
      var on = b.heroes.every(function (x) { return st.heroes[x].unlocked; });
      return '<div class="row' + (on ? '' : ' lockd') + '" style="margin-bottom:6px"><span style="font-size:18px">' + (on ? '✅' : '🔒') + '</span><div class="col"><div class="ttl" style="font-size:13px">' + esc(b.name) + ' <small class="sub">' + b.heroes.map(first).join(' + ') + '</small></div><div class="sub">' + esc(b.desc) + '</div></div></div>';
    }).join('') + '</div>';
    var locked = HIDS.filter(function (x) { return !st.heroes[x].unlocked; });
    if (locked.length) o += '<div class="h2">🧑‍🤝‍🧑 Recruit</div>' + locked.map(function (x) {
      var u = S.hero(x).unlock || {}, c = S.recruitCost(x), cond = [];
      if (u.orKills) cond.push('or ' + u.orKills + ' ' + (u.orKillsMonsterId ? S.zone(D.zones.filter(function (z2) { return z2.monsterId === u.orKillsMonsterId; })[0].id).monsterName + ' kills (' + Math.min(u.orKills, st.monsterKills[u.orKillsMonsterId] || 0) + ')' : 'kills'));
      if (u.orZoneUnlocked) cond.push('or reach ' + S.zone(u.orZoneUnlocked).name);
      if (u.orBossDefeated) cond.push('or defeat ' + D.zones.filter(function (z2) { return z2.monsterId === u.orBossDefeated; })[0].monsterName);
      return '<div class="card" data-anchor="h_' + x + '"><div class="row"><img class="mini" style="filter:brightness(.3)" alt="" src="' + portrait(x) + '"><div class="col"><div class="ttl">' + esc(S.hero(x).name) + '</div><div class="sub">' + esc(S.hero(x).title) + ' · free ' + esc(cond.join(' ')) + '</div></div><button class="btn gold" data-act="recruit" data-v="' + x + '"' + (st.gold >= c ? '' : ' disabled') + '>🪙 ' + fmt(c) + '</button></div></div>';
    }).join('');
    return o;
  }
  function deckMap() {
    var id = st.focus, h = st.heroes[id];
    var o = '<div class="h2">Assign <img class="mini" style="width:22px;height:22px" alt="" src="' + portrait(id) + '"> ' + esc(first(id)) + ' <small>tap a hero above to switch</small></div>';
    D.worlds.forEach(function (w) {
      o += '<div class="h2">🌍 ' + esc(w.name) + ' <small>' + esc(w.townName) + '</small></div>';
      D.zones.filter(function (z) { return z.worldId === w.id; }).forEach(function (z) {
        var un = !!st.unlockedZones[z.id], here = HIDS.filter(function (x) { return st.heroes[x].unlocked && st.heroes[x].zoneId === z.id; });
        if (!un) { o += '<div class="card lockd" data-anchor="z_' + z.id + '"><div class="row"><span style="font-size:22px">🔒</span><div class="col"><div class="ttl">' + esc(z.name) + '</div><div class="sub">' + (z.isBoss ? '👑 Boss zone' : 'Clear the previous zone') + '</div></div></div></div>'; return; }
        var kills = st.zoneKills[z.id] || 0, cleared = z.isBoss ? !!st.bossesDefeated[z.monsterId] : kills >= z.killReq;
        o += '<div class="card zcard' + (h.zoneId === z.id ? ' here' : '') + '" data-anchor="z_' + z.id + '"><div class="row"><img class="mini" style="width:42px;height:42px" alt="" src="' + monIcon(z.monsterId) + '"><div class="col"><div class="ttl">' + (z.isBoss ? '👑 ' : '') + esc(z.name) + '</div><div class="sub">' + esc(z.monsterName) + ' · ' + fmt(z.hp) + ' HP · ' + ACT[z.skillType] + ' ' + esc(z.nodeName) + '</div>' +
          (cleared ? '<div class="fx">✓ Cleared</div>' : '<div class="bar"><i style="width:' + Math.min(100, kills / z.killReq * 100).toFixed(0) + '%;background:#F5B942"></i></div><div class="sub">' + Math.min(kills, z.killReq) + '/' + z.killReq + (z.isBoss ? ' boss kill' : ' kills to unlock next') + '</div>') +
          '</div><div style="display:flex;gap:2px">' + here.map(function (x) { return '<img alt="" style="width:22px;height:22px;image-rendering:pixelated" src="' + portrait(x) + '">'; }).join('') + '</div></div>' +
          '<div class="grid2" style="margin-top:8px"><button class="btn ' + (h.zoneId === z.id && h.task === 'combat' ? 'on go' : '') + '" data-act="assign" data-v="' + z.id + '" data-w="combat">⚔️ Fight</button><button class="btn ' + (h.zoneId === z.id && h.task === 'gather' ? 'on sky' : '') + '" data-act="assign" data-v="' + z.id + '" data-w="gather">' + ACT[z.skillType] + ' Gather</button></div></div>';
      });
    });
    return o;
  }
  function deckForge() {
    var o = '<div class="h2">🔨 Forge <small>gear is shared by every hero</small></div>';
    var can = S.canCraftAny(st);
    o += '<div class="card" data-anchor="craftbest"><button class="btn gold big" data-act="craftbest"' + (can ? '' : ' disabled') + '>🔨 Craft &amp; Equip Best</button></div>';
    SLOTS.forEach(function (slot) {
      var cur = D.gearTiers[slot][st.gear[slot]], nx = S.nextGear(st, slot);
      var pips = ''; for (var t = 1; t <= 4; t++) pips += '<i class="pip' + (st.gear[slot] >= t ? ' f' : '') + '"></i>';
      o += '<div class="card"><div class="row"><div class="col"><div class="ttl">' + esc(cur.name) + ' <span>' + pips + '</span></div><div class="sub">' + esc(slot.toUpperCase()) + (bonusText(cur.bonus) ? ' · <span class="fx">' + esc(bonusText(cur.bonus)) + '</span>' : '') + '</div></div></div>';
      if (nx) { var cost = S.recipeCost(nx.recipe); o += '<div class="row" style="margin-top:8px"><div class="col"><div class="sub">Next: <b style="color:#FAF4E8">' + esc(nx.name) + '</b> · <span class="fx">' + esc(bonusText(nx.bonus)) + '</span></div>' + costChips(cost) + '</div><button class="btn go" data-act="craft" data-v="' + slot + '"' + (S.canAfford(st, cost) ? '' : ' disabled') + '>Craft</button></div>'; }
      else o += '<div class="fx" style="margin-top:6px">★ MAX TIER</div>';
      o += '</div>';
    });
    o += '<div class="h2">⚗️ Alchemy <small>' + S.activePotionCount(st) + '/' + ((D.constants && D.constants.MAX_ACTIVE_POTIONS) || 3) + ' active</small></div>';
    o += '<div class="card"><button class="btn ' + (st.autoDrink ? 'on go' : '') + '" style="width:100%" data-act="autodrink">' + (st.autoDrink ? '✅ Auto-drink ON' : '⬜ Auto-drink OFF') + '</button></div>';
    D.potions.forEach(function (p) {
      var un = S.potionUnlocked(st, p), cost = S.recipeCost(p.recipe), have = st.potionStock[p.id] || 0, left = st.buffs[p.id] || 0;
      if (!un) { o += '<div class="card lockd"><div class="ttl">🔒 ' + esc(p.name) + '</div><div class="sub">Unlocks at ' + esc(S.zone(p.unlockZoneId).name) + '</div></div>'; return; }
      o += '<div class="card"><div class="ttl">🧪 ' + esc(p.name) + ' <small class="sub">×' + have + (left > 0 ? ' · ⏳ ' + dur(left) : '') + '</small></div><div class="sub">' + esc(p.desc) + '</div><div class="row" style="margin-top:6px"><div class="col">' + costChips(cost) + '</div><button class="btn sky" data-act="brew" data-v="' + p.id + '"' + (S.canAfford(st, cost) ? '' : ' disabled') + '>Brew</button><button class="btn go" data-act="drink" data-v="' + p.id + '"' + (have > 0 ? '' : ' disabled') + '>Drink</button></div></div>';
    });
    var mats = Object.keys(st.materials).filter(function (k) { return st.materials[k] > 0; });
    o += '<div class="h2">📦 Stash <small>infinite, auto-sorted</small></div><div class="card"><div class="chips">' + (mats.length ? mats.map(function (k) { return '<span class="chip"><img alt="" src="' + lootIcon(k) + '">' + esc((S.mat(k) || {}).name || k) + ' ' + fmt(st.materials[k]) + '</span>'; }).join('') : '<span class="sub">Empty. The beans are hoarding.</span>') + '</div></div>';
    return o;
  }
  function deckTown() {
    var o = '<div class="h2">⏳ Hourglasses <small>fast-forward the whole squad</small></div><div class="grid2" style="margin-bottom:8px"><button class="btn sky" data-act="hourglass" data-v="h15"' + (st.hourglasses.h15 > 0 ? '' : ' disabled') + '>⌛ 15m ×' + st.hourglasses.h15 + '</button><button class="btn sky" data-act="hourglass" data-v="h60"' + (st.hourglasses.h60 > 0 ? '' : ' disabled') + '>⏳ 1h ×' + st.hourglasses.h60 + '</button></div>';
    var qs = D.quests.map(function (q) { return { q: q, p: S.questProgress(st, q) }; });
    qs.sort(function (a, b) { var ra = a.p.claimed ? 2 : a.p.done ? 0 : 1, rb = b.p.claimed ? 2 : b.p.done ? 0 : 1; return ra - rb || (a.q.order || 0) - (b.q.order || 0); });
    o += '<div class="h2" data-anchor="quests">📜 Quests <small>' + qs.filter(function (x) { return x.p.claimed; }).length + '/' + qs.length + ' done</small></div>';
    qs.slice(0, 12).forEach(function (x) {
      var q = x.q, p = x.p, cq = Copy.getNpcQuest ? Copy.getNpcQuest(q.id) : {}, r = q.rewards || {}, rw = [];
      if (r.gold) rw.push('🪙' + fmt(r.gold)); if (r.hourglass15) rw.push('⌛×' + r.hourglass15); if (r.hourglass60) rw.push('⏳×' + r.hourglass60); if (r.goldStars) rw.push('⭐×' + r.goldStars);
      o += '<div class="card' + (p.claimed ? ' lockd' : '') + '" data-anchor="' + (p.done && !p.claimed ? 'quests' : '') + '"><div class="row"><div class="col"><div class="sub"><b style="color:#38BDF8">' + esc(cq.npcName || q.npc) + '</b> · ' + esc(cq.title || '') + '</div><div class="ttl" style="font-size:13px">' + esc(cq.line || q.id) + '</div>' +
        '<div class="bar"><i style="width:' + (p.value / p.target * 100).toFixed(0) + '%;background:#38BDF8"></i></div><div class="sub">' + fmt(p.value) + '/' + fmt(p.target) + ' · ' + rw.join(' ') + '</div></div>' +
        (p.claimed ? '<span class="fx">✓</span>' : '<button class="btn gold" data-act="claim" data-v="' + q.id + '"' + (p.done ? '' : ' disabled') + '>Claim</button>') + '</div></div>';
    });
    o += '<div class="h2">🃏 Monster Cards <small>auto-slotted, rank up with kills</small></div><div class="card"><div class="cardgrid">' + D.monsterCards.map(function (c) {
      var k = st.monsterCardKills[c.monsterId] || 0, s = S.cardStars(k), z = D.zones.filter(function (x) { return x.monsterId === c.monsterId; })[0];
      return '<div class="mcard' + (k ? '' : ' lock') + '"><img alt="" src="' + monIcon(c.monsterId) + '"><div class="nm">' + (k ? esc(z.monsterName) : '???') + '</div><div style="color:#F5B942">' + (k ? '★'.repeat(s) + '☆'.repeat(Math.max(0, (c.maxStars || 4) - s)) : '') + '</div><div class="fx" style="font-size:10px">' + (k ? esc(effText(c.stat, c.perStar * s)) : '') + '</div></div>';
    }).join('') + '</div></div>';
    o += '<div class="h2">⚙️ Settings</div><div class="card"><div class="sub" style="margin-bottom:8px">Autosaves every 5s. Offline progress up to ' + dur(S.maxOfflineSec(st)) + ' at 100%.</div><button class="btn red" style="width:100%" data-act="reset">🧹 Reset save</button></div>';
    return o;
  }
  function deckShrine() {
    var o = '<div class="card"><div class="row"><span style="font-size:34px">⭐</span><div class="col"><div class="ttl">' + fmt(st.goldStars) + ' Gold Stars</div><div class="sub">Lifetime ' + fmt(st.lifetimeGoldStars) + ' · each gives +' + Math.round(((D.constants && D.constants.STAR_MULT_PER_LIFETIME_STAR) || 0.02) * 100) + '% to everything, forever</div></div></div></div>';
    o += '<div class="h2">🏛️ Gold Star Shrine</div>';
    D.shrines.forEach(function (s) {
      var lv = st.shrines[s.id] || 0, c = S.shrineCost(st, s.id);
      o += '<div class="card"><div class="row"><div class="col"><div class="ttl">' + esc(s.name) + ' <small class="sub">Lv ' + lv + '/' + s.maxLevel + '</small></div><div class="sub">' + esc(s.desc) + '</div>' + (lv ? '<div class="fx">Now: ' + esc(effText(s.effectType, s.perLevel * lv)) + '</div>' : '') + '</div><button class="btn gold" data-act="shrine" data-v="' + s.id + '"' + (st.goldStars >= c ? '' : ' disabled') + '>' + (isFinite(c) ? '⭐ ' + fmt(c) : 'MAX') + '</button></div></div>';
    });
    var can = S.canAscend(st), gain = S.ascensionGain(st);
    o += '<div class="card" data-anchor="ascend"><div class="h2">🌟 Gold Star Ascension</div><div class="sub" style="margin-bottom:8px">' + (can ? 'Reset heroes, gold, gear & zones for <b style="color:#F5B942">+' + fmt(gain) + ' Gold Stars</b>. Keep shrines, cards, quests & hourglasses.' : 'Defeat Sir Ribbiton (or reach Prickle Pass) to unlock Ascension.') + '</div><button class="btn gold big" data-act="ascend"' + (can && gain >= 1 ? '' : ' disabled') + '>🌟 Ascend +' + fmt(gain) + ' ⭐</button></div>';
    var ms = (D.ascension && D.ascension.milestones) || [];
    if (ms.length) o += '<div class="h2">🏅 Star Milestones</div><div class="card">' + ms.map(function (m) { var on = st.lifetimeGoldStars >= m.lifetimeStars; return '<div class="row' + (on ? '' : ' lockd') + '" style="margin-bottom:6px"><span>' + (on ? '✅' : '⭐' + m.lifetimeStars) + '</span><div class="col"><div class="ttl" style="font-size:13px">' + esc(m.name) + '</div><div class="sub">' + esc(m.desc) + '</div></div></div>'; }).join('') + '</div>';
    return o;
  }

  /* ---------------- AFK / Hourglass modal ---------------- */
  var pendingEv = null;
  function showGains(g) {
    modalOpen = true;
    pendingEv = (g.events || []).filter(function (e) { return /^(zoneUnlock|heroUnlock|bossKill|cardUnlock|cardRankUp)$/.test(e.type); }).slice(0, 4);
    var hg = g.source !== 'offline', joke = hg ? (g.source === 'h60' ? 'One whole hour, skipped. Ledgerton is filing a time-theft report.' : 'Fifteen minutes, folded neatly. Ledgerton approves.') : (Copy.getAfkQuip ? Copy.getAfkQuip(g.seconds) : 'Welcome back!');
    var items = [];
    if (g.gold > 0) items.push('<div class="li"><img alt="" src="' + lootIcon('gold') + '">' + fmt(g.gold) + '<small>Gold</small></div>');
    if (g.kills > 0) items.push('<div class="li"><span class="e">⚔️</span>' + fmt(g.kills) + '<small>Kills</small></div>');
    Object.keys(g.mats).sort(function (a, b) { return g.mats[b] - g.mats[a]; }).slice(0, 7).forEach(function (k) { items.push('<div class="li"><img alt="" src="' + lootIcon(k) + '">' + fmt(g.mats[k]) + '<small>' + esc((S.mat(k) || {}).name || k) + '</small></div>'); });
    Object.keys(g.levels).forEach(function (h) { items.push('<div class="li"><img alt="" src="' + portrait(h) + '">+' + g.levels[h] + '<small>' + esc(first(h)) + ' Lv</small></div>'); });
    if (g.cardsNew > 0) items.push('<div class="li"><span class="e">🃏</span>+' + g.cardsNew + '<small>New cards</small></div>');
    if (g.zonesNew > 0) items.push('<div class="li"><span class="e">🗺️</span>+' + g.zonesNew + '<small>New zones</small></div>');
    if (!items.length) items.push('<div class="li"><span class="e">😴</span>0<small>Nap only</small></div>');
    $('modal').innerHTML = '<div class="mbox" role="dialog" aria-modal="true"><div class="mhead"><span class="ghost">' + (hg ? '⏳' : '👻') + '</span><div><div class="sub" style="color:#F5B942;font-weight:900;letter-spacing:1px">' + (hg ? 'TIME-WARP COMPLETE' : 'WELCOME BACK') + '</div><div class="joke">' + esc(joke) + '</div></div></div>' +
      '<div class="away">' + (hg ? 'Squad fast-forwarded ' : 'Away ') + dur(g.requested) + (g.capped ? ' · capped at ' + dur(g.seconds) : '') + ' · 100% efficiency</div><div class="lootg">' + items.join('') + '</div><button class="btn gold big" id="claim" data-act="claimall">CLAIM ALL</button></div>';
    $('modal').hidden = false;
    Au.play('afk');
  }
  function closeModal() {
    $('modal').hidden = true; modalOpen = false; Au.play('loot');
    for (var i = 0; i < 12; i++) spawnLoot(i % 3 ? 'gold' : 'star', logW * (0.3 + Math.random() * 0.4), 1);
    S.saveState(st); renderAll(true); lastT = performance.now();
    if (pendingEv && pendingEv.length) { var pe = pendingEv; pendingEv = null; setTimeout(function () { handleEvents(pe); }, 350); }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
