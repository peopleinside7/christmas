/* 스크린 — 관리자가 보낸 장면(jsr.screen)을 그리기만 한다. 누를 수 있는 것이 없다 (기획서 7장 · R9) */
'use strict';
X.screen = (function () {
  var stage, sceneEl, overlayEl, bgEl, dimEl, hudBadge, cur = null, curKey = '', lastScene = '', jobs = [], embedded = false;
  var PATHC = ['#FFD978', '#7FD6FF', '#FF9AA2', '#9BE7A0', '#D7B4FF', '#FFB870', '#8FF0E0', '#FFC2E2'];
  var WHC = { '24': ['#1E6B5C', '#A8262F', '#B8862B', '#0F4A44', '#7A1420', '#2F8F7A'], '25': ['#B3202E', '#1E6B55', '#B8891F', '#7A1420', '#2F8F7A', '#8A5A12'] };

  function later(fn, ms) { var id = setTimeout(fn, ms); jobs.push(function () { clearTimeout(id); }); }
  function every(fn, ms) { var id = setInterval(fn, ms); jobs.push(function () { clearInterval(id); }); }
  function frame(fn) { // fn(now) 이 false 를 돌려주면 멈춘다
    var id = 0, stop = false;
    function tick() { if (stop) return; if (fn(X.now()) === false) return; id = requestAnimationFrame(tick); }
    id = requestAnimationFrame(tick);
    jobs.push(function () { stop = true; cancelAnimationFrame(id); });
  }
  function stopAll() { jobs.forEach(function (j) { j(); }); jobs = []; }
  function fs(len, steps) { for (var i = 0; i < steps.length; i++) if (len <= steps[i][0]) return steps[i][1]; return steps[steps.length - 1][1]; }
  function setBg(img, dim) { bgEl.style.backgroundImage = 'url(assets/' + img + '.jpg)'; dimEl.style.opacity = dim; }
  /* 게임 장면 배경 — 프로그램이 고른 사진(dt.bg)을 쓰고, 밝은 사진은 막을 조금 더 짙게 */
  var BRIGHT = { x_cream: 0.16, heaven: 0.18, hall: 0.18, bg25: 0.14, x_lantern: 0.05 };
  function gbg(dt, d, dim, def) { var img = dt.bg || def || d.game; setBg(img, Math.min(0.88, dim + (BRIGHT[img] || 0))); }

  /* ── 장면 ── */
  var SC = {};
  SC.bg = function (dt, d) {
    var v = dt.variant || 'title', e = X.esc;
    if (v === 'coming') {
      setBg(dt.img || 'x_teal', 0.2);
      sceneEl.innerHTML = '<div class="bgc"><div class="pn"><small>COMING SOON</small><h1>내일 성탄절을<br>기대해 주세요!</h1><p>' + e(dt.line || '더 멋진 동방박사와 풍성한 선물이 기다립니다') + '</p></div></div>';
    } else if (v === 'merry') {
      setBg(dt.img || 'x_red', 0.12);
      sceneEl.innerHTML = '<div class="bgc"><div class="pn"><small>하늘에는 영광 · 땅에는 평화</small><h1 class="en">Merry Christmas!</h1><p>' + e(dt.line || '사랑하고 축복합니다') + '</p></div></div>';
    } else if (v === 'photo') {
      setBg(dt.img || d.img, 0);
      sceneEl.innerHTML = dt.line ? '<div class="bgl"><span>' + e(dt.line) + '</span></div>' : '';
    } else {
      setBg(dt.img || d.img, 0);
      sceneEl.innerHTML = '<div class="bgt"><div class="k">' + e(d.kicker) + '</div><h1>하늘 영광 땅에 평화<br><em class="en">Christmas</em></h1><p>' + e(dt.line || d.sub) + '</p></div>';
    }
  };

  SC.card = function (dt, d) { // 프로그램 첫 화면 — 제목 한 장
    gbg(dt, d, 0.42);
    var t = String(dt.title || '');
    sceneEl.innerHTML = '<div class="bgc"><div class="pn">' + (dt.cap ? '<small>' + X.esc(dt.cap) + '</small>' : '') + '<h1' + (t.length > 9 ? ' class="sm"' : '') + '>' + X.esc(t) + '</h1>' + (dt.sub ? '<p>' + X.esc(dt.sub) + '</p>' : '') + '</div></div>';
  };

  function drawWheel(cv, items, day) {
    var ctx = cv.getContext('2d'), n = items.length, R = cv.width / 2, seg = Math.PI * 2 / n, pal = WHC[day] || WHC['24'];
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.save(); ctx.translate(R, R);
    var size = n <= 6 ? 58 : n <= 10 ? 48 : n <= 16 ? 38 : n <= 24 ? 30 : n <= 32 ? 24 : 19;
    for (var i = 0; i < n; i++) {
      var a0 = -Math.PI / 2 + i * seg, ci = i % pal.length;
      if (i === n - 1 && ci === 0 && n > 1) ci = 2;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, R, a0, a0 + seg); ctx.closePath();
      ctx.fillStyle = pal[ci]; ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 3; ctx.stroke();
      ctx.save(); ctx.rotate(a0 + seg / 2);
      ctx.fillStyle = '#fff'; ctx.font = '800 ' + size + 'px "Pretendard","Noto Sans KR","Malgun Gothic",sans-serif';
      ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      var label = String(items[i]), maxW = R - 130;
      while (ctx.measureText(label).width > maxW && label.length > 2) label = label.slice(0, -2) + '…';
      ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 6;
      ctx.fillText(label, R - 34, 0);
      ctx.restore();
    }
    ctx.restore();
  }
  SC.wheel = function (dt, d) {
    gbg(dt, d, 0.5);
    var items = dt.items || [], n = items.length, e = X.esc;
    sceneEl.innerHTML = '<div class="wh"><div class="ptr"></div><canvas width="880" height="880"></canvas><div class="hub">★</div></div>' +
      '<div class="whs"><div class="cap">' + e(dt.cap || 'ROULETTE') + '</div><h2>' + e(dt.title || '룰렛') + '</h2><div class="sub">' + e(dt.sub || '') + '</div><div class="res"></div></div>';
    var cv = X.$('canvas', sceneEl), res = X.$('.res', sceneEl);
    if (!n) return;
    drawWheel(cv, items, cur.day);
    if (dt.result == null) return;
    var seg = 360 / n, target = 360 * 7 + (360 - (dt.result + 0.5 + (dt.off || 0)) * seg);
    function done() { cv.style.transform = 'rotate(' + target + 'deg)'; res.innerHTML = '<div class="rc"><small>' + e(dt.resLabel || '결과') + '</small><b style="font-size:' + fs(String(items[dt.result]).length, [[5, 112], [8, 88], [12, 66], [99, 50]]) + 'px">' + e(items[dt.result]) + '</b></div>'; }
    if (X.now() >= dt.spinAt + dt.dur) return done();
    frame(function (now) {
      var t = (now - dt.spinAt) / dt.dur;
      if (t >= 1) { done(); return false; }
      cv.style.transform = 'rotate(' + (target * (1 - Math.pow(1 - t, 4))) + 'deg)';
    });
  };

  SC.draw = function (dt, d) {
    gbg(dt, d, 0.55);
    var digits = dt.digits || 3, winners = dt.winners || [], total = Math.max(dt.total || 10, winners.length), e = X.esc;
    function numHtml(v) { var s = v == null ? '' : String(v); while (s.length < digits) s = (v == null ? '?' : '0') + s; return s.split('').map(function (c) { return '<i>' + c + '</i>'; }).join(''); }
    sceneEl.innerHTML = '<div class="dr"><div class="cap">LUCKY DRAW</div><h2>' + e(dt.title || '행운번호 추첨') + '</h2><div class="num"></div><div class="c"></div></div>' +
      '<div class="drb' + (total > 10 ? ' many' : '') + '"><h3>당첨 번호</h3><div class="g"></div></div>';
    var numEl = X.$('.num', sceneEl), capEl = X.$('.c', sceneEl), g = X.$('.g', sceneEl);
    function board(list, popLast) {
      var h = '';
      for (var i = 0; i < total; i++) h += '<span class="' + (i < list.length ? 'on' : '') + (popLast && i === list.length - 1 ? ' pop' : '') + '">' + (i < list.length ? list[i] : '') + '</span>';
      g.innerHTML = h;
    }
    function settle(fresh) {
      numEl.className = 'num' + (dt.cur != null ? ' set' : ''); numEl.innerHTML = numHtml(dt.cur);
      board(winners, fresh);
      capEl.innerHTML = dt.cur != null ? '<b>' + winners.length + '번째</b> 행운의 주인공 · 손을 들어 주세요!' : '행운권 번호를 확인해 주세요';
      if (fresh) burst(70);
    }
    if (dt.cur == null || X.now() >= dt.at + dt.dur) return settle(false);
    board(winners.slice(0, -1), false);
    capEl.innerHTML = '<b>' + winners.length + '번째</b> 행운번호는?';
    var span = (dt.to - dt.from + 1) || 100;
    every(function () {
      if (X.now() >= dt.at + dt.dur) { stopAll(); settle(true); return; }
      numEl.innerHTML = numHtml(dt.from + Math.floor(Math.random() * span));
    }, 55);
  };

  SC.ladder = function (dt, d) {
    gbg(dt, d, 0.66);
    var names = dt.names || [], n = names.length, W = 1720, H = 606, e = X.esc, i;
    var pad = Math.max(80, W / (2 * n)), gap = n > 1 ? (W - 2 * pad) / (n - 1) : 0, xs = [];
    for (i = 0; i < n; i++) xs.push(n > 1 ? pad + i * gap : W / 2);
    var lw = Math.min(260, (n > 1 ? gap : 300) - 14), fsz = n <= 5 ? 44 : n <= 8 ? 36 : n <= 11 ? 28 : n <= 14 ? 23 : 19;
    var h = '<div class="ld-t"><h2>' + e(dt.title || '사다리타기') + (dt.prize ? ' · <em>' + e(dt.prize) + '</em>' : '') + '</h2></div><div class="ld"><canvas width="' + W + '" height="' + H + '"></canvas>';
    for (i = 0; i < n; i++) {
      h += '<div class="lb top" data-i="' + i + '" style="left:' + (100 + xs[i]) + 'px;width:' + lw + 'px;font-size:' + fsz + 'px">' + e(names[i]) + '</div>';
      h += '<div class="lb bot" data-i="' + i + '" style="left:' + (100 + xs[i]) + 'px;width:' + lw + 'px;font-size:' + fsz + 'px">?</div>';
    }
    sceneEl.innerHTML = h + '</div>';
    var cv = X.$('canvas', sceneEl), ctx = cv.getContext('2d'), rungs = dt.rungs || [], rows = rungs.length;
    var paths = names.map(function (_, k) { return X.ladderPath(rungs, k); });
    var shown = dt.shown || [], anim = dt.anim || null;
    function px(p) { return [xs[p[0]], 4 + p[1] * (H - 8)]; }
    function base() {
      ctx.clearRect(0, 0, W, H); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(255,255,255,.82)'; ctx.lineWidth = n <= 10 ? 8 : 6;
      ctx.beginPath();
      for (var c = 0; c < n; c++) { ctx.moveTo(xs[c], 4); ctx.lineTo(xs[c], H - 4); }
      for (var r = 0; r < rows; r++) rungs[r].forEach(function (c2) { var y = 4 + (r + 1) / (rows + 1) * (H - 8); ctx.moveTo(xs[c2], y); ctx.lineTo(xs[c2 + 1], y); });
      ctx.stroke();
    }
    function trace(k, t) {
      var pts = paths[k].pts.map(px), len = 0, segs = [], j;
      for (j = 1; j < pts.length; j++) { var l = Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]); segs.push(l); len += l; }
      var left = len * t;
      ctx.strokeStyle = PATHC[k % PATHC.length]; ctx.lineWidth = n <= 10 ? 14 : 10; ctx.shadowColor = PATHC[k % PATHC.length]; ctx.shadowBlur = 18;
      ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
      var hx = pts[0][0], hy = pts[0][1];
      for (j = 1; j < pts.length && left > 0; j++) {
        var f = Math.min(1, left / (segs[j - 1] || 1));
        hx = pts[j - 1][0] + (pts[j][0] - pts[j - 1][0]) * f; hy = pts[j - 1][1] + (pts[j][1] - pts[j - 1][1]) * f;
        ctx.lineTo(hx, hy); left -= segs[j - 1];
      }
      ctx.stroke(); ctx.shadowBlur = 0;
      if (t < 1) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(hx, hy, 15, 0, Math.PI * 2); ctx.fill(); }
    }
    function labels(finished) {
      X.$$('.lb.top', sceneEl).forEach(function (el) { var k = +el.dataset.i; el.classList.toggle('go', shown.indexOf(k) >= 0); el.classList.toggle('win', finished.indexOf(k) >= 0 && !!(dt.bottoms || [])[paths[k].end]); });
      X.$$('.lb.bot', sceneEl).forEach(function (el) {
        var b = +el.dataset.i, hit = finished.some(function (k) { return paths[k].end === b; });
        if (!hit) { el.textContent = '?'; el.className = 'lb bot'; return; }
        var label = (dt.bottoms || [])[b];
        el.textContent = label || '·'; el.className = 'lb bot ' + (label ? 'hit' : 'miss');
      });
    }
    var animating = anim && X.now() < anim.at + anim.dur ? anim.who : [];
    var still = shown.filter(function (k) { return animating.indexOf(k) < 0; });
    base(); still.forEach(function (k) { trace(k, 1); }); labels(still);
    if (!animating.length) return;
    frame(function (now) {
      var t = Math.min(1, (now - anim.at) / anim.dur);
      base(); still.forEach(function (k) { trace(k, 1); }); animating.forEach(function (k) { trace(k, t); });
      if (t >= 1) { labels(shown); return false; }
    });
  };

  SC.word = function (dt, d) {
    gbg(dt, d, 0.5);
    var w = dt.hidden ? '?' : String(dt.word || '');
    sceneEl.innerHTML = '<div class="wd"><div class="cap">오늘의 제시어</div><div class="card' + (dt.hidden ? ' hid' : '') + '" style="font-size:' + fs(w.length, [[2, 360], [4, 280], [6, 200], [9, 150], [99, 110]]) + 'px">' + X.esc(w) + '</div><p>' + (dt.hidden ? '다음 제시어는 무엇일까요?' : '이 단어를 꼭 넣어서 자기소개!') + '</p></div>';
  };

  SC.qr = function (dt, d) {
    gbg(dt, d, 0.58);
    sceneEl.innerHTML = '<div class="qr-card"><canvas></canvas></div><div class="qr-u">' + X.esc(dt.url || '') + '</div>' +
      '<div class="qr-s"><div class="cap mc">하늘 영광 땅에 평화 ~ Merry Christmas !!</div><h2>선물을 받고 싶은 분은<br>이름을 적어 주세요!</h2><ol><li>휴대전화 카메라로 QR을 비춰 주세요</li><li>신청자 이름란에 본인 이름을 적기</li><li>[제출]을 누르면 신청 끝!</li></ol><p class="ag">추첨을 통해 푸짐한 선물을 드립니다~</p>' +
      '<div class="n">지금까지<b>' + (dt.count || 0) + '</b>명 신청</div></div>';
    try { X.qr.draw(X.$('.qr-card canvas', sceneEl), dt.url || '', 640); }
    catch (err) { X.$('.qr-card', sceneEl).innerHTML = '<div class="er">QR을 만들 수 없습니다.<br>' + X.esc(err.message) + '</div>'; }
  };

  /* 선물 추첨 — 신청한 이름이 빠르게 돌다가 점점 느려져 당첨자에서 멈춘다 (결과는 관리자가 이미 정해 보낸 값) */
  SC.pick = function (dt, d) {
    gbg(dt, d, 0.55);
    var e = X.esc, names = (dt.names || []).slice(), res = String(dt.result || ''), many = (dt.results || []).length > 1 ? dt.results : null, prev = dt.prev || [];
    sceneEl.innerHTML = '<div class="pk"><div class="cap">LUCKY NAME</div><h2>' + (dt.prize ? e(dt.prize) + '의 주인공은?' : '선물의 주인공은?') + '</h2><div class="slot"><b></b></div><div class="c"></div>' +
      (prev.length ? '<div class="prev"><span>앞서 당첨</span>' + prev.slice(-14).map(function (n) { return '<i>' + e(n) + '</i>'; }).join('') + '</div>' : '') + '</div>';
    var slot = X.$('.slot', sceneEl), b = X.$('b', slot), c = X.$('.c', sceneEl);
    function show(t) { t = String(t); b.className = ''; b.textContent = t; b.style.fontSize = fs(t.length, [[3, 280], [4, 240], [6, 180], [9, 136], [14, 98], [99, 70]]) + 'px'; }
    function showMany() { b.className = 'many'; b.innerHTML = many.map(function (n) { return '<i>' + e(n) + '</i>'; }).join(''); b.style.fontSize = fs(many.length, [[2, 150], [3, 124], [4, 104], [6, 84], [9, 68], [99, 54]]) + 'px'; }
    function settle(fresh) {
      slot.className = 'slot set'; if (many) showMany(); else show(res);
      c.innerHTML = many ? '선물의 주인공 <b>' + many.length + '명</b> · 축하합니다!' : '<b>' + (dt.no || 1) + '번째</b> 선물의 주인공 · 축하합니다!';
      if (fresh) burst(70);
    }
    c.innerHTML = '신청 <b>' + (dt.total || 0) + '</b>명 가운데 ' + (many ? many.length + '분!' : '한 분!');
    if (!res) return show('?');
    if (X.now() >= dt.at + dt.dur) return settle(false);
    if (!names.length) names = [res];
    var i = 0, next = 0;
    show(names[0]);
    frame(function (now) {
      var t = (now - dt.at) / dt.dur;
      if (t >= 1) { settle(true); return false; }
      if (now < next) return;
      show(names[i++ % names.length]);
      next = now + 60 + 420 * t * t * t; // 점점 느려진다
    });
  };

  /* 사연 — 글씨 크기는 글자 수가 아니라 실제로 재서 맞춘다: 카드가 화면 안에 들어가는 가장 큰 크기 */
  SC.story = function (dt, d) {
    gbg(dt, d, 0.5, 'x_lantern');
    var t = String(dt.text || '').trim(), e = X.esc, shortTxt = t.length <= 44 && t.indexOf('\n') < 0;
    sceneEl.innerHTML = '<div class="st"><div class="cap">감동사연</div><div class="card"><div class="q">“</div><div class="x' + (shortTxt ? ' c' : '') + '">' + e(t) + '</div>' +
      (dt.name ? '<div class="nm">— ' + e(dt.name) + ' 님</div>' : '') + '</div></div>';
    var card = X.$('.st .card', sceneEl), x = X.$('.x', card), MAXH = 820;
    function fitText() {
      if (!card.offsetWidth) return; // 보이지 않는 창에서는 잴 수 없다
      var lo = 30, hi = 170, m;
      while (hi - lo > 1) { m = (lo + hi) >> 1; x.style.fontSize = m + 'px'; if (card.offsetHeight <= MAXH && x.scrollWidth <= x.clientWidth) lo = m; else hi = m; }
      x.style.fontSize = lo + 'px';
    }
    x.style.fontSize = fs(t.length, [[50, 84], [90, 70], [140, 58], [200, 50], [260, 44], [999, 38]]) + 'px'; // 잴 수 없을 때의 크기
    fitText();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (x.isConnected) fitText(); });
  };

  SC.quiz = function (dt, d) {
    gbg(dt, d, 0.6);
    var ch = dt.choices || [], ox = ch.length === 2, e = X.esc, q = String(dt.q || '');
    sceneEl.innerHTML = '<div class="qz"><div class="top"><span class="cap">성탄 퀴즈 ' + (dt.no || 1) + ' / ' + (dt.total || 1) + '</span><span class="tm"></span></div>' +
      '<h2 style="font-size:' + fs(q.length, [[22, 92], [36, 76], [52, 64], [99, 54]]) + 'px">' + e(q) + '</h2><div class="ch' + (ox ? ' ox' : '') + '">' +
      ch.map(function (c, i) { return '<div class="' + (dt.reveal ? (i === dt.answer ? 'ok' : 'no') : '') + '">' + (ox ? '' : '<b>' + (i + 1) + '</b>') + '<span>' + e(c) + '</span></div>'; }).join('') + '</div></div>';
    var tm = X.$('.tm', sceneEl);
    if (dt.reveal || !dt.endAt) return;
    function tick() { var left = Math.ceil((dt.endAt - X.now()) / 1000); if (left > 0) { tm.textContent = left; tm.className = 'tm'; } else { tm.textContent = '시간 종료!'; tm.className = 'tm end'; } }
    tick(); every(tick, 200);
  };

  SC.box = function (dt, d) {
    gbg(dt, d, 0.55);
    var n = dt.n || 12, opened = dt.opened || {}, e = X.esc;
    var cols = n <= 6 ? 3 : n <= 8 ? 4 : n <= 10 ? 5 : n <= 12 ? 6 : n <= 15 ? 5 : n <= 18 ? 6 : 7, rows = Math.ceil(n / cols);
    var ch = (780 - (rows - 1) * 24) / rows, base = Math.min(ch, (1720 - (cols - 1) * 24) / cols);
    var h = '<div class="bxt">' + e(dt.title || '선물상자를 골라 주세요') + '</div><div class="bxg" style="grid-template-columns:repeat(' + cols + ',1fr);grid-template-rows:repeat(' + rows + ',1fr)">';
    for (var i = 0; i < n; i++) {
      var op = Object.prototype.hasOwnProperty.call(opened, i), just = dt.last && dt.last.i === i && X.now() - dt.last.at < 1500;
      if (!op) h += '<div class="bx"><div class="no" style="font-size:' + Math.round(base * 0.26) + 'px">' + (i + 1) + '</div></div>';
      else {
        var label = opened[i], blank = !label.win;
        h += '<div class="bx open' + (blank ? ' blank' : '') + (just ? ' pop' : '') + '"><div class="in" style="font-size:' + Math.round(base * fs(label.t.length, [[5, 0.2], [9, 0.15], [99, 0.11]])) + 'px"><small>' + (i + 1) + '번</small>' + e(label.t) + '</div></div>';
      }
    }
    sceneEl.innerHTML = h + '</div>';
  };

  /* ── 당첨 발표 · 꽃가루 · 배경 입자 ── */
  function showWin(w, fresh) {
    var e = X.esc, name = String(w.name || '');
    overlayEl.className = 'on';
    overlayEl.innerHTML = '<div class="wc"><div class="wt">' + e(w.title || '축하합니다!') + '</div><div class="wn" style="font-size:' + fs(name.length, [[4, 220], [7, 170], [11, 124], [18, 92], [99, 64]]) + 'px">' + e(name) + '</div>' + (w.sub ? '<div class="ws">' + e(w.sub) + '</div>' : '') + '</div>';
    if (fresh) burst(190);
  }
  var confCv, confP = [], confOn = false;
  function burst(count) {
    if (embedded && count > 100) count = 80;
    var cols = ['#FFD978', '#FF6B7A', '#7FD6FF', '#9BE7A0', '#FFFFFF', '#D7B4FF'];
    for (var i = 0; i < count; i++) confP.push({ x: 960 + (Math.random() - 0.5) * 500, y: 420, vx: (Math.random() - 0.5) * 34, vy: -Math.random() * 30 - 8, r: Math.random() * 6.3, vr: (Math.random() - 0.5) * 0.4, w: 12 + Math.random() * 16, h: 8 + Math.random() * 10, c: cols[i % cols.length], life: 0 });
    if (confOn) return; confOn = true;
    (function loop() {
      var ctx = confCv.getContext('2d'); ctx.clearRect(0, 0, 1920, 1080);
      confP = confP.filter(function (p) { return p.y < 1140 && p.life < 260; });
      confP.forEach(function (p) { p.vy += 0.55; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.life++; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.globalAlpha = Math.max(0, 1 - p.life / 260); ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore(); });
      if (confP.length) requestAnimationFrame(loop); else { confOn = false; ctx.clearRect(0, 0, 1920, 1080); }
    })();
  }
  function particles(cv) {
    var ctx = cv.getContext('2d'), ps = [], N = embedded && !/stage/.test(location.search) ? 36 : 90;
    for (var i = 0; i < N; i++) ps.push({ x: Math.random() * 1920, y: Math.random() * 1080, r: 1.2 + Math.random() * 3.2, v: 0.25 + Math.random() * 0.9, p: Math.random() * 6.3, s: 0.01 + Math.random() * 0.03 });
    (function loop() {
      var up = cur && cur.day === '25';
      ctx.clearRect(0, 0, 1920, 1080);
      ps.forEach(function (p) {
        p.y += up ? -p.v : p.v; p.p += p.s; p.x += Math.sin(p.p) * 0.4;
        if (p.y > 1090) { p.y = -8; p.x = Math.random() * 1920; } if (p.y < -10) { p.y = 1088; p.x = Math.random() * 1920; }
        ctx.globalAlpha = 0.35 + 0.45 * Math.abs(Math.sin(p.p)); ctx.fillStyle = up ? '#FFE08A' : '#FFFFFF';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.3); ctx.fill();
      });
      setTimeout(function () { requestAnimationFrame(loop); }, embedded ? 60 : 24);
    })();
  }

  /* ── 받기 · 그리기 ── */
  function apply(p) {
    if (!p || !p.scene) { if (cur) return; p = { seq: 0, day: '24', scene: 'bg', data: { variant: 'title' }, at: 0 }; }
    else if (cur && (p.at || 0) < (cur.at || 0)) return; // 더 오래된 장면으로는 돌아가지 않는다 (다른 브라우저에 남은 옛 기록 · 늦게 온 응답)
    var key = JSON.stringify([p.day, p.scene, p.data]);
    if (key === curKey) return;
    curKey = key; cur = p; render();
  }
  function render() {
    stopAll();
    var d = X.DAYS[cur.day] || X.DAYS['24'], dt = cur.data || {};
    stage.className = 'day' + cur.day;
    hudBadge.textContent = d.badge;
    overlayEl.className = ''; overlayEl.innerHTML = '';
    (SC[cur.scene] || SC.bg)(dt, d);
    if (cur.scene !== lastScene) { confP = []; sceneEl.classList.remove('enter'); void sceneEl.offsetWidth; sceneEl.classList.add('enter'); } // 장면이 바뀌면 남은 꽃가루를 치운다
    lastScene = cur.scene;
    if (dt.win) {
      var wait = dt.win.at - X.now();
      if (wait <= 0) showWin(dt.win, wait > -1500); else later(function () { showWin(dt.win, true); }, wait);
    }
  }
  function fit() { var k = Math.min(window.innerWidth / 1920, window.innerHeight / 1080); stage.style.transform = 'translate(-50%,-50%) scale(' + k + ')'; }

  function mount(root) {
    embedded = window.self !== window.top;
    document.body.className = 'r-screen';
    root.innerHTML = '<div id="stageWrap"><div id="stage" class="day24"><div class="bgimg"></div><div class="dim"></div><canvas class="fx" width="1920" height="1080"></canvas>' +
      '<div class="hud"><span><span class="star">★</span>주성령교회 · 2026 성탄절</span><span class="badge"></span></div><div id="scene"></div><div id="overlay"></div><canvas class="conf" width="1920" height="1080"></canvas>' +
      (embedded ? '' : '<div class="fshint" id="fsHint">화면을 한 번 누르면 전체 화면이 됩니다</div>') + '</div></div>' +
      (embedded ? '' : '<button class="fsbtn" id="fsBtn" type="button"></button>');
    stage = X.$('#stage'); sceneEl = X.$('#scene'); overlayEl = X.$('#overlay'); bgEl = X.$('.bgimg', stage); dimEl = X.$('.dim', stage); hudBadge = X.$('.hud .badge', stage); confCv = X.$('canvas.conf', stage);
    fit(); window.addEventListener('resize', fit);
    apply(X.load(X.K.screen));
    particles(X.$('canvas.fx', stage));
    // 세 겹으로 받는다: storage 이벤트 · BroadcastChannel · 0.5초 확인 (기획서 18장)
    window.addEventListener('storage', function (ev) { if (ev.key === X.K.screen) apply(X.load(X.K.screen)); });
    if (X.bc) X.bc.onmessage = function (ev) { if (ev.data && ev.data.scene) apply(ev.data); };
    setInterval(function () { apply(X.load(X.K.screen)); }, 500);
    if (!embedded) { // 진행용 서버가 있으면 서버에서도 받는다 — 관리자와 다른 브라우저 · 다른 PC여도 따라온다
      var cid = X.screenId = X.uid(), ask = function () { X.api('api/screen?hb=1&c=' + cid).then(function (j) { if (j && j.payload) apply(j.payload); }); };
      ask(); setInterval(ask, 400);
    }
    if (!embedded) {
      // 살아 있음 알림 — 관리자가 「스크린 창이 열려 있는지」 아는 근거. 닫히면 바로 지운다
      var beat = function () { X.save(X.K.hb, Date.now()); }; beat(); setInterval(beat, 1500);
      window.addEventListener('pagehide', function () { // 닫힐 때 「없어졌다」고 바로 알린다
        X.save(X.K.hb, 0);
        if (X.net.on && X.screenId) try { fetch('api/screen?bye=1&c=' + X.screenId, { keepalive: true }); } catch (err) {}
      });

      /* 전체 화면 — 열리면 바로 시도한다. 브라우저가 막으면(창 안에서 누른 적이 없을 때) ① 관리자 화면에서 누를 때 넘겨받은 권한 ② 이 창을 한 번 누르기 로 들어간다.
         오른쪽 위 단추로 축소하면 그 뒤로는 자동으로 다시 키우지 않는다. */
      var el = document.documentElement, btn = X.$('#fsBtn'), hint = X.$('#fsHint'), uiTimer = 0;
      var isFull = function () { return !!document.fullscreenElement; };
      var wantFull = function () { return sessionStorage.getItem('jsr.nofs') !== '1'; };
      var goFull = function () { if (isFull() || !el.requestFullscreen) return; var p = el.requestFullscreen(); if (p && p.catch) p.catch(function () {}); };
      var paintFs = function () {
        btn.textContent = isFull() ? '축소' : '전체 화면';
        btn.title = isFull() ? '전체 화면 끝내기 (Esc)' : '전체 화면으로 보기';
        if (hint) hint.hidden = isFull() || !wantFull();
      };
      var showUi = function () { // 마우스를 움직이면 단추와 커서가 잠깐 보인다
        document.body.classList.add('ui-on'); clearTimeout(uiTimer);
        uiTimer = setTimeout(function () { document.body.classList.remove('ui-on'); }, 2600);
      };
      if (!el.requestFullscreen) btn.hidden = true;
      btn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        if (isFull()) { sessionStorage.setItem('jsr.nofs', '1'); document.exitFullscreen(); }
        else { sessionStorage.removeItem('jsr.nofs'); goFull(); }
      });
      document.addEventListener('fullscreenchange', paintFs);
      document.addEventListener('mousemove', showUi);
      document.addEventListener('pointerdown', function (ev) { showUi(); if (ev.target !== btn && wantFull()) goFull(); });
      document.addEventListener('keydown', function (ev) { if (ev.key === 'f' || ev.key === 'F' || ev.key === 'Enter') { sessionStorage.removeItem('jsr.nofs'); goFull(); } });
      window.addEventListener('message', function (ev) { // 관리자 화면이 넘겨준 전체 화면 권한
        if (ev.origin !== location.origin || !ev.data || ev.data.jsr !== 'fullscreen') return;
        if (wantFull()) goFull();
      });
      paintFs(); showUi();
      if (wantFull()) goFull();
      try { if (window.opener) window.opener.postMessage({ jsr: 'screen-ready' }, location.origin); } catch (err) {}
    }
  }
  return { mount: mount };
})();
