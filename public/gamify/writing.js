/* Level UP 2BAC · game layer for the Writing quizzes: «الورش» (building site, funny, in Darija).
   Different from the other games: writing a text is like building, so every activity of the quiz is a FLOOR of a building,
   every right answer lays a BRICK 🧱, a half-right one lays a crooked brick, a wrong one is a brick that falls,
   3 bricks in a row = «معلّم!» (master builder) and a floor with no mistake gets a bonus. The end screen shows the
   finished building, floor by floor, with a rank (مهندس / معلّم / بنّاي / متعلّم فالورش).
   Works with the Writing engine's own saves (RS_COPY.storeKey, att.rec "game-question" with pts / max).
   Added with one line: a script tag with src="https://www.levelup2bac.com/gamify/writing.js"
   Shows nothing outside the Level UP 2BAC site. Add ?game=demo to the address for a local demo. */
(function () {
  'use strict';
  if (window.__luGame) return; window.__luGame = 1;
  var COPY = window.RS_COPY, QZ = window.RS_QUIZ;
  if (!COPY || !COPY.storeKey || !QZ || !QZ.games || !QZ.games.length) return;
  var KEY = COPY.storeKey, GAMES = QZ.games, G = GAMES.length;
  var DEMO = /[?&]game=demo/.test(location.search);
  var SITES = /^https:\/\/(www\.)?levelup2bac\.com$|^https:\/\/levelup2bac-website(-[a-z0-9-]+)?\.vercel\.app$|^http:\/\/localhost(:\d+)?$/;
  var XP_BRICK = 10, XP_HALF = 5, XP_MASTER = 20, XP_FLOOR = 20, XP_FINISH = 50, XP_PERFECT = 100;
  var LEVELS = [[0, 'مبتدئ'], [150, 'متعلّم'], [400, 'مجتهد'], [800, 'متمكّن'], [1400, 'متفوّق'], [2200, 'بطل'], [3500, 'أسطورة']];
  var BADGES = { first_writing: ['🏗️', 'أول عمارة'], master: ['👷', 'معلّم البني'], architect: ['🏛️', 'مهندس الكتابة'], streak5: ['🔥', '5 أيام على التوالي'] };
  var BRICK_LINES = ['بريكة فبلاصتها 🧱', 'البني ديالك نقي 👌', 'الباطرون فرحان بيك 😎', 'هادي خدمة ديال المعلمين 👷', 'لا ميزان لا والو، نيشان 📐', 'العمارة كتطلع 🏗️'];
  var FALL_LINES = ['البريكة طاحت 😬', 'الشانطي تعطّل 🚧', 'الكونطرول ما قبلش 📋', 'قليل ديال السيما 😅', 'عاود البريكة، ماشي مشكل 💪'];
  var HALF_LINES = ['البريكة عوجة شوية 😅'];
  var N = 0; GAMES.forEach(function (g) { N += (g.qs || []).length; });
  var muted = false; try { muted = localStorage.getItem('lu-game-muted') === '1'; } catch (e) { }
  function lvl(xp) { var i = 0; while (i + 1 < LEVELS.length && xp >= LEVELS[i + 1][0]) i++; return i; }
  function lvlPct(xp) { var i = lvl(xp); if (i + 1 >= LEVELS.length) return 100; var a = LEVELS[i][0], b = LEVELS[i + 1][0]; return Math.round((xp - a) / (b - a) * 100); }
  function day(n) { var d = new Date(); d.setDate(d.getDate() + (n || 0)); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function runXp(r) {
    var m = Math.min(r.masters, Math.floor(r.bricks / 3)), f = Math.min(r.floors, G);
    return r.bricks * XP_BRICK + r.halves * XP_HALF + m * XP_MASTER + f * XP_FLOOR + XP_FINISH + (r.bricks === r.total ? XP_PERFECT : 0);
  }

  /* ---------- demo profile (same XP store as the other games on the site) ---------- */
  var DEMO_KEY = 'lu-game-demo-v1';
  function demoLoad() {
    var p = null; try { p = JSON.parse(localStorage.getItem(DEMO_KEY) || 'null'); } catch (e) { }
    if (!p || typeof p.xp !== 'number') p = { xp: 310, streak: 4, last: day(-1), badges: ['first_vocab'], best: {} };
    p.best = p.best || {};
    var alive = p.last === day(0) || p.last === day(-1);
    return { p: p, state: { xp: p.xp, streak: alive ? p.streak : 0, badges: p.badges, earned_here: p.best[KEY] || 0 } };
  }
  function demoAward(r) {
    var d = demoLoad(), p = d.p, s = d.state, run = runXp(r), prev = p.best[KEY] || 0, gained = Math.max(run - prev, 0), sb = s.streak, nb = [];
    p.best[KEY] = Math.max(prev, run); p.xp += gained;
    if (p.last !== day(0)) { p.streak = sb + 1; p.last = day(0); }
    [['first_writing', true], ['master', r.masters > 0], ['architect', r.bricks === r.total], ['streak5', p.streak >= 5]].forEach(function (b) { if (b[1] && p.badges.indexOf(b[0]) < 0) { p.badges.push(b[0]); nb.push(b[0]); } });
    try { localStorage.setItem(DEMO_KEY, JSON.stringify(p)); } catch (e) { }
    return { gained: gained, run_xp: run, prev_best: prev, xp_before: p.xp - gained, xp: p.xp, score: r.bricks === r.total ? 20 : r.score, correct: r.bricks, total: r.total,
      halves: r.halves, masters: Math.min(r.masters, Math.floor(r.bricks / 3)), floors: Math.min(r.floors, G), streak_before: sb, streak: p.streak, new_badges: nb };
  }

  /* ---------- sounds (synth: brick knock, hammer, falling brick, crane bell) ---------- */
  var ac = null;
  function ctx() { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) { } return ac; }
  function tone(f, t0, dur, type, vol, f2) {
    if (muted || !ctx()) return;
    try {
      var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + t0;
      o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.16, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + dur + 0.05);
    } catch (e) { }
  }
  function noise(t0, dur, vol, freq) {
    if (muted || !ctx()) return;
    try {
      var n = Math.floor(ac.sampleRate * dur), buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
      var src = ac.createBufferSource(), bp = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + t0;
      src.buffer = buf; bp.type = 'bandpass'; bp.frequency.value = freq || 1500; g.gain.value = vol || 0.2;
      src.connect(bp); bp.connect(g); g.connect(ac.destination); src.start(t);
    } catch (e) { }
  }
  var SND = {
    brick: function () { tone(220, 0, 0.12, 'square', 0.08, 120); noise(0, 0.08, 0.3, 1200); tone(1046, 0.12, 0.3, 'sine', 0.1); },
    hammer: function () { [0, 0.16, 0.32].forEach(function (t) { tone(900, t, 0.07, 'square', 0.06, 500); noise(t, 0.05, 0.25, 3000); }); },
    half: function () { tone(300, 0, 0.15, 'square', 0.06, 200); tone(700, 0.15, 0.3, 'triangle', 0.08, 600); },
    fall: function () { tone(700, 0, 0.45, 'sine', 0.08, 160); noise(0.45, 0.25, 0.4, 600); },
    bell: function () { [0, 0.3].forEach(function (t) { tone(1568, t, 0.7, 'sine', 0.1); tone(2093, t, 0.5, 'sine', 0.05); }); },
    win: function () { [392, 523, 659, 784, 1047].forEach(function (f, k) { tone(f, k * 0.12, 0.35, 'triangle', 0.13); }); }
  };

  /* ---------- styles: building site (safety yellow, bricks, blueprint) ---------- */
  var css = document.createElement('style');
  css.textContent = [
    '#wbHud{position:sticky;top:0;z-index:30;max-width:1100px;margin:0 auto;padding:6px 10px 7px;color:#1c1917;font-family:Tajawal,Poppins,Arial,sans-serif;direction:rtl;background:#facc15;box-shadow:0 4px 14px rgba(0,0,0,.25);border-bottom:6px solid transparent;border-image:repeating-linear-gradient(45deg,#1c1917 0 10px,#facc15 10px 20px) 6}',
    '#wbHud .row{display:flex;align-items:center;gap:8px;justify-content:space-between}',
    '#wbHud .lv{font-size:11px;font-weight:800;white-space:nowrap}',
    '#wbHud .xp{direction:ltr;font-weight:800;font-size:14px;white-space:nowrap}#wbHud .xp b{color:#b91c1c;font-size:16px}',
    '#wbHud .gm{background:none;border:0;font-size:17px;cursor:pointer;padding:0 2px}',
    '#wbHud .fl{display:flex;align-items:center;gap:6px;margin-top:5px;font-size:12px;font-weight:800}',
    '#wbHud .fl .nm{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;direction:ltr;text-align:right;font:700 11px Poppins,Arial;opacity:.85}',
    '#wbHud .wall{display:flex;flex-wrap:wrap;justify-content:center;gap:3px;margin-top:5px;direction:ltr}',
    '#wbHud .wall b{width:20px;height:11px;border-radius:2px;background:rgba(0,0,0,.12);transition:transform .3s}',
    '#wbHud .wall b.ok{background:#c2410c;box-shadow:inset 0 -2px 0 #7c2d12}#wbHud .wall b.half{background:#fb923c;transform:rotate(-8deg)}#wbHud .wall b.bad{background:repeating-linear-gradient(45deg,#78716c 0 3px,#a8a29e 3px 6px)}#wbHud .wall b.pop{transform:scale(1.5)}',
    '#wbHud .floors{display:flex;gap:4px;justify-content:center;margin-top:5px;direction:ltr}#wbHud .floors i{font-style:normal;min-width:22px;height:18px;border-radius:4px;background:rgba(0,0,0,.12);font:800 10px Poppins,Arial;display:flex;align-items:center;justify-content:center}',
    '#wbHud .floors i.done{background:#1c1917;color:#facc15}#wbHud .floors i.star{background:#16a34a;color:#fff}#wbHud .floors i.now{box-shadow:0 0 0 2px #1c1917}',
    '#wbHud .ms{font-size:11px;font-weight:800;text-align:center;margin-top:3px;color:#7c2d12}',
    '#wbFx{position:fixed;inset:0;z-index:50;pointer-events:none;display:flex;align-items:center;justify-content:center;font-family:Tajawal,Poppins,Arial,sans-serif;direction:rtl}',
    '#wbFx .c{text-align:center;transform:translateY(-60px) scale(.5);opacity:0;transition:all .35s cubic-bezier(.2,1.5,.4,1)}#wbFx.on .c{transform:none;opacity:1}',
    '#wbFx .card{display:inline-block;background:#fff;border:3px solid #1c1917;border-radius:10px;padding:10px 18px 12px;box-shadow:6px 6px 0 #facc15,0 12px 30px rgba(0,0,0,.25)}',
    '#wbFx .emo{font-size:56px;line-height:1.1}#wbFx .emo.bounce{animation:wbB .45s infinite alternate}@keyframes wbB{to{transform:translateY(-10px)}}',
    '#wbFx .hd{font:900 26px Poppins,Arial;color:#1c1917;direction:ltr;letter-spacing:1px}',
    '#wbFx .ln{margin-top:4px;color:#1c1917;font-size:17px;font-weight:800}',
    '#wbFx.bad .card{border-color:#991b1b;box-shadow:6px 6px 0 #fca5a5}#wbFx.bad .hd,#wbFx.bad .ln{color:#991b1b}#wbFx.bad .emo{animation:wbFall .6s ease-in}@keyframes wbFall{0%{transform:rotate(0)}60%{transform:translateY(16px) rotate(40deg)}100%{transform:translateY(8px) rotate(25deg)}}',
    '#wbFx.big .card{box-shadow:6px 6px 0 #16a34a,0 12px 30px rgba(0,0,0,.25)}',
    '.wbFly{position:fixed;z-index:51;pointer-events:none;font-size:28px;transition:transform .55s cubic-bezier(.3,.1,.3,1),opacity .55s}',
    '.wbPop{position:fixed;z-index:52;pointer-events:none;font:800 18px Poppins,Arial;color:#c2410c;text-shadow:0 2px 0 #fff,0 0 8px #fff;animation:wbPop 1.1s ease-out forwards}@keyframes wbPop{0%{opacity:0;transform:scale(.5)}20%{opacity:1;transform:scale(1.2)}100%{opacity:0;transform:translateY(-50px)}}',
    '.wbDust{position:fixed;z-index:49;pointer-events:none;width:8px;height:8px;border-radius:50%;background:#d6d3d1;animation:wbDust .9s ease-out forwards}@keyframes wbDust{to{transform:translate(var(--x),var(--y)) scale(.2);opacity:0}}',
    '#wbEnd{position:fixed;inset:0;z-index:60;background:rgba(28,25,23,.8);display:flex;align-items:center;justify-content:center;padding:14px;direction:rtl;font-family:Tajawal,Poppins,Arial,sans-serif;animation:wbFade .3s}@keyframes wbFade{from{opacity:0}}',
    '#wbEnd .card2{background:#fff;border-radius:18px;max-width:420px;width:100%;max-height:94vh;overflow:auto;padding:16px 18px 18px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.4);animation:wbIn .45s cubic-bezier(.2,1.4,.4,1);border-top:10px solid transparent;border-image:repeating-linear-gradient(45deg,#1c1917 0 12px,#facc15 12px 24px) 10}@keyframes wbIn{from{transform:scale(.7);opacity:0}}',
    '#wbEnd h2{margin:4px 0;font-size:23px;color:#1c1917}',
    '#wbEnd .bld{display:flex;flex-direction:column-reverse;align-items:center;margin:4px auto 2px}',
    '#wbEnd .bld .roof{width:0;height:0;border-left:70px solid transparent;border-right:70px solid transparent;border-bottom:26px solid #b91c1c;opacity:0;animation:wbDrop .4s forwards}',
    '#wbEnd .bld .flr{display:flex;gap:2px;padding:2px;background:#e7e5e4;border:2px solid #1c1917;border-bottom:0;width:150px;justify-content:center;flex-wrap:wrap;opacity:0;transform:translateY(-30px);animation:wbDrop .35s forwards}',
    '#wbEnd .bld .flr b{width:14px;height:9px;border-radius:1px;background:#c2410c}#wbEnd .bld .flr b.half{background:#fb923c}#wbEnd .bld .flr b.bad{background:#a8a29e}',
    '#wbEnd .bld .base{width:180px;height:8px;background:#57534e;border-radius:3px}',
    '@keyframes wbDrop{to{opacity:1;transform:none}}',
    '#wbEnd .rank{font-size:15px;font-weight:800;color:#7c2d12}',
    '#wbEnd .sub{color:#78716c;font-size:14px;margin:0 0 6px}',
    '#wbEnd .big{font:800 40px Poppins,Arial;color:#c2410c;line-height:1.1}#wbEnd .big small{font-size:18px}',
    '#wbEnd ul{list-style:none;margin:8px 0;padding:10px 12px;background:#fefce8;border-radius:12px;text-align:right;font-size:14px}',
    '#wbEnd li{display:flex;justify-content:space-between;gap:8px;padding:4px 0;border-bottom:1px dashed #fde68a}#wbEnd li:last-child{border:0}#wbEnd li b{direction:ltr;color:#1c1917;white-space:nowrap}',
    '#wbEnd .lvr{display:flex;justify-content:space-between;font-weight:800;color:#1c1917;margin:10px 0 4px;font-size:15px}#wbEnd .lbar{height:12px;border-radius:9px;background:#e7e5e4;overflow:hidden}#wbEnd .lbar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#facc15,#c2410c);border-radius:9px;transition:width 1.3s cubic-bezier(.2,.8,.3,1)}',
    '#wbEnd .row3{display:flex;gap:8px;margin-top:10px}#wbEnd .row3 div{flex:1;background:#fafaf9;border:2px solid #e7e5e4;border-radius:12px;padding:6px;font-size:13px;font-weight:700;color:#44403c}#wbEnd .row3 em{display:block;font-style:normal;font-size:19px;white-space:nowrap}',
    '#wbEnd .bdg{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:10px}#wbEnd .bdg div{background:#fefce8;border:2px solid #fde68a;border-radius:14px;padding:6px 10px;font-size:13px;font-weight:700;color:#854d0e}#wbEnd .bdg em{display:block;font-style:normal;font-size:22px}',
    '#wbEnd .go{margin-top:14px;width:100%;border:0;border-radius:12px;padding:13px;font:800 17px Tajawal,Poppins,Arial;color:#facc15;background:#1c1917;cursor:pointer}',
    '#wbEnd .note{font-size:13px;color:#78716c;margin-top:8px;line-height:1.5}',
    '@media (max-width:640px){#wbFx .emo{font-size:46px}#wbFx .hd{font-size:22px}#wbFx .ln{font-size:15px}#wbHud .wall b{width:16px;height:9px}}',
    '@media (prefers-reduced-motion:reduce){#wbFx .c,#wbEnd .card2,#wbFx .emo,#wbEnd .bld .flr,#wbEnd .bld .roof{transition:none;animation:none;opacity:1;transform:none}}'
  ].join('\n');

  /* ---------- state ---------- */
  var S0 = null, live = 0, on = false, hud = null, fx = null, fxT = 0;
  function newRun() { return { seen: {}, bricks: 0, halves: 0, combo: 0, masters: 0, floors: {}, finished: false, last: null }; }
  var run = newRun();
  function curA() { var st = null; try { st = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { } return st && st.att; }
  function markOf(r) { return !r ? '' : r.max && r.pts >= r.max ? 'ok' : r.pts > 0 ? 'half' : 'bad'; }
  function floorDone(A, gi) { return (GAMES[gi].qs || []).every(function (q, qi) { return A.rec[gi + '-' + qi]; }); }
  function floorPerfect(A, gi) { return (GAMES[gi].qs || []).every(function (q, qi) { return markOf(A.rec[gi + '-' + qi]) === 'ok'; }); }

  function drawHud(popId) {
    if (!hud) return;
    var A = curA(), gi = A ? Math.min(A.g || 0, G - 1) : 0, i = lvl(live), wall = '', fl = '';
    (GAMES[gi].qs || []).forEach(function (q, qi) { var id = gi + '-' + qi, m = A ? markOf(A.rec[id]) : ''; wall += '<b class="' + m + (id === popId ? ' pop' : '') + '"></b>'; });
    for (var k = 0; k < G; k++) { var done = A && floorDone(A, k); fl += '<i class="' + (done ? (floorPerfect(A, k) ? 'star' : 'done') : '') + (k === gi && !(A && A.phase === 'results') ? ' now' : '') + '">' + (done ? (floorPerfect(A, k) ? '⭐' : '✓') : k + 1) + '</i>'; }
    hud.innerHTML = '<div class="row"><div class="lv">المستوى ' + (i + 1) + ' · ' + LEVELS[i][1] + ' · 🔥 ' + (S0.streak || 0) + '</div>' +
      '<div class="xp">👷 <b>' + live + '</b> XP</div><button class="gm" type="button" aria-label="الصوت">' + (muted ? '🔇' : '🔊') + '</button></div>' +
      '<div class="fl"><span>🏗️ الطابق ' + (gi + 1) + ' من ' + G + '</span><span class="nm">' + esc(GAMES[gi].name || '') + '</span></div>' +
      '<div class="wall">' + wall + '</div><div class="floors">' + fl + '</div>' + (run.combo >= 3 ? '<div class="ms">👷 معلّم! ' + run.combo + ' بريكات متتابعين</div>' : '');
    hud.querySelector('.gm').onclick = function () { muted = !muted; try { localStorage.setItem('lu-game-muted', muted ? '1' : '0'); } catch (e) { } drawHud(); };
  }
  function show(kind, html, ms) {
    if (!fx) return;
    clearTimeout(fxT); fx.className = kind; fx.innerHTML = '<div class="c"><div class="card">' + html + '</div></div>';
    void fx.offsetWidth; fx.classList.add('on');
    fxT = setTimeout(function () { fx.classList.remove('on'); }, ms || 1700);
  }
  var lastXY = null;
  document.addEventListener('pointerdown', function (e) { lastXY = { x: e.clientX, y: e.clientY }; }, true);
  function pop(text) {
    var p = document.createElement('div'); p.className = 'wbPop'; p.textContent = text; var xy = lastXY || { x: innerWidth / 2, y: innerHeight / 2 };
    p.style.left = Math.max(8, Math.min(innerWidth - 110, xy.x - 20)) + 'px'; p.style.top = (xy.y - 30) + 'px';
    document.body.appendChild(p); setTimeout(function () { p.remove(); }, 1200);
  }
  function fly() { /* the brick flies from the answer onto the wall */
    if (!hud) return;
    var b = document.createElement('div'); b.className = 'wbFly'; b.textContent = '🧱'; var xy = lastXY || { x: innerWidth / 2, y: innerHeight * 0.7 };
    b.style.left = (xy.x - 14) + 'px'; b.style.top = (xy.y - 14) + 'px'; document.body.appendChild(b);
    var w = hud.querySelector('.wall'), r = w ? w.getBoundingClientRect() : { left: innerWidth / 2, top: 10, width: 0, height: 0 };
    requestAnimationFrame(function () { b.style.transform = 'translate(' + (r.left + r.width / 2 - xy.x) + 'px,' + (r.top + r.height / 2 - xy.y) + 'px) rotate(180deg) scale(.5)'; b.style.opacity = '.3'; });
    setTimeout(function () { b.remove(); }, 650);
  }
  function dust() {
    var xy = lastXY || { x: innerWidth / 2, y: innerHeight / 2 };
    for (var i = 0; i < 10; i++) { var d = document.createElement('div'); d.className = 'wbDust'; d.style.left = xy.x + 'px'; d.style.top = xy.y + 'px'; d.style.setProperty('--x', (Math.random() * 80 - 40) + 'px'); d.style.setProperty('--y', (Math.random() * 60 - 10) + 'px'); document.body.appendChild(d); (function (d) { setTimeout(function () { d.remove(); }, 1000); })(d); }
  }

  function brick(combo) {
    SND.brick(); fly();
    if (combo % 3 === 0) { setTimeout(SND.hammer, 200); show('big', '<div class="emo bounce">👷‍♂️🔨</div><div class="hd">MASTER!</div><div class="ln">معلّم! ' + combo + ' بريكات متتابعين</div>', 2200); }
    else show('ok', '<div class="emo bounce">🧱</div><div class="hd">BRICK!</div><div class="ln">' + pick(BRICK_LINES) + '</div>', 1600);
  }
  function half() { SND.half(); fly(); show('ok', '<div class="emo">🧱↩️</div><div class="hd">ALMOST</div><div class="ln">' + pick(HALF_LINES) + '</div>', 1500); }
  function fall() { SND.fall(); dust(); show('bad', '<div class="emo">🧱</div><div class="hd">OOPS!</div><div class="ln">' + pick(FALL_LINES) + '</div>', 1700); }
  function floorEnd(gi, perfect, wait) {
    setTimeout(function () {
      SND.bell();
      show('big', '<div class="emo bounce">' + (perfect ? '🏢⭐' : '🏗️') + '</div><div class="hd">FLOOR ' + (gi + 1) + '</div><div class="ln">' + (gi === G - 1 ? 'السطح تسالا! العمارة واجدة 🎉' : 'الطابق ' + (gi + 1) + ' تسالا') + (perfect ? ' · بلا حتى غلطة ⭐ +' + XP_FLOOR + ' XP' : '') + '</div>', 2400);
    }, wait);
  }

  function onSave(st) {
    var A = st && st.att; if (!A || !A.rec) return;
    var ids = Object.keys(A.rec);
    if (!ids.length && Object.keys(run.seen).length) { run = newRun(); if (on) { live = S0.xp; drawHud(); } return; } /* a new attempt */
    var fresh = ids.filter(function (k) { return !run.seen[k]; }), kind = null, popId = null, master = false, gain = 0;
    fresh.forEach(function (k) {
      run.seen[k] = 1; popId = k; var m = markOf(A.rec[k]);
      if (m === 'ok') { run.bricks++; run.combo++; gain += XP_BRICK; if (run.combo % 3 === 0) { run.masters++; master = true; gain += XP_MASTER; } kind = 'ok'; }
      else { run.combo = 0; if (m === 'half') { run.halves++; gain += XP_HALF; if (kind !== 'ok') kind = 'half'; } else if (!kind) kind = 'bad'; }
    });
    var ended = [];
    for (var gi = 0; gi < G; gi++) if (!run.floors[gi] && floorDone(A, gi) && (A.phase !== 'play' || A.g > gi)) { run.floors[gi] = floorPerfect(A, gi) ? 'star' : 'done'; ended.push(gi); if (run.floors[gi] === 'star') gain += XP_FLOOR; }
    if (A.phase === 'results' && !run.finished) {
      run.finished = true; var bricks = 0, halves = 0, h = 0, stars = 0;
      ids.forEach(function (k) { var m = markOf(A.rec[k]); if (m === 'ok') bricks++; else if (m === 'half') halves++; h += Number(A.rec[k].pts) || 0; });
      for (var g = 0; g < G; g++) if (floorDone(A, g) && floorPerfect(A, g)) stars++;
      var max = Number(COPY.max) || 2000;
      finish({ bricks: bricks, halves: halves, total: N, masters: run.masters, floors: stars, score: Math.round(Math.min(h, max) / max * 2000) / 100 });
    }
    if (!on) return;
    if (gain) { live += gain; pop('+' + gain + ' XP'); }
    if (kind === 'ok') brick(run.combo); else if (kind === 'half') half(); else if (kind === 'bad') fall();
    ended.forEach(function (g) { floorEnd(g, run.floors[g] === 'star', kind ? (master ? 2300 : 1700) : 200); });
    drawHud(popId);
  }

  function start(state) {
    if (on) { S0 = state; live = state.xp; drawHud(); return; }
    var app = document.getElementById('app'); if (!app) return;
    on = true; S0 = state; live = state.xp || 0;
    document.head.appendChild(css);
    var font = document.createElement('link'); font.rel = 'stylesheet'; font.href = 'https://fonts.googleapis.com/css2?family=Tajawal:wght@500;700;800&display=swap'; document.head.appendChild(font);
    hud = document.createElement('div'); hud.id = 'wbHud'; app.parentNode.insertBefore(hud, app);
    fx = document.createElement('div'); fx.id = 'wbFx'; fx.setAttribute('aria-hidden', 'true'); document.body.appendChild(fx);
    document.addEventListener('pointerdown', function () { ctx(); }, { once: true, capture: true });
    drawHud();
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
    if (DEMO) { var res = demoAward(r); setTimeout(function () { endScreen(res); }, 3600); return; }
    if (!on || !parentOrigin) return;
    var id = ++msgId, t0 = Date.now();
    waiting[id] = function (res) { if (res) setTimeout(function () { endScreen(res); }, Math.max(0, 3600 - (Date.now() - t0))); };
    setTimeout(function () { delete waiting[id]; }, 15000);
    window.parent.postMessage({ type: 'lu-game-finish', game: 'writing', id: id, key: KEY, correct: r.bricks, total: r.total, halves: r.halves, masters: r.masters, floors: r.floors, floorCount: G, score: r.score }, parentOrigin);
  }

  function endScreen(R) {
    if (!R || typeof R.xp !== 'number') return;
    var A = curA(), score = Number(R.score) || 0, ok = R.correct || 0, tot = R.total || N, hv = R.halves || 0, ms = R.masters || 0, fs = R.floors || 0, pct = score / 20;
    var lines = [['🧱 بريكات فبلاصتهم: ' + ok + ' من ' + tot + ' (' + XP_BRICK + ' لكل بريكة)', ok * XP_BRICK]];
    if (hv) lines.push(['↩️ بريكات عوجين: ' + hv + ' × ' + XP_HALF, hv * XP_HALF]);
    if (ms) lines.push(['👷 معلّم: ' + ms + ' × ' + XP_MASTER, ms * XP_MASTER]);
    if (fs) lines.push(['⭐ طوابق بلا غلطة: ' + fs + ' × ' + XP_FLOOR, fs * XP_FLOOR]);
    lines.push(['🏁 كمّلتي العمارة', XP_FINISH]);
    if (ok === tot) lines.push(['🏛️ ولا بريكة طاحت', XP_PERFECT]);
    var prev = Number(R.prev_best) || 0;
    if (prev > 0) lines.push(['↩️ ربحتيها من قبل فهاد الـ quiz', -Math.min(prev, R.run_xp)]);
    var before = R.xp_before, after = R.xp, lvA = lvl(after), lvB = lvl(before);
    S0 = { xp: after, streak: R.streak, badges: (S0 && S0.badges || []).concat(R.new_badges || []) }; live = after; drawHud();
    var nb = (R.new_badges || []).filter(function (b) { return BADGES[b]; });
    var bld = '<div class="base"></div>';
    for (var g = 0; g < G; g++) {
      var br = ''; (GAMES[g].qs || []).forEach(function (q, qi) { var m = A ? markOf(A.rec[g + '-' + qi]) : 'ok'; br += '<b class="' + (m === 'ok' ? '' : m) + '"></b>'; });
      bld += '<div class="flr" style="animation-delay:' + (0.25 + g * 0.22) + 's">' + br + '</div>';
    }
    bld += '<div class="roof" style="animation-delay:' + (0.3 + G * 0.22) + 's"></div>';
    var rank = pct >= 0.9 ? 'مهندس الكتابة! 🏛️' : pct >= 0.7 ? 'معلّم ديال البني 👷' : pct >= 0.5 ? 'بنّاي مزيان 👍🏻' : 'متعلّم فالورش... كمّل تبني 💪';
    var ov = document.createElement('div'); ov.id = 'wbEnd';
    ov.innerHTML = '<div class="card2" role="dialog" aria-label="نتيجة الورش"><div class="bld">' + bld + '</div>' +
      '<h2>' + rank + '</h2><p class="sub"><span style="direction:ltr;unicode-bidi:isolate">' + score.toFixed(2) + ' /20</span></p>' +
      '<div class="big" dir="ltr">+<span id="wbCount">0</span> <small>XP</small></div>' +
      '<ul>' + lines.map(function (l) { return '<li><span>' + l[0] + '</span><b>' + (l[1] < 0 ? '−' + (-l[1]) : '+' + l[1]) + '</b></li>'; }).join('') + '</ul>' +
      (prev > 0 && !R.gained ? '<p class="note">فتّي النتيجة ديالك فهاد الـ quiz باش تربح نقط زايدين.</p>' : '') +
      '<div class="row3"><div><em>🏢 <span style="direction:ltr;unicode-bidi:isolate">' + G + '</span></em>طوابق</div><div><em>👷 ' + ms + '</em>معلّم</div><div><em>🔥 ' + R.streak + '</em>' + (R.streak > R.streak_before ? 'يوم +1' : 'أيام على التوالي') + '</div></div>' +
      '<div class="lvr"><span>المستوى ' + (lvA + 1) + ' · ' + LEVELS[lvA][1] + (lvA > lvB ? ' ⬆️' : '') + '</span><span style="direction:ltr">' + after + (lvA + 1 < LEVELS.length ? ' / ' + LEVELS[lvA + 1][0] : '') + ' XP</span></div><div class="lbar"><i id="wbLbar"></i></div>' +
      (nb.length ? '<div class="bdg">' + nb.map(function (b) { return '<div><em>' + BADGES[b][0] + '</em>' + BADGES[b][1] + '</div>'; }).join('') + '</div>' : '') +
      '<button class="go" type="button">كمّل ◀</button>' + (DEMO ? '<p class="note">معاينة: نقط تجريبية محفوظة غير فهاد الجهاز</p>' : '') + '</div>';
    document.body.appendChild(ov);
    ov.querySelector('.go').onclick = function () { ov.remove(); };
    for (var k = 0; k < G; k++) setTimeout(SND.brick, 250 + k * 220);
    setTimeout(SND.win, 300 + G * 220);
    var c = document.getElementById('wbCount'), t0 = performance.now(), gn = R.gained || 0;
    (function tick(t) { var q = Math.min(1, (t - t0) / 1200); c.textContent = Math.round(gn * q); if (q < 1) requestAnimationFrame(tick); })(t0);
    var bar = document.getElementById('wbLbar'); bar.style.transition = 'none'; bar.style.width = (lvA > lvB ? 0 : lvlPct(before)) + '%';
    setTimeout(function () { bar.style.transition = ''; bar.style.width = lvlPct(after) + '%'; }, 300);
  }

  var orig = Storage.prototype.setItem;
  Storage.prototype.setItem = function (k, v) { orig.apply(this, arguments); if (k === KEY) { try { onSave(JSON.parse(v)); } catch (e) { } } };
  try { /* answers already given before the page opened count, silently */
    var A0 = curA();
    if (A0 && A0.rec) {
      Object.keys(A0.rec).forEach(function (k) { run.seen[k] = 1; var m = markOf(A0.rec[k]); if (m === 'ok') { run.bricks++; run.combo++; if (run.combo % 3 === 0) run.masters++; } else { run.combo = 0; if (m === 'half') run.halves++; } });
      for (var g0 = 0; g0 < G; g0++) if (floorDone(A0, g0)) run.floors[g0] = floorPerfect(A0, g0) ? 'star' : 'done';
      if (A0.phase === 'results') run.finished = true;
    }
  } catch (e) { }

  if (DEMO) start(demoLoad().state);
  else if (window.parent !== window) {
    var tries = 0;
    (function hello() { if (on || tries++ > 8) return; try { window.parent.postMessage({ type: 'lu-game-hello', game: 'writing', key: KEY }, '*'); } catch (e) { } setTimeout(hello, 700); })();
  }
})();
