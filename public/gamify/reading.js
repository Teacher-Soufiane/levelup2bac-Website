/* Level UP 2BAC · game layer for the Reading quizzes: «المفتش» (detective case file, funny, in Darija).
   Different from the Vocabulary, Functions and Grammar games: the passage is a case to solve, every right answer is a CLUE
   that goes into the case file, a half-right answer is half a clue, a wrong one is a fake lead, 3 clues in a row wake up the
   detective's instinct («حاسة المفتش») and the end screen stamps the file CASE CLOSED with a detective rank.
   Works on the 3 versions of the Reading engine: it reads the quiz's own stats row ("✅ Correct", "❌ Wrong", "Score: x /15")
   and its results view, so it never changes how the quiz scores.
   Added with one line: a script tag with src="https://www.levelup2bac.com/gamify/reading.js"
   Shows nothing outside the Level UP 2BAC site. Add ?game=demo to the address for a local demo. */
(function () {
  'use strict';
  if (window.__luGame) return; window.__luGame = 1;
  if (!document.querySelector('.passage-sentence, .passage-text, #passageText, #passage-text')) return;
  var DEMO = /[?&]game=demo/.test(location.search);
  var SITES = /^https:\/\/(www\.)?levelup2bac\.com$|^https:\/\/levelup2bac-website(-[a-z0-9-]+)?\.vercel\.app$|^http:\/\/localhost(:\d+)?$/;
  var KEY = 'reading:' + decodeURIComponent(location.pathname).replace(/\/index\.html$/, '').replace(/\/+$/, '');
  var XP_CLUE = 10, XP_HALF = 5, XP_INSTINCT = 20, XP_FINISH = 50, XP_PERFECT = 100;
  var LEVELS = [[0, 'مبتدئ'], [150, 'متعلّم'], [400, 'مجتهد'], [800, 'متمكّن'], [1400, 'متفوّق'], [2200, 'بطل'], [3500, 'أسطورة']];
  var BADGES = { first_reading: ['🕵️', 'أول قضية'], instinct: ['👃', 'حاسة المفتش'], sherlock: ['🔎', 'شيرلوك المغرب'], streak5: ['🔥', '5 أيام على التوالي'] };
  var CLUE_LINES = ['دليل جديد فالملف! 🔍', 'المفتش ما كيفلت والو 🕵️', 'مشيتي ليه نيشان 🎯', 'كولومبو ومادارهاش 😎', 'هادي قراية ديال المحترفين 📖', 'الحقيقة بانت 💡'];
  var FAKE_LINES = ['دليل مزوّر! 🙈', 'المتهم هرب من باب الكوزينة 🏃', 'تبعتي الطريق الخطأ🐾', 'رجع قرا النص مزيان، الدليل تما 📖', 'حتى المفتشين الكبار كيغلطو 😅'];
  var HALF_LINES = ['نص دليل 🧩 قريب تشدّو!'];
  var muted = false; try { muted = localStorage.getItem('lu-game-muted') === '1'; } catch (e) { }

  /* «وضع اللعب» (teacher 2026-12-12): one on/off switch for all the games, remembered on this device (same key in every game).
     Off = the plain quiz: no bar, no banners, no sounds, no end screen; the XP is still saved quietly, so nothing is lost. */
  var gameOff = false; try { gameOff = localStorage.getItem('lu-game-off') === '1'; } catch (e) { }
  var offCss = document.createElement('style');
  offCss.textContent = 'html.lu-game-off #rdHud,html.lu-game-off #rdFx,html.lu-game-off #rdEnd,html.lu-game-off .rdFly,html.lu-game-off .rdPop{display:none!important}' +
    '.luGameOn{display:none;max-width:1100px;margin:0 auto 10px;padding:0 10px;text-align:left;font-family:Tajawal,Poppins,Arial,sans-serif}html.lu-game-off .luGameOn{display:block}' +
    '.luGameOn button{border:1px solid #cbd5e1;background:#fff;color:#334155;border-radius:999px;padding:4px 12px;font:700 13px Tajawal,Poppins,Arial,sans-serif;cursor:pointer;direction:rtl}' +
    '#rdHud .goff{background:rgba(255,255,255,.85);color:#334155;border:0;border-radius:999px;font:800 11px Tajawal,Poppins,Arial,sans-serif;cursor:pointer;padding:2px 8px;white-space:nowrap;direction:rtl}';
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
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function runXp(r) { return r.correct * XP_CLUE + r.halves * XP_HALF + Math.min(r.instincts, Math.floor(r.correct / 3)) * XP_INSTINCT + XP_FINISH + (r.correct === r.total ? XP_PERFECT : 0); }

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
    [['first_reading', true], ['instinct', r.instincts > 0], ['sherlock', r.correct === r.total], ['streak5', p.streak >= 5]].forEach(function (b) { if (b[1] && p.badges.indexOf(b[0]) < 0) { p.badges.push(b[0]); nb.push(b[0]); } });
    try { localStorage.setItem(DEMO_KEY, JSON.stringify(p)); } catch (e) { }
    return { gained: gained, run_xp: run, prev_best: prev, xp_before: p.xp - gained, xp: p.xp, score: r.correct === r.total ? 20 : r.score, correct: r.correct, total: r.total,
      halves: r.halves, instincts: Math.min(r.instincts, Math.floor(r.correct / 3)), streak_before: sb, streak: p.streak, new_badges: nb };
  }

  /* ---------- sounds (synth: typewriter, clue ding, fake-lead buzz, rubber stamp) ---------- */
  var ac = null;
  function ctx() { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) { } return ac; }
  function tone(f, t0, dur, type, vol, f2) {
    if (muted || gameOff || !ctx()) return;
    try {
      var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + t0;
      o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.16, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + dur + 0.05);
    } catch (e) { }
  }
  function noise(t0, dur, vol, freq) {
    if (muted || gameOff || !ctx()) return;
    try {
      var n = Math.floor(ac.sampleRate * dur), buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
      var src = ac.createBufferSource(), bp = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + t0;
      src.buffer = buf; bp.type = 'bandpass'; bp.frequency.value = freq || 2500; g.gain.value = vol || 0.2;
      src.connect(bp); bp.connect(g); g.connect(ac.destination); src.start(t);
    } catch (e) { }
  }
  var SND = {
    type: function () { for (var k = 0; k < 5; k++) noise(k * 0.07, 0.03, 0.25, 3200); },
    clue: function () { SND.type(); tone(1318, 0.38, 0.5, 'sine', 0.14); tone(1760, 0.46, 0.6, 'sine', 0.09); },
    half: function () { tone(880, 0, 0.25, 'triangle', 0.12); tone(660, 0.2, 0.35, 'triangle', 0.1); },
    fake: function () { tone(160, 0, 0.35, 'sawtooth', 0.06, 110); tone(150, 0.38, 0.5, 'sawtooth', 0.06, 90); },
    instinct: function () { [523, 659, 784, 1047].forEach(function (f, k) { tone(f, 0.4 + k * 0.09, 0.25, 'triangle', 0.12); }); },
    stamp: function () { tone(90, 0, 0.25, 'sine', 0.4, 40); noise(0, 0.12, 0.35, 900); },
    win: function () { [392, 523, 659, 784, 1047].forEach(function (f, k) { tone(f, 0.3 + k * 0.12, 0.35, 'triangle', 0.13); }); }
  };

  /* ---------- styles: case file look (navy, kraft paper, red stamp, typewriter) ---------- */
  var css = document.createElement('style');
  css.textContent = [
    '#rdHud{position:sticky;top:0;z-index:30;max-width:1100px;margin:0 auto;padding:7px 10px 8px;color:#f8fafc;font-family:Tajawal,Poppins,Arial,sans-serif;direction:rtl;background:linear-gradient(180deg,#1e293b,#0f172a);box-shadow:0 4px 14px rgba(15,23,42,.35);border-bottom:3px solid #d6b27a}',
    '#rdHud .row{display:flex;align-items:center;gap:8px;justify-content:space-between}',
    '#rdHud .lv{font-size:11px;font-weight:800;white-space:nowrap;opacity:.95}',
    '#rdHud .xp{direction:ltr;font-weight:800;font-size:14px;white-space:nowrap}#rdHud .xp b{color:#fbbf24;font-size:16px}',
    '#rdHud .gm{background:none;border:0;color:#fff;font-size:17px;cursor:pointer;padding:0 2px}',
    '#rdHud .file{display:flex;align-items:center;gap:8px;margin-top:6px;background:#e9d5a7;color:#3f2d14;border-radius:4px 12px 4px 4px;padding:4px 10px;font:700 12px "Courier New",monospace;box-shadow:inset 0 -2px 0 rgba(0,0,0,.12)}',
    '#rdHud .file .t{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;direction:ltr;text-align:right}',
    '#rdHud .file .n{white-space:nowrap;font-weight:800;direction:rtl}',
    '#rdHud .clues{display:flex;flex-wrap:wrap;justify-content:center;gap:4px;margin-top:6px;direction:ltr}',
    '#rdHud .clues b{width:18px;height:18px;border-radius:5px;background:rgba(255,255,255,.14);font-size:11px;display:flex;align-items:center;justify-content:center;transition:transform .3s}',
    '#rdHud .clues b.ok{background:#fbbf24}#rdHud .clues b.half{background:#fde68a}#rdHud .clues b.bad{background:#7f1d1d}#rdHud .clues b.pop{transform:scale(1.5)}',
    '#rdHud .ins{font-size:11px;font-weight:800;color:#fbbf24;white-space:nowrap}',
    '#rdFx{position:fixed;inset:0;z-index:50;pointer-events:none;display:flex;align-items:center;justify-content:center;font-family:Tajawal,Poppins,Arial,sans-serif;direction:rtl}',
    '#rdFx .c{text-align:center;transform:scale(.4) rotate(-6deg);opacity:0;transition:all .3s cubic-bezier(.2,1.5,.4,1)}#rdFx.on .c{transform:none;opacity:1}',
    '#rdFx .card{display:inline-block;background:#fdf6e3;border:2px solid #d6b27a;border-radius:6px;padding:10px 18px 12px;box-shadow:0 10px 30px rgba(0,0,0,.3);position:relative}',
    '#rdFx .card:before{content:"";position:absolute;top:-9px;left:50%;width:46px;height:16px;margin-left:-23px;background:rgba(214,178,122,.7);transform:rotate(-3deg)}',
    '#rdFx .emo{font-size:58px;line-height:1.1}#rdFx .emo.wig{animation:rdWig .5s infinite alternate}@keyframes rdWig{to{transform:rotate(12deg) scale(1.08)}}',
    '#rdFx .hd{font:900 26px "Courier New",monospace;color:#3f2d14;letter-spacing:1px;direction:ltr}',
    '#rdFx .ln{margin-top:4px;color:#3f2d14;font-size:17px;font-weight:800}',
    '#rdFx.bad .card{background:#fff1f2;border-color:#fca5a5}#rdFx.bad .hd,#rdFx.bad .ln{color:#991b1b}#rdFx.bad .emo{animation:rdShake .5s}@keyframes rdShake{25%{transform:translateX(-10px)}75%{transform:translateX(10px)}}',
    '#rdFx.ins .card{background:#fffbeb;border-color:#fbbf24}',
    '.rdFly{position:fixed;z-index:51;pointer-events:none;font-size:30px;transition:transform .6s cubic-bezier(.3,.1,.3,1),opacity .6s}',
    '.rdPop{position:fixed;z-index:52;pointer-events:none;font:800 18px Poppins,Arial;color:#b45309;text-shadow:0 2px 0 #fff,0 0 8px #fff;animation:rdPop 1.1s ease-out forwards}@keyframes rdPop{0%{opacity:0;transform:scale(.5)}20%{opacity:1;transform:scale(1.2)}100%{opacity:0;transform:translateY(-50px)}}',
    '#rdEnd{position:fixed;inset:0;z-index:60;background:rgba(15,23,42,.8);display:flex;align-items:center;justify-content:center;padding:14px;direction:rtl;font-family:Tajawal,Poppins,Arial,sans-serif;animation:rdFade .3s}@keyframes rdFade{from{opacity:0}}',
    '#rdEnd .card2{position:relative;background:#fdf6e3;border-radius:8px 22px 8px 8px;max-width:420px;width:100%;max-height:94vh;overflow:auto;padding:18px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.4);animation:rdIn .45s cubic-bezier(.2,1.4,.4,1);border-top:10px solid #d6b27a}@keyframes rdIn{from{transform:scale(.7);opacity:0}}',
    '#rdEnd .k{font:800 12px "Courier New",monospace;color:#92400e;letter-spacing:1px;direction:ltr}#rdEnd h2{margin:2px 0 4px;font-size:23px;color:#3f2d14}',
    '#rdEnd .stamp{display:inline-block;margin:6px 0 4px;border:4px solid #dc2626;color:#dc2626;border-radius:8px;padding:2px 12px;font:900 26px "Courier New",monospace;letter-spacing:2px;transform:rotate(-8deg);opacity:0;animation:rdStamp .45s .5s cubic-bezier(.3,1.6,.5,1) forwards;direction:ltr}@keyframes rdStamp{from{opacity:0;transform:rotate(-8deg) scale(2.4)}to{opacity:.9;transform:rotate(-8deg) scale(1)}}',
    '#rdEnd .rank{font-size:52px;line-height:1.1}',
    '#rdEnd .sub{color:#78716c;font-size:14px;margin:0 0 6px}',
    '#rdEnd .big{font:800 40px Poppins,Arial;color:#b45309;line-height:1.1}#rdEnd .big small{font-size:18px}',
    '#rdEnd ul{list-style:none;margin:8px 0;padding:10px 12px;background:#fff;border:1px dashed #d6b27a;border-radius:10px;text-align:right;font-size:14px}',
    '#rdEnd li{display:flex;justify-content:space-between;gap:8px;padding:4px 0;border-bottom:1px dashed #e7d7b5}#rdEnd li:last-child{border:0}#rdEnd li b{direction:ltr;color:#3f2d14;white-space:nowrap}',
    '#rdEnd .lvr{display:flex;justify-content:space-between;font-weight:800;color:#3f2d14;margin:10px 0 4px;font-size:15px}#rdEnd .lbar{height:12px;border-radius:9px;background:#e7e5e4;overflow:hidden}#rdEnd .lbar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#fbbf24,#b45309);border-radius:9px;transition:width 1.3s cubic-bezier(.2,.8,.3,1)}',
    '#rdEnd .row3{display:flex;gap:8px;margin-top:10px}#rdEnd .row3 div{flex:1;background:#fff;border:2px solid #e7d7b5;border-radius:12px;padding:6px;font-size:13px;font-weight:700;color:#44403c}#rdEnd .row3 em{display:block;font-style:normal;font-size:19px;white-space:nowrap}',
    '#rdEnd .bdg{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:10px}#rdEnd .bdg div{background:#fefce8;border:2px solid #fde68a;border-radius:14px;padding:6px 10px;font-size:13px;font-weight:700;color:#854d0e}#rdEnd .bdg em{display:block;font-style:normal;font-size:22px}',
    '#rdEnd .go{margin-top:14px;width:100%;border:0;border-radius:12px;padding:13px;font:800 17px Tajawal,Poppins,Arial;color:#fff;background:linear-gradient(90deg,#1e293b,#334155);cursor:pointer}',
    '#rdEnd .note{font-size:13px;color:#78716c;margin-top:8px;line-height:1.5}',
    '@media (max-width:640px){#rdFx .emo{font-size:48px}#rdFx .hd{font-size:22px}#rdFx .ln{font-size:15px}#rdHud .clues b{width:15px;height:15px;font-size:9px}}',
    '@media (prefers-reduced-motion:reduce){#rdFx .c,#rdEnd .card2,#rdEnd .stamp,#rdFx .emo{transition:none;animation:none;opacity:1}}'
  ].join('\n');

  /* ---------- reading the quiz's own stats row ---------- */
  function stats() {
    var t = '', els = document.querySelectorAll('[id*="stat" i], [id*="Stat"], .stats-row span, .stats span, .stat');
    for (var i = 0; i < els.length; i++) t += ' ' + els[i].textContent;
    var c = /Correct:\s*(\d+)/.exec(t), w = /Wrong:\s*(\d+)/.exec(t), s = /Score:\s*([\d.]+)\s*\/\s*(\d+)/.exec(t);
    if (!c || !w) return null;
    return { c: +c[1], w: +w[1], s: s ? +s[1] : null, of: s ? +s[2] : 15 };
  }
  function total() {
    var t = document.body.textContent, m = /Remaining:\s*(\d+)/.exec(t), st = stats();
    if (m && st) return st.c + st.w + (+m[1]);
    var q = /(?:Question|Q)\s*\d+\s*(?:\/|of)\s*(\d+)/i.exec(t); return q ? +q[1] : 15;
  }
  function resultsShown() {
    var r = document.querySelector('#result-view, #resultView, #result-page');
    return !!(r && r.getClientRects().length && !r.classList.contains('hidden') && getComputedStyle(r).display !== 'none' && r.offsetHeight > 40);
  }
  function caseTitle() {
    var e = document.querySelector('.passage-title, #passage-title, #passageTitle');
    var c = window.QUIZ_CONFIG || {}; return (e && e.textContent.trim()) || String(c.passageTitle || '').trim() || String(document.title || 'Reading').replace(/^.*[—–-]\s*/, '').trim() || 'Reading';
  }

  /* ---------- state ---------- */
  var S0 = null, live = 0, on = false, hud = null, fx = null, fxT = 0, N = 15;
  function newRun() { return { marks: [], correct: 0, halves: 0, combo: 0, instincts: 0, finished: false }; }
  var run = newRun(), last = null;

  function drawHud(popLast) {
    if (!hud) return;
    var i = lvl(live), cl = '';
    for (var k = 0; k < N; k++) { var m = run.marks[k]; cl += '<b class="' + (m || '') + (popLast && k === run.marks.length - 1 ? ' pop' : '') + '">' + (m === 'ok' ? '🔍' : m === 'half' ? '🧩' : m === 'bad' ? '✗' : '') + '</b>'; }
    hud.innerHTML = '<div class="row"><div class="lv">المستوى ' + (i + 1) + ' · ' + LEVELS[i][1] + ' · 🔥 ' + (S0.streak || 0) + '</div>' +
      '<div class="xp">🕵️ <b>' + live + '</b> XP</div><button class="goff" type="button" title="إيقاف وضع اللعب">🎮 إيقاف</button><button class="gm" type="button" aria-label="الصوت">' + (muted ? '🔇' : '🔊') + '</button></div>' +
      '<div class="file"><span class="n">🗂️ ملف القضية:</span><span class="t">' + esc(caseTitle()) + '</span><span class="n">' + run.correct + '/' + N + ' 🔍</span></div>' +
      '<div class="clues">' + cl + '</div>' + (run.combo >= 3 ? '<div class="ins" style="text-align:center;margin-top:3px">👃 حاسة المفتش خدامة × ' + run.combo + '</div>' : '');
    hud.querySelector('.gm').onclick = function () { muted = !muted; try { localStorage.setItem('lu-game-muted', muted ? '1' : '0'); } catch (e) { } drawHud(); };
    hud.querySelector('.goff').onclick = function () { setGameOff(true); };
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
    var p = document.createElement('div'); p.className = 'rdPop'; p.textContent = text; var xy = lastXY || { x: innerWidth / 2, y: innerHeight / 2 };
    p.style.left = Math.max(8, Math.min(innerWidth - 110, xy.x - 20)) + 'px'; p.style.top = (xy.y - 30) + 'px';
    document.body.appendChild(p); setTimeout(function () { p.remove(); }, 1200);
  }
  function fly(emo) { /* the clue flies from the answer into the case file */
    if (!hud) return;
    var b = document.createElement('div'); b.className = 'rdFly'; b.textContent = emo; var xy = lastXY || { x: innerWidth / 2, y: innerHeight * 0.7 };
    b.style.left = (xy.x - 15) + 'px'; b.style.top = (xy.y - 15) + 'px'; document.body.appendChild(b);
    var f = hud.querySelector('.file'), r = f ? f.getBoundingClientRect() : { left: innerWidth / 2, top: 10, width: 0, height: 0 };
    requestAnimationFrame(function () { b.style.transform = 'translate(' + (r.left + 40 - xy.x) + 'px,' + (r.top + r.height / 2 - xy.y) + 'px) rotate(-360deg) scale(.5)'; b.style.opacity = '.2'; });
    setTimeout(function () { b.remove(); }, 700);
  }

  function clue() {
    SND.clue(); fly('🔍');
    if (run.combo % 3 === 0) { setTimeout(SND.instinct, 100); show('ins', '<div class="emo wig">👃🔥</div><div class="hd">INSTINCT!</div><div class="ln">حاسة المفتش خدامة! ' + run.combo + ' أدلة متتابعين</div>', 2300); }
    else show('ok', '<div class="emo wig">' + (run.combo > 3 ? '🕵️‍♂️' : '🔍') + '</div><div class="hd">CLUE!</div><div class="ln">' + pick(CLUE_LINES) + '</div>', 1700);
  }
  function half() { SND.half(); fly('🧩'); show('ok', '<div class="emo">🧩</div><div class="hd">HALF A CLUE</div><div class="ln">' + pick(HALF_LINES) + '</div>', 1600); }
  function fake() { SND.fake(); show('bad', '<div class="emo">🙈</div><div class="hd">FAKE LEAD</div><div class="ln">' + pick(FAKE_LINES) + '</div>', 1700); }

  function check() {
    var st = stats(); if (!st) return;
    if (!last) { last = st; return; }
    var dA = (st.c + st.w) - (last.c + last.w), dC = st.c - last.c, dS = st.s != null && last.s != null ? st.s - last.s : 0;
    if (dA < 0 || (st.c + st.w === 0 && run.marks.length)) { run = newRun(); last = st; if (on) { live = S0.xp; drawHud(); } return; } /* a new attempt */
    last = st;
    if (dA > 0 || dC > 0) {
      var kind;
      if (dC > 0) { var hit = 0; for (var k = 0; k < dC; k++) { run.correct++; run.combo++; run.marks.push('ok'); if (run.combo % 3 === 0) { run.instincts++; hit++; } } kind = 'ok'; }
      else if (dS > 0) { run.halves++; run.combo = 0; run.marks.push('half'); kind = 'half'; }
      else { run.combo = 0; for (var j = 0; j < Math.max(1, dA); j++) run.marks.push('bad'); kind = 'bad'; }
      if (on) {
        if (kind === 'ok') { var x = dC * XP_CLUE + hit * XP_INSTINCT; live += x; pop('+' + x + ' XP'); clue(); }
        else if (kind === 'half') { live += XP_HALF; pop('+' + XP_HALF + ' XP'); half(); }
        else fake();
        drawHud(true);
      }
    }
    if (!run.finished && resultsShown() && st.c + st.w > 0) {
      run.finished = true;
      var of = st.of || 15, sc = st.s != null ? Math.round(st.s / of * 2000) / 100 : Math.round(st.c / N * 2000) / 100;
      finish({ correct: st.c, total: Math.max(N, st.c + st.w), halves: run.halves, instincts: run.instincts, score: Math.min(20, sc) });
    }
  }

  function start(state) {
    if (on) { S0 = state; live = state.xp; drawHud(); return; }
    on = true; S0 = state; live = state.xp || 0; N = total();
    document.head.appendChild(css);
    var font = document.createElement('link'); font.rel = 'stylesheet'; font.href = 'https://fonts.googleapis.com/css2?family=Tajawal:wght@500;700;800&display=swap'; document.head.appendChild(font);
    hud = document.createElement('div'); hud.id = 'rdHud'; document.body.insertBefore(hud, document.body.firstChild); offSetup(hud);
    fx = document.createElement('div'); fx.id = 'rdFx'; fx.setAttribute('aria-hidden', 'true'); document.body.appendChild(fx);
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
    if (DEMO) { var res = demoAward(r); setTimeout(function () { endScreen(res); }, 2200); return; }
    if (!on || !parentOrigin) return;
    var id = ++msgId, t0 = Date.now();
    waiting[id] = function (res) { if (res) setTimeout(function () { endScreen(res); }, Math.max(0, 2200 - (Date.now() - t0))); };
    setTimeout(function () { delete waiting[id]; }, 15000);
    window.parent.postMessage({ type: 'lu-game-finish', game: 'reading', id: id, key: KEY, correct: r.correct, total: r.total, halves: r.halves, instincts: r.instincts, score: r.score }, parentOrigin);
  }

  function endScreen(R) {
    if (!R || typeof R.xp !== 'number') return;
    var score = Number(R.score) || 0, ok = R.correct || 0, tot = R.total || N, hv = R.halves || 0, ins = R.instincts || 0, pct = score / 20;
    var lines = [['🔍 أدلة صحيحة: ' + ok + ' من ' + tot + ' (' + XP_CLUE + ' لكل دليل)', ok * XP_CLUE]];
    if (hv) lines.push(['🧩 نص دليل: ' + hv + ' × ' + XP_HALF, hv * XP_HALF]);
    if (ins) lines.push(['👃 حاسة المفتش: ' + ins + ' × ' + XP_INSTINCT, ins * XP_INSTINCT]);
    lines.push(['🗂️ القضية تسدّات', XP_FINISH]);
    if (ok === tot) lines.push(['🏅 ولا دليل مزوّر', XP_PERFECT]);
    var prev = Number(R.prev_best) || 0;
    if (prev > 0) lines.push(['↩️ ربحتيها من قبل فهاد القضية', -Math.min(prev, R.run_xp)]);
    var before = R.xp_before, after = R.xp, lvA = lvl(after), lvB = lvl(before);
    S0 = { xp: after, streak: R.streak, badges: (S0 && S0.badges || []).concat(R.new_badges || []) }; live = after; drawHud();
    var nb = (R.new_badges || []).filter(function (b) { return BADGES[b]; });
    var rank = pct >= 0.9 ? ['🕵️‍♂️', 'شيرلوك المغرب!'] : pct >= 0.7 ? ['👮', 'كوميسير واعر 😎'] : pct >= 0.5 ? ['🔎', 'مفتش مزيان 👍🏻'] : ['🧢', 'مفتش متدرب... كمّل التحقيق 💪'];
    var ov = document.createElement('div'); ov.id = 'rdEnd';
    ov.innerHTML = '<div class="card2" role="dialog" aria-label="نتيجة القضية"><div class="k">CASE FILE · ' + esc(caseTitle()) + '</div><div class="stamp">CASE CLOSED</div><div class="rank">' + rank[0] + '</div>' +
      '<h2>' + rank[1] + '</h2><p class="sub"><span style="direction:ltr;unicode-bidi:isolate">' + score.toFixed(2) + ' /20</span></p>' +
      '<div class="big" dir="ltr">+<span id="rdCount">0</span> <small>XP</small></div>' +
      '<ul>' + lines.map(function (l) { return '<li><span>' + l[0] + '</span><b>' + (l[1] < 0 ? '−' + (-l[1]) : '+' + l[1]) + '</b></li>'; }).join('') + '</ul>' +
      (prev > 0 && !R.gained ? '<p class="note">فتّي النتيجة ديالك فهاد القضية باش تربح نقط زايدين.</p>' : '') +
      '<div class="row3"><div><em>🔍 <span style="direction:ltr;unicode-bidi:isolate">' + ok + ' / ' + tot + '</span></em>أدلة</div><div><em>👃 ' + ins + '</em>حاسة المفتش</div><div><em>🔥 ' + R.streak + '</em>' + (R.streak > R.streak_before ? 'يوم +1' : 'أيام على التوالي') + '</div></div>' +
      '<div class="lvr"><span>المستوى ' + (lvA + 1) + ' · ' + LEVELS[lvA][1] + (lvA > lvB ? ' ⬆️' : '') + '</span><span style="direction:ltr">' + after + (lvA + 1 < LEVELS.length ? ' / ' + LEVELS[lvA + 1][0] : '') + ' XP</span></div><div class="lbar"><i id="rdLbar"></i></div>' +
      (nb.length ? '<div class="bdg">' + nb.map(function (b) { return '<div><em>' + BADGES[b][0] + '</em>' + BADGES[b][1] + '</div>'; }).join('') + '</div>' : '') +
      '<button class="go" type="button">كمّل ◀</button>' + (DEMO ? '<p class="note">معاينة: نقط تجريبية محفوظة غير فهاد الجهاز</p>' : '') + '</div>';
    document.body.appendChild(ov);
    ov.querySelector('.go').onclick = function () { ov.remove(); };
    setTimeout(SND.stamp, 550); SND.win();
    var c = document.getElementById('rdCount'), t0 = performance.now(), gn = R.gained || 0;
    (function tick(t) { var q = Math.min(1, (t - t0) / 1200); c.textContent = Math.round(gn * q); if (q < 1) requestAnimationFrame(tick); })(t0);
    var bar = document.getElementById('rdLbar'); bar.style.transition = 'none'; bar.style.width = (lvA > lvB ? 0 : lvlPct(before)) + '%';
    setTimeout(function () { bar.style.transition = ''; bar.style.width = lvlPct(after) + '%'; }, 300);
  }

  var timer = null;
  function later() { clearTimeout(timer); timer = setTimeout(check, 60); }
  function watch() {
    last = stats();
    if (last && last.c + last.w > 0) { for (var k = 0; k < last.c; k++) run.marks.push('ok'); run.correct = last.c; for (var j = 0; j < last.w; j++) run.marks.push('bad'); if (resultsShown()) run.finished = true; } /* answers given before the page opened count, silently */
    try { new MutationObserver(later).observe(document.body, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['class', 'style'] }); } catch (e) { }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch); else watch();

  if (DEMO) start(demoLoad().state);
  else if (window.parent !== window) {
    var tries = 0;
    (function hello() { if (on || tries++ > 8) return; try { window.parent.postMessage({ type: 'lu-game-hello', game: 'reading', key: KEY }, '*'); } catch (e) { } setTimeout(hello, 700); })();
  }
})();
