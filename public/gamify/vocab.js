/* Level UP 2BAC · game layer for the Vocabulary quizzes.
   Added to a quiz with one line: <script src="https://www.levelup2bac.com/gamify/vocab.js"></script>
   It does not change the quiz: it watches the answers the quiz saves and adds XP, combo, sounds,
   a daily streak, levels and an end screen.
   - Inside the Level UP 2BAC site: the site sends the student's real XP and the database decides the XP earned.
   - Anywhere else (GitHub Pages, LearnWorlds): shows nothing, the quiz works as before.
   - Add ?game=demo to the quiz address for a demo with sample points kept on this device. */
(function () {
  'use strict';
  if (window.__luGame) return; window.__luGame = 1;
  if (typeof QUIZ === 'undefined' || !QUIZ || !QUIZ.key) return;
  var KEY = QUIZ.key;
  var DEMO = /[?&]game=demo/.test(location.search);
  var SITES = /^https:\/\/(www\.)?levelup2bac\.com$|^https:\/\/levelup2bac-website(-[a-z0-9-]+)?\.vercel\.app$|^http:\/\/localhost(:\d+)?$/;
  var XP_OK = 10, XP_COMBO = 5, XP_FINISH = 50, XP_GOOD = 50, XP_PERFECT = 100;
  var LEVELS = [[0, 'مبتدئ'], [150, 'متعلّم'], [400, 'مجتهد'], [800, 'متمكّن'], [1400, 'متفوّق'], [2200, 'بطل'], [3500, 'أسطورة']];
  var BADGES = { first_vocab: ['🎯', 'أول تمرين مفردات'], combo5: ['⚡', 'كومبو 5 إجابات'], perfect: ['💯', 'أول علامة كاملة'], streak5: ['🔥', '5 أيام متتالية'], streak30: ['🏆', '30 يوماً متتالية'] };
  var muted = false; try { muted = localStorage.getItem('lu-game-muted') === '1'; } catch (e) { }

  /* «وضع اللعب» (teacher 2026-12-12): one on/off switch for all the games, remembered on this device (same key in every game).
     Off = the plain quiz: no bar, no banners, no sounds, no end screen; the XP is still saved quietly, so nothing is lost. */
  var gameOff = false; try { gameOff = localStorage.getItem('lu-game-off') === '1'; } catch (e) { }
  var offCss = document.createElement('style');
  offCss.textContent = 'html.lu-game-off #gHud,html.lu-game-off #gCombo,html.lu-game-off #gEnd,html.lu-game-off .gPop{display:none!important}' +
    '.luGameOn{display:none;max-width:1100px;margin:0 auto 10px;padding:0 10px;text-align:left;font-family:Tajawal,Poppins,Arial,sans-serif}html.lu-game-off .luGameOn{display:block}' +
    '.luGameOn button{border:1px solid #cbd5e1;background:#fff;color:#334155;border-radius:999px;padding:4px 12px;font:700 13px Tajawal,Poppins,Arial,sans-serif;cursor:pointer;direction:rtl}' +
    '#gHud .goff{background:rgba(255,255,255,.85);color:#334155;border:0;border-radius:999px;font:800 11px Tajawal,Poppins,Arial,sans-serif;cursor:pointer;padding:2px 8px;white-space:nowrap;direction:rtl}';
  function setGameOff(v) {
    gameOff = !!v; try { localStorage.setItem('lu-game-off', gameOff ? '1' : '0'); } catch (e) { }
    document.documentElement.classList.toggle('lu-game-off', gameOff);
    if (gameOff) { try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) { } }
  }
  function offSetup(hudEl) {
    document.head.appendChild(offCss);
    var pill = document.createElement('div'); pill.className = 'luGameOn';
    pill.innerHTML = '<button type="button">🎮 وضع اللعب مطفي · شعلو</button>';
    pill.querySelector('button').onclick = function () { setGameOff(false); };
    hudEl.parentNode.insertBefore(pill, hudEl.nextSibling);
    setGameOff(gameOff);
  }
  function lvl(xp) { var i = 0; while (i + 1 < LEVELS.length && xp >= LEVELS[i + 1][0]) i++; return i; }
  function lvlPct(xp) { var i = lvl(xp); if (i + 1 >= LEVELS.length) return 100; var a = LEVELS[i][0], b = LEVELS[i + 1][0]; return Math.round((xp - a) / (b - a) * 100); }
  function day(n) { var d = new Date(); d.setDate(d.getDate() + (n || 0)); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }

  /* student state: {xp, streak, today_done, badges, earned_here} — from the site, or a demo profile */
  var S0 = null, live = 0, on = false;
  var DEMO_KEY = 'lu-game-demo-v1';
  function demoLoad() {
    var p = null; try { p = JSON.parse(localStorage.getItem(DEMO_KEY) || 'null'); } catch (e) { }
    if (!p || typeof p.xp !== 'number') p = { xp: 310, streak: 4, last: day(-1), badges: ['first_vocab'], best: {} };
    var alive = p.last === day(0) || p.last === day(-1);
    return { p: p, state: { xp: p.xp, streak: alive ? p.streak : 0, today_done: p.last === day(0), badges: p.badges, earned_here: p.best[KEY] || 0 } };
  }
  function demoAward(r) {
    var d = demoLoad(), p = d.p, s = d.state;
    var run = r.correct * XP_OK + Math.min(r.comboXp, XP_COMBO * Math.max(r.correct - 2, 0)) + XP_FINISH, score = r.correct === r.total ? 20 : r.score;
    if (score >= 16) run += XP_GOOD; if (r.correct === r.total) run += XP_PERFECT;
    var prev = p.best[KEY] || 0, gained = Math.max(run - prev, 0), sb = s.streak, nb = [];
    p.best[KEY] = Math.max(prev, run); p.xp += gained;
    if (p.last !== day(0)) { p.streak = sb + 1; p.last = day(0); }
    [['first_vocab', true], ['combo5', r.bestCombo >= 5], ['perfect', r.correct === r.total], ['streak5', p.streak >= 5], ['streak30', p.streak >= 30]].forEach(function (b) { if (b[1] && p.badges.indexOf(b[0]) < 0) { p.badges.push(b[0]); nb.push(b[0]); } });
    try { localStorage.setItem(DEMO_KEY, JSON.stringify(p)); } catch (e) { }
    return { gained: gained, run_xp: run, prev_best: prev, xp_before: p.xp - gained, xp: p.xp, score: score, correct: r.correct, total: r.total, combo_xp: Math.min(r.comboXp, XP_COMBO * Math.max(r.correct - 2, 0)), streak_before: sb, streak: p.streak, new_badges: nb };
  }

  /* ---------- sounds (made in the browser, no files) ---------- */
  var ac = null;
  function tone(f, t0, dur, type, vol) {
    if (muted || gameOff) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + t0;
      o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.18, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + dur + 0.05);
    } catch (e) { }
  }
  var SND = {
    ok: function (c) { var b = 660 * Math.pow(1.06, Math.min(c, 8)); tone(b, 0, 0.12, 'triangle'); tone(b * 1.5, 0.08, 0.18, 'triangle'); },
    bad: function () { tone(220, 0, 0.18, 'sawtooth', 0.07); tone(180, 0.12, 0.22, 'sawtooth', 0.06); },
    combo: function () { [784, 988, 1175].forEach(function (f, k) { tone(f, k * 0.07, 0.16, 'square', 0.06); }); },
    win: function () { [523, 659, 784, 1047].forEach(function (f, k) { tone(f, k * 0.12, 0.3, 'triangle', 0.16); }); },
    level: function () { [523, 659, 784, 1047, 1319].forEach(function (f, k) { tone(f, k * 0.1, 0.35, 'square', 0.07); }); }
  };

  /* ---------- styles ---------- */
  var css = document.createElement('style');
  css.textContent = [
    '#gHud{position:sticky;top:0;z-index:30;display:flex;align-items:center;gap:8px;justify-content:space-between;max-width:1100px;margin:0 auto;padding:7px 10px;background:linear-gradient(90deg,#0b2a5b,#123f86);color:#fff;font-family:Tajawal,Poppins,Arial,sans-serif;direction:rtl;box-shadow:0 4px 14px rgba(7,59,119,.25)}',
    '#gHud .gx{direction:ltr;display:flex;align-items:center;gap:6px;font-weight:800;font-size:15px;white-space:nowrap}',
    '#gHud .gx b{color:#ffd54a;font-size:17px;transition:transform .2s}#gHud .gx b.bump{transform:scale(1.35)}',
    '#gHud .gl{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px;font-size:11.5px;font-weight:700}',
    '#gHud .gl .gbar{height:7px;border-radius:9px;background:rgba(255,255,255,.18);overflow:hidden}#gHud .gl .gbar i{display:block;height:100%;background:linear-gradient(90deg,#ffd54a,#ff9f1c);border-radius:9px;transition:width .6s}',
    '#gHud .gs{display:flex;align-items:center;gap:3px;font-weight:800;font-size:14px;white-space:nowrap;background:rgba(255,255,255,.12);padding:3px 8px;border-radius:20px}',
    '#gHud .gm{background:none;border:0;color:#fff;font-size:17px;cursor:pointer;padding:0 2px}',
    '#gCombo{position:fixed;left:50%;top:38%;transform:translateX(-50%) scale(.6);opacity:0;z-index:45;pointer-events:none;background:linear-gradient(90deg,#ff6b00,#e8263b);color:#fff;font:800 18px Poppins,Arial;padding:7px 16px;border-radius:30px;box-shadow:0 6px 18px rgba(232,38,59,.4);transition:all .25s}',
    '#gCombo.on{opacity:1;transform:translateX(-50%) scale(1)}',
    '.gPop{position:fixed;z-index:46;pointer-events:none;font:800 20px Poppins,Arial;color:#16a34a;text-shadow:0 2px 0 #fff,0 0 10px rgba(255,255,255,.9);animation:gUp 1.1s ease-out forwards}',
    '.gPop.c{color:#ff6b00}',
    '@keyframes gUp{0%{opacity:0;transform:translateY(8px) scale(.7)}15%{opacity:1;transform:translateY(0) scale(1.15)}100%{opacity:0;transform:translateY(-60px) scale(1)}}',
    '.gShake{animation:gSh .35s}@keyframes gSh{20%,60%{transform:translateX(-6px)}40%,80%{transform:translateX(6px)}}',
    '#gEnd{position:fixed;inset:0;z-index:60;background:rgba(6,20,45,.72);display:flex;align-items:center;justify-content:center;padding:14px;direction:rtl;font-family:Tajawal,Poppins,Arial,sans-serif;animation:gFade .3s}',
    '@keyframes gFade{from{opacity:0}}',
    '#gEnd .gcard{background:#fff;border-radius:22px;max-width:420px;width:100%;max-height:94vh;overflow:auto;padding:18px 18px 16px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.35);animation:gPopIn .45s cubic-bezier(.2,1.4,.4,1)}',
    '@keyframes gPopIn{from{transform:scale(.7);opacity:0}}',
    '#gEnd h2{margin:0;font-size:24px;color:#0b2a5b}#gEnd .sub{margin:2px 0 8px;color:#64748b;font-size:14px}',
    '#gEnd .big{font:800 46px Poppins,Arial;color:#f59e0b;line-height:1.1;margin:4px 0}#gEnd .big small{font-size:20px;color:#b45309}',
    '#gEnd ul{list-style:none;margin:8px 0;padding:10px 12px;background:#f5f8fc;border-radius:14px;text-align:right;font-size:14px}',
    '#gEnd li{display:flex;justify-content:space-between;gap:8px;padding:4px 0;border-bottom:1px dashed #dbe4ef}#gEnd li:last-child{border:0}#gEnd li b{direction:ltr;color:#0b2a5b;white-space:nowrap}',
    '#gEnd .lv{margin:10px 0 4px;text-align:right;font-weight:800;color:#0b2a5b;font-size:15px;display:flex;justify-content:space-between}',
    '#gEnd .lbar{height:14px;border-radius:10px;background:#e6edf6;overflow:hidden}#gEnd .lbar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#ffd54a,#ff9f1c);border-radius:10px;transition:width 1.4s cubic-bezier(.2,.8,.3,1)}',
    '#gEnd .lvup{display:none;margin:10px 0 0;padding:10px;border-radius:14px;background:linear-gradient(90deg,#0b2a5b,#1d4ed8);color:#fff;font-weight:800;font-size:17px;animation:gPopIn .5s cubic-bezier(.2,1.4,.4,1)}',
    '#gEnd .streak{margin-top:12px;padding:10px;border-radius:14px;background:#fff4e6;color:#9a3412;font-weight:800}',
    '#gEnd .streak .fl{font-size:30px;display:inline-block;animation:gFl 1s infinite alternate}@keyframes gFl{to{transform:scale(1.15) rotate(-6deg)}}',
    '#gEnd .days{display:flex;justify-content:center;gap:6px;margin-top:6px;direction:rtl}#gEnd .days span{width:30px;height:30px;border-radius:50%;background:#fde2c4;display:flex;align-items:center;justify-content:center;font-size:12px;color:#9a3412}#gEnd .days span.on{background:#ff8a00;color:#fff}#gEnd .days span.now{outline:3px solid #ff8a00;outline-offset:2px}',
    '#gEnd .bdg{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:12px}#gEnd .bdg div{background:#eef4ff;border:2px solid #c7d7f5;border-radius:14px;padding:6px 10px;font-size:13px;font-weight:700;color:#0b2a5b}',
    '#gEnd .bdg div em{display:block;font-style:normal;font-size:24px}',
    '#gEnd .go{margin-top:14px;width:100%;border:0;border-radius:14px;padding:13px;font:800 17px Tajawal,Poppins,Arial;color:#fff;background:linear-gradient(90deg,#e8263b,#ff6b00);cursor:pointer}',
    '#gEnd .note{font-size:13px;color:#64748b;margin-top:8px;line-height:1.5}',
    '@media (max-width:520px){#gHud{padding:6px 8px;gap:6px}#gHud .gx{font-size:13px}#gHud .gx b{font-size:15px}#gHud .gl{font-size:10.5px}#gHud .gs{font-size:12.5px}}'
  ].join('\n');


  var hud = null, combo = null;
  function drawHud(bump) {
    if (!hud) return;
    var i = lvl(live);
    hud.innerHTML = '<div class="gx">⭐ <b id="gXp">' + live + '</b> XP</div>' +
      '<div class="gl"><span>المستوى ' + (i + 1) + ' · ' + LEVELS[i][1] + '</span><span class="gbar"><i style="width:' + lvlPct(live) + '%"></i></span></div>' +
      '<div class="gs" title="أيام متتالية">🔥 ' + (S0.streak || 0) + '</div>' +
      '<button class="goff" type="button" title="إيقاف وضع اللعب">🎮 إيقاف</button><button class="gm" type="button" aria-label="الصوت">' + (muted ? '🔇' : '🔊') + '</button>';
    hud.querySelector('.gm').onclick = function () { muted = !muted; try { localStorage.setItem('lu-game-muted', muted ? '1' : '0'); } catch (e) { } drawHud(); };
    hud.querySelector('.goff').onclick = function () { setGameOff(true); };
    if (bump) { var b = document.getElementById('gXp'); b.classList.add('bump'); setTimeout(function () { b.classList.remove('bump'); }, 200); }
  }
  function start(state) {
    if (on) { S0 = state; live = state.xp; drawHud(); return; }
    on = true; S0 = state; live = state.xp || 0;
    var app = document.getElementById('app'); if (!app) return;
    document.head.appendChild(css);
    var font = document.createElement('link'); font.rel = 'stylesheet'; font.href = 'https://fonts.googleapis.com/css2?family=Tajawal:wght@500;700;800&display=swap'; document.head.appendChild(font);
    hud = document.createElement('div'); hud.id = 'gHud'; app.parentNode.insertBefore(hud, app); offSetup(hud);
    combo = document.createElement('div'); combo.id = 'gCombo'; document.body.appendChild(combo);
    drawHud();
  }

  var lastXY = null;
  document.addEventListener('pointerdown', function (e) { lastXY = { x: e.clientX, y: e.clientY }; }, true);
  function pop(text) {
    var p = document.createElement('div'); p.className = 'gPop'; p.textContent = text;
    var xy = lastXY || { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    p.style.left = Math.max(10, Math.min(window.innerWidth - 110, xy.x - 25)) + 'px'; p.style.top = (xy.y - 30) + 'px';
    document.body.appendChild(p); setTimeout(function () { p.remove(); }, 1200);
  }
  var comboT = 0;
  function showCombo(n) {
    combo.style.top = Math.max(8, hud.getBoundingClientRect().bottom + 8) + 'px';
    combo.textContent = '🔥 Combo ×' + n + '  +' + XP_COMBO; combo.classList.add('on');
    clearTimeout(comboT); comboT = setTimeout(function () { combo.classList.remove('on'); }, 1300);
  }

  /* ---------- this attempt ---------- */
  var run = { seen: {}, inRow: 0, best: 0, ok: 0, comboXp: 0, finished: false };
  function newRun(st) { run = { seen: {}, inRow: 0, best: 0, ok: 0, comboXp: 0, finished: false }; if (st && st.rec) Object.keys(st.rec).forEach(function (k) { run.seen[k] = 1; }); }
  function onSave(st) {
    if (!st || !st.rec) return;
    var ids = Object.keys(st.rec);
    if (!ids.length && Object.keys(run.seen).length) { newRun(st); if (on) { live = S0.xp; drawHud(); } return; } /* Restart Quiz */
    var fresh = ids.filter(function (k) { return !run.seen[k]; }).sort(), gotOk = 0, gotBad = 0, add = 0, comboAt = 0;
    fresh.forEach(function (k) {
      run.seen[k] = 1;
      if (st.rec[k].ok) {
        run.ok++; run.inRow++; run.best = Math.max(run.best, run.inRow); gotOk++; add += XP_OK;
        if (run.inRow >= 3) { add += XP_COMBO; run.comboXp += XP_COMBO; comboAt = run.inRow; }
      } else { run.inRow = 0; gotBad++; }
    });
    if (st.phase === 'results' && !run.finished) {
      run.finished = true;
      var total = ids.length, ok = 0, h = 0;
      ids.forEach(function (k) { if (st.rec[k].ok) { ok++; h += Math.round((Number(st.rec[k].pts) || 0) * 100); } });
      finish({ correct: ok, total: total, bestCombo: run.best, comboXp: run.comboXp, score: Math.min(h, 2000) / 100 });
    }
    if (!on) return;
    if (add) { live += add; drawHud(true); }
    if (gotOk) pop('+' + gotOk * XP_OK + ' XP');
    if (comboAt) showCombo(comboAt);
    if (gotOk) { if (run.inRow >= 3) SND.combo(); else SND.ok(run.inRow); }
    else if (gotBad) { SND.bad(); var c = document.getElementById('card'); if (c) { c.classList.remove('gShake'); void c.offsetWidth; c.classList.add('gShake'); } }
  }

  /* ---------- talking to the site ---------- */
  var parentOrigin = null, waiting = {}, msgId = 0;
  window.addEventListener('message', function (e) {
    if (window.parent === window || e.source !== window.parent || !SITES.test(e.origin)) return;
    var d = e.data; if (!d || typeof d !== 'object') return;
    if (d.type === 'lu-game-init' && d.state && typeof d.state.xp === 'number') { parentOrigin = e.origin; start(d.state); }
    if (d.type === 'lu-game-result' && waiting[d.id]) { var cb = waiting[d.id]; delete waiting[d.id]; cb(d.result || null); }
  });
  function finish(r) {
    if (DEMO) { var res = demoAward(r); setTimeout(function () { endScreen(res); }, 3200); return; }
    if (!on || !parentOrigin) return;
    var id = ++msgId, t0 = Date.now(), got = null, timer = 0;
    function show() { if (got !== null) setTimeout(function () { endScreen(got); }, Math.max(0, 3200 - (Date.now() - t0))); }
    waiting[id] = function (res) { clearTimeout(timer); got = res || false; if (got) show(); };
    timer = setTimeout(function () { delete waiting[id]; }, 15000);
    window.parent.postMessage({ type: 'lu-game-finish', id: id, key: KEY, correct: r.correct, total: r.total, bestCombo: r.bestCombo, comboXp: r.comboXp, score: r.score }, parentOrigin);
  }

  /* ---------- end screen (numbers from the database) ---------- */
  function endScreen(R) {
    if (!R || typeof R.xp !== 'number') return;
    var score = Number(R.score) || 0, lines = [['✅ إجابات صحيحة: ' + R.correct + ' × ' + XP_OK, R.correct * XP_OK]];
    if (R.combo_xp) lines.push(['🔥 مكافأة الكومبو (أفضل سلسلة ' + run.best + ')', R.combo_xp]);
    lines.push(['🏁 إنهاء التمرين', XP_FINISH]);
    if (score >= 16) lines.push(['🌟 نقطة 16/20 أو أكثر', XP_GOOD]);
    if (R.correct === R.total) lines.push(['💯 علامة كاملة', XP_PERFECT]);
    var prev = Number(R.prev_best) || 0, repeat = prev > 0;
    if (repeat) lines.push(['↩️ ربحتها سابقاً في هذا التمرين', -Math.min(prev, R.run_xp)]);
    var before = R.xp_before, after = R.xp, lvBefore = lvl(before), lvAfter = lvl(after), sb = R.streak_before, sa = R.streak;
    S0 = { xp: after, streak: sa, today_done: true, badges: (S0 && S0.badges || []).concat(R.new_badges || []), earned_here: Math.max(prev, R.run_xp) };
    live = after; drawHud();
    var nd = Math.min(sa, 7), days = '';
    for (var n = 1; n <= 7; n++) days += '<span class="' + (n <= nd ? 'on' : '') + (n === nd ? ' now' : '') + '">' + n + '</span>';
    var nb = (R.new_badges || []).filter(function (b) { return BADGES[b]; });
    var title = score >= 16 ? 'أحسنت! 🎉' : score >= 10 ? 'عمل جيد 👏' : 'واصل المحاولة 💪';
    var ov = document.createElement('div'); ov.id = 'gEnd';
    ov.innerHTML = '<div class="gcard" role="dialog" aria-label="نتيجة التمرين">' +
      '<h2>' + title + '</h2><p class="sub" dir="ltr">' + score.toFixed(2) + ' /20</p>' +
      '<div class="big" dir="ltr">+<span id="gCount">0</span> <small>XP</small></div>' +
      '<ul>' + lines.map(function (l) { return '<li><span>' + l[0] + '</span><b>' + (l[1] < 0 ? '−' + (-l[1]) : '+' + l[1]) + '</b></li>'; }).join('') + '</ul>' +
      (repeat && !R.gained ? '<p class="note">حسّن أفضل نتيجة لك في هذا التمرين لتربح نقاطاً إضافية.</p>' : '') +
      '<div class="lv"><span>المستوى ' + (lvAfter + 1) + ' · ' + LEVELS[lvAfter][1] + '</span><span style="direction:ltr">' + after + (lvAfter + 1 < LEVELS.length ? ' / ' + LEVELS[lvAfter + 1][0] : '') + ' XP</span></div>' +
      '<div class="lbar"><i id="gLbar"></i></div>' +
      '<div class="lvup" id="gLvup">⬆️ ترقّيت إلى مستوى جديد: ' + LEVELS[lvAfter][1] + '!</div>' +
      '<div class="streak"><span class="fl">🔥</span> ' + (sa === 1 ? 'يوم واحد' : sa + ' أيام متتالية') + (sa > sb ? ' (+1 اليوم)' : '') + '<div class="days">' + days + '</div></div>' +
      (nb.length ? '<div class="bdg">' + nb.map(function (b) { return '<div><em>' + BADGES[b][0] + '</em>' + BADGES[b][1] + '</div>'; }).join('') + '</div>' : '') +
      '<button class="go" type="button">متابعة ◀</button>' +
      (DEMO ? '<p class="note">معاينة: نقاط تجريبية محفوظة على هذا الجهاز فقط</p>' : '') + '</div>';
    document.body.appendChild(ov);
    ov.querySelector('.go').onclick = function () { ov.remove(); };
    SND.win();
    var c = document.getElementById('gCount'), t0 = performance.now(), g = R.gained || 0;
    (function tick(t) { var k = Math.min(1, (t - t0) / 1200); c.textContent = Math.round(g * k); if (k < 1) requestAnimationFrame(tick); })(t0);
    var bar = document.getElementById('gLbar');
    bar.style.transition = 'none'; bar.style.width = (lvAfter > lvBefore ? 0 : lvlPct(before)) + '%';
    setTimeout(function () { bar.style.transition = ''; bar.style.width = lvlPct(after) + '%'; }, 300);
    if (lvAfter > lvBefore) setTimeout(function () { document.getElementById('gLvup').style.display = 'block'; SND.level(); }, 1500);
  }

  /* watch the quiz's own saves */
  var orig = Storage.prototype.setItem;
  Storage.prototype.setItem = function (k, v) { orig.apply(this, arguments); if (k === KEY) { try { onSave(JSON.parse(v)); } catch (e) { } } };
  try { newRun(JSON.parse(localStorage.getItem(KEY) || 'null')); } catch (e) { }

  if (DEMO) start(demoLoad().state);
  else if (window.parent !== window) {
    /* ask the site for the student's points; a page that never answers (LearnWorlds) shows nothing */
    var tries = 0;
    (function hello() { if (on || tries++ > 8) return; try { window.parent.postMessage({ type: 'lu-game-hello', key: KEY }, '*'); } catch (e) { } setTimeout(hello, 700); })();
  }
})();
