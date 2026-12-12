/* Level UP 2BAC · game layer for the Functions quizzes: "Conversation Quest".
   Different from the Vocabulary game: each task is a mission on a map, 3 hearts per mission (a question with a mistake costs one),
   dialogue answers play out as a chat, and the last task is a boss fight with a health bar.
   Added with one line: a script tag with src="https://www.levelup2bac.com/gamify/functions.js"
   Shows nothing outside the Level UP 2BAC site. Add ?game=demo to the address for a local demo. */
(function () {
  'use strict';
  if (window.__luGame) return; window.__luGame = 1;
  if (typeof QUIZ === 'undefined' || !QUIZ || !QUIZ.key || !QUIZ.steps || !QUIZ.tasks) return;
  var KEY = QUIZ.key, STEPS = QUIZ.steps, TASKS = QUIZ.tasks;
  var DEMO = /[?&]game=demo/.test(location.search);
  var SITES = /^https:\/\/(www\.)?levelup2bac\.com$|^https:\/\/levelup2bac-website(-[a-z0-9-]+)?\.vercel\.app$|^http:\/\/localhost(:\d+)?$/;
  var XP_OK = 10, XP_HEART = 10, XP_BOSS = 50, XP_FINISH = 50, XP_PERFECT = 100, HEARTS = 3;
  var LEVELS = [[0, 'مبتدئ'], [150, 'متعلّم'], [400, 'مجتهد'], [800, 'متمكّن'], [1400, 'متفوّق'], [2200, 'بطل'], [3500, 'أسطورة']];
  var BADGES = { first_functions: ['💬', 'أول مهمة ديال المحادثة بالانجليزية'], boss: ['🐉', 'غلبتي الوحش'], no_hit: ['🛡️', 'مهمة بلا غلطة'], streak5: ['🔥', '5 أيام متابعين'] };
  var BOSS_TASK = TASKS[TASKS.length - 1].id;
  var muted = false; try { muted = localStorage.getItem('lu-game-muted') === '1'; } catch (e) { }

  /* «وضع اللعب» (teacher 2026-12-12): one on/off switch for all the games, remembered on this device (same key in every game).
     Off = the plain quiz: no bar, no banners, no sounds, no end screen; the XP is still saved quietly, so nothing is lost. */
  var gameOff = false; try { gameOff = localStorage.getItem('lu-game-off') === '1'; } catch (e) { }
  var offCss = document.createElement('style');
  offCss.textContent = 'html.lu-game-off #fHud,html.lu-game-off #fBoss,html.lu-game-off #fChat,html.lu-game-off #fMission,html.lu-game-off #fEnd,html.lu-game-off .fDmg,html.lu-game-off .fPop{display:none!important}' +
    '.luGameOn{display:none;max-width:1100px;margin:0 auto 10px;padding:0 10px;text-align:left;font-family:Tajawal,Poppins,Arial,sans-serif}html.lu-game-off .luGameOn{display:block}' +
    '.luGameOn button{border:1px solid #cbd5e1;background:#fff;color:#334155;border-radius:999px;padding:4px 12px;font:700 13px Tajawal,Poppins,Arial,sans-serif;cursor:pointer;direction:rtl}' +
    '#fHud .goff{background:rgba(255,255,255,.85);color:#334155;border:0;border-radius:999px;font:800 11px Tajawal,Poppins,Arial,sans-serif;cursor:pointer;padding:2px 8px;white-space:nowrap;direction:rtl}';
  function setGameOff(v) {
    gameOff = !!v; try { localStorage.setItem('lu-game-off', gameOff ? '1' : '0'); } catch (e) { }
    document.documentElement.classList.toggle('lu-game-off', gameOff);
    if (gameOff) { try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) { } if (mission) mission.classList.remove('on'); }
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
  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function itemsOf(s) { return s.kind === 'mcq' || s.kind === 'multi' || s.kind === 'gap' ? 1 : (s.items || []).length; }
  var BOSS_HP = 0; STEPS.forEach(function (s) { if (s.task === BOSS_TASK) BOSS_HP += itemsOf(s); });

  /* ---------- demo profile (same XP store as the other games on the site) ---------- */
  var DEMO_KEY = 'lu-game-demo-v1';
  function demoLoad() {
    var p = null; try { p = JSON.parse(localStorage.getItem(DEMO_KEY) || 'null'); } catch (e) { }
    if (!p || typeof p.xp !== 'number') p = { xp: 310, streak: 4, last: day(-1), badges: ['first_vocab'], best: {} };
    var alive = p.last === day(0) || p.last === day(-1);
    return { p: p, state: { xp: p.xp, streak: alive ? p.streak : 0, badges: p.badges, earned_here: p.best[KEY] || 0 } };
  }
  function runXp(r) {
    return r.correct * XP_OK + Math.min(r.heartsKept || 0, HEARTS * TASKS.length) * XP_HEART + (r.boss ? XP_BOSS : 0) + XP_FINISH + (r.correct === r.total ? XP_PERFECT : 0);
  }
  function demoAward(r) {
    var d = demoLoad(), p = d.p, s = d.state, run = runXp(r), prev = p.best[KEY] || 0, gained = Math.max(run - prev, 0), sb = s.streak, nb = [];
    p.best[KEY] = Math.max(prev, run); p.xp += gained;
    if (p.last !== day(0)) { p.streak = sb + 1; p.last = day(0); }
    [['first_functions', true], ['boss', r.boss], ['no_hit', r.correct === r.total], ['streak5', p.streak >= 5]].forEach(function (b) { if (b[1] && p.badges.indexOf(b[0]) < 0) { p.badges.push(b[0]); nb.push(b[0]); } });
    try { localStorage.setItem(DEMO_KEY, JSON.stringify(p)); } catch (e) { }
    return { gained: gained, run_xp: run, prev_best: prev, xp_before: p.xp - gained, xp: p.xp, score: r.correct === r.total ? 20 : r.score, correct: r.correct, total: r.total,
      hearts: Math.min(r.heartsKept || 0, HEARTS * TASKS.length), max_hearts: HEARTS * TASKS.length, boss: !!r.boss, streak_before: sb, streak: p.streak, new_badges: nb };
  }

  /* ---------- sounds ---------- */
  var ac = null;
  function tone(f, t0, dur, type, vol) {
    if (muted || gameOff) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + t0;
      o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.16, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + dur + 0.05);
    } catch (e) { }
  }
  var SND = {
    send: function () { tone(880, 0, 0.08, 'sine', 0.12); tone(1320, 0.06, 0.12, 'sine', 0.1); },        /* message sent "pop" */
    reply: function () { tone(1046, 0, 0.1, 'triangle', 0.12); tone(1568, 0.09, 0.16, 'triangle', 0.1); },
    hurt: function () { tone(330, 0, 0.12, 'square', 0.06); tone(196, 0.1, 0.25, 'square', 0.06); },
    mission: function () { [523, 784, 1046].forEach(function (f, k) { tone(f, k * 0.09, 0.2, 'triangle', 0.12); }); },
    hit: function () { tone(150, 0, 0.12, 'sawtooth', 0.12); tone(90, 0.05, 0.2, 'square', 0.08); },
    win: function () { [523, 659, 784, 1047, 1319].forEach(function (f, k) { tone(f, k * 0.11, 0.3, 'triangle', 0.15); }); }
  };

  /* ---------- styles: chat-app look (teal), not the Vocabulary look ---------- */
  var css = document.createElement('style');
  css.textContent = [
    '#fHud{position:sticky;top:0;z-index:30;max-width:1100px;margin:0 auto;padding:6px 10px 7px;background:linear-gradient(90deg,#064e48,#0f766e);color:#fff;font-family:Tajawal,Poppins,Arial,sans-serif;direction:rtl;box-shadow:0 4px 14px rgba(6,78,72,.3)}',
    '#fHud .row{display:flex;align-items:center;gap:8px;justify-content:space-between}',
    '#fHud .hp{font-size:19px;letter-spacing:1px;direction:ltr;white-space:nowrap}#fHud .hp span{display:inline-block;transition:transform .3s,filter .3s}#fHud .hp span.lost{filter:grayscale(1) opacity(.35);transform:scale(.8)}#fHud .hp span.ouch{animation:fOuch .5s}',
    '@keyframes fOuch{30%{transform:scale(1.5) rotate(-12deg)}60%{transform:scale(.7)}}',
    '#fHud .xp{direction:ltr;font-weight:800;font-size:14px;white-space:nowrap}#fHud .xp b{color:#a7f3d0;font-size:16px}',
    '#fHud .lv{font-size:11px;font-weight:700;opacity:.9;white-space:nowrap}',
    '#fHud .gm{background:none;border:0;color:#fff;font-size:17px;cursor:pointer;padding:0 2px}',
    '#fHud .map{display:flex;align-items:center;margin-top:5px;direction:ltr}#fHud .map i{flex:1;height:3px;background:rgba(255,255,255,.25)}#fHud .map i.done{background:#5eead4}',
    '#fHud .map b{width:22px;height:22px;border-radius:50%;display:flex;align-items:center;justify-content:center;font:800 11px Poppins,Arial;background:rgba(255,255,255,.18);color:#d1fae5;flex:none}',
    '#fHud .map b.done{background:#5eead4;color:#064e48}#fHud .map b.now{background:#fff;color:#0f766e;box-shadow:0 0 0 3px rgba(94,234,212,.6)}#fHud .map b.boss{font-size:13px}',
    '#fMission{position:fixed;inset:0;z-index:55;display:flex;align-items:center;justify-content:center;pointer-events:none;background:rgba(4,47,43,.0);transition:background .3s}',
    '#fMission.on{background:rgba(4,47,43,.55);pointer-events:auto;cursor:pointer}',
    '#fMission .tap{margin-top:10px;font:700 13px Tajawal,Poppins,Arial;color:#0f766e;direction:rtl;animation:fBlink 1.4s infinite}@keyframes fBlink{50%{opacity:.35}}',
    '#fMission .m{transform:scale(.6) translateY(30px);opacity:0;transition:all .35s cubic-bezier(.2,1.4,.4,1);background:#fff;border-radius:22px;padding:16px 22px;text-align:center;box-shadow:0 18px 50px rgba(0,0,0,.35);max-width:320px;font-family:Tajawal,Poppins,Arial,sans-serif}',
    '#fMission.on .m{transform:none;opacity:1}#fMission .k{font:800 12px Poppins,Arial;color:#0f766e;letter-spacing:.5px}#fMission .t{font:800 21px Poppins,Arial;color:#064e48;margin:4px 0}#fMission .s{font-size:15px;color:#475569;direction:rtl}',
    '#fMission .e{font-size:40px;line-height:1}',
    '#fChat{position:fixed;left:50%;bottom:14px;transform:translate(-50%,140%);z-index:50;width:min(380px,94vw);background:#e7ddd3;background-image:radial-gradient(rgba(0,0,0,.04) 1px,transparent 1px);background-size:12px 12px;border-radius:18px;padding:10px 10px 8px;box-shadow:0 14px 40px rgba(0,0,0,.35);transition:transform .35s cubic-bezier(.2,1.2,.4,1);font-family:Poppins,Arial,sans-serif;pointer-events:none}',
    '#fChat.on{transform:translate(-50%,0)}',
    /* phones: the chat sits just above the quiz's statistics row (place() sets bottom) so the Next button stays visible */
    '@media (max-width:700px){#fChat{transform:translate(-50%,12px) scale(.9);opacity:0;visibility:hidden;transition:transform .3s cubic-bezier(.2,1.2,.4,1),opacity .2s,visibility 0s .3s}#fChat.on{transform:translate(-50%,0);opacity:1;visibility:visible;transition:transform .3s cubic-bezier(.2,1.2,.4,1),opacity .2s}}',
    '#fChat .who{font:700 11px Poppins,Arial;color:#0f766e;margin:0 6px 2px}',
    '#fChat .b{max-width:85%;padding:7px 10px 5px;border-radius:12px;font-size:14px;line-height:1.35;margin:4px 0;position:relative;box-shadow:0 1px 1px rgba(0,0,0,.12);opacity:0;transform:translateY(6px);transition:all .25s}',
    '#fChat .b.in{background:#fff;border-top-left-radius:3px}#fChat .b.out{background:#d9fdd3;margin-left:auto;border-top-right-radius:3px}#fChat .b.show{opacity:1;transform:none}',
    '#fChat .b small{display:block;text-align:right;font-size:10px;color:#64748b;margin-top:2px}#fChat .b small.ok{color:#53bdeb}',
    '#fChat .re{position:absolute;bottom:-12px;left:8px;background:#fff;border-radius:12px;padding:0 5px;font-size:15px;box-shadow:0 1px 3px rgba(0,0,0,.2);transform:scale(0);transition:transform .25s cubic-bezier(.2,1.6,.4,1)}#fChat .re.show{transform:scale(1)}',
    '#fChat .b.out .re{left:auto;right:8px}',
    '#fBoss{max-width:1100px;margin:6px auto 0;padding:8px 12px;border-radius:16px;background:linear-gradient(90deg,#3b0764,#7e22ce);color:#fff;display:flex;align-items:center;gap:10px;font-family:Tajawal,Poppins,Arial,sans-serif;direction:rtl}',
    '#fBoss .face{font-size:34px;line-height:1;transition:transform .2s}#fBoss .face.hit{animation:fHit .4s}#fBoss .face.dead{filter:grayscale(1);transform:rotate(90deg) scale(.8)}',
    '@keyframes fHit{25%{transform:translateX(-8px) scale(.9);filter:brightness(2)}50%{transform:translateX(8px)}75%{transform:translateX(-4px)}}',
    '#fBoss .hpbar{flex:1}#fBoss .hpbar span{font-size:13px;font-weight:800}#fBoss .hpbar div{height:12px;border-radius:8px;background:rgba(255,255,255,.2);overflow:hidden;margin-top:3px}#fBoss .hpbar i{display:block;height:100%;background:linear-gradient(90deg,#f43f5e,#fb923c);border-radius:8px;transition:width .5s;margin-right:0;margin-left:auto}',
    '.fDmg{position:fixed;z-index:56;pointer-events:none;font:900 26px Poppins,Arial;color:#f43f5e;text-shadow:0 2px 0 #fff;animation:fDmg 1s ease-out forwards}',
    '@keyframes fDmg{0%{opacity:0;transform:scale(.5)}20%{opacity:1;transform:scale(1.3)}100%{opacity:0;transform:translateY(-50px)}}',
    '.fPop{position:fixed;z-index:46;pointer-events:none;font:800 18px Poppins,Arial;color:#0f766e;text-shadow:0 2px 0 #fff,0 0 8px #fff;animation:fDmg 1.1s ease-out forwards}',
    '#fEnd{position:fixed;inset:0;z-index:60;background:rgba(4,30,28,.75);display:flex;align-items:center;justify-content:center;padding:14px;direction:rtl;font-family:Tajawal,Poppins,Arial,sans-serif;animation:fFade .3s}@keyframes fFade{from{opacity:0}}',
    '#fEnd .card2{background:#fff;border-radius:22px;max-width:420px;width:100%;max-height:94vh;overflow:auto;padding:18px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.35);animation:fIn .45s cubic-bezier(.2,1.4,.4,1)}@keyframes fIn{from{transform:scale(.7);opacity:0}}',
    '#fEnd .k{font:800 12px Poppins,Arial;color:#0f766e;letter-spacing:.5px}#fEnd h2{margin:2px 0 4px;font-size:24px;color:#064e48}',
    '#fEnd .stars{font-size:46px;letter-spacing:4px;direction:ltr;margin:2px 0}#fEnd .stars span{display:inline-block;filter:grayscale(1) opacity(.25);transform:scale(.6);transition:all .4s cubic-bezier(.2,1.6,.4,1)}#fEnd .stars span.on{filter:none;transform:scale(1)}',
    '#fEnd .sub{color:#64748b;font-size:14px;margin:0 0 6px}',
    '#fEnd .big{font:800 40px Poppins,Arial;color:#0f766e;line-height:1.1}#fEnd .big small{font-size:18px}',
    '#fEnd ul{list-style:none;margin:8px 0;padding:10px 12px;background:#f0fdfa;border-radius:14px;text-align:right;font-size:14px}',
    '#fEnd li{display:flex;justify-content:space-between;gap:8px;padding:4px 0;border-bottom:1px dashed #ccfbf1}#fEnd li:last-child{border:0}#fEnd li b{direction:ltr;color:#064e48;white-space:nowrap}',
    '#fEnd .lvr{display:flex;justify-content:space-between;font-weight:800;color:#064e48;margin:10px 0 4px;font-size:15px}#fEnd .lbar{height:12px;border-radius:9px;background:#e2e8f0;overflow:hidden}#fEnd .lbar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#2dd4bf,#0f766e);border-radius:9px;transition:width 1.3s cubic-bezier(.2,.8,.3,1)}',
    '#fEnd .row3{display:flex;gap:8px;margin-top:10px}#fEnd .row3 div{flex:1;background:#f8fafc;border:2px solid #e2e8f0;border-radius:14px;padding:6px;font-size:13px;font-weight:700;color:#334155}#fEnd .row3 em{display:block;font-style:normal;font-size:19px;white-space:nowrap}',
    '#fEnd .bdg{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:10px}#fEnd .bdg div{background:#ecfeff;border:2px solid #a5f3fc;border-radius:14px;padding:6px 10px;font-size:13px;font-weight:700;color:#0e7490}#fEnd .bdg em{display:block;font-style:normal;font-size:22px}',
    '#fEnd .go{margin-top:14px;width:100%;border:0;border-radius:14px;padding:13px;font:800 17px Tajawal,Poppins,Arial;color:#fff;background:linear-gradient(90deg,#0f766e,#14b8a6);cursor:pointer}',
    '#fEnd .note{font-size:13px;color:#64748b;margin-top:8px;line-height:1.5}',
    '@media (prefers-reduced-motion:reduce){#fChat,#fMission .m,#fEnd .card2{transition:none;animation:none}}'
  ].join('\n');

  /* ---------- state ---------- */
  var S0 = null, live = 0, on = false, hud = null, chat = null, mission = null, boss = null;
  /* 3 hearts per mission: a question (step) with any mistake costs one heart, once; hearts refill at each new mission */
  function newRun(task) { return { seen: {}, ok: 0, bad: 0, bossHit: 0, finished: false, task: task, hurt: {}, lost: {} }; }
  var run = newRun(0);
  function lostIn(t) { return Math.min(HEARTS, run.lost[t] || 0); }
  function hearts() { return HEARTS - lostIn(run.task); }
  function heartsKept() { return TASKS.reduce(function (n, t) { return n + HEARTS - lostIn(t.id); }, 0); }
  function hurtStep(id) { var i = +id.split('-')[0], s = STEPS[i]; if (!s || run.hurt[i]) return false; run.hurt[i] = 1; run.lost[s.task] = (run.lost[s.task] || 0) + 1; return true; }
  function stepOf(id) { return STEPS[+id.split('-')[0]]; }

  function drawHud(ouch) {
    if (!hud) return;
    var i = lvl(live), h = hearts(), cur = run.task, map = '';
    TASKS.forEach(function (t, k) {
      var st = t.id < cur ? 'done' : t.id === cur ? 'now' : '';
      if (k) map += '<i class="' + (t.id <= cur ? 'done' : '') + '"></i>';
      map += '<b class="' + st + (t.id === BOSS_TASK ? ' boss' : '') + '">' + (t.id === BOSS_TASK ? '🐉' : t.id < cur ? '✓' : t.id) + '</b>';
    });
    var hs = ''; for (var k = 0; k < HEARTS; k++) hs += '<span class="' + (k >= h ? 'lost' : '') + (ouch && k === h ? ' ouch' : '') + '">❤️</span>';
    hud.innerHTML = '<div class="row"><div class="hp" aria-label="القلوب">' + hs + '</div>' +
      '<div class="lv">المستوى ' + (i + 1) + ' · ' + LEVELS[i][1] + ' · 🔥 ' + (S0.streak || 0) + '</div>' +
      '<div class="xp">💬 <b>' + live + '</b> XP</div>' +
      '<button class="goff" type="button" title="إيقاف وضع اللعب">🎮 إيقاف</button><button class="gm" type="button" aria-label="الصوت">' + (muted ? '🔇' : '🔊') + '</button></div>' +
      '<div class="map" aria-label="خريطة المهام">' + map + '</div>';
    hud.querySelector('.gm').onclick = function () { muted = !muted; try { localStorage.setItem('lu-game-muted', muted ? '1' : '0'); } catch (e) { } drawHud(); };
    hud.querySelector('.goff').onclick = function () { setGameOff(true); };
  }
  function drawBoss(hitNow) {
    var inBoss = run.task === BOSS_TASK;
    if (!inBoss) { if (boss) { boss.remove(); boss = null; } return; }
    if (!boss) { boss = document.createElement('div'); boss.id = 'fBoss'; hud.parentNode.insertBefore(boss, hud.nextSibling); }
    var left = Math.max(0, BOSS_HP - run.bossHit), pct = BOSS_HP ? Math.round(left / BOSS_HP * 100) : 0;
    boss.innerHTML = '<div class="face' + (left === 0 ? ' dead' : hitNow ? ' hit' : '') + '">🐉</div><div class="hpbar"><span>' + (left === 0 ? 'الوحش طاح!' : 'سطاج الوحش · ' + left + ' / ' + BOSS_HP) + '</span><div><i style="width:' + pct + '%"></i></div></div>';
  }

  function start(state) {
    if (on) { S0 = state; live = state.xp; drawHud(); return; }
    var app = document.getElementById('app'); if (!app) return;
    on = true; S0 = state; live = state.xp || 0;
    document.head.appendChild(css);
    var font = document.createElement('link'); font.rel = 'stylesheet'; font.href = 'https://fonts.googleapis.com/css2?family=Tajawal:wght@500;700;800&display=swap'; document.head.appendChild(font);
    hud = document.createElement('div'); hud.id = 'fHud'; app.parentNode.insertBefore(hud, app); offSetup(hud);
    document.addEventListener('click', function (e) {
      var b = e.target && e.target.closest && e.target.closest('button');
      if (b && chat && /next|previous|suivant|précédent|التالي|السابق|▶|◀/i.test(b.textContent || '')) { clearTimeout(cT); chat.classList.remove('on'); }
    }, true);
    chat = document.createElement('div'); chat.id = 'fChat'; chat.setAttribute('aria-hidden', 'true'); document.body.appendChild(chat);
    mission = document.createElement('div'); mission.id = 'fMission'; mission.setAttribute('role', 'dialog'); document.body.appendChild(mission);
    mission.addEventListener('click', closeMission);
    document.addEventListener('keydown', function (e) { if (!gameOff && mission.classList.contains('on') && (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); closeMission(); } }, true);
    var st = null; try { st = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { }
    run.task = st && st.phase !== 'results' && STEPS[st.step || 0] ? STEPS[st.step || 0].task : TASKS[0].id;
    drawHud(); drawBoss();
    if (!st || st.phase !== 'results') showMission(run.task);
  }

  /* mission banner when a new task starts */
  function closeMission() { if (mission) mission.classList.remove('on'); }
  var shownMissions = {};
  function showMission(id) {
    /* once per mission: going back with Previous, or forward again, shows no card */
    if (shownMissions[id]) return; shownMissions[id] = 1;
    /* teacher: too many cards annoy students: only the first mission and the boss stage get a card; the map shows the rest */
    if (id !== TASKS[0].id && id !== BOSS_TASK) return;
    var t = null; TASKS.forEach(function (x) { if (x.id === id) t = x; }); if (!t || !mission) return;
    var isBoss = id === BOSS_TASK, k = TASKS.indexOf(t) + 1;
    mission.innerHTML = '<div class="m"><div class="e">' + (isBoss ? '🐉' : ['🗺️', '🧭', '💬', '🎯', '🧩', '🏆', '⚡'][(k - 1) % 7]) + '</div>' +
      '<div class="k">' + (isBoss ? 'سطاج الوحش' : 'MISSION ' + k + ' / ' + TASKS.length) + '</div>' +
      '<div class="t">' + esc(t.short || t.name) + '</div>' +
      '<div class="s">' + (isBoss ? 'كل جواب صحيح كيضرب الوحش!' : 'فكل مهمة عندك 3 قلوب ❤️ وكل سؤال فيه غلطة كيخسّرك قلب') + '</div><div class="tap">اضغط باش تبدا ▶</div></div>';
    if (chat) chat.classList.remove('on');
    mission.classList.add('on'); SND.mission();
    /* stays until the student taps the card or anywhere around it (teacher's rule) */
  }

  /* a dialogue question becomes a short chat */
  var cT = 0;
  /* reaction emoji that says what the student's line DOES (agreeing, apologising, regret...) */
  var FEEL = [
    [/should(n[’']t)? have|if only|i wish|regret/i, '😔'],
    [/never mind|it[’']s (fine|ok|okay|alright)|don[’']t (worry|bother)|no problem|doesn[’']t matter|forget (it|about it)|apology accepted|that[’']s (ok|okay|alright)/i, '🤗'],
    [/don[’']t understand|what do you mean|could you (say|explain|repeat|clarify)|sorry, wh|pardon|didn[’']t (get|catch)|what does .* mean/i, '❓'],
    [/sorry|apolog|my fault|forgive me|excuse me for/i, '🙏'],
    [/complain|not (happy|satisfied)|unacceptable|fed up|disappointed|annoy|terrible|this is not what/i, '😤'],
    [/what (do you think|would you advise) i|what should i|could you (give|advise)|any (advice|suggestion)|what would you do|can you help me/i, '🙋'],
    [/you should|you[’']d better|had better|why don[’']t you|if i were you|the best thing|ought to|i advise|i suggest|it would be (a good idea|better)|try to/i, '💡'],
    [/it means|in other words|i mean|what i mean|that is to say|well, it[’']s/i, '📖'],
    [/disagree|not so sure about that|don[’']t (agree|share|think so)|i see your point,? but|i[’']m afraid|on the contrary|that[’']s not (true|right)/i, '🙅'],
    [/agree|absolutely|that[’']s (right|true|exactly)|exactly|share the same|you[’']re (right|absolutely)|of course|no doubt about it|definitely|good point/i, '🤝'],
    [/what (do you think|are your views|is your opinion|about you)|your (views|opinion|point of view)|how do you feel|do you think/i, '💬'],
    [/likely|maybe|perhaps|probably|might|may |not sure|i doubt|doubtful|possibly|could be|i[’']m not certain|i guess/i, '🤷'],
    [/sure|certain|definitely|no doubt|strongly believe|bound to|without (a )?doubt|i[’']m convinced/i, '💯'],
    [/in my (opinion|view)|as far as i|i think|i believe|to my mind|it seems to me|for me|personally|i feel that|from my point/i, '💭'],
    [/in order (to|that)|so as (not )?to|so that/i, '🎯'],
    [/however|despite|although|though|nevertheless|in spite|but still|even so|yet\b/i, '⚖️'],
    [/in addition|moreover|on top of that|furthermore|besides|what[’']s more|as well as|not only/i, '➕'],
    [/because|due to|as a result|therefore|consequently|so\b|since|that[’']s why|thanks to|owing to|result/i, '🔗'],
    [/\bto (buy|improve|get|be|help|learn|save|make|have|pass|become|find|study|keep|avoid)\b/i, '🎯']
  ];
  if (/-u9-/.test(KEY)) { /* unit 9 (certainty): sure / not sure win over agree / disagree */
    var u9 = FEEL.filter(function (f) { return f[1] === '🤷' || f[1] === '💯'; });
    FEEL = u9.concat(FEEL.filter(function (f) { return u9.indexOf(f) < 0; }));
  }
  function feel(t) { t = String(t || ''); for (var i = 0; i < FEEL.length; i++) if (FEEL[i][0].test(t)) return FEEL[i][1]; return '👍'; }

  /* on phones, put the chat right above the statistics row (Correct / Wrong / Remaining) */
  function placeChat() {
    chat.style.bottom = '';
    if (innerWidth > 700) return;
    var st = document.querySelector('.stats'); if (!st) return;
    var top = st.getBoundingClientRect().top, h = chat.offsetHeight || 220;
    if (top > innerHeight || top < h + 16) return;          /* stats row not on screen: keep the default spot */
    chat.style.bottom = Math.round(innerHeight - top + 8) + 'px';
  }
  function playChat(s, given, ok) {
    if (!chat || s.kind !== 'mcq' || !s.q) return false;
    var lines = String(s.q).split('\n').map(function (l) { return l.trim(); }).filter(Boolean), msgs = [], gapAt = -1;
    lines.forEach(function (l) {
      var m = l.match(/^([^:]{1,28}):\s*(.*)$/); if (!m || /^function$/i.test(m[1].trim())) return;
      var text = m[2], gap = /…{3,}|\.{4,}|_{3,}/.test(text);
      if (gap) { gapAt = msgs.length; text = given; }
      msgs.push({ who: m[1].replace(/\s*\(.*\)\s*$/, ''), text: text, me: gap });
    });
    if (gapAt < 0 || msgs.length < 2) return false;
    msgs = msgs.slice(Math.max(0, gapAt - 2), gapAt + 1);
    chat.innerHTML = msgs.map(function (m, k) {
      var last = k === msgs.length - 1;
      return '<div class="who" style="text-align:' + (m.me ? 'right' : 'left') + '">' + esc(m.who) + '</div><div class="b ' + (m.me ? 'out' : 'in') + '">' + esc(m.text) +
        (m.me ? '<small class="' + (ok ? 'ok' : '') + '">✓✓</small>' : '') + (last ? '<span class="re">' + (ok ? feel(given) : '🤔') + '</span>' : '') + '</div>';
    }).join('');
    placeChat();
    chat.classList.add('on');
    var bs = chat.querySelectorAll('.b');
    [].forEach.call(bs, function (b, k) { setTimeout(function () { b.classList.add('show'); if (k === bs.length - 1) SND.send(); }, 120 + k * 260); });
    setTimeout(function () { var r = chat.querySelector('.re'); if (r) r.classList.add('show'); if (ok) SND.reply(); }, 260 + bs.length * 260);
    // stay on screen long enough to read: ~1 s per 3 words (min 4 s, max 14 s) after the last bubble
    var words = msgs.reduce(function (n, m) { return n + String(m.who + ' ' + m.text).split(/\s+/).length; }, 0);
    var readMs = Math.min(14000, Math.max(4000, 2000 + words * 330));
    clearTimeout(cT); cT = setTimeout(function () { chat.classList.remove('on'); }, 260 + bs.length * 260 + readMs);
    return true;
  }

  var lastXY = null;
  document.addEventListener('pointerdown', function (e) { lastXY = { x: e.clientX, y: e.clientY }; }, true);
  function float(cls, text) {
    var p = document.createElement('div'); p.className = cls; p.textContent = text;
    var xy = cls === 'fDmg' && boss ? (function () { var r = boss.querySelector('.face').getBoundingClientRect(); return { x: r.left - 40, y: r.top + 50 }; })() : (lastXY || { x: innerWidth / 2, y: innerHeight / 2 });
    p.style.left = Math.max(8, Math.min(innerWidth - 110, xy.x - 20)) + 'px'; p.style.top = (xy.y - 30) + 'px';
    document.body.appendChild(p); setTimeout(function () { p.remove(); }, 1200);
  }

  function onSave(st) {
    if (!st || !st.rec) return;
    var ids = Object.keys(st.rec);
    if (!ids.length && Object.keys(run.seen).length) { /* Restart Quiz */
      run = newRun(STEPS[0].task); shownMissions = {};
      if (on) { live = S0.xp; drawHud(); drawBoss(); showMission(run.task); } return;
    }
    var fresh = ids.filter(function (k) { return !run.seen[k]; }).sort(), gotOk = 0, gotBad = 0, bossHits = 0, chatted = false;
    fresh.forEach(function (k) {
      run.seen[k] = 1; var s = stepOf(k), r = st.rec[k];
      if (r.ok) { run.ok++; gotOk++; if (s && s.task === BOSS_TASK) { run.bossHit++; bossHits++; } } else { run.bad++; gotBad++; hurtStep(k); }
      if (on && s && fresh.length === 1) chatted = playChat(s, r.given, r.ok);
    });
    if (st.phase === 'results' && !run.finished) {
      run.finished = true; var total = ids.length, ok = 0, h = 0;
      ids.forEach(function (k) { if (st.rec[k].ok) { ok++; h += Math.round((Number(st.rec[k].pts) || 0) * 100); } });
      finish({ correct: ok, total: total, heartsKept: heartsKept(), boss: run.bossHit >= BOSS_HP && BOSS_HP > 0, score: Math.min(h, 2000) / 100 });
    }
    if (!on) return;
    if (gotOk) { live += gotOk * XP_OK; float('fPop', '+' + gotOk * XP_OK + ' XP'); if (!chatted) SND.reply(); }
    if (gotBad) { SND.hurt(); var c = document.getElementById('card'); if (c && c.animate) c.animate([{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], { duration: 300 }); }
    var stepTask = STEPS[st.step || 0] ? STEPS[st.step || 0].task : run.task;
    if (st.phase !== 'results' && stepTask !== run.task) { run.task = stepTask; drawHud(); drawBoss(); showMission(run.task); }
    else { drawHud(gotBad > 0); if (bossHits) { drawBoss(true); SND.hit(); float('fDmg', '−' + bossHits); } }
  }

  /* ---------- the site ---------- */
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
    var id = ++msgId, t0 = Date.now();
    waiting[id] = function (res) { if (res) setTimeout(function () { endScreen(res); }, Math.max(0, 3200 - (Date.now() - t0))); };
    setTimeout(function () { delete waiting[id]; }, 15000);
    window.parent.postMessage({ type: 'lu-game-finish', game: 'functions', id: id, key: KEY, correct: r.correct, total: r.total, boss: r.boss, heartsKept: r.heartsKept, missions: TASKS.length, score: r.score }, parentOrigin);
  }

  function endScreen(R) {
    if (!R || typeof R.xp !== 'number') return;
    var score = Number(R.score) || 0, stars = score >= 18 ? 3 : score >= 14 ? 2 : score >= 10 ? 1 : 0, h = R.hearts;
    var lines = [['💬 أجوبة صحيحة: ' + R.correct + ' من ' + R.total + ' (' + XP_OK + ' لكل جواب)', R.correct * XP_OK]];
    if (h) lines.push(['❤️ القلوب اللي حافظتي عليها: ' + h + ' × ' + XP_HEART, h * XP_HEART]);
    if (R.boss) lines.push(['🐉 غلبتي الوحش', XP_BOSS]);
    lines.push(['🏁 كمّلتي المهمة', XP_FINISH]);
    if (R.correct === R.total) lines.push(['🛡️ بلا حتى غلطة', XP_PERFECT]);
    var prev = Number(R.prev_best) || 0;
    if (prev > 0) lines.push(['↩️ ربحتيها من قبل فهاد المهمة', -Math.min(prev, R.run_xp)]);
    var before = R.xp_before, after = R.xp, lvA = lvl(after), lvB = lvl(before);
    S0 = { xp: after, streak: R.streak, badges: (S0 && S0.badges || []).concat(R.new_badges || []) }; live = after; drawHud();
    var nb = (R.new_badges || []).filter(function (b) { return BADGES[b]; });
    var ov = document.createElement('div'); ov.id = 'fEnd';
    ov.innerHTML = '<div class="card2" role="dialog" aria-label="نتيجة المهمة"><div class="k">MISSION COMPLETE</div>' +
      '<h2>' + (stars === 3 ? 'واعر فالهضرة! 🗣️' : stars === 2 ? 'هضرة ناجحة! 👏' : stars === 1 ? 'ماعلكش👍🏻' : 'عاود حاول 💪') + '</h2>' +
      '<div class="stars"><span>⭐</span><span>⭐</span><span>⭐</span></div><p class="sub"><span style="direction:ltr;unicode-bidi:isolate">' + score.toFixed(2) + ' /20</span></p>' +
      '<div class="big" dir="ltr">+<span id="fCount">0</span> <small>XP</small></div>' +
      '<ul>' + lines.map(function (l) { return '<li><span>' + l[0] + '</span><b>' + (l[1] < 0 ? '−' + (-l[1]) : '+' + l[1]) + '</b></li>'; }).join('') + '</ul>' +
      (prev > 0 && !R.gained ? '<p class="note">حسّن النقطة ديالك فهاد المهمة باش تربح نقط زايدين.</p>' : '') +
      '<div class="row3"><div><em>❤️ <span style="direction:ltr;unicode-bidi:isolate">' + h + ' / ' + (R.max_hearts || HEARTS * TASKS.length) + '</span></em>القلوب</div><div><em>' + (R.boss ? '🐉✓' : '🐉') + '</em>' + (R.boss ? 'الوحش طاح' : 'الوحش نجا') + '</div><div><em>🔥 ' + R.streak + '</em>' + (R.streak > R.streak_before ? 'يوم +1' : 'أيام متابعين') + '</div></div>' +
      '<div class="lvr"><span>المستوى ' + (lvA + 1) + ' · ' + LEVELS[lvA][1] + (lvA > lvB ? ' ⬆️' : '') + '</span><span style="direction:ltr">' + after + (lvA + 1 < LEVELS.length ? ' / ' + LEVELS[lvA + 1][0] : '') + ' XP</span></div><div class="lbar"><i id="fLbar"></i></div>' +
      (nb.length ? '<div class="bdg">' + nb.map(function (b) { return '<div><em>' + BADGES[b][0] + '</em>' + BADGES[b][1] + '</div>'; }).join('') + '</div>' : '') +
      '<button class="go" type="button">كمّل ◀</button>' + (DEMO ? '<p class="note">معاينة: نقط تجريبية محفوظة غير فهاد الجهاز</p>' : '') + '</div>';
    document.body.appendChild(ov);
    ov.querySelector('.go').onclick = function () { ov.remove(); };
    SND.win();
    var ss = ov.querySelectorAll('.stars span'); for (var k = 0; k < stars; k++) (function (k) { setTimeout(function () { ss[k].classList.add('on'); tone(784 + k * 196, 0, 0.18, 'triangle', 0.12); }, 500 + k * 380); })(k);
    var c = document.getElementById('fCount'), t0 = performance.now(), g = R.gained || 0;
    (function tick(t) { var q = Math.min(1, (t - t0) / 1200); c.textContent = Math.round(g * q); if (q < 1) requestAnimationFrame(tick); })(t0);
    var bar = document.getElementById('fLbar'); bar.style.transition = 'none'; bar.style.width = (lvA > lvB ? 0 : lvlPct(before)) + '%';
    setTimeout(function () { bar.style.transition = ''; bar.style.width = lvlPct(after) + '%'; }, 300);
  }

  var orig = Storage.prototype.setItem;
  Storage.prototype.setItem = function (k, v) { orig.apply(this, arguments); if (k === KEY) { try { onSave(JSON.parse(v)); } catch (e) { } } };
  try { var st0 = JSON.parse(localStorage.getItem(KEY) || 'null'); if (st0 && st0.rec) Object.keys(st0.rec).forEach(function (k) { run.seen[k] = 1; if (st0.rec[k].ok) { run.ok++; if (stepOf(k) && stepOf(k).task === BOSS_TASK) run.bossHit++; } else { run.bad++; hurtStep(k); } }); } catch (e) { }

  if (DEMO) start(demoLoad().state);
  else if (window.parent !== window) {
    var tries = 0;
    (function hello() { if (on || tries++ > 8) return; try { window.parent.postMessage({ type: 'lu-game-hello', game: 'functions', key: KEY }, '*'); } catch (e) { } setTimeout(hello, 700); })();
  }
})();
