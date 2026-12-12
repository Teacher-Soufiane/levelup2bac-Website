/* Level UP 2BAC · game layer for the Writing quizzes: «Followers 📱» (social media, funny, in Darija). Chosen by the teacher 2026-12-12; texts corrected by the teacher.
   Different from the other games: the student is a young writer who posts; every activity of the quiz is a POST,
   a right answer brings LIKES ❤️, new followers and a nice comment, a half-right one a small like, a wrong one an «Unfollow 💔»
   with a funny troll comment (the followers never go down), 3 right in a row = TRENDING 📈, a post with no mistake goes VIRAL 🚀.
   The end screen is the student's profile (posts, followers, likes) with a ✔️ when there is no mistake.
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
  var XP_LIKE = 10, XP_HALF = 5, XP_TREND = 20, XP_VIRAL = 20, XP_FINISH = 50, XP_PERFECT = 100;
  var LEVELS = [[0, 'مبتدئ'], [150, 'متعلّم'], [400, 'مجتهد'], [800, 'متمكّن'], [1400, 'متفوّق'], [2200, 'بطل'], [3500, 'أسطورة']];
  var BADGES = { first_writing: ['📱', 'أول بوست'], trending: ['📈', 'Trending'], verified: ['✔️', 'حساب موثّق'], streak5: ['🔥', '5 أيام على التوالي'] };
  var LIKE_LINES = ['نااااااااايص!! 🔥', 'شكون علّمك تكتب هكا؟ 😍', 'معلكش! 👏', 'الأستاذ سفيان غادي يفرح بيك 😂', 'ناضي ناضي 🔥', 'دير ليا tag فالبوست الجاي 👀'];
  var TROLL_LINES = ['شكون كتب هادشي؟ 😂', 'ركز مزياان 🧐', 'الأستاذ وحشم بلاصتك 😶', 'مشاو followers💔', 'الأستاذ يبكي في الزاوية 😭'];
  var HALF_LINES = ['مزيان ولكن ناقص شوية 😅'];
  var NAMES = ['salma_2bac', 'yassine.writes', 'hiba_bac27', 'amine_10_10', 'douaa.eng', 'omar_reads', 'kawtar__', 'hamza.bac'];
  var N = 0; GAMES.forEach(function (g) { N += (g.qs || []).length; });
  var muted = false; try { muted = localStorage.getItem('lu-game-muted') === '1'; } catch (e) { }

  /* «وضع اللعب» (teacher 2026-12-12): one on/off switch for all the games, remembered on this device (same key in every game).
     Off = the plain quiz: no bar, no banners, no sounds, no end screen; the XP is still saved quietly, so nothing is lost. */
  var gameOff = false; try { gameOff = localStorage.getItem('lu-game-off') === '1'; } catch (e) { }
  var offCss = document.createElement('style');
  offCss.textContent = 'html.lu-game-off #flHud,html.lu-game-off #flFx,html.lu-game-off #flEnd,html.lu-game-off .flHeart,html.lu-game-off .flPop{display:none!important}' +
    '.luGameOn{display:none;max-width:1100px;margin:0 auto 10px;padding:0 10px;text-align:left;font-family:Tajawal,Poppins,Arial,sans-serif}html.lu-game-off .luGameOn{display:block}' +
    '.luGameOn button{border:1px solid #cbd5e1;background:#fff;color:#334155;border-radius:999px;padding:4px 12px;font:700 13px Tajawal,Poppins,Arial,sans-serif;cursor:pointer;direction:rtl}' +
    '#flHud .goff{background:rgba(255,255,255,.85);color:#334155;border:0;border-radius:999px;font:800 11px Tajawal,Poppins,Arial,sans-serif;cursor:pointer;padding:2px 8px;white-space:nowrap;direction:rtl}';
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
  function kfmt(n) { return n >= 10000 ? (Math.round(n / 100) / 10) + 'K' : String(n); }
  function runXp(r) {
    var t = Math.min(r.trends, Math.floor(r.likes / 3)), v = Math.min(r.virals, G);
    return r.likes * XP_LIKE + r.halves * XP_HALF + t * XP_TREND + v * XP_VIRAL + XP_FINISH + (r.likes === r.total ? XP_PERFECT : 0);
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
    [['first_writing', true], ['trending', r.trends > 0], ['verified', r.likes === r.total], ['streak5', p.streak >= 5]].forEach(function (b) { if (b[1] && p.badges.indexOf(b[0]) < 0) { p.badges.push(b[0]); nb.push(b[0]); } });
    try { localStorage.setItem(DEMO_KEY, JSON.stringify(p)); } catch (e) { }
    return { gained: gained, run_xp: run, prev_best: prev, xp_before: p.xp - gained, xp: p.xp, score: r.likes === r.total ? 20 : r.score, correct: r.likes, total: r.total,
      halves: r.halves, trends: Math.min(r.trends, Math.floor(r.likes / 3)), virals: Math.min(r.virals, G), streak_before: sb, streak: p.streak, new_badges: nb };
  }

  /* ---------- sounds (synth: like pop, notification ding, unfollow blip, trending whoosh) ---------- */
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
  var SND = {
    like: function () { tone(500, 0, 0.08, 'sine', 0.15, 900); [0.12, 0.22, 0.32].forEach(function (t, k) { tone(1200 + k * 200, t, 0.12, 'sine', 0.07); }); },
    ding: function () { tone(1318, 0, 0.35, 'sine', 0.12); tone(1975, 0.1, 0.45, 'sine', 0.08); },
    half: function () { tone(700, 0, 0.12, 'sine', 0.12, 900); },
    unfollow: function () { tone(520, 0, 0.18, 'triangle', 0.1, 260); tone(250, 0.2, 0.3, 'triangle', 0.08, 140); },
    trend: function () { [523, 659, 784, 1047, 1319].forEach(function (f, k) { tone(f, k * 0.07, 0.2, 'triangle', 0.1); }); },
    win: function () { [392, 523, 659, 784, 1047].forEach(function (f, k) { tone(f, k * 0.12, 0.35, 'triangle', 0.13); }); }
  };

  /* ---------- styles: phone / social feed look (own colours) ---------- */
  var GRAD = 'linear-gradient(90deg,#7c3aed,#db2777,#f97316)';
  var css = document.createElement('style');
  css.textContent = [
    '#flHud{position:sticky;top:0;z-index:30;max-width:1100px;margin:0 auto 16px;padding:7px 10px 7px;color:#fff;font-family:Tajawal,Poppins,Arial,sans-serif;direction:rtl;background:' + GRAD + ';box-shadow:0 4px 16px rgba(219,39,119,.35);border-radius:0 0 16px 16px}',
    '#flHud .row{display:flex;align-items:center;gap:8px;justify-content:space-between}',
    '#flHud .lv{font-size:11px;font-weight:800;white-space:nowrap}',
    '#flHud .xp{direction:ltr;font-weight:800;font-size:14px;white-space:nowrap}#flHud .xp b{color:#fef08a;font-size:16px}',
    '#flHud .gm{background:none;border:0;color:#fff;font-size:17px;cursor:pointer;padding:0 2px}',
    '#flHud .prof{display:flex;align-items:center;gap:10px;margin-top:6px;background:rgba(255,255,255,.16);border-radius:12px;padding:5px 8px}',
    '#flHud .av{width:34px;height:34px;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center;font-size:20px;box-shadow:0 0 0 2px #fef08a}',
    '#flHud .st{display:flex;gap:12px;flex:1;justify-content:space-around;direction:ltr}#flHud .st div{text-align:center;font:800 15px Poppins,Arial;line-height:1.1}#flHud .st small{display:block;font:700 10px Tajawal,Arial;opacity:.9}',
    '#flHud .st .bump{animation:flBump .5s}@keyframes flBump{40%{transform:scale(1.35);color:#fef08a}}',
    '#flHud .post{display:flex;align-items:center;gap:6px;margin-top:5px;font-size:12px;font-weight:800}',
    '#flHud .post .nm{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;direction:ltr;text-align:right;font:700 11px Poppins,Arial;opacity:.9}',
    '#flHud .post span{white-space:nowrap}#flHud .dots{display:flex;gap:3px;direction:ltr;font-size:12px;line-height:1;flex:none}',
    '#flHud .dots i{font-style:normal;opacity:.45}#flHud .dots i.on{opacity:1}#flHud .dots i.pop{animation:flBump .5s}',
    '#flHud .tr{font-size:11px;font-weight:800;color:#fef08a;flex:none}',
    '#flFx{position:fixed;inset:0;z-index:50;pointer-events:none;display:flex;align-items:center;justify-content:center;font-family:Tajawal,Poppins,Arial,sans-serif;direction:rtl}',
    '#flFx .c{transform:translateY(40px) scale(.6);opacity:0;transition:all .3s cubic-bezier(.2,1.5,.4,1)}#flFx.on .c{transform:none;opacity:1}',
    '#flFx .card{width:280px;max-width:84vw;background:#fff;border-radius:18px;padding:12px 14px;box-shadow:0 14px 40px rgba(0,0,0,.28);text-align:center}',
    '#flFx .hd{font:900 24px Poppins,Arial;direction:ltr;background:' + GRAD + ';-webkit-background-clip:text;background-clip:text;color:transparent}',
    '#flFx .emo{font-size:46px;line-height:1.1}#flFx .emo.beat{animation:flBeat .5s infinite alternate}@keyframes flBeat{to{transform:scale(1.18)}}',
    '#flFx .cm{display:flex;gap:8px;align-items:flex-start;text-align:right;margin-top:8px;background:#f4f4f5;border-radius:14px;padding:7px 10px}',
    '#flFx .cm .a{width:28px;height:28px;border-radius:50%;flex:none;background:' + GRAD + ';display:flex;align-items:center;justify-content:center;font-size:14px}',
    '#flFx .cm b{display:block;font:700 11px Poppins,Arial;color:#52525b;direction:ltr;text-align:right}#flFx .cm span{font-size:15px;font-weight:800;color:#18181b}',
    '#flFx .sub{font:800 13px Poppins,Arial;color:#db2777;margin-top:4px;direction:ltr}',
    '#flFx.bad .hd{background:none;color:#52525b}#flFx.bad .emo{animation:flShake .5s}@keyframes flShake{25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}',
    '.flHeart{position:fixed;z-index:51;pointer-events:none;font-size:22px;animation:flUp 1.3s ease-out forwards}@keyframes flUp{to{transform:translate(var(--x),-180px) scale(1.4);opacity:0}}',
    '.flPop{position:fixed;z-index:52;pointer-events:none;font:800 18px Poppins,Arial;color:#db2777;text-shadow:0 2px 0 #fff,0 0 8px #fff;animation:flPop 1.1s ease-out forwards}@keyframes flPop{0%{opacity:0;transform:scale(.5)}20%{opacity:1;transform:scale(1.2)}100%{opacity:0;transform:translateY(-50px)}}',
    '#flEnd{position:fixed;inset:0;z-index:60;background:rgba(24,24,27,.78);display:flex;align-items:center;justify-content:center;padding:14px;direction:rtl;font-family:Tajawal,Poppins,Arial,sans-serif;animation:flFade .3s}@keyframes flFade{from{opacity:0}}',
    '#flEnd .card2{background:#fff;border-radius:22px;max-width:420px;width:100%;max-height:94vh;overflow:auto;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.4);animation:flIn .45s cubic-bezier(.2,1.4,.4,1)}@keyframes flIn{from{transform:scale(.7);opacity:0}}',
    '#flEnd .cover{height:70px;background:' + GRAD + '}',
    '#flEnd .in{padding:0 18px 18px}',
    '#flEnd .av{width:78px;height:78px;margin:-40px auto 4px;border-radius:50%;background:#fff;border:4px solid #fff;box-shadow:0 0 0 3px #db2777;display:flex;align-items:center;justify-content:center;font-size:42px}',
    '#flEnd .hn{font:800 16px Poppins,Arial;color:#18181b;direction:ltr}#flEnd .hn .v{display:inline-flex;width:20px;height:20px;border-radius:50%;background:#3b82f6;color:#fff;font-size:12px;align-items:center;justify-content:center;margin-left:4px;vertical-align:2px;animation:flBeat .6s 3 alternate}',
    '#flEnd .stats{display:flex;justify-content:space-around;margin:10px 0 6px;direction:ltr}#flEnd .stats div{font:800 20px Poppins,Arial;color:#18181b}#flEnd .stats small{display:block;font:700 12px Tajawal,Arial;color:#71717a}',
    '#flEnd h2{margin:6px 0 2px;font-size:21px;color:#18181b}',
    '#flEnd .sub{color:#71717a;font-size:14px;margin:0 0 6px}',
    '#flEnd .big{font:800 38px Poppins,Arial;line-height:1.1;background:' + GRAD + ';-webkit-background-clip:text;background-clip:text;color:transparent}#flEnd .big small{font-size:18px}',
    '#flEnd ul{list-style:none;margin:8px 0;padding:10px 12px;background:#fdf2f8;border-radius:14px;text-align:right;font-size:14px}',
    '#flEnd li{display:flex;justify-content:space-between;gap:8px;padding:4px 0;border-bottom:1px dashed #fbcfe8}#flEnd li:last-child{border:0}#flEnd li b{direction:ltr;color:#18181b;white-space:nowrap}',
    '#flEnd .lvr{display:flex;justify-content:space-between;font-weight:800;color:#18181b;margin:10px 0 4px;font-size:15px}#flEnd .lbar{height:12px;border-radius:9px;background:#f4f4f5;overflow:hidden}#flEnd .lbar i{display:block;height:100%;width:0;background:' + GRAD + ';border-radius:9px;transition:width 1.3s cubic-bezier(.2,.8,.3,1)}',
    '#flEnd .row3{display:flex;gap:8px;margin-top:10px}#flEnd .row3 div{flex:1;background:#fafafa;border:2px solid #f4f4f5;border-radius:14px;padding:6px;font-size:13px;font-weight:700;color:#3f3f46}#flEnd .row3 em{display:block;font-style:normal;font-size:19px;white-space:nowrap}',
    '#flEnd .bdg{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:10px}#flEnd .bdg div{background:#fdf2f8;border:2px solid #fbcfe8;border-radius:14px;padding:6px 10px;font-size:13px;font-weight:700;color:#9d174d}#flEnd .bdg em{display:block;font-style:normal;font-size:22px}',
    '#flEnd .go{margin-top:14px;width:100%;border:0;border-radius:14px;padding:13px;font:800 17px Tajawal,Poppins,Arial;color:#fff;background:' + GRAD + ';cursor:pointer}',
    '#flEnd .note{font-size:13px;color:#71717a;margin-top:8px;line-height:1.5}',
    '@media (max-width:640px){#flFx .emo{font-size:40px}#flFx .hd{font-size:21px}#flHud .st div{font-size:13px}}',
    '@media (prefers-reduced-motion:reduce){#flFx .c,#flEnd .card2,#flFx .emo,.flHeart{transition:none;animation:none}}'
  ].join('\n');

  /* ---------- state ---------- */
  var S0 = null, live = 0, on = false, hud = null, fx = null, fxT = 0;
  function newRun() { return { seen: {}, likes: 0, halves: 0, combo: 0, trends: 0, posts: {}, fol: 0, hearts: 0, finished: false }; }
  var run = newRun();
  function curA() { var st = null; try { st = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { } return st && st.att; }
  function markOf(r) { return !r ? '' : r.max && r.pts >= r.max ? 'ok' : r.pts > 0 ? 'half' : 'bad'; }
  function postDone(A, gi) { return (GAMES[gi].qs || []).every(function (q, qi) { return A.rec[gi + '-' + qi]; }); }
  function postPerfect(A, gi) { return (GAMES[gi].qs || []).every(function (q, qi) { return markOf(A.rec[gi + '-' + qi]) === 'ok'; }); }

  function drawHud(popId, bump) {
    if (!hud) return;
    var A = curA(), gi = A ? Math.min(A.g || 0, G - 1) : 0, i = lvl(live), dots = '';
    (GAMES[gi].qs || []).forEach(function (q, qi) { var id = gi + '-' + qi, m = A ? markOf(A.rec[id]) : ''; dots += '<i class="' + (m ? 'on' : '') + (id === popId ? ' pop' : '') + '">' + (m === 'ok' ? '❤️' : m === 'half' ? '👍' : m === 'bad' ? '💔' : '🤍') + '</i>'; });
    hud.innerHTML = '<div class="row"><div class="lv">المستوى ' + (i + 1) + ' · ' + LEVELS[i][1] + ' · 🔥 ' + (S0.streak || 0) + '</div>' +
      '<div class="xp">📱 <b>' + live + '</b> XP</div><button class="goff" type="button" title="إيقاف وضع اللعب">🎮 إيقاف</button><button class="gm" type="button" aria-label="الصوت">' + (muted ? '🔇' : '🔊') + '</button></div>' +
      '<div class="prof"><div class="av">😎</div><div class="st"><div class="' + (bump ? 'bump' : '') + '">' + kfmt(run.fol) + '<small>Followers</small></div><div class="' + (bump ? 'bump' : '') + '">' + kfmt(run.hearts) + '<small>Likes</small></div><div>' + (gi + 1) + '/' + G + '<small>Posts</small></div></div></div>' +
      '<div class="post"><span>📝 البوست ' + (gi + 1) + '</span><span class="nm">' + esc(GAMES[gi].name || '') + '</span>' +
      '<span class="dots">' + dots + '</span>' + (run.combo >= 3 ? '<span class="tr">📈 Trending · ' + run.combo + '</span>' : '') + '</div>';
    hud.querySelector('.gm').onclick = function () { muted = !muted; try { localStorage.setItem('lu-game-muted', muted ? '1' : '0'); } catch (e) { } drawHud(); };
    hud.querySelector('.goff').onclick = function () { setGameOff(true); };
  }
  function show(kind, html, ms) {
    if (!fx) return;
    clearTimeout(fxT); fx.className = kind; fx.innerHTML = '<div class="c"><div class="card">' + html + '</div></div>';
    void fx.offsetWidth; fx.classList.add('on');
    fxT = setTimeout(function () { fx.classList.remove('on'); }, ms || 1800);
  }
  function comment(text, troll) { return '<div class="cm"><div class="a">' + (troll ? '🤡' : '😍') + '</div><div><b>@' + pick(NAMES) + '</b><span>' + text + '</span></div></div>'; }
  var lastXY = null;
  document.addEventListener('pointerdown', function (e) { lastXY = { x: e.clientX, y: e.clientY }; }, true);
  function pop(text) {
    var p = document.createElement('div'); p.className = 'flPop'; p.textContent = text; var xy = lastXY || { x: innerWidth / 2, y: innerHeight / 2 };
    p.style.left = Math.max(8, Math.min(innerWidth - 110, xy.x - 20)) + 'px'; p.style.top = (xy.y - 30) + 'px';
    document.body.appendChild(p); setTimeout(function () { p.remove(); }, 1200);
  }
  function hearts(n, emo) {
    var xy = lastXY || { x: innerWidth / 2, y: innerHeight * 0.7 };
    for (var i = 0; i < n; i++) { var h = document.createElement('div'); h.className = 'flHeart'; h.textContent = emo || pick(['❤️', '💖', '😍', '🔥']); h.style.left = (xy.x - 11 + Math.random() * 30 - 15) + 'px'; h.style.top = (xy.y - 11) + 'px'; h.style.setProperty('--x', (Math.random() * 120 - 60) + 'px'); h.style.animationDelay = (i * 0.06) + 's'; document.body.appendChild(h); (function (h) { setTimeout(function () { h.remove(); }, 1800); })(h); }
  }

  function like(combo, newF, newL) {
    SND.like(); hearts(combo % 3 === 0 ? 14 : 7);
    if (combo % 3 === 0) { setTimeout(SND.trend, 150); show('ok', '<div class="emo beat">📈🔥</div><div class="hd">TRENDING!</div><div class="sub">+' + newF + ' followers · +' + newL + ' ❤️</div>' + comment('البوست ديالك ولّى trending! ' + combo + ' صحاح متتابعين 😱'), 2400); }
    else show('ok', '<div class="emo beat">❤️</div><div class="hd">LIKE!</div><div class="sub">+' + newF + ' followers · +' + newL + ' ❤️</div>' + comment(pick(LIKE_LINES)), 1900);
  }
  function half(newL) { SND.half(); hearts(3, '👍'); show('ok', '<div class="emo">👍</div><div class="hd">SMALL LIKE</div><div class="sub">+' + newL + ' ❤️</div>' + comment(pick(HALF_LINES)), 1800); }
  function unfollow() { SND.unfollow(); show('bad', '<div class="emo">💔</div><div class="hd">UNFOLLOW</div>' + comment(pick(TROLL_LINES), true), 2000); }
  function postEnd(gi, perfect, wait) {
    setTimeout(function () {
      SND.ding();
      if (perfect) hearts(18, '🚀');
      show('ok', '<div class="emo beat">' + (perfect ? '🚀' : '📲') + '</div><div class="hd">' + (perfect ? 'VIRAL!' : 'POSTED') + '</div><div class="sub">' + kfmt(run.fol) + ' followers · ' + kfmt(run.hearts) + ' ❤️</div>' +
        comment(perfect ? 'البوست ' + (gi + 1) + ' دار البوز! بلا حتى غلطة 🚀 +' + XP_VIRAL + ' XP' : 'البوست ' + (gi + 1) + ' تنشر 📲'), 2400);
    }, wait);
  }

  function onSave(st) {
    var A = st && st.att; if (!A || !A.rec) return;
    var ids = Object.keys(A.rec);
    if (!ids.length && Object.keys(run.seen).length) { run = newRun(); if (on) { live = S0.xp; drawHud(); } return; } /* a new attempt */
    var fresh = ids.filter(function (k) { return !run.seen[k]; }), kind = null, popId = null, trend = false, gain = 0, nf = 0, nl = 0;
    fresh.forEach(function (k) {
      run.seen[k] = 1; popId = k; var m = markOf(A.rec[k]);
      if (m === 'ok') { run.likes++; run.combo++; gain += XP_LIKE; var mult = 1 + Math.floor(run.combo / 3); nf += (60 + Math.floor(Math.random() * 140)) * mult; nl += (150 + Math.floor(Math.random() * 350)) * mult; if (run.combo % 3 === 0) { run.trends++; trend = true; gain += XP_TREND; } kind = 'ok'; }
      else { run.combo = 0; if (m === 'half') { run.halves++; gain += XP_HALF; nl += 40 + Math.floor(Math.random() * 60); if (kind !== 'ok') kind = 'half'; } else if (!kind) kind = 'bad'; }
    });
    run.fol += nf; run.hearts += nl;
    var ended = [];
    for (var gi = 0; gi < G; gi++) if (!run.posts[gi] && postDone(A, gi) && (A.phase !== 'play' || A.g > gi)) { run.posts[gi] = postPerfect(A, gi) ? 'viral' : 'done'; ended.push(gi); if (run.posts[gi] === 'viral') gain += XP_VIRAL; }
    if (A.phase === 'results' && !run.finished) {
      run.finished = true; var likes = 0, halves = 0, h = 0, virals = 0;
      ids.forEach(function (k) { var m = markOf(A.rec[k]); if (m === 'ok') likes++; else if (m === 'half') halves++; h += Number(A.rec[k].pts) || 0; });
      for (var g = 0; g < G; g++) if (postDone(A, g) && postPerfect(A, g)) virals++;
      var max = Number(COPY.max) || 2000;
      finish({ likes: likes, halves: halves, total: N, trends: run.trends, virals: virals, score: Math.round(Math.min(h, max) / max * 2000) / 100 });
    }
    if (!on) return;
    if (gain) { live += gain; pop('+' + gain + ' XP'); }
    if (kind === 'ok') like(run.combo, nf, nl); else if (kind === 'half') half(nl); else if (kind === 'bad') unfollow();
    ended.forEach(function (g) { postEnd(g, run.posts[g] === 'viral', kind ? (trend ? 2500 : 2000) : 200); });
    drawHud(popId, nf > 0 || nl > 0);
  }

  function start(state) {
    if (on) { S0 = state; live = state.xp; drawHud(); return; }
    var app = document.getElementById('app'); if (!app) return;
    on = true; S0 = state; live = state.xp || 0;
    document.head.appendChild(css);
    var font = document.createElement('link'); font.rel = 'stylesheet'; font.href = 'https://fonts.googleapis.com/css2?family=Tajawal:wght@500;700;800&display=swap'; document.head.appendChild(font);
    hud = document.createElement('div'); hud.id = 'flHud'; app.parentNode.insertBefore(hud, app); offSetup(hud);
    fx = document.createElement('div'); fx.id = 'flFx'; fx.setAttribute('aria-hidden', 'true'); document.body.appendChild(fx);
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
    if (DEMO) { var res = demoAward(r); setTimeout(function () { endScreen(res); }, 3800); return; }
    if (!on || !parentOrigin) return;
    var id = ++msgId, t0 = Date.now();
    waiting[id] = function (res) { if (res) setTimeout(function () { endScreen(res); }, Math.max(0, 3800 - (Date.now() - t0))); };
    setTimeout(function () { delete waiting[id]; }, 15000);
    window.parent.postMessage({ type: 'lu-game-finish', game: 'writing', id: id, key: KEY, correct: r.likes, total: r.total, halves: r.halves, trends: r.trends, virals: r.virals, posts: G, score: r.score }, parentOrigin);
  }

  function endScreen(R) {
    if (!R || typeof R.xp !== 'number') return;
    var score = Number(R.score) || 0, ok = R.correct || 0, tot = R.total || N, hv = R.halves || 0, tr = R.trends || 0, vr = R.virals || 0, pct = score / 20, ver = ok === tot;
    var lines = [['❤️ لايكات: ' + ok + ' من ' + tot + ' (' + XP_LIKE + ' لكل جواب صحيح)', ok * XP_LIKE]];
    if (hv) lines.push(['👍 لايك صغير: ' + hv + ' × ' + XP_HALF, hv * XP_HALF]);
    if (tr) lines.push(['📈 Trending: ' + tr + ' × ' + XP_TREND, tr * XP_TREND]);
    if (vr) lines.push(['🚀 بوست viral: ' + vr + ' × ' + XP_VIRAL, vr * XP_VIRAL]);
    lines.push(['📲 نشرتي كاع البوستات', XP_FINISH]);
    if (ver) lines.push(['✔️ ولا Unfollow', XP_PERFECT]);
    var prev = Number(R.prev_best) || 0;
    if (prev > 0) lines.push(['↩️ ربحتيها من قبل فهاد الـ quiz', -Math.min(prev, R.run_xp)]);
    var before = R.xp_before, after = R.xp, lvA = lvl(after), lvB = lvl(before);
    S0 = { xp: after, streak: R.streak, badges: (S0 && S0.badges || []).concat(R.new_badges || []) }; live = after; drawHud();
    var nb = (R.new_badges || []).filter(function (b) { return BADGES[b]; });
    var rank = pct >= 0.9 ? 'مؤثّر حقيقي! 🌟' : pct >= 0.7 ? 'Content creator واعر 😎' : pct >= 0.5 ? 'بلوغر صاعد 📈' : 'باقي جديد فالسوشيال... كمّل تكتب 💪';
    var ov = document.createElement('div'); ov.id = 'flEnd';
    ov.innerHTML = '<div class="card2" role="dialog" aria-label="البروفايل ديالك"><div class="cover"></div><div class="in"><div class="av">😎</div>' +
      '<div class="hn">@you' + (ver ? '<span class="v">✓</span>' : '') + '</div>' +
      '<div class="stats"><div>' + G + '<small>Posts</small></div><div>' + kfmt(run.fol) + '<small>Followers</small></div><div>' + kfmt(run.hearts) + '<small>Likes</small></div></div>' +
      '<h2>' + rank + '</h2><p class="sub"><span style="direction:ltr;unicode-bidi:isolate">' + score.toFixed(2) + ' /20</span></p>' +
      '<div class="big" dir="ltr">+<span id="flCount">0</span> <small>XP</small></div>' +
      '<ul>' + lines.map(function (l) { return '<li><span>' + l[0] + '</span><b>' + (l[1] < 0 ? '−' + (-l[1]) : '+' + l[1]) + '</b></li>'; }).join('') + '</ul>' +
      (prev > 0 && !R.gained ? '<p class="note">فتّي النتيجة ديالك فهاد الـ quiz باش تربح نقط زايدين.</p>' : '') +
      '<div class="row3"><div><em>🚀 ' + vr + '</em>viral</div><div><em>📈 ' + tr + '</em>Trending</div><div><em>🔥 ' + R.streak + '</em>' + (R.streak > R.streak_before ? 'يوم +1' : 'أيام على التوالي') + '</div></div>' +
      '<div class="lvr"><span>المستوى ' + (lvA + 1) + ' · ' + LEVELS[lvA][1] + (lvA > lvB ? ' ⬆️' : '') + '</span><span style="direction:ltr">' + after + (lvA + 1 < LEVELS.length ? ' / ' + LEVELS[lvA + 1][0] : '') + ' XP</span></div><div class="lbar"><i id="flLbar"></i></div>' +
      (nb.length ? '<div class="bdg">' + nb.map(function (b) { return '<div><em>' + BADGES[b][0] + '</em>' + BADGES[b][1] + '</div>'; }).join('') + '</div>' : '') +
      '<button class="go" type="button">كمّل ◀</button>' + (DEMO ? '<p class="note">معاينة: نقط تجريبية محفوظة غير فهاد الجهاز</p>' : '') + '</div></div>';
    document.body.appendChild(ov);
    ov.querySelector('.go').onclick = function () { ov.remove(); };
    SND.win(); setTimeout(function () { hearts(ver ? 26 : 12); }, 300);
    var c = document.getElementById('flCount'), t0 = performance.now(), gn = R.gained || 0;
    (function tick(t) { var q = Math.min(1, (t - t0) / 1200); c.textContent = Math.round(gn * q); if (q < 1) requestAnimationFrame(tick); })(t0);
    var bar = document.getElementById('flLbar'); bar.style.transition = 'none'; bar.style.width = (lvA > lvB ? 0 : lvlPct(before)) + '%';
    setTimeout(function () { bar.style.transition = ''; bar.style.width = lvlPct(after) + '%'; }, 300);
  }

  var orig = Storage.prototype.setItem;
  Storage.prototype.setItem = function (k, v) { orig.apply(this, arguments); if (k === KEY) { try { onSave(JSON.parse(v)); } catch (e) { } } };
  try { /* answers already given before the page opened count, silently */
    var A0 = curA();
    if (A0 && A0.rec) {
      Object.keys(A0.rec).forEach(function (k) { run.seen[k] = 1; var m = markOf(A0.rec[k]); if (m === 'ok') { run.likes++; run.combo++; run.fol += 100; run.hearts += 250; if (run.combo % 3 === 0) run.trends++; } else { run.combo = 0; if (m === 'half') { run.halves++; run.hearts += 60; } } });
      for (var g0 = 0; g0 < G; g0++) if (postDone(A0, g0)) run.posts[g0] = postPerfect(A0, g0) ? 'viral' : 'done';
      if (A0.phase === 'results') run.finished = true;
    }
  } catch (e) { }

  if (DEMO) start(demoLoad().state);
  else if (window.parent !== window) {
    var tries = 0;
    (function hello() { if (on || tries++ > 8) return; try { window.parent.postMessage({ type: 'lu-game-hello', game: 'writing', key: KEY }, '*'); } catch (e) { } setTimeout(hello, 700); })();
  }
})();
