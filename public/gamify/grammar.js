/* Level UP 2BAC · game layer for the Grammar quizzes: "Grammar Cup" (football, funny).
   Different from the Vocabulary and Functions games: the 6 games of a quiz are 6 matches of a cup,
   a right answer is a GOAL (crowd + "Siuuu" shout), a wrong one is a goal against you, a half-right one hits the post,
   3 goals in a row = hat-trick (Moroccan voice: "ياااه على نيفووو"), and every match ends with a score like 4-1.
   Sounds chosen by the teacher: gamify/sounds/siuu.mp3 (right answer) and gamify/sounds/aller.mp3 («Aller si Brahim», after a
   mistake). gamify/sounds/haihai.mp3 («هاي هاي هاي!», hat-trick), gamify/sounds/post.mp3 («شوية على الواحد», half-right), gamify/sounds/marwan.mp3 («ياك أخويا مروان», 2nd mistake in a row), gamify/sounds/mahzala.mp3 («شنو هاد المهزلة كنعيشو», 3rd and more). If a file is missing, the browser's speech voice says the words.
   Added with one line: a script tag with src="https://www.levelup2bac.com/gamify/grammar.js"
   Shows nothing outside the Level UP 2BAC site. Add ?game=demo to the address for a local demo. */
(function () {
  'use strict';
  if (window.__luGame) return; window.__luGame = 1;
  var COPY = window.RS_COPY, QZ = window.RS_QUIZ;
  if (!COPY || !COPY.storeKey || !QZ || !QZ.games || QZ.games.length !== 6) return;
  var KEY = COPY.storeKey, GAMES = QZ.games;
  var DEMO = /[?&]game=demo/.test(location.search);
  var SITES = /^https:\/\/(www\.)?levelup2bac\.com$|^https:\/\/levelup2bac-website(-[a-z0-9-]+)?\.vercel\.app$|^http:\/\/localhost(:\d+)?$/;
  var XP_GOAL = 10, XP_HAT = 30, XP_WIN = 20, XP_FINISH = 50, XP_PERFECT = 100;
  var LEVELS = [[0, 'مبتدئ'], [150, 'متعلّم'], [400, 'مجتهد'], [800, 'متمكّن'], [1400, 'متفوّق'], [2200, 'بطل'], [3500, 'أسطورة']];
  var BADGES = { first_grammar: ['⚽', 'أول ماتش ديال Grammar'], hattrick: ['🎩', 'سجلتي هاتريك'], champion: ['🏆', 'بطل Grammar Cup'], streak5: ['🔥', '5 أيام على التوالي'] };
  var ROUNDS = ['الماتش 1 · المجموعات', 'الماتش 2 · المجموعات', 'ثمن النهائي', 'ربع النهائي', 'نصف النهائي', 'النهائي 🏆'];
  var RIVALS = ['FC Mistakes', 'Real Confusion', 'Atlético Errors', 'Inter Distraction', 'Bayern Lazy', 'Grammar United'];
  var GOAL_LINES = ['غووووول! كااااااااااااين! 😱', 'الحارس ما قشع والو! 🧤💨', 'كورة فالشبكة! ناضي 🥳', 'هادي ماشي كورة، هادي قديفة 🚀', 'المدرب فرحان بزاف 😂', 'راك معللللللللللللم ⚽', 'فرحتي الجمهور 🎶'];
  var MISS_LINES = ['الكورة صربات شي عوة 😅', 'يااااه على بلاااان 🤦', 'الحارس كان ناعس 😴', 'VAR: لا، ماشي هاكا 📺', 'آخر مرة نتفرج فكورة 🙈', 'ماشي مشكل، باقي الماتش 💪'];
  var POST_LINES = ['شوييييييييية على الواحد 😅'];
  var N = 0; GAMES.forEach(function (g) { N += (g.qs || []).length; });
  var BASE = (function () { var s = document.querySelector('script[src*="gamify/grammar.js"]'); return s ? s.src.replace(/grammar\.js.*$/, '') : 'https://www.levelup2bac.com/gamify/'; })();
  var muted = false; try { muted = localStorage.getItem('lu-game-muted') === '1'; } catch (e) { }

  /* «وضع اللعب» (teacher 2026-12-12): one on/off switch for all the games, remembered on this device (same key in every game).
     Off = the plain quiz: no bar, no banners, no sounds, no end screen; the XP is still saved quietly, so nothing is lost. */
  var gameOff = false; try { gameOff = localStorage.getItem('lu-game-off') === '1'; } catch (e) { }
  var offCss = document.createElement('style');
  offCss.textContent = 'html.lu-game-off #gcHud,html.lu-game-off #gcFx,html.lu-game-off #gcEnd,html.lu-game-off .gcBall,html.lu-game-off .gcConf,html.lu-game-off .gcPop{display:none!important}' +
    '.luGameOn{display:none;max-width:1100px;margin:0 auto 10px;padding:0 10px;text-align:left;font-family:Tajawal,Poppins,Arial,sans-serif}html.lu-game-off .luGameOn{display:block}' +
    '.luGameOn button{border:1px solid #cbd5e1;background:#fff;color:#334155;border-radius:999px;padding:4px 12px;font:700 13px Tajawal,Poppins,Arial,sans-serif;cursor:pointer;direction:rtl}' +
    '#gcHud .goff{background:rgba(255,255,255,.85);color:#334155;border:0;border-radius:999px;font:800 11px Tajawal,Poppins,Arial,sans-serif;cursor:pointer;padding:2px 8px;white-space:nowrap;direction:rtl}';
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
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

  /* ---------- demo profile (same XP store as the other games on the site) ---------- */
  var DEMO_KEY = 'lu-game-demo-v1';
  function demoLoad() {
    var p = null; try { p = JSON.parse(localStorage.getItem(DEMO_KEY) || 'null'); } catch (e) { }
    if (!p || typeof p.xp !== 'number') p = { xp: 310, streak: 4, last: day(-1), badges: ['first_vocab'], best: {} };
    var alive = p.last === day(0) || p.last === day(-1);
    return { p: p, state: { xp: p.xp, streak: alive ? p.streak : 0, badges: p.badges, earned_here: p.best[KEY] || 0 } };
  }
  function runXp(r) {
    var hat = Math.min(r.hattricks, Math.floor(r.goals / 3)), wins = Math.min(r.wins, 6);
    return r.goals * XP_GOAL + hat * XP_HAT + wins * XP_WIN + XP_FINISH + (r.goals === r.total ? XP_PERFECT : 0);
  }
  function demoAward(r) {
    var d = demoLoad(), p = d.p, s = d.state, run = runXp(r), prev = p.best[KEY] || 0, gained = Math.max(run - prev, 0), sb = s.streak, nb = [];
    p.best[KEY] = Math.max(prev, run); p.xp += gained;
    if (p.last !== day(0)) { p.streak = sb + 1; p.last = day(0); }
    [['first_grammar', true], ['hattrick', r.hattricks > 0], ['champion', r.wins >= 6], ['streak5', p.streak >= 5]].forEach(function (b) { if (b[1] && p.badges.indexOf(b[0]) < 0) { p.badges.push(b[0]); nb.push(b[0]); } });
    try { localStorage.setItem(DEMO_KEY, JSON.stringify(p)); } catch (e) { }
    return { gained: gained, run_xp: run, prev_best: prev, xp_before: p.xp - gained, xp: p.xp, score: r.goals === r.total ? 20 : r.score, goals: r.goals, total: r.total,
      hattricks: Math.min(r.hattricks, Math.floor(r.goals / 3)), wins: Math.min(r.wins, 6), streak_before: sb, streak: p.streak, new_badges: nb };
  }

  /* ---------- sounds: synth effects + voices ---------- */
  var ac = null;
  function ctx() { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) { } return ac; }
  function tone(f, t0, dur, type, vol, f2) {
    if (muted || gameOff || !ctx()) return;
    try {
      var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + t0;
      o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.16, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + dur + 0.05);
    } catch (e) { }
  }
  function crowd(dur, vol) { /* stadium roar: filtered noise that swells and fades */
    if (muted || gameOff || !ctx()) return;
    try {
      var n = Math.floor(ac.sampleRate * dur), buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      var src = ac.createBufferSource(), bp = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime;
      src.buffer = buf; bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = 0.6;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.25, t + 0.25); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(bp); bp.connect(g); g.connect(ac.destination); src.start(t); src.stop(t + dur);
    } catch (e) { }
  }
  var SND = {
    kick: function () { tone(120, 0, 0.12, 'sine', 0.3, 50); },
    whistle: function () { tone(2600, 0, 0.18, 'sine', 0.08); tone(2600, 0.24, 0.4, 'sine', 0.08); },
    post: function () { tone(1400, 0, 0.5, 'triangle', 0.12, 1200); tone(2100, 0, 0.35, 'sine', 0.05); },
    sad: function () { [392, 370, 349, 294].forEach(function (f, k) { tone(f, k * 0.28, k === 3 ? 0.7 : 0.26, 'sawtooth', 0.05, k === 3 ? 260 : 0); }); }, /* "wah wah wah waaah" */
    win: function () { [523, 659, 784, 1047, 1319].forEach(function (f, k) { tone(f, k * 0.11, 0.3, 'triangle', 0.15); }); }
  };
  /* a voice: a recorded file on the site if there is one, otherwise the browser's speech voice */
  var files = {};
  function load(name) {
    var f = files[name];
    if (f === undefined) { f = files[name] = new Audio(BASE + 'sounds/' + name + '.mp3?v=7'); f.preload = 'auto'; f.ok = null; f.onerror = function () { f.ok = false; }; f.oncanplaythrough = function () { f.ok = true; }; f.load(); }
    return f;
  }
  function voice(name, text, lang, rate, pitch) { /* true when the recorded file played */
    if (muted || gameOff) return true;
    var f = load(name);
    if (f.ok) { try { f.currentTime = 0; var p = f.play(); if (p && p.catch) p.catch(function () { }); return true; } catch (e) { } }
    if (text) speak(text, lang, rate, pitch);
    return false;
  }
  function speak(text, lang, rate, pitch) {
    var S = window.speechSynthesis; if (!S || !window.SpeechSynthesisUtterance) return;
    try {
      S.cancel();
      var u = new SpeechSynthesisUtterance(text), vs = S.getVoices() || [], want = lang.split('-')[0];
      var v = vs.filter(function (x) { return x.lang && x.lang.replace('_', '-').toLowerCase() === lang.toLowerCase(); })[0] || vs.filter(function (x) { return x.lang && x.lang.toLowerCase().indexOf(want) === 0; })[0];
      if (v) u.voice = v; u.lang = v ? v.lang : lang; u.rate = rate || 1; u.pitch = pitch || 1; u.volume = 1;
      S.speak(u);
    } catch (e) { }
  }
  function siuu() { voice('siuu', 'Siiiuuuuuuuuu!', 'pt-PT', 0.75, 1.25); }
  function aller() { return voice('aller'); } /* «Aller si Brahim!»: cheering up after a mistake */
  function niveau() { voice('haihai', 'هاي هاي هاي!', 'ar-MA', 1, 1.1); } /* «هاي هاي هاي!» (teacher's clip) */
  try { if (window.speechSynthesis) window.speechSynthesis.getVoices(); } catch (e) { }

  /* ---------- styles: football look (pitch green, LED scoreboard) ---------- */
  var css = document.createElement('style');
  css.textContent = [
    '#gcHud{position:sticky;top:0;z-index:30;max-width:1100px;margin:0 auto;padding:6px 10px 8px;color:#fff;font-family:Tajawal,Poppins,Arial,sans-serif;direction:rtl;background:repeating-linear-gradient(90deg,#15803d 0 40px,#16a34a 40px 80px);box-shadow:0 4px 14px rgba(21,128,61,.35);border-bottom:3px solid #fff}',
    '#gcHud .row{display:flex;align-items:center;gap:8px;justify-content:space-between}',
    '#gcHud .lv{font-size:11px;font-weight:800;white-space:nowrap;text-shadow:0 1px 2px rgba(0,0,0,.4)}',
    '#gcHud .xp{direction:ltr;font-weight:800;font-size:14px;white-space:nowrap;text-shadow:0 1px 2px rgba(0,0,0,.4)}#gcHud .xp b{color:#fde047;font-size:16px}',
    '#gcHud .gm{background:none;border:0;color:#fff;font-size:17px;cursor:pointer;padding:0 2px}',
    '#gcHud .board{display:flex;align-items:center;justify-content:center;gap:8px;margin-top:5px;direction:ltr}',
    '#gcHud .tm{flex:1;font:800 12px Poppins,Arial;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 1px 2px rgba(0,0,0,.5)}#gcHud .tm.you{text-align:right}#gcHud .tm.them{text-align:left}',
    '#gcHud .led{background:#0b1220;border:2px solid #334155;border-radius:10px;padding:2px 12px;font:800 22px "Courier New",monospace;color:#facc15;letter-spacing:2px;text-shadow:0 0 8px rgba(250,204,21,.8);min-width:86px;text-align:center}',
    '#gcHud .led.flash{animation:gcFlash .8s}@keyframes gcFlash{30%{transform:scale(1.25);color:#fff}}',
    '#gcHud .rd{text-align:center;font-size:11px;font-weight:800;margin-top:3px;opacity:.95}',
    '#gcHud .cup{display:flex;justify-content:center;gap:6px;margin-top:4px;direction:ltr}#gcHud .cup b{width:20px;height:20px;border-radius:50%;background:rgba(255,255,255,.25);font:800 10px Poppins,Arial;display:flex;align-items:center;justify-content:center}',
    '#gcHud .cup b.W{background:#facc15;color:#14532d}#gcHud .cup b.D{background:#e2e8f0;color:#334155}#gcHud .cup b.L{background:#ef4444}#gcHud .cup b.now{box-shadow:0 0 0 3px #fff}',
    '#gcFx{position:fixed;inset:0;z-index:50;pointer-events:none;display:flex;align-items:center;justify-content:center;font-family:Tajawal,Poppins,Arial,sans-serif;direction:rtl}',
    '#gcFx .c{text-align:center;transform:scale(.4);opacity:0;transition:all .3s cubic-bezier(.2,1.5,.4,1)}#gcFx.on .c{transform:none;opacity:1}',
    '#gcFx .big{font:900 54px Poppins,Arial;line-height:1;color:#facc15;-webkit-text-stroke:2px #14532d;text-shadow:0 6px 0 #14532d,0 10px 25px rgba(0,0,0,.4);direction:ltr}',
    '#gcFx .mid{font:900 34px Poppins,Arial;color:#fff;-webkit-text-stroke:1.5px #7c2d12;text-shadow:0 4px 0 #7c2d12;direction:ltr}',
    '#gcFx .emo{font-size:64px;line-height:1.1}#gcFx .emo.jump{animation:gcJump .5s infinite alternate}@keyframes gcJump{to{transform:translateY(-14px) rotate(8deg)}}',
    '#gcFx .ln{display:inline-block;margin-top:8px;background:#fff;color:#14532d;border-radius:14px;padding:6px 14px;font-size:17px;font-weight:800;box-shadow:0 6px 18px rgba(0,0,0,.25)}',
    '#gcFx.miss .ln{color:#991b1b}#gcFx.miss .emo{animation:gcShake .5s}@keyframes gcShake{25%{transform:rotate(-15deg)}75%{transform:rotate(15deg)}}',
    '.gcBall{position:fixed;z-index:51;pointer-events:none;font-size:34px;transition:transform .55s cubic-bezier(.3,.1,.3,1),opacity .55s}',
    '.gcConf{position:fixed;top:-12px;z-index:49;pointer-events:none;width:9px;height:14px;border-radius:2px;animation:gcFall linear forwards}@keyframes gcFall{to{transform:translateY(105vh) rotate(720deg)}}',
    '.gcPop{position:fixed;z-index:52;pointer-events:none;font:800 18px Poppins,Arial;color:#15803d;text-shadow:0 2px 0 #fff,0 0 8px #fff;animation:gcPop 1.1s ease-out forwards}@keyframes gcPop{0%{opacity:0;transform:scale(.5)}20%{opacity:1;transform:scale(1.2)}100%{opacity:0;transform:translateY(-50px)}}',
    '#gcEnd{position:fixed;inset:0;z-index:60;background:rgba(5,46,22,.78);display:flex;align-items:center;justify-content:center;padding:14px;direction:rtl;font-family:Tajawal,Poppins,Arial,sans-serif;animation:gcFade .3s}@keyframes gcFade{from{opacity:0}}',
    '#gcEnd .card2{background:#fff;border-radius:22px;max-width:420px;width:100%;max-height:94vh;overflow:auto;padding:18px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.35);animation:gcIn .45s cubic-bezier(.2,1.4,.4,1);border-top:8px solid #16a34a}@keyframes gcIn{from{transform:scale(.7);opacity:0}}',
    '#gcEnd .k{font:800 12px Poppins,Arial;color:#15803d;letter-spacing:.5px}#gcEnd h2{margin:2px 0 4px;font-size:24px;color:#14532d}',
    '#gcEnd .trophy{font-size:60px;line-height:1.1;animation:gcJump .6s infinite alternate}',
    '#gcEnd .ms{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin:6px 0;direction:ltr}#gcEnd .ms span{border-radius:10px;padding:3px 8px;font:800 13px Poppins,Arial;background:#f1f5f9;color:#334155}#gcEnd .ms span.W{background:#fef9c3;color:#854d0e}#gcEnd .ms span.L{background:#fee2e2;color:#991b1b}',
    '#gcEnd .sub{color:#64748b;font-size:14px;margin:0 0 6px}',
    '#gcEnd .big{font:800 40px Poppins,Arial;color:#15803d;line-height:1.1}#gcEnd .big small{font-size:18px}',
    '#gcEnd ul{list-style:none;margin:8px 0;padding:10px 12px;background:#f0fdf4;border-radius:14px;text-align:right;font-size:14px}',
    '#gcEnd li{display:flex;justify-content:space-between;gap:8px;padding:4px 0;border-bottom:1px dashed #bbf7d0}#gcEnd li:last-child{border:0}#gcEnd li b{direction:ltr;color:#14532d;white-space:nowrap}',
    '#gcEnd .lvr{display:flex;justify-content:space-between;font-weight:800;color:#14532d;margin:10px 0 4px;font-size:15px}#gcEnd .lbar{height:12px;border-radius:9px;background:#e2e8f0;overflow:hidden}#gcEnd .lbar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#4ade80,#15803d);border-radius:9px;transition:width 1.3s cubic-bezier(.2,.8,.3,1)}',
    '#gcEnd .row3{display:flex;gap:8px;margin-top:10px}#gcEnd .row3 div{flex:1;background:#f8fafc;border:2px solid #e2e8f0;border-radius:14px;padding:6px;font-size:13px;font-weight:700;color:#334155}#gcEnd .row3 em{display:block;font-style:normal;font-size:19px;white-space:nowrap}',
    '#gcEnd .bdg{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:10px}#gcEnd .bdg div{background:#fefce8;border:2px solid #fde68a;border-radius:14px;padding:6px 10px;font-size:13px;font-weight:700;color:#854d0e}#gcEnd .bdg em{display:block;font-style:normal;font-size:22px}',
    '#gcEnd .go{margin-top:14px;width:100%;border:0;border-radius:14px;padding:13px;font:800 17px Tajawal,Poppins,Arial;color:#fff;background:linear-gradient(90deg,#15803d,#22c55e);cursor:pointer}',
    '#gcEnd .note{font-size:13px;color:#64748b;margin-top:8px;line-height:1.5}',
    '@media (max-width:640px){#gcFx .big{font-size:42px}#gcFx .emo{font-size:52px}#gcFx .ln{font-size:15px}}',
    '@media (prefers-reduced-motion:reduce){#gcFx .c,#gcEnd .card2,.gcConf,#gcFx .emo,#gcEnd .trophy{transition:none;animation:none}}'
  ].join('\n');

  /* ---------- state ---------- */
  var S0 = null, live = 0, on = false, hud = null, fx = null, fxT = 0;
  function newRun() { return { seen: {}, goals: 0, combo: 0, misses: 0, hattricks: 0, finished: false, ended: {}, res: {} }; }
  var run = newRun(), lastG = 0;
  function matchScore(A, gi) {
    var f = 0, a = 0; Object.keys(A.rec || {}).forEach(function (k) { if (+k.split('-')[0] !== gi) return; var r = A.rec[k]; if (r.max && r.pts >= r.max) f++; else a++; });
    return { f: f, a: a };
  }
  function resOf(sc) { return sc.f > sc.a ? 'W' : sc.f === sc.a ? 'D' : 'L'; }

  function drawHud(flash) {
    if (!hud) return;
    var A = curA(), gi = A ? Math.min(A.g || 0, 5) : 0, sc = A ? matchScore(A, gi) : { f: 0, a: 0 }, i = lvl(live), cup = '';
    for (var k = 0; k < 6; k++) cup += '<b class="' + (run.res[k] || '') + (k === gi && !(A && A.phase === 'results') ? ' now' : '') + '">' + (run.res[k] === 'W' ? '✓' : run.res[k] === 'L' ? '✗' : run.res[k] === 'D' ? '=' : k + 1) + '</b>';
    hud.innerHTML = '<div class="row"><div class="lv">المستوى ' + (i + 1) + ' · ' + LEVELS[i][1] + ' · 🔥 ' + (S0.streak || 0) + '</div>' +
      '<div class="xp">⚽ <b>' + live + '</b> XP</div><button class="goff" type="button" title="إيقاف وضع اللعب">🎮 إيقاف</button><button class="gm" type="button" aria-label="الصوت">' + (muted ? '🔇' : '🔊') + '</button></div>' +
      '<div class="board"><span class="tm you">أنت 😎</span><span class="led' + (flash ? ' flash' : '') + '">' + sc.f + ' - ' + sc.a + '</span><span class="tm them">' + RIVALS[gi] + '</span></div>' +
      '<div class="rd">' + ROUNDS[gi] + '</div><div class="cup">' + cup + '</div>';
    hud.querySelector('.gm').onclick = function () { muted = !muted; try { localStorage.setItem('lu-game-muted', muted ? '1' : '0'); } catch (e) { } if (muted && window.speechSynthesis) window.speechSynthesis.cancel(); drawHud(); };
    hud.querySelector('.goff').onclick = function () { setGameOff(true); };
  }
  function curA() { var st = null; try { st = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { } return st && st.att; }

  function show(kind, html, ms) {
    if (!fx) return;
    clearTimeout(fxT); fx.className = kind; fx.innerHTML = '<div class="c">' + html + '</div>';
    void fx.offsetWidth; fx.classList.add('on');
    fxT = setTimeout(function () { fx.classList.remove('on'); }, ms || 1700);
  }
  var lastXY = null;
  document.addEventListener('pointerdown', function (e) { lastXY = { x: e.clientX, y: e.clientY }; }, true);
  function pop(text) {
    var p = document.createElement('div'); p.className = 'gcPop'; p.textContent = text; var xy = lastXY || { x: innerWidth / 2, y: innerHeight / 2 };
    p.style.left = Math.max(8, Math.min(innerWidth - 110, xy.x - 20)) + 'px'; p.style.top = (xy.y - 30) + 'px';
    document.body.appendChild(p); setTimeout(function () { p.remove(); }, 1200);
  }
  function ball() { /* the ball flies from the answer to the scoreboard */
    if (!hud) return;
    var b = document.createElement('div'); b.className = 'gcBall'; b.textContent = '⚽'; var xy = lastXY || { x: innerWidth / 2, y: innerHeight * 0.7 };
    b.style.left = (xy.x - 17) + 'px'; b.style.top = (xy.y - 17) + 'px'; document.body.appendChild(b);
    var led = hud.querySelector('.led'), r = led ? led.getBoundingClientRect() : { left: innerWidth / 2, top: 10, width: 0, height: 0 };
    requestAnimationFrame(function () { b.style.transform = 'translate(' + (r.left + r.width / 2 - xy.x) + 'px,' + (r.top + r.height / 2 - xy.y) + 'px) rotate(720deg) scale(.6)'; b.style.opacity = '.2'; });
    setTimeout(function () { b.remove(); }, 650);
  }
  function confetti(n) {
    var cs = ['#facc15', '#22c55e', '#ef4444', '#3b82f6', '#fff', '#f97316'];
    for (var i = 0; i < n; i++) { var c = document.createElement('div'); c.className = 'gcConf'; c.style.left = Math.random() * 100 + 'vw'; c.style.background = pick(cs); c.style.animationDuration = (1.2 + Math.random() * 1.3) + 's'; c.style.animationDelay = Math.random() * 0.3 + 's'; document.body.appendChild(c); (function (c) { setTimeout(function () { c.remove(); }, 3000); })(c); }
  }

  /* teacher's rule: 1st goal in a row = «Siuuu», 2nd = «معلّكش»; from the 3rd in a row on (hat-trick and after) = «هاي هاي هاي» only;
     a mistake = «Aller si Brahim» and the run starts again from zero */
  function goal(combo) {
    SND.kick(); ball(); crowd(1.6, 0.12); confetti(combo === 3 ? 40 : 18);
    setTimeout(combo >= 3 ? niveau : combo === 2 ? function () { voice('maalich', 'معلّكش!', 'ar-MA', 1, 1); } : siuu, 150);
    if (combo === 3) show('goal', '<div class="emo jump">🎩⚽⚽⚽</div><div class="big">HAT-TRICK!</div><div class="ln">هاي هاي هاي !</div>', 2400);
    else show('goal', '<div class="emo jump">' + (combo > 3 ? '🔥' : '🕺') + '</div><div class="big">GOOOAL!</div><div class="ln">' + (combo > 3 ? 'هاي هاي هاي !' : combo === 2 ? 'معلّكش! 👏' : '<span dir="ltr">Suiiiiiiiiiiiiii!</span>') + '</div>', 1800);
  }
  function miss(n) { /* 1st mistake: «Aller si Brahim»; 2nd in a row: «ياك أخويا مروان»; 3rd (and more): «شنو هاد المهزلة كنعيشو» */
    if (n >= 3) { if (!voice('mahzala')) SND.sad(); show('miss', '<div class="emo">😩</div><div class="ln">شنو هاد المهزلة كنعيشو 😂</div>', 2600); return; }
    if (n >= 2) { if (!voice('marwan')) SND.sad(); show('miss', '<div class="emo">🤨</div><div class="ln">ياك أخويا مروان.. ياك أخويا لعزيز 😅</div>', 3200); return; }
    if (!aller()) SND.sad(); show('miss', '<div class="emo">🤦</div><div class="ln">' + pick(MISS_LINES) + '</div>', 1600);
  }
  function post() { if (!voice('post')) SND.post(); show('miss', '<div class="emo">🥅</div><div class="ln">' + pick(POST_LINES) + '</div>', 1500); }
  function matchEnd(gi, sc, wait) {
    var r = resOf(sc); run.res[gi] = r;
    SND.whistle();
    var html = '<div class="emo' + (r === 'W' ? ' jump' : '') + '">' + (r === 'W' ? '🥳' : r === 'D' ? '🤝' : '😭') + '</div><div class="mid">' + sc.f + ' - ' + sc.a + '</div><div class="ln">' +
      (r === 'W' ? (gi === 5 ? 'ربحتي النهائي! الكاس ديالك 🏆' : 'ربحتي الماتش! دوز للماتش الجاي 💪') : r === 'D' ? 'تعادل! ماشي مشكل 😅' : 'خسرتي هاد الماتش... الماتش الجاي غادي يكون حسن 💪') + '</div>';
    setTimeout(function () { show(r === 'L' ? 'miss' : 'goal', html, 2600); if (r === 'W') { crowd(2, 0.25); confetti(25); } else if (r === 'L') SND.sad(); }, wait);
  }

  function onSave(st) {
    var A = st && st.att; if (!A || !A.rec) return;
    var ids = Object.keys(A.rec);
    if (!ids.length && Object.keys(run.seen).length) { run = newRun(); if (on) { live = S0.xp; drawHud(); } return; } /* a new attempt */
    var fresh = ids.filter(function (k) { return !run.seen[k]; }), kinds = [];
    fresh.forEach(function (k) {
      run.seen[k] = 1; var r = A.rec[k], full = r.max && r.pts >= r.max;
      if (full) { run.goals++; run.combo++; run.misses = 0; if (run.combo % 3 === 0) { run.hattricks++; kinds.push('hat'); } kinds.push('goal'); }
      else { run.combo = 0; if (r.pts > 0) kinds.push('post'); else { run.misses++; kinds.push('miss'); } }
    });
    for (var gi = 0; gi < 6; gi++) {
      var done = A.phase === 'results' || (A.phase === 'gameEnd' && A.g === gi) || A.g > gi;
      var all = (GAMES[gi].qs || []).every(function (q, qi) { return A.rec[gi + '-' + qi]; });
      if (done && all && !run.ended[gi]) { run.ended[gi] = 1; var sc = matchScore(A, gi); if (on) matchEnd(gi, sc, !fresh.length ? 250 : kinds.indexOf('hat') >= 0 ? 3400 : 1900); else run.res[gi] = resOf(sc); }
    }
    if (A.phase === 'results' && !run.finished) {
      run.finished = true; var goals = 0, h = 0, wins = 0;
      ids.forEach(function (k) { var r = A.rec[k]; if (r.max && r.pts >= r.max) goals++; h += Number(r.pts) || 0; });
      for (var g = 0; g < 6; g++) if (resOf(matchScore(A, g)) === 'W') wins++;
      finish({ goals: goals, total: N, hattricks: run.hattricks, wins: wins, score: Math.min(h, 2000) / 100 });
    }
    if (!on) return;
    if (kinds.indexOf('goal') >= 0) { var n = kinds.filter(function (x) { return x === 'goal'; }).length; live += n * XP_GOAL; pop('+' + n * XP_GOAL + ' XP'); goal(run.combo); }
    else if (kinds.indexOf('post') >= 0) post();
    else if (kinds.indexOf('miss') >= 0) miss(run.misses);
    drawHud(fresh.length > 0);
  }

  function start(state) {
    if (on) { S0 = state; live = state.xp; drawHud(); return; }
    var app = document.getElementById('app'); if (!app) return;
    on = true; S0 = state; live = state.xp || 0;
    document.head.appendChild(css);
    var font = document.createElement('link'); font.rel = 'stylesheet'; font.href = 'https://fonts.googleapis.com/css2?family=Tajawal:wght@500;700;800&display=swap'; document.head.appendChild(font);
    hud = document.createElement('div'); hud.id = 'gcHud'; app.parentNode.insertBefore(hud, app); offSetup(hud);
    fx = document.createElement('div'); fx.id = 'gcFx'; fx.setAttribute('aria-hidden', 'true'); document.body.appendChild(fx);
    document.addEventListener('pointerdown', function () { ctx(); }, { once: true, capture: true });
    ['siuu', 'maalich', 'aller', 'haihai', 'post', 'marwan', 'mahzala'].forEach(load);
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
    if (DEMO) { var res = demoAward(r); setTimeout(function () { endScreen(res); }, 4800); return; }
    if (!on || !parentOrigin) return;
    var id = ++msgId, t0 = Date.now();
    waiting[id] = function (res) { if (res) setTimeout(function () { endScreen(res); }, Math.max(0, 4800 - (Date.now() - t0))); };
    setTimeout(function () { delete waiting[id]; }, 15000);
    window.parent.postMessage({ type: 'lu-game-finish', game: 'grammar', id: id, key: KEY, correct: r.goals, total: r.total, hattricks: r.hattricks, wins: r.wins, score: r.score }, parentOrigin);
  }

  function endScreen(R) {
    if (!R || typeof R.xp !== 'number') return;
    var score = Number(R.score) || 0, goals = R.goals != null ? R.goals : R.correct, wins = R.wins || 0, hat = R.hattricks || 0, champ = wins >= 6;
    var lines = [['⚽ الأهداف: ' + goals + ' من ' + R.total + ' (' + XP_GOAL + ' لكل كول)', goals * XP_GOAL]];
    if (hat) lines.push(['🎩 هاتريك: ' + hat + ' × ' + XP_HAT, hat * XP_HAT]);
    if (wins) lines.push(['🥳 ماتشات ربحتيهم: ' + wins + ' × ' + XP_WIN, wins * XP_WIN]);
    lines.push(['🏁 كمّلتي الكاس', XP_FINISH]);
    if (goals === R.total) lines.push(['🧤 ولا كول دخل عليك', XP_PERFECT]);
    var prev = Number(R.prev_best) || 0;
    if (prev > 0) lines.push(['↩️ ربحتيها من قبل فهاد الـ quiz', -Math.min(prev, R.run_xp)]);
    var before = R.xp_before, after = R.xp, lvA = lvl(after), lvB = lvl(before);
    S0 = { xp: after, streak: R.streak, badges: (S0 && S0.badges || []).concat(R.new_badges || []) }; live = after; drawHud();
    var nb = (R.new_badges || []).filter(function (b) { return BADGES[b]; });
    var A = curA(), ms = '';
    for (var g = 0; g < 6; g++) { var sc = A ? matchScore(A, g) : { f: 0, a: 0 }; ms += '<span class="' + resOf(sc) + '">' + sc.f + '-' + sc.a + '</span>'; }
    var title = champ ? 'بطل Grammar Cup! 🏆' : wins >= 4 ? 'لاعب واعر! 😎' : wins >= 2 ? 'درتي مجهود! 👍🏻' : 'التدريب كيصنع الأبطال 💪';
    var ov = document.createElement('div'); ov.id = 'gcEnd';
    ov.innerHTML = '<div class="card2" role="dialog" aria-label="نتيجة الكاس"><div class="k">FULL TIME</div><div class="trophy">' + (champ ? '🏆' : wins >= 4 ? '🥈' : '⚽') + '</div>' +
      '<h2>' + title + '</h2><div class="ms">' + ms + '</div><p class="sub"><span style="direction:ltr;unicode-bidi:isolate">' + score.toFixed(2) + ' /20</span></p>' +
      '<div class="big" dir="ltr">+<span id="gcCount">0</span> <small>XP</small></div>' +
      '<ul>' + lines.map(function (l) { return '<li><span>' + l[0] + '</span><b>' + (l[1] < 0 ? '−' + (-l[1]) : '+' + l[1]) + '</b></li>'; }).join('') + '</ul>' +
      (prev > 0 && !R.gained ? '<p class="note">فتّي النتيجة ديالك فهاد الـ quiz باش تربح نقط زايدين.</p>' : '') +
      '<div class="row3"><div><em>🥳 <span style="direction:ltr;unicode-bidi:isolate">' + wins + ' / 6</span></em>ماتشات</div><div><em>🎩 ' + hat + '</em>هاتريك</div><div><em>🔥 ' + R.streak + '</em>' + (R.streak > R.streak_before ? 'يوم +1' : 'أيام على التوالي') + '</div></div>' +
      '<div class="lvr"><span>المستوى ' + (lvA + 1) + ' · ' + LEVELS[lvA][1] + (lvA > lvB ? ' ⬆️' : '') + '</span><span style="direction:ltr">' + after + (lvA + 1 < LEVELS.length ? ' / ' + LEVELS[lvA + 1][0] : '') + ' XP</span></div><div class="lbar"><i id="gcLbar"></i></div>' +
      (nb.length ? '<div class="bdg">' + nb.map(function (b) { return '<div><em>' + BADGES[b][0] + '</em>' + BADGES[b][1] + '</div>'; }).join('') + '</div>' : '') +
      '<button class="go" type="button">كمّل ◀</button>' + (DEMO ? '<p class="note">معاينة: نقط تجريبية محفوظة غير فهاد الجهاز</p>' : '') + '</div>';
    document.body.appendChild(ov);
    ov.querySelector('.go').onclick = function () { ov.remove(); };
    SND.win(); crowd(2.5, 0.25); if (champ) { confetti(60); setTimeout(niveau, 600); }
    var c = document.getElementById('gcCount'), t0 = performance.now(), gn = R.gained || 0;
    (function tick(t) { var q = Math.min(1, (t - t0) / 1200); c.textContent = Math.round(gn * q); if (q < 1) requestAnimationFrame(tick); })(t0);
    var bar = document.getElementById('gcLbar'); bar.style.transition = 'none'; bar.style.width = (lvA > lvB ? 0 : lvlPct(before)) + '%';
    setTimeout(function () { bar.style.transition = ''; bar.style.width = lvlPct(after) + '%'; }, 300);
  }

  var orig = Storage.prototype.setItem;
  Storage.prototype.setItem = function (k, v) { orig.apply(this, arguments); if (k === KEY) { try { onSave(JSON.parse(v)); } catch (e) { } } };
  try { /* answers already given before the page opened count, silently */
    var A0 = curA();
    if (A0 && A0.rec) {
      Object.keys(A0.rec).forEach(function (k) { run.seen[k] = 1; var r = A0.rec[k]; if (r.max && r.pts >= r.max) { run.goals++; run.combo++; if (run.combo % 3 === 0) run.hattricks++; } else run.combo = 0; });
      for (var g0 = 0; g0 < 6; g0++) if ((GAMES[g0].qs || []).every(function (q, qi) { return A0.rec[g0 + '-' + qi]; })) { run.ended[g0] = 1; run.res[g0] = resOf(matchScore(A0, g0)); }
      if (A0.phase === 'results') run.finished = true;
    }
  } catch (e) { }

  if (DEMO) start(demoLoad().state);
  else if (window.parent !== window) {
    var tries = 0;
    (function hello() { if (on || tries++ > 8) return; try { window.parent.postMessage({ type: 'lu-game-hello', game: 'grammar', key: KEY }, '*'); } catch (e) { } setTimeout(hello, 700); })();
  }
})();
