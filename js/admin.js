/* 관리자 — 로그인 · 대시보드(첫 화면 · 사연함 · 당첨 기록 · 명단) · 프로그램 화면(24일 · 25일 › 프로그램)
   대시보드는 ui참조/main 시안 구조. 프로그램 화면은 성탄 사진 배경 위에 무대 + 조작판 (기획서 5 · 9 · 17장) */
'use strict';
X.admin = (function () {
  var S, root, e = X.esc, A = { view: 'dash', page: 'home', prog: 'open', tool: 'home', live: null, busyUntil: 0, pgFilter: 'all', editStory: null };
  var ICON = {
    gift: '<path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7c-2-4.5-6.5-2-3 0M12 7c2-4.5 6.5-2 3 0"/>',
    home: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    bg: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.6"/><path d="M4 17l5-4 4 3 3-2 4 4"/>',
    wheel: '<circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4"/>',
    draw: '<path d="M4 9h16M4 15h16M9.5 4l-1 16M15.5 4l-1 16"/>',
    ladder: '<path d="M7 3v18M17 3v18M7 7h10M7 12h10M7 17h10"/>',
    word: '<path d="M4 5h16v11H10l-5 4v-4H4z"/>',
    story: '<path d="M12 20s-7-4.6-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.4-7 10-7 10z"/>',
    quiz: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.6 2.3c-.7.4-1.1 1-1.1 1.7M12 17h.01"/>',
    box: '<path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13"/>',
    lists: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
    wins: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0"/>',
    gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9L7 7M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
    out: '<path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 8l-4 4 4 4M6 12h10"/>',
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
    tree: '<path d="M12 3l5 6h-3l4 5h-4l4 5H6l4-5H6l4-5H7zM12 19v3"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    panel: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M15 4v16"/>',
    screen: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
    reset: '<path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v5h5"/>',
    book: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11M9 8h6"/>'
  };
  function ic(n) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICON[n] + '</svg>'; }
  var TOOLH = {
    bg: ['배경', '문구를 적고 띄웁니다. 진행이 꼬이면 언제든 이 화면으로 돌아오면 됩니다.'], wheel: ['룰렛', '결과는 누르는 순간 정해지고 기록됩니다. 스페이스 = 돌리기.'],
    draw: ['행운번호', '실제 배부한 번호 안에서만, 한 번 나온 번호는 다시 나오지 않습니다. 스페이스 = 추첨.'], ladder: ['사다리', '참석한 사람만 체크 → 만들기 → 한 명씩 출발 또는 전체 공개.'],
    word: ['제시어', '단어를 누르면 바로 스크린에 뜹니다. 쓴 단어는 흐리게 표시됩니다.'], qr: ['QR선물신청', 'QR을 띄워 이름을 신청받고, [랜덤 추첨]이나 [체크한 사람 당첨]으로 선물의 주인공을 정합니다.'],
    story: ['QR선물신청', '구글 설문 연결 · 신청자 관리 · 추첨.'],
    quiz: ['퀴즈', '문제 띄우기 → 초읽기 → 정답 공개. 손들기 방식입니다.'], box: ['선물상자', '번호를 누르면 스크린에서 상자가 열립니다.'],
    lists: ['명단 · 설정', '한 줄에 하나씩 적고 [명단 저장]을 누릅니다.'], wins: ['당첨 기록', '모든 추첨 결과가 시각과 함께 남습니다. 선물요정 전달 확인용.']
  };

  /* ── 공통 ── */
  function commit() { X.save(X.K.state, S); if (CLOUD.on) cloudTouch(); }

  /* ── 인터넷 저장소 (v0.15.0, 사용자 지시 2026-12-23 · 잠금 없음) ──
     명단 · 설정(S)을 api/state 에 두고 모든 PC가 같이 쓴다. 열 때 저장소 것을 먼저 받아 오고, 고칠 때마다 올리고,
     다른 PC가 고치면 5초 안에 받아 와 다시 그린다. 날짜(day) · 진행 시계 · 화면 배치(LOCAL_UI)는 PC마다 따로 둔다 —
     집에서 25일을 눌러도 방송실 화면이 바뀌지 않게. 같은 것을 두 PC가 동시에 고치면 먼저 올린 쪽이 남고 늦은 쪽은 그 내용을 받는다.
     저장소가 없거나 닿지 않으면 이 PC에만 저장하고 15초마다 다시 붙어 본다. 스크린 장면(jsr.screen)은 올리지 않는다. */
  var CLOUD = { on: false, rev: 0, last: '', dirty: false, busy: false, polled: 0, okAt: 0, tried: 0, err: '', off: 0, id: X.uid() };
  var CLOUD_POLL = 5000, CLOUD_KEY = 'jsr.cloudRev', CLOUD_PREV = 'jsr.state.prev', LOCAL_UI = ['panelOff', 'storyFilter', 'wheelKind', 'ladderKind'];
  function shared(st) { // 모든 PC가 같이 쓰는 부분
    var o = {}; Object.keys(st).forEach(function (k) { if (k !== 'day' && k !== 'timer' && k !== 'ui' && k !== 'pw') o[k] = st[k]; });
    o.ui = {}; Object.keys(st.ui || {}).forEach(function (k) { if (LOCAL_UI.indexOf(k) < 0) o.ui[k] = st.ui[k]; });
    return o;
  }
  function canon(v) { // 칸 순서와 상관없이 같은 내용이면 같은 글이 되게
    if (Array.isArray(v)) return '[' + v.map(canon).join(',') + ']';
    if (v && typeof v === 'object') return '{' + Object.keys(v).sort().map(function (k) { return JSON.stringify(k) + ':' + canon(v[k]); }).join(',') + '}';
    return JSON.stringify(v === undefined ? null : v);
  }
  function cloudReq(method, body, q) {
    var ac = window.AbortController ? new AbortController() : null, to = ac && setTimeout(function () { ac.abort(); }, 8000);
    return fetch('api/state' + (q || ''), { method: method, cache: 'no-store', headers: body ? { 'Content-Type': 'application/json', 'X-Xmas': '1' } : { 'X-Xmas': '1' }, body: body ? JSON.stringify(body) : undefined, signal: ac ? ac.signal : undefined }).then(function (r) {
      clearTimeout(to);
      if (r.status === 200 || r.status === 409) return r.json().then(function (j) { if (r.status === 409) j.conflict = true; return j; });
      var er = new Error(r.status === 503 ? '저장소가 아직 연결되지 않았습니다' : r.status === 404 ? '저장소 통로가 없습니다' : '응답 ' + r.status); er.status = r.status; throw er;
    }, function (err) { clearTimeout(to); throw new Error(err.name === 'AbortError' ? '응답이 늦음' : '연결 실패'); });
  }
  function adopt(doc, keepPrev) { // 저장소 내용을 이 PC에 들인다 (이 PC의 날짜 · 시계 · 화면 배치는 그대로)
    if (keepPrev && !S.sample) X.save(CLOUD_PREV, { at: Date.now(), state: S });
    var cs = doc.state, o = {};
    Object.keys(cs).forEach(function (k) { if (k !== 'ui') o[k] = cs[k]; });
    o.day = S.day; o.timer = S.timer; o.pw = S.pw || ''; o.ui = {};
    Object.keys(cs.ui || {}).forEach(function (k) { o.ui[k] = cs.ui[k]; });
    LOCAL_UI.forEach(function (k) { if (S.ui && S.ui[k] !== undefined) o.ui[k] = S.ui[k]; });
    X.save(X.K.state, o); S = X.loadState(); X.save(X.K.state, S);
    CLOUD.rev = doc.rev; CLOUD.last = canon(shared(S)); CLOUD.dirty = false; CLOUD.wait = false; CLOUD.okAt = Date.now(); CLOUD.err = ''; X.save(CLOUD_KEY, doc.rev);
  }
  function cloudTouch() { if (canon(shared(S)) === CLOUD.last) return; CLOUD.dirty = true; clearTimeout(CLOUD.t); CLOUD.t = setTimeout(cloudPush, 700); paintCloud(); }
  function cloudPush() {
    if (!CLOUD.on || CLOUD.busy || !CLOUD.dirty) return;
    var sh = shared(S), js = canon(sh);
    CLOUD.busy = true; CLOUD.dirty = false;
    cloudReq('PUT', { base: CLOUD.rev, by: CLOUD.id, state: sh }).then(function (j) {
      if (j.conflict) {
        if (!j.state) { CLOUD.rev = 0; CLOUD.dirty = true; return; } // 저장소가 그사이 비워졌다 → 다시 올린다
        adopt(j, true); repaintAll(); toast('다른 PC가 먼저 저장해 그 내용을 받아왔습니다. 방금 고친 것이 빠졌으면 다시 해 주세요.', true); return;
      }
      CLOUD.rev = j.rev; CLOUD.last = js; CLOUD.okAt = Date.now(); CLOUD.err = ''; X.save(CLOUD_KEY, j.rev);
      if (canon(shared(S)) !== js) CLOUD.dirty = true; // 올리는 사이에 또 고쳤다
    }, function (err) { CLOUD.dirty = true; CLOUD.err = err.message; }).then(function () {
      CLOUD.busy = false;
      if (CLOUD.dirty) { clearTimeout(CLOUD.t); CLOUD.t = setTimeout(cloudPush, CLOUD.err ? 4000 : 300); }
      paintCloud();
    });
  }
  function cloudInit() { // 처음 붙을 때 — 어느 쪽 내용을 쓸지 정한다
    CLOUD.tried = Date.now();
    return cloudReq('GET').then(function (doc) {
      CLOUD.on = true; CLOUD.off = 0; CLOUD.err = ''; CLOUD.okAt = Date.now();
      var synced = X.load(CLOUD_KEY), mine = canon(shared(S));
      if (!doc.state) { CLOUD.rev = 0; CLOUD.last = S.sample ? mine : ''; CLOUD.dirty = !S.sample; return; } // 빈 저장소 — 이 PC에 실제 내용이 있으면 올린다
      var theirs = canon(doc.state);
      if (theirs === mine) { CLOUD.rev = doc.rev; CLOUD.last = mine; X.save(CLOUD_KEY, doc.rev); return; }
      if (S.sample || (synced != null && synced !== doc.rev)) return adopt(doc, true); // 이 PC는 예시 값이거나, 맞춘 뒤에 다른 PC가 고쳤다 → 받아 온다
      if (synced != null) { CLOUD.rev = doc.rev; CLOUD.last = theirs; CLOUD.dirty = true; return; } // 저장소는 그대로인데 이 PC만 고쳤다(올리지 못한 채 닫음) → 올린다
      return new Promise(function (done) { // 처음 만났는데 양쪽 내용이 다르다 → 묻는다
        chooseDlg('어느 내용을 쓸까요?', '인터넷 저장소에 다른 PC가 올린 명단 · 설정이 이미 있고, 이 PC에도 따로 입력한 내용이 있습니다. 고르지 않은 쪽 내용은 사라집니다 (이 PC 것은 「명단 · 설정」에서 한 번 되살릴 수 있습니다).',
          '저장소 내용 받아오기', function () { adopt(doc, true); done(); }, '이 PC 내용을 올리기', function () { CLOUD.rev = doc.rev; CLOUD.last = theirs; CLOUD.dirty = true; done(); });
      });
    }).catch(function (err) { CLOUD.on = false; CLOUD.err = err.message; CLOUD.off = err.status || -1; });
  }
  function cloudBusyUi() { // 지금 받아 와 다시 그리면 방해가 되는가
    var ae = document.activeElement, tool = X.$('#tool', root);
    if (X.$('#modal').innerHTML || Date.now() < A.busyUntil) return true; // 확인 창이 떠 있거나 스크린 연출 중
    if (ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName) && ae.type !== 'checkbox' && root.contains(ae) && Date.now() - (A.typedAt || 0) < 4000) return true; // 방금까지 글을 쓰고 있었다 (커서만 놓여 있는 것은 아님)
    return !!tool && X.$$('input:not([type=checkbox]):not([type=file]),textarea', tool).some(function (el) { return !el.dataset.le && !el.dataset.c && el.value !== el.defaultValue; }); // 저장하지 않은 글이 남아 있다
  }
  function cloudTick() {
    var now = Date.now();
    if (!CLOUD.on) { if (now - CLOUD.tried > 15000) cloudInit().then(function () { if (CLOUD.on) { repaintAll(); if (CLOUD.dirty) cloudPush(); } paintCloud(); }); return; }
    if (CLOUD.busy || CLOUD.dirty || document.hidden || now - CLOUD.polled < CLOUD_POLL) return;
    CLOUD.polled = now;
    cloudReq('GET', null, '?rev=1').then(function (j) {
      CLOUD.okAt = Date.now(); CLOUD.err = '';
      if (j.rev === CLOUD.rev || CLOUD.busy || CLOUD.dirty) return;
      return cloudReq('GET').then(function (doc) {
        if (CLOUD.busy || CLOUD.dirty) return;
        if (!doc.state) { CLOUD.rev = 0; CLOUD.last = ''; X.save(CLOUD_KEY, 0); if (!S.sample) { CLOUD.dirty = true; cloudPush(); } return; } // 저장소가 비워졌다 → 이 PC 것을 다시 올린다
        if (doc.rev === CLOUD.rev) return;
        if (cloudBusyUi()) { CLOUD.wait = true; CLOUD.polled = Date.now() - CLOUD_POLL + 1500; return; } // 글을 쓰는 중 · 연출 중이면 조금 뒤에
        adopt(doc, false); repaintAll(); toast('다른 PC에서 고친 내용을 받아왔습니다');
      });
    }).catch(function (err) { CLOUD.err = err.message; }).then(paintCloud);
  }
  function cloudText() {
    if (!CLOUD.on) return CLOUD.off === 503 ? '인터넷 저장소 미연결 · 이 PC에만 저장' : '이 PC에만 저장 중';
    if (CLOUD.err) return '저장소 연결 끊김 · 다시 시도 중';
    if (CLOUD.wait) return '다른 PC가 고친 내용이 있습니다 · 입력을 마치면 받아옵니다';
    if (CLOUD.dirty || CLOUD.busy) return '인터넷 저장소에 올리는 중…';
    return '인터넷 저장소와 같음 · ' + X.hms(CLOUD.okAt);
  }
  function paintCloud() {
    X.$$('.cloudTxt', root).forEach(function (el) { el.textContent = cloudText(); el.className = 'cloudTxt' + (CLOUD.on && !CLOUD.err ? ' ok' : ' off'); });
  }
  function repaintAll() { if (A.view === 'dash') paint(); else { paintNav(); paintTool(); paintWins(); } paintCloud(); }
  function chooseDlg(title, body, aLabel, aFn, bLabel, bFn) {
    var m = X.$('#modal');
    m.innerHTML = '<div class="dlg" role="dialog" aria-modal="true"><h3>' + e(title) + '</h3><p>' + e(body) + '</p><div class="row"><span class="sp"></span><button class="btn" data-m="b">' + e(bLabel) + '</button><button class="btn btn-primary" data-m="a">' + e(aLabel) + '</button></div></div>';
    m.onclick = function (ev) { var b = ev.target.closest('[data-m]'); if (!b) return; m.innerHTML = ''; m.onclick = null; (b.dataset.m === 'a' ? aFn : bFn)(); };
  }
  function toast(msg, err) {
    var t = X.$('#toast'), d = document.createElement('div');
    d.textContent = msg; if (err) d.className = 'err'; t.appendChild(d);
    setTimeout(function () { d.remove(); }, err ? 4200 : 2400);
  }
  function confirmDlg(title, body, okLabel, fn, danger) {
    var m = X.$('#modal');
    m.innerHTML = '<div class="dlg" role="dialog" aria-modal="true"><h3>' + e(title) + '</h3><p>' + e(body) + '</p><div class="row"><span class="sp"></span><button class="btn" data-m="no">취소</button><button class="btn ' + (danger ? 'btn-danger' : 'btn-primary') + '" data-m="ok">' + e(okLabel) + '</button></div></div>';
    m.onclick = function (ev) { var b = ev.target.closest('[data-m]'); if (!b && ev.target !== m) return; m.innerHTML = ''; m.onclick = null; if (b && b.dataset.m === 'ok') fn(); };
    X.$('[data-m=ok]', m).focus();
  }
  function send(scene, data) {
    var prev = X.load(X.K.screen) || {}, pg = curProg();
    if (pg) { if (scene === 'bg') { if (!data.img) data.img = progBg(pg); } else if (!data.bg) data.bg = progBg(pg); } // 프로그램의 배경 사진
    var p = { seq: (prev.seq || 0) + 1, day: S.day, scene: scene, data: data, at: Date.now(), storyOpen: stOn(), prog: pg ? pg.id : '' };
    X.save(X.K.screen, p); if (X.bc) X.bc.postMessage(p);
    A.live = p; paintLive(); push(p);
  }
  function push(p) { // 진행용 서버에도 보낸다 → 다른 브라우저 · 다른 PC의 스크린이 따라온다
    X.api('api/screen', p).then(function (j) {
      if (j && j.status === 403 && !A.warned) { A.warned = true; toast('이 기기에서는 스크린을 조작할 수 없습니다. 관리자는 진행 노트북에서 열어 주세요.', true); }
    });
  }
  function stOn() { return !!S.storyOpen && X.storyInTime(); } // 접수는 기간(X.STORY_UNTIL) 동안 열림이 기본 — [접수 닫기]를 눌렀을 때만 닫힌다
  function stTag() {
    if (!X.storyInTime()) return '<span class="tag no">접수 기간 끝남 · ' + X.STORY_UNTIL_TXT + '까지</span>';
    return '<span class="tag ' + (S.storyOpen ? 'ok">접수 열림 · ' + X.STORY_UNTIL_TXT + '까지' : 'no">접수 닫힘') + '</span><button class="btn ' + (S.storyOpen ? '' : 'btn-sage') + '" data-a="stOpen">' + (S.storyOpen ? '접수 닫기' : '접수 열기') + '</button>';
  }
  function republish() { // 장면은 그대로 두고 날짜 · 접수 열림만 다시 알린다
    var p = A.live || { scene: 'bg', data: { variant: 'title' } };
    send(p.scene, p.data);
  }
  function busy() { if (Date.now() < A.busyUntil) { toast('스크린 연출이 끝난 뒤에 눌러 주세요.', true); return true; } return false; }
  function addWin(kind, who, prize, extra) {
    var w = { id: X.uid(), at: Date.now(), day: S.day, kind: kind, who: who, prize: prize || '', void: false };
    if (extra) Object.keys(extra).forEach(function (k) { w[k] = extra[k]; });
    S.wins.unshift(w); commit(); return w;
  }
  function todays(kind, withVoid) { return S.wins.filter(function (w) { return w.kind === kind && w.day === S.day && (withVoid || !w.void); }); }
  function liveLabel() {
    var p = A.live; if (!p) return '타이틀 배경';
    var d = p.data || {};
    switch (p.scene) {
      case 'wheel': return '룰렛 · ' + (d.title || '');
      case 'draw': return '행운번호 추첨';
      case 'ladder': return d.title || '사다리타기';
      case 'word': return d.hidden ? '제시어 (가림)' : '제시어 · ' + d.word;
      case 'qr': return 'QR선물신청 안내';
      case 'pick': return '선물 추첨' + (d.result ? ' · ' + d.result : '');
      case 'story': return '감동사연' + (d.name ? ' · ' + d.name : '');
      case 'quiz': return '퀴즈 ' + d.no + '번' + (d.reveal ? ' · 정답 공개' : '');
      case 'box': return '선물상자 뽑기';
      case 'card': return d.title || '';
      default: return { coming: 'Coming Soon', merry: '메리 크리스마스', photo: '사진 · ' + (X.IMGS[d.img] || '') }[d.variant] || '타이틀 배경';
    }
  }
  function appUrl(file) { return new URL(file, location.href.split(/[?#]/)[0]).href; }
  function joinUrl() { return S.joinUrl || appUrl('join.html'); }
  function elapsed() { var t = S.timer; return t.acc + (t.running ? Date.now() - t.startedAt : 0); }

  /* ── 화면 틀 — ① 대시보드(첫 화면 · 사연함 · 당첨 기록 · 명단) ② 프로그램 화면(24일 · 25일 › 프로그램) ── */
  var DECO = '<svg class="lights" viewBox="0 0 380 170"><path d="M4 6C70 78 150 30 214 70s110 70 162 92" fill="none" stroke="#4A3A3E" stroke-width="2.2"/>' +
    [[38, 42, '#C1121F'], [84, 62, '#EFB9C5'], [130, 62, '#7FA596'], [176, 58, '#8E6BB8'], [222, 76, '#C1121F'], [262, 102, '#F4A38A'], [300, 128, '#7FA596'], [338, 148, '#8E6BB8']].map(function (c) { return '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="7.5" fill="' + c[2] + '"/>'; }).join('') + '</svg>' +
    '<svg class="trees tl" viewBox="0 0 150 120"><path d="M34 16l22 34H44l18 28H48l16 26H4l16-26H6l18-28H12z" fill="#7FA596"/><path d="M104 36l18 28h-10l15 24h-11l13 20H79l13-20H81l15-24H86z" fill="#9DBBAF"/><rect x="30" y="104" width="8" height="14" fill="#6B5A4E"/><rect x="100" y="108" width="7" height="10" fill="#6B5A4E"/></svg>' +
    '<svg class="trees tr" viewBox="0 0 150 120"><path d="M110 10l24 36h-13l19 30h-14l17 28H77l17-28H80l19-30H86z" fill="#7FA596"/><path d="M40 44l16 25h-9l13 21H50l11 16H19l11-16H20l13-21h-9z" fill="#9DBBAF"/><rect x="106" y="104" width="8" height="14" fill="#6B5A4E"/><rect x="36" y="106" width="7" height="12" fill="#6B5A4E"/></svg>';
  var NAV = [['home', '홈', 'home', '홈'], ['d24', '24일 · 성탄 전야', 'moon', '24일'], ['d25', '25일 · 성탄절', 'tree', '25일'], ['story', 'QR선물신청', 'gift', '선물신청'], ['wins', '당첨 기록', 'wins', '기록'], ['lists', '명단 · 설정', 'lists', '설정']]; // 넷째 값 = 휴대전화 아래 메뉴의 짧은 이름

  function progs(day) { return X.PROGS[day || S.day]; }
  function curProg() { if (A.view !== 'stage') return null; var l = progs(); return l.filter(function (p) { return p.id === A.prog; })[0] || l[0]; }
  function pkey(pg, day) { return (day || S.day) + ':' + pg.id; }
  function progBg(pg, day) { return S.progBg[pkey(pg, day)] || pg.bg; }
  function imgUrl(k, portrait) { return 'assets/' + k + (portrait && k.indexOf('x_') === 0 ? '_p' : '') + '.jpg'; }
  function todayDay() { var t = new Date(); return t.getMonth() === 11 && t.getDate() >= 25 ? '25' : '24'; }
  function card(title, sub, cap) { send('card', { title: title, sub: sub || '', cap: cap || '' }); }
  function applyProg(pg) { A.tool = pg.tool; A.editStory = null; if (pg.tool === 'wheel') S.ui.wheelKind = pg.arg; if (pg.tool === 'ladder') S.ui.ladderKind = pg.arg; }
  /* 프로그램에 들어가면 그 프로그램의 첫 장면을 무대에 올린다 (이미 그 프로그램이 떠 있으면 그대로 둔다) */
  function initScene(pg, force) {
    if (!force && A.live && A.live.prog === pg.id && A.live.day === S.day) return;
    A.busyUntil = 0;
    switch (pg.tool) {
      case 'bg': return send('bg', { variant: pg.arg, line: S.progLine[pkey(pg)] || '' });
      case 'wheel': var w = wheelInfo(); return w.items.length ? send('wheel', { cap: w.cap, title: w.title, sub: w.sub, items: w.items, result: null }) : card(w.title, '명단 · 선물을 먼저 입력해 주세요', w.cap);
      case 'draw': return send('draw', drawData(null, 0, 0));
      case 'ladder': return S.ladder && S.ladder.kind === pg.arg ? sendLadder() : card(ladTitle(pg.arg), '누가 선물의 주인공이 될까요?', 'LADDER');
      case 'word': return send('word', { word: '', hidden: true });
      case 'qr': return send('qr', { url: joinUrl(), count: applyNames() });
      case 'quiz': return card('성탄 퀴즈', '정답을 아시는 분은 손을 번쩍!', 'QUIZ');
      case 'box': return S.box ? send('box', boxData()) : card('선물상자 뽑기', '마음에 드는 번호를 골라 주세요', 'GIFT BOX');
    }
  }

  function fit() {
    var pv = X.$('.pv', root); if (pv) X.$('iframe', pv).style.transform = 'scale(' + (pv.clientWidth / 1920) + ')';
    var v = X.$('#stgView', root); if (!v) return;
    var f = X.$('#stgFrame', root); f.style.width = f.style.height = '0'; // 먼저 비워야 남는 자리를 바르게 잰다
    var k = Math.min(v.clientWidth / 1920, v.clientHeight / 1080);
    fitPills();
    f.style.width = Math.floor(1920 * k) + 'px'; f.style.height = Math.floor(1080 * k) + 'px'; X.$('iframe', f).style.transform = 'scale(' + k + ')';
  }
  function fitPills() { // 메뉴가 넘치면 시간 표기를 접는다
    var p = X.$('#pills', root); if (!p) return;
    p.classList.remove('tight'); if (p.scrollWidth > p.clientWidth + 2) p.classList.add('tight');
    var on = X.$('.pill.on', p); if (on && p.scrollWidth > p.clientWidth + 2) p.scrollLeft = on.offsetLeft - p.clientWidth / 2 + on.offsetWidth / 2;
  }
  function bind() { // 한 번만
    window.addEventListener('resize', fit);
    root.addEventListener('click', function (ev) {
      var t = ev.target.closest('[data-a]'); if (!t || !ACT[t.dataset.a]) return;
      if (SHOWS[t.dataset.a] && !t.disabled) ensureScreen(); // 스크린에 무언가를 띄우는 단추 — 스크린 창이 없으면 먼저 연다
      ACT[t.dataset.a](t, ev);
    });
    window.addEventListener('message', function (ev) { // 방금 연 스크린 창이 준비됐다고 알려 오면 전체 화면 권한을 넘긴다
      if (ev.origin !== location.origin || !ev.data || ev.data.jsr !== 'screen-ready') return;
      A.win = ev.source; delegateFs();
    });
    root.addEventListener('input', function () { A.typedAt = Date.now(); }, true);
    root.addEventListener('change', function (ev) { var t = ev.target.closest('[data-c]'); if (t && CH[t.dataset.c]) CH[t.dataset.c](t); });
    root.addEventListener('input', function (ev) { // 바로 고치기 — 0.35초 쉬면 저장하고 스크린에 반영
      var t = ev.target.closest('[data-le]'); if (!t) return;
      clearTimeout(A.leTimer); A.leTimer = setTimeout(function () { applyList(t.dataset.le, t.value); }, 350);
    });
    window.addEventListener('storage', function (ev) { if (ev.key === X.K.inbox) mergeInbox(); });
    document.addEventListener('keydown', function (ev) { // 프로그램 화면 단축키: 스페이스 = 지금 누를 것, ← → = 앞뒤 프로그램, H = 조작판
      if (A.view !== 'stage' || X.$('#modal').innerHTML || ev.ctrlKey || ev.altKey || ev.metaKey) return;
      var tg = ev.target.tagName;
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(tg)) return;
      if (ev.key === ' ' || ev.key === 'Enter') {
        if (tg === 'BUTTON' || tg === 'SUMMARY' || tg === 'A') return;
        var b = X.$('#tool .btn-primary.btn-lg:not([disabled])', root); if (b) { ev.preventDefault(); b.click(); }
      } else if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') {
        var l = progs(), i = l.indexOf(curProg()) + (ev.key === 'ArrowRight' ? 1 : -1);
        if (i >= 0 && i < l.length) ACT.prog({ dataset: { p: l[i].id } });
      } else if (ev.key === 'h' || ev.key === 'H') ACT.panel();
    });
    setInterval(tick, 500);
  }
  /* 스크린 창 — 열려 있으면 그 창을 쓰고, 없을 때만 새로 연다 (창을 두 개 만들지 않는다) */
  var SHOWS = { bgShow: 1, bgPhotoOnly: 1, wheelShow: 1, wheelSpin: 1, drawShow: 1, drawGo: 1, drawRedo: 1, ladMake: 1, ladShow: 1, ladGo: 1, ladAll: 1,
    wordShow: 1, wordCustom: 1, wordRandom: 1, wordHide: 1, stQr: 1, apDraw: 1, apPickSel: 1, qzShow: 1, qzNext: 1, qzTimer: 1, qzReveal: 1, boxNew: 1, boxShow: 1, boxOpen: 1 };
  function winAlive() { try { return !!A.win && !A.win.closed; } catch (err) { return false; } }
  function screenOpen() { return winAlive() || Date.now() - (X.load(X.K.hb) || 0) < 4500 || !!(A.info && A.info.screens); }
  function delegateFs() { // 지금 누른 것을 근거로 스크린 창이 전체 화면이 될 수 있게 권한을 넘긴다 (브라우저가 지원할 때)
    if (!winAlive()) return;
    try { A.win.postMessage({ jsr: 'fullscreen' }, { targetOrigin: location.origin, delegate: 'fullscreen' }); } catch (err) {}
  }
  function openScreenWin() {
    A.win = window.open('screen.html', 'jsr-screen', 'popup,width=1280,height=760');
    if (!A.win) toast('스크린 창을 열지 못했습니다. 주소창 오른쪽의 팝업 차단을 풀어 주세요.', true);
  }
  function ensureScreen() { if (screenOpen()) delegateFs(); else openScreenWin(); }
  function start() { A.live = X.load(X.K.screen); bind(); renderDash(); }

  /* ① 대시보드 — 첨부 시안 구조: 왼쪽 메뉴 | 인사말 · 큰 배너 · 카드 3장 · 프로그램 카드 | 달력 · 미리보기 · 최근 당첨 */
  function renderDash() {
    A.view = 'dash'; if (!A.page) A.page = 'home'; A.tool = A.page; A.editStory = null;
    document.body.className = 'r-admin';
    root.innerHTML = '<div class="deco" aria-hidden="true">' + DECO + '</div><div class="adm"><aside class="sb"><button class="logo" data-a="go" data-t="home" title="홈으로 바로가기" aria-label="홈으로 바로가기">' + ic('gift') + '<span><small>하늘 영광 땅에 평화</small>Christmas</span></button><nav id="nav"></nav>' +
      '<div class="promo-wrap"><div class="promo">① 스크린 창 열기<br>② 다른 모니터로 옮기기<br>③ F11 (전체 화면)<button class="btn btn-primary" data-a="openScreen">스크린 창 열기</button></div><a class="nv man" href="manual.html" target="_blank" rel="noopener">' + ic('book') + '방송팀 사용 설명서</a><div class="ver">' + X.VERSION + ' · 프로토타입<br><span class="cloudTxt"></span></div></div></aside>' +
      '<main class="mn"><div class="hd" id="hd"></div><div id="tool"></div></main>' +
      '<aside class="rp"><section id="cal"></section><section><h4>지금 스크린 <span id="liveName"></span></h4><div class="pv"><iframe title="스크린 미리보기" src="screen.html"></iframe></div>' +
      '<div class="live"><i class="d off" id="hbDot"></i><span id="hbTxt">스크린 창 확인 중</span></div><p class="hint" id="netTxt" style="margin-top:6px"></p></section>' +
      '<section><h4>최근 당첨 <span id="winN"></span></h4><div class="wins-av" id="winsMini"></div></section><div class="art" aria-hidden="true"></div></aside></div>';
    X.$('#cal', root).innerHTML = calHtml();
    fit(); paint(); tick();
  }
  function calHtml() {
    var now = new Date(), y = 2026, m = 11, first = new Date(y, m, 1).getDay(), i, d;
    var h = '<div class="cal-h"><b>December</b> 2026</div><div class="cal"><i>s</i><i>m</i><i>t</i><i>w</i><i>t</i><i>f</i><i>s</i>';
    for (i = 0; i < first; i++) h += '<span class="o">' + (30 - first + 1 + i) + '</span>';
    for (d = 1; d <= 31; d++) {
      var isT = now.getFullYear() === y && now.getMonth() === m && now.getDate() === d;
      h += d === 24 || d === 25 ? '<button class="ev' + (isT ? ' today' : '') + '" data-a="enter" data-d="' + d + '" title="' + d + '일 프로그램 열기">' + d + '</button>' : '<span class="' + (isT ? 'today' : '') + '">' + d + '</span>';
    }
    for (i = 1; (first + 31 + i - 1) % 7 !== 0; i++) h += '<span class="o">' + i + '</span>';
    return h + '</div>';
  }
  function paint() { paintNav(); paintHead(); paintTool(); paintWins(); paintLive(); }
  function newStories() { return S.stories.filter(function (s) { return s.isNew; }).length; }
  function cueKey() {
    var sec = elapsed() / 1000, st = S.timer.running || S.timer.acc > 0;
    return S.day + ':' + (st ? progs().filter(function (p) { return !p.extra && sec >= p.t; }).length + '.' + progs().filter(function (p) { return p.again && sec >= p.again[0]; }).length + progs().filter(function (p) { return p.again && sec >= p.again[1]; }).length : -1);
  }
  function paintNav() {
    var n = newStories(), el = X.$('#nav', root);
    if (el) el.innerHTML = NAV.map(function (v) {
      return '<button class="nv' + (A.page === v[0] ? ' on' : '') + '" data-a="go" data-t="' + v[0] + '">' + ic(v[2]) + '<span class="nl">' + v[1] + '</span><span class="ns">' + v[3] + '</span>' + (v[0] === 'story' && n ? '<span class="dot">' + n + '</span>' : '') + '</button>';
    }).join('');
    var pills = X.$('#pills', root); if (!pills) return;
    var sec = elapsed() / 1000, st = S.timer.running || S.timer.acc > 0, main = progs().filter(function (p) { return !p.extra; }), cur = curProg();
    pills.innerHTML = progs().map(function (p) {
      var nx = main[main.indexOf(p) + 1], back = main.some(function (q) { return q.again && sec >= q.again[0] && sec < q.again[1]; }); // 다시 돌아오는 프로그램의 시간인가
      var now = st && !p.extra && (back ? !!p.again && sec >= p.again[0] && sec < p.again[1] : sec >= p.t && (!nx || sec < nx.t));
      return '<button class="pill' + (p === cur ? ' on' : '') + (p.extra ? ' ex' : '') + (now ? ' now' : '') + '" data-a="prog" data-p="' + p.id + '" role="tab" aria-selected="' + (p === cur) + '">' + (p.extra ? '' : '<small>' + X.mmss(p.t) + '</small>') + e(p.label) +
        (p.tool === 'qr' && n ? '<span class="dot">' + n + '</span>' : '') + '</button>';
    }).join('');
    X.$('#stgDay', root).textContent = X.DAYS[S.day].badge;
    X.$('#stg', root).style.backgroundImage = 'url(' + imgUrl(progBg(cur)) + ')';
    A.cueKey = cueKey(); fitPills();
  }
  function paintHead() {
    var el = X.$('#hd', root); if (!el) return;
    var n = newStories();
    el.innerHTML = '<div class="hi"><small>Merry Christmas!</small><b>주성령교회 성탄 레크리에이션</b></div><span class="sp"></span>' +
      '<button class="ic" data-a="go" data-t="story" title="새 신청">' + ic('bell') + (n ? '<span class="dot">' + n + '</span>' : '') + '</button>' +
      '<button class="ic" data-a="go" data-t="lists" title="명단 · 설정">' + ic('gear') + '</button>' +
      '<button class="ic gohome" data-a="go" data-t="home" title="홈으로 바로가기" aria-label="홈으로 바로가기">' + ic('home') + '</button>';
  }
  function paintLive() {
    var el = X.$('#liveName', root); if (el) el.textContent = liveLabel();
    var b = X.$('#btnCloseWin', root); if (b) b.hidden = !(A.live && A.live.data && A.live.data.win);
  }
  function paintWins() {
    var el = X.$('#winsMini', root); if (!el) return;
    var list = S.wins.filter(function (w) { return !w.void; });
    X.$('#winN', root).textContent = list.length;
    el.innerHTML = list.length ? list.slice(0, 14).map(function (w) {
      var full = (X.KIND[w.kind] || w.kind) + ' · ' + w.who + (w.prize ? ' → ' + w.prize : ''), s = w.kind === 'ticket' ? String(w.no) : String(w.who).replace(/\s/g, '').slice(0, 3);
      return '<button class="av k-' + w.kind + '" data-a="go" data-t="wins" title="' + e(X.hhmm(w.at) + ' ' + full) + '">' + e(s) + '</button>';
    }).join('') : '<span class="hint">아직 당첨 기록이 없습니다.</span>';
  }
  function tick() {
    var ms = elapsed(), clk = X.$('#clk', root);
    if (clk) {
      clk.textContent = X.mmss(ms / 1000);
      clk.parentNode.className = 'tchip' + (ms > 900000 ? ' over' : S.timer.running ? ' run' : '');
      if (cueKey() !== A.cueKey) paintNav();
    }
    var dot = X.$('#hbDot', root);
    if (dot) {
      var n = A.info ? A.info.screens : (Date.now() - (X.load(X.K.hb) || 0) < 4500 ? 1 : 0);
      dot.className = 'd' + (n ? '' : ' off'); X.$('#hbTxt', root).textContent = n ? '스크린 ' + (n > 1 ? n + '곳 ' : '') + '연결됨 — 누르는 대로 자동 반영' : '스크린 창이 없습니다 — 띄우기 단추를 누르면 열립니다';
      var nt = X.$('#netTxt', root);
      if (nt) nt.textContent = !A.info ? '[스크린 창 열기]로 연 창을 다른 모니터로 옮기면, 여기서 누르는 대로 그 창이 바뀝니다.' : A.info.shared && A.info.lan.length ? '다른 PC 스크린 주소: http://' + A.info.lan[0] + ':' + A.info.port + '/screen.html' : '';
    }
    if (Date.now() - (A.infoAt || 0) > 2000) { // 서버 상태 확인 — 서버가 다시 켜졌으면 지금 장면을 다시 보내 준다
      A.infoAt = Date.now();
      X.api('api/info').then(function (j) { A.info = j && j.status === 200 ? j : null; if (A.info && A.live && A.info.at !== A.live.at) push(A.live); });
    }
    mergeInbox();
    cloudTick();
    if (S.sheetAuto && S.sheetUrl && !A.fetching && Date.now() - (A.lastFetch || 0) >= (A.sheetErr ? SHEET_RETRY : SHEET_MS)) sheetFetch(false);
  }

  /* ② 프로그램 화면 — 왼쪽 위 뒤로가기 · 가운데 위 프로그램 메뉴 · 성탄 사진 배경 위의 무대 · 오른쪽 조작판 */
  function renderStage() {
    A.view = 'stage'; A.page = S.day === '25' ? 'd25' : 'd24';
    document.body.className = 'r-admin r-stage';
    root.innerHTML = '<div class="stg' + (S.ui.panelOff ? ' nopanel' : '') + '" id="stg"><div class="stg-top"><button class="back" data-a="back" title="대시보드 첫 화면으로" aria-label="대시보드 첫 화면으로">' + ic('back') + '</button><div class="stg-day" id="stgDay"></div>' +
      '<div class="pills" id="pills" role="tablist" aria-label="프로그램"></div>' +
      '<button class="tbtn txt" data-a="closeWin" id="btnCloseWin" hidden>발표 닫기</button><button class="tchip" data-a="tToggle" title="진행 시계 — 눌러서 시작 · 멈춤"><b id="clk">00:00</b><span>/ 15:00</span></button>' +
      '<button class="tbtn" data-a="tReset" title="시계 처음으로" aria-label="시계 처음으로">' + ic('reset') + '</button><button class="tbtn" data-a="openScreen" title="스크린 창 열기" aria-label="스크린 창 열기">' + ic('screen') + '</button>' +
      '<button class="tbtn" data-a="panel" title="조작판 보이기 · 숨기기 (H)" aria-label="조작판 보이기 · 숨기기">' + ic('panel') + '</button>' +
      '<button class="tbtn gohome" data-a="back" title="홈으로 바로가기" aria-label="홈으로 바로가기">' + ic('home') + '</button></div>' +
      '<div class="stg-body"><div class="stg-view" id="stgView"><div class="stg-frame" id="stgFrame"><iframe title="무대 화면" src="screen.html?stage"></iframe></div></div><aside class="stg-panel" id="tool"></aside></div></div>';
    fit(); paintNav(); paintTool(); tick();
  }

  /* ── 도구 그리기 — 대시보드에서는 가운데, 프로그램 화면에서는 오른쪽 조작판 ── */
  function paintTool() {
    var el = X.$('#tool', root), pg = curProg(), key = pg ? pg.tool : A.page, hd = TOOLH[key];
    el.innerHTML = (hd ? '<div class="tool-h"><div class="row"><h2>' + e(pg ? pg.label : hd[0]) + '</h2><span class="sp"></span>' +
      (pg ? '<button class="btn btn-sm btn-reset" data-a="progReset" title="이 프로그램을 처음 상태로 되돌리고 바로 다시 시작">' + ic('reset') + '리셋</button>' : '') + '</div><p>' + hd[1] + '</p></div>' : '') +
      '<div id="pmain">' + (TOOL[key] || TOOL.home)() + '</div>' + (pg ? '<div id="peds">' + (EDS[key] ? EDS[key](pg) : '') + '</div>' + bgPicker(pg) : '');
    paintLive(); sheetStat();
  }
  function paintMain() { // 본문만 다시 그린다 — 「바로 고치기」 칸에 글을 쓰는 중에도 한글 입력이 끊기지 않게
    var el = X.$('#pmain', root), pg = curProg(); if (!el || !pg) return paintTool();
    el.innerHTML = TOOL[pg.tool](); paintLive(); sheetStat();
  }
  var TOOL = {};

  /* 바로 고치기 — 프로그램 화면에서 명단을 고치면 [명단 · 설정]과 같은 값이 바뀌고, 스크린에도 바로 반영된다 */
  var EDS = {};
  function listEd(key, label, hint) {
    var arr = key === 'gifts' ? S.lists.gifts.map(function (g) { return g.name + '*' + g.qty; }) : S.lists[key];
    return '<div class="box led"><label class="lbl" for="le_' + key + '">' + label + ' — 고치면 바로 반영</label><textarea class="ta" id="le_' + key + '" data-le="' + key + '" spellcheck="false" placeholder="한 줄에 하나씩">' + e(arr.join('\n')) + '</textarea>' +
      '<p class="hint">' + (hint || '한 줄에 하나씩 적습니다.') + ' [명단 · 설정]에도 똑같이 저장됩니다.</p></div>';
  }
  EDS.wheel = function (pg) { return pg.arg === 'org' ? listEd('orgs', '기관 명단') : pg.arg === 'dept' ? listEd('depts', '부서 명단') : listEd('newcomers', '초대손님 명단') + listEd('gifts', '선물', '선물명*수량 으로 적습니다. 예: 머그컵*2'); };
  EDS.ladder = function (pg) { return pg.arg === 'leader' ? listEd('leaders', '부서단장 명단', '고친 뒤 [사다리 만들기]를 누르면 새 명단으로 만들어집니다.') : listEd('newcomers', '초대손님 명단', '고친 뒤 [사다리 만들기]를 누르면 새 명단으로 만들어집니다.'); };
  EDS.word = function () { return listEd('words', '제시어 후보'); };
  function applyList(key, text) {
    if (key === 'gifts') S.lists.gifts = X.lines(text).map(function (r) { var m = r.match(/^(.*?)\s*[*x×]\s*(\d+)$/i); return { name: (m ? m[1] : r).trim(), qty: m ? +m[2] : 1 }; }).filter(function (g) { return g.name; });
    else S.lists[key] = X.lines(text);
    S.sample = false; commit();
    var pg = curProg(); if (!pg) return;
    if (pg.tool === 'wheel' && Date.now() >= A.busyUntil) initScene(pg, true); // 원판을 새 명단으로 다시 그린다
    paintMain();
  }

  function bgPicker(pg) {
    var cur = progBg(pg);
    return '<details class="box bgp"' + (A.bgOpen ? ' open' : '') + '><summary>배경 바꾸기 — ' + e(X.IMGS[cur]) + '</summary><div class="bgs">' + Object.keys(X.IMGS).map(function (k) {
      return '<button class="' + (k === cur ? 'on' : '') + '" data-a="progBg" data-img="' + k + '" title="' + e(X.IMGS[k]) + '"><img src="' + imgUrl(k, true) + '" alt="' + e(X.IMGS[k]) + '" loading="lazy"></button>';
    }).join('') + '</div></details>';
  }
  TOOL.home = function () {
    var td = todayDay(), dd = X.DAYS[td], f = A.pgFilter || 'all';
    var h = (S.sample ? '<div class="notice">지금 명단은 <b>예시</b>입니다. [명단 · 설정]에서 실제 기관 · 부서 · 단장 · 초대손님 · 선물로 바꿔 주세요.</div>' : '') +
      '<div class="hero"><div class="s">오늘의 레크리에이션 · ' + e(dd.badge) + '</div><h2>' + e(dd.title) + '</h2><div class="row"><button class="btn btn-primary" data-a="enter" data-d="' + td + '">' + td + '일 시작하기</button><button class="btn m-only" data-a="openScreen">스크린 창 열기</button><a class="btn m-only" href="manual.html" target="_blank" rel="noopener">사용 설명서</a></div></div>' +
      '<div class="cats"><button class="cat c1" data-a="enter" data-d="24"><h3>Eve<small>12.24 성탄 전야</small></h3><span class="go">프로그램 ' + X.PROGS['24'].filter(function (p) { return !p.extra; }).length + '개</span></button>' +
      '<button class="cat sage c2" data-a="enter" data-d="25"><h3>Christmas<small>12.25 성탄절</small></h3><span class="go">프로그램 ' + X.PROGS['25'].filter(function (p) { return !p.extra; }).length + '개</span></button>' +
      '<button class="cat c3" data-a="go" data-t="story"><h3>Gift<small>QR선물신청 ' + applyNames() + '명</small></h3><span class="go">신청 · 추첨</span></button></div>' +
      '<div class="sec-h"><h3>프로그램</h3>' + [['all', '전체'], ['24', '24일'], ['25', '25일']].map(function (c) { return '<button class="chip' + (f === c[0] ? ' on' : '') + '" data-a="pgFilter" data-f="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div><div class="phs">';
    ['24', '25'].forEach(function (day) {
      if (f !== 'all' && f !== day) return;
      X.PROGS[day].forEach(function (p) {
        if (p.extra && f === 'all' && day === '25') return; // 예비 프로그램은 한 번만 보인다
        h += '<button class="ph" data-a="enter" data-d="' + day + '" data-p="' + p.id + '"><img src="' + imgUrl(progBg(p, day), true) + '" alt="" loading="lazy"><b>' + e(p.label) + '</b><i>' + (p.extra ? '예비' : day + '일 · ' + X.mmss(p.t)) + '</i></button>';
      });
    });
    return h + '</div>';
  };
  TOOL.bg = function () {
    var pg = curProg();
    return '<div class="box"><label class="lbl" for="bgLine">한 줄 문구 (비우면 기본 문구)</label><input class="inp" id="bgLine" maxlength="40" value="' + e(S.progLine[pkey(pg)] || '') + '" data-c="bgLine" placeholder="예: 잠시 후 선물 증정이 시작됩니다">' +
      '<div class="row" style="margin-top:12px"><button class="btn btn-primary btn-lg" data-a="bgShow">스크린에 띄우기</button><button class="btn" data-a="bgPhotoOnly">사진만</button></div>' +
      '<p class="hint" style="margin-top:10px">아래 「배경 바꾸기」에서 사진을 고르면 바로 바뀝니다.</p></div>';
  };
  /* 선물 추첨 (v0.14.0, 사용자 지시 2026-12-23) — 사연 대신 이름만 신청받아 그 가운데서 뽑는다.
     [QR선물신청] 메뉴와 25일 「QR선물신청」이 똑같이 쓰는 칸. 신청은 S.stories 에 그대로 담는다(이름만 쓴다).
     같은 이름은 한 번으로 친다 · 제외한 신청과 이미 당첨된 이름은 빼고 뽑는다 · 당첨을 무효로 하면 다시 뽑힐 수 있다. */
  function nameKey(n) { return String(n || '').replace(/\s+/g, '').toLowerCase(); }
  function applyWon() { var m = {}; S.wins.forEach(function (w) { if (w.kind === 'apply' && !w.void) m[nameKey(w.who)] = 1; }); return m; }
  function applyUniq() { var seen = {}, out = []; S.stories.forEach(function (s) { var k = nameKey(s.name); if (s.hid || !k || seen[k]) return; seen[k] = 1; out.push(s.name); }); return out; }
  function applyNames() { return applyUniq().length; }
  function applyPool() { var won = applyWon(); return applyUniq().filter(function (n) { return !won[nameKey(n)]; }); } // 뽑을 수 있는 이름
  function applyWinList() { return S.wins.filter(function (w) { return w.kind === 'apply' && !w.void; }).map(function (w) { return w.who; }).reverse(); } // 당첨된 순서대로
  function apSelNames() { // 체크한 이름 가운데 지금 당첨시킬 수 있는 것 (이미 당첨 · 제외된 이름은 뺀다)
    var won = applyWon(), sel = A.apSel || {};
    return applyUniq().filter(function (n) { var k = nameKey(n); return sel[k] && !won[k]; });
  }
  function applyWipe() { // 신청을 모두 비운다. 설문 시트에서 온 응답은 표식(id)을 남겨 두어 자동 가져오기로 되돌아오지 않게 한다 — 새로 들어오는 응답만 받는다
    var skip = S.applySkip || [];
    S.stories.forEach(function (x) { if (/^f/.test(x.id) && skip.indexOf(x.id) < 0) skip.push(x.id); });
    S.applySkip = skip.slice(-4000); S.stories = []; A.apSel = {}; X.save(X.K.inbox, []);
  }
  function applySend(d) { if (!curProg()) d.bg = S.progBg['25:qr'] || 'x_cream'; send('pick', d); paintWins(); paintTool(); paintNav(); paintHead(); }
  function applyBtns() {
    var any = applyNames(), qrFirst = A.tool === 'qr' && !S.stories.length;
    return '<button class="btn btn-lg' + (qrFirst ? ' btn-primary' : '') + '" data-a="stQr">QR코드 보기</button><button class="btn btn-lg' + (qrFirst ? '' : ' btn-primary') + '" data-a="apDraw"' + (any ? '' : ' disabled') + '>랜덤 추첨</button>';
  }
  function applySelBtn() { var n = apSelNames().length; return '<button class="btn btn-sage" data-a="apPickSel"' + (n ? '' : ' disabled') + '>체크한 사람 당첨' + (n ? ' (' + n + '명)' : '') + '</button><span class="hint">이름을 체크한 뒤 누릅니다</span>'; }
  function storyBox(manage) {
    var f = manage ? S.ui.storyFilter : 'all', won = applyWon(), uniq = applyUniq(), pool = applyPool().length, wonN = uniq.filter(function (n) { return won[nameKey(n)]; }).length, seen = {}, dup = {}, sel = A.apSel || {};
    if (!/^(all|left|won|hid)$/.test(f)) f = 'all';
    S.stories.forEach(function (s) { var k = nameKey(s.name); if (s.hid) return; if (seen[k]) dup[s.id] = 1; seen[k] = 1; });
    var h = '<div class="box sv"><div class="row"><h3>선물 추첨</h3><span class="hint">신청 ' + uniq.length + '명 · 남은 사람 ' + pool + '명 · 당첨 ' + wonN + '명' + (newStories() ? ' · 새 신청 ' + newStories() + '건' : '') + '</span></div>' +
      '<div class="row sv-btn">' + applyBtns() + '</div><div class="row sv-sel">' + applySelBtn() + '</div>' +
      '<label class="lbl" for="apPrize">선물 이름 (비워도 됩니다 · 적으면 당첨 화면에 같이 나옵니다)</label><input class="inp" id="apPrize" maxlength="24" data-c="apPrize" value="' + e(S.ui.applyPrize || '') + '" placeholder="예: 커피 쿠폰">' +
      '<p class="hint" style="margin-top:10px"><b>랜덤 추첨</b>은 누를 때마다 신청한 이름 가운데 한 명을 뽑습니다. 연달아 눌러도 한 번 당첨된 이름은 다시 나오지 않습니다. <b>체크한 사람 당첨</b>은 이름을 직접 체크해 당첨자로 정합니다. 같은 이름으로 여러 번 신청해도 한 번으로 치고, 잘못 정했으면 [당첨 기록]에서 「무효」로 바꾸면 됩니다.</p>';
    if (!manage) { // 프로그램 화면 — 이름만 작게
      if (!uniq.length) return h + '<div class="empty">아직 신청한 사람이 없습니다.<br>[QR코드 보기]로 QR을 띄우면 신청한 이름이 여기에 올라옵니다.</div></div>';
      return h + '<div class="items ap-chips">' + uniq.slice(0, 200).map(function (n) { var k = nameKey(n), w = won[k]; return '<button type="button" class="apc' + (w ? ' won' : '') + (!w && sel[k] ? ' on' : '') + '" data-a="apCheck" data-n="' + e(n) + '"' + (w ? ' disabled' : '') + '>' + e(n) + '</button>'; }).join('') + (uniq.length > 200 ? '<span>외 ' + (uniq.length - 200) + '명</span>' : '') + '</div></div>';
    }
    h += '<div class="row sv-f">' + [['all', '전체'], ['left', '남은 사람'], ['won', '당첨'], ['hid', '제외']].map(function (c) { return '<button class="chip' + (f === c[0] ? ' on' : '') + '" data-a="stFilter" data-f="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div>';
    var list = S.stories.filter(function (s) { var w = won[nameKey(s.name)]; return f === 'hid' ? s.hid : !s.hid && (f === 'won' ? w : f === 'left' ? !w : true); });
    if (!list.length) return h + '<div class="empty">' + (S.stories.length ? '이 조건에 맞는 신청이 없습니다.' : '아직 신청한 사람이 없습니다.<br>[QR코드 보기]로 QR을 띄우면 신청한 이름이 여기에 올라옵니다.') + '</div></div>';
    list.forEach(function (s) {
      var w = won[nameKey(s.name)] && !dup[s.id];
      var k = nameKey(s.name), can = !s.hid && !dup[s.id] && !won[k];
      h += '<div class="ap-it' + (w ? ' won' : '') + (s.hid ? ' hid' : '') + (can && sel[k] ? ' on' : '') + '"><input type="checkbox" data-c="apSel" data-n="' + e(s.name) + '"' + (can && sel[k] ? ' checked' : '') + (can ? '' : ' disabled') + ' aria-label="' + e(s.name) + ' 체크"><b>' + e(s.name) + '</b><time>' + X.hhmm(s.at) + '</time>' + (w ? '<span class="tag gold">당첨 ★</span>' : '') + (dup[s.id] ? '<span class="tag">같은 이름 — 한 번으로 침</span>' : '') + (s.isNew ? '<span class="tag new">새 신청</span>' : '') + (s.src === 'manual' ? '<span class="tag">대신 입력</span>' : s.src === 'form' ? '<span class="tag">구글 설문</span>' : '') +
        '<span class="sp"></span><button class="btn btn-sm" data-a="stHide" data-id="' + s.id + '">' + (s.hid ? '되살리기' : '제외') + '</button></div>';
    });
    return h + '</div>';
  }
  TOOL.qr = function () {
    return storyBox(false) + '<div class="box">' + (!S.joinUrl ? '<div class="row" style="margin-bottom:10px">' + stTag() + '</div>' : '') +
      (S.sheetUrl ? '<div class="row" style="margin-bottom:10px"><button class="btn btn-sage" data-a="gFetch">시트에서 지금 가져오기</button><span class="hint" id="gStat"></span></div>' : '') +
      '<p class="hint">QR이 가리키는 곳: ' + e(joinUrl()) + '</p><div class="row" style="margin-top:8px"><button class="btn btn-sm" data-a="go" data-t="story">QR선물신청 · 구글 설문 연결 · 신청자 관리</button></div></div>';
  };

  /* 룰렛 */
  function giftLeft() { return S.lists.gifts.map(function (g) { return { name: g.name, qty: g.qty, left: g.qty - S.wins.filter(function (w) { return w.kind === 'gift' && !w.void && w.prize === g.name; }).length }; }); }
  function giftTodo() { var done = S.wins.filter(function (w) { return w.kind === 'gift' && !w.void; }).map(function (w) { return w.who; }); return S.lists.newcomers.filter(function (n) { return done.indexOf(n) < 0; }); }
  function spread(groups) { // 같은 선물이 붙지 않게 돌아가며 한 개씩
    var out = [], more = true, i = 0;
    while (more) { more = false; groups.forEach(function (g) { if (i < g.left) { out.push(g.name); more = true; } }); i++; }
    return out;
  }
  function wheelInfo() {
    var k = S.ui.wheelKind;
    if (k === 'org' || k === 'dept') {
      var all = S.lists[k === 'org' ? 'orgs' : 'depts'], won = todays(k).map(function (w) { return w.who; });
      return { all: all, won: won, items: S.ui.wheelExcl ? all.filter(function (x) { return won.indexOf(x) < 0; }) : all.slice(), cap: 'ROULETTE', title: k === 'org' ? '기관 룰렛' : '부서 룰렛', sub: '오늘 선물을 받을 ' + (k === 'org' ? '기관' : '부서') + '은?', resLabel: k === 'org' ? '선물을 받을 기관' : '선물을 받을 부서' };
    }
    if (k === 'gift') {
      var who = S.ui.giftWho && giftTodo().indexOf(S.ui.giftWho) >= 0 ? S.ui.giftWho : giftTodo()[0] || '';
      return { all: [], won: [], items: spread(giftLeft()), who: who, cap: 'WELCOME GIFT', title: '초대손님 선물 룰렛', sub: who ? (S.showNewName ? who + ' 님의 선물은?' : '환영합니다! 오늘의 선물은?') : '', resLabel: '환영 선물' };
    }
    var items = X.lines(S.ui.freeItems);
    return { all: items, won: [], items: items, cap: 'ROULETTE', title: S.ui.freeTitle || '자유 룰렛', sub: '', resLabel: '결과' };
  }
  TOOL.wheel = function () {
    var k = S.ui.wheelKind, w = wheelInfo(), h = '<div class="box">';
    if (k === 'gift') {
      var todo = giftTodo();
      h += '<div class="g2"><div><label class="lbl" for="giftWho">선물을 받을 초대손님 (남은 ' + todo.length + '명)</label><select class="sel" id="giftWho" data-c="giftWho">' + (todo.length ? todo.map(function (n) { return '<option' + (n === w.who ? ' selected' : '') + '>' + e(n) + '</option>'; }).join('') : '<option value="">모두 받았습니다</option>') + '</select></div>' +
        '<div><span class="lbl">남은 선물</span><div class="items" style="margin:0">' + giftLeft().map(function (g) { return '<span class="' + (g.left <= 0 ? 'out' : '') + '">' + e(g.name) + ' ' + Math.max(0, g.left) + '/' + g.qty + '</span>'; }).join('') + '</div></div></div><div style="height:10px"></div>';
    } else if (k === 'free') {
      h += '<div class="g2"><div><label class="lbl" for="freeTitle">제목</label><input class="inp" id="freeTitle" data-c="freeTitle" maxlength="20" value="' + e(S.ui.freeTitle) + '"></div><div><label class="lbl" for="freeItems">항목 (한 줄에 하나)</label><textarea class="ta" id="freeItems" data-c="freeItems">' + e(S.ui.freeItems) + '</textarea></div></div>';
    } else {
      h += '<div class="items">' + w.all.map(function (x) { return '<span class="' + (S.ui.wheelExcl && w.won.indexOf(x) >= 0 ? 'out' : '') + '">' + e(x) + '</span>'; }).join('') + '</div>' +
        '<label class="row" style="margin-bottom:12px"><input type="checkbox" data-c="wheelExcl"' + (S.ui.wheelExcl ? ' checked' : '') + '> 이미 당첨된 곳은 원판에서 빼기</label>';
    }
    h += '<div class="big-stat"><div><b>' + w.items.length + '</b><span>원판 칸 수</span></div><div><b>' + (k === 'gift' ? S.wins.filter(function (x) { return x.kind === 'gift' && !x.void; }).length : todays(k).length) + '</b><span>' + (k === 'gift' ? '선물 전달' : '오늘 당첨') + '</span></div></div>' +
      '<div class="row"><button class="btn" data-a="wheelShow">스크린에 띄우기</button><button class="btn btn-primary btn-lg" data-a="wheelSpin">돌리기</button></div></div>';
    return h;
  };

  /* 번호추첨 */
  function ticketPool() {
    var t = S.lists.tickets, used = todays('ticket', true).map(function (w) { return w.no; }), pool = [];
    for (var n = t.from; n <= t.to; n++) if (t.excluded.indexOf(n) < 0 && used.indexOf(n) < 0) pool.push(n);
    return pool;
  }
  function ticketWinners() { return todays('ticket').map(function (w) { return w.no; }).reverse(); }
  function drawData(cur, at, dur) { var t = S.lists.tickets; return { title: '행운번호 추첨', total: S.ui.drawTotal, winners: ticketWinners(), cur: cur, at: at, dur: dur, digits: String(t.to).length, from: t.from, to: t.to }; }
  TOOL.draw = function () {
    var t = S.lists.tickets, pool = ticketPool(), win = ticketWinners();
    return '<div class="box"><div class="big-stat"><div><b>' + win.length + ' / ' + S.ui.drawTotal + '</b><span>당첨</span></div><div><b>' + pool.length + '</b><span>남은 번호</span></div><div><b>' + t.from + '~' + t.to + '</b><span>배부 범위' + (t.excluded.length ? ' (미배부 ' + t.excluded.length + '개 제외)' : '') + '</span></div></div>' +
      '<div class="items">' + (win.length ? win.map(function (n) { return '<span>' + n + '번</span>'; }).join('') : '<span>아직 당첨 번호가 없습니다</span>') + '</div>' +
      '<div class="row" style="margin-bottom:12px"><label class="row">목표 인원 <input class="inp" style="width:74px" type="number" min="1" max="30" data-c="drawTotal" value="' + S.ui.drawTotal + '"></label><label class="row"><input type="checkbox" data-c="drawFast"' + (S.ui.drawFast ? ' checked' : '') + '> 빠르게 (1.5초)</label></div>' +
      '<div class="row"><button class="btn" data-a="drawShow">스크린에 띄우기</button><button class="btn btn-primary btn-lg" data-a="drawGo">추첨</button><button class="btn" data-a="drawRedo"' + (win.length ? '' : ' disabled') + '>부재 — 다시 뽑기</button><span class="sp"></span><button class="btn btn-danger btn-sm" data-a="drawReset">오늘 번호 기록 지우기</button></div>' +
      '<p class="hint" style="margin-top:10px">「다시 뽑기」를 해도 앞 번호는 돌아오지 않습니다.</p></div>' +
      '<div class="box led"><span class="lbl">행운권 번호 — 고치면 바로 반영</span><div class="row"><label class="row">시작 <input class="inp" style="width:84px" type="number" data-c="tkFrom" value="' + t.from + '"></label><label class="row">끝 <input class="inp" style="width:84px" type="number" data-c="tkTo" value="' + t.to + '"></label></div>' +
      '<label class="lbl" for="tkEx" style="margin-top:10px">미배부 번호 (쉼표로)</label><input class="inp" id="tkEx" data-c="tkEx" value="' + e(t.excluded.join(', ')) + '" placeholder="예: 98, 99, 100"><p class="hint">[명단 · 설정]에도 똑같이 저장됩니다.</p></div>';
  };

  /* 사다리 */
  function ladCands(k) { return k === 'leader' ? S.lists.leaders : k === 'special' ? S.lists.newcomers : X.lines(S.ui.ladderFree); }
  function ladTitle(k) { return k === 'leader' ? '부서단장 사다리타기' : k === 'special' ? '초대손님 특별선물' : '사다리타기'; }
  function ladName(L, i) { return L.kind === 'special' && !S.showNewName ? (i + 1) + '번' : L.names[i]; }
  function sendLadder(anim, win) {
    var L = S.ladder, d = { title: L.title, prize: L.prize, names: L.names.map(function (_, i) { return ladName(L, i); }), bottoms: L.bottoms, rungs: L.rungs, shown: L.shown.slice(), anim: anim || null };
    if (win) d.win = win; send('ladder', d);
  }
  TOOL.ladder = function () {
    var k = S.ui.ladderKind, cands = ladCands(k), off = S.ui.ladderSel[k] || [], L = S.ladder && S.ladder.kind === k ? S.ladder : null, on = cands.filter(function (n) { return off.indexOf(n) < 0; });
    var h = '<div class="box">';
    if (k === 'free') h += '<label class="lbl" for="ladFree">참가자 (한 줄에 하나)</label><textarea class="ta" id="ladFree" data-c="ladderFree">' + e(S.ui.ladderFree) + '</textarea>';
    h += '<span class="lbl">참석자만 체크 (' + on.length + '명 선택)</span><div class="ck-list">' + (cands.length ? cands.map(function (n) { return '<label><input type="checkbox" data-c="ladSel" data-n="' + e(n) + '"' + (off.indexOf(n) < 0 ? ' checked' : '') + '>' + e(n) + '</label>'; }).join('') : '<span class="hint">명단이 비어 있습니다.</span>') + '</div>' +
      '<div class="row" style="margin-bottom:12px"><label class="row">당첨 수 <select class="sel" style="width:70px" data-c="ladderWinners">' + [1, 2, 3].map(function (n) { return '<option' + (S.ui.ladderWinners === n ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></label>' +
      '<label class="row" style="flex:1">선물 이름 <input class="inp" style="flex:1" maxlength="14" data-c="ladderPrize" value="' + e(S.ui.ladderPrize) + '"></label></div>' +
      '<div class="row"><button class="btn ' + (L ? '' : 'btn-primary btn-lg') + '" data-a="ladMake">' + (L ? '사다리 새로 만들기' : '사다리 만들기') + '</button></div></div>';
    if (L) {
      var left = L.names.length - L.shown.length;
      h += '<div class="box"><h3>진행 — ' + e(L.title) + ' (' + L.names.length + '명 · 남은 ' + left + '명)</h3><div class="row" style="margin-bottom:10px"><button class="btn" data-a="ladShow">스크린에 띄우기</button><button class="btn btn-primary btn-lg" data-a="ladAll"' + (left ? '' : ' disabled') + '>전체 공개</button></div>' +
        '<span class="lbl">한 명씩 출발</span><div class="row">' + L.names.map(function (n, i) {
          var shown = L.shown.indexOf(i) >= 0, hit = shown && !!L.bottoms[X.ladderPath(L.rungs, i).end];
          return '<button class="btn btn-sm' + (hit ? ' btn-gold' : '') + '" data-a="ladGo" data-i="' + i + '"' + (shown ? ' disabled' : '') + '>' + e(n) + (hit ? ' ★' : '') + '</button>';
        }).join('') + '</div></div>';
    }
    return h;
  };

  /* 제시어 */
  TOOL.word = function () {
    var cur = A.live && A.live.scene === 'word' && !A.live.data.hidden ? A.live.data.word : null;
    return '<div class="box"><div class="row" style="margin-bottom:12px">' + S.lists.words.map(function (w) { return '<button class="chip' + (w === cur ? ' on' : '') + (S.usedWords.indexOf(w) >= 0 && w !== cur ? ' used' : '') + '" data-a="wordShow" data-w="' + e(w) + '">' + e(w) + '</button>'; }).join('') + '</div>' +
      '<div class="row" style="margin-bottom:12px"><input class="inp" id="wordIn" style="flex:1" maxlength="12" placeholder="직접 입력"><button class="btn" data-a="wordCustom">띄우기</button></div>' +
      '<div class="row"><button class="btn btn-primary btn-lg" data-a="wordRandom">랜덤 제시어</button><button class="btn" data-a="wordHide">가리기</button><span class="sp"></span><button class="btn btn-sm" data-a="wordClear">쓴 표시 지우기</button></div>' +
      '<p class="hint" style="margin-top:10px">외모나 인격을 깎아내리는 단어는 넣지 않습니다. 후보는 아래 칸에서 바로 고칩니다.</p></div>';
  };

  /* 신청 (같은 브라우저의 참여 화면에서 온 것) */
  function mergeInbox() {
    var inbox = X.load(X.K.inbox) || []; if (!inbox.length) return;
    var added = 0;
    inbox.forEach(function (m) {
      if (S.stories.some(function (s) { return s.id === m.id; })) return;
      S.stories.unshift({ id: m.id, name: String(m.name || '').slice(0, 20), text: String(m.text || '').slice(0, 300), pub: true, interview: !!m.interview, at: m.at || Date.now(), src: 'qr', isNew: true, pick: false, shown: false, hid: false });
      added++;
    });
    commit();
    X.save(X.K.inbox, (X.load(X.K.inbox) || []).filter(function (m) { return !S.stories.some(function (s) { return s.id === m.id; }); }));
    if (!added) return;
    arrived(added);
  }
  function arrived(n) { // 새 신청이 들어온 뒤 화면 맞추기 — 글을 쓰는 중이면 도구는 다시 그리지 않는다
    toast('새 신청 ' + n + '건이 도착했습니다');
    paintNav(); paintHead();
    var ae = document.activeElement, typing = ae && /^(INPUT|TEXTAREA)$/.test(ae.tagName) && ae.type !== 'checkbox' && X.$('#tool', root).contains(ae);
    if (/^(story|show|qr|home)$/.test(A.tool) && !A.editStory && !typing) paintTool(); // 홈의 「QR선물신청 n명」 카드도 바로 맞춘다
    if (A.live && A.live.scene === 'qr') send('qr', { url: joinUrl(), count: applyNames() });
  }

  /* 구글 설문 — 응답 시트(CSV) 또는 붙여넣은 이름을 신청으로 옮긴다 */
  function yes(v) {
    v = String(v || '').trim(); if (!v) return false;
    if (deny(v)) return false;
    return /^(o|ㅇ|y|yes|예|네|true|1|응)/i.test(v) || /동의|공개|가능|좋/.test(v);
  }
  function deny(v) { return /않|아니|안\s?함|미동의|비동의|거부|^x$|^n$|^no|false|^0$/i.test(String(v || '').trim()); } // 「동의하지 않습니다」처럼 뚜렷하게 거절한 답
  function importRows(rows, src) { // 이름만 있으면 신청 한 건. 머리글이 있으면 「이름」 칸을, 없으면 (시각 다음) 첫 칸을 이름으로 읽는다
    if (!rows.length) return 0;
    var col = { ts: -1, name: -1, text: -1 }, hasHead = false;
    rows[0].forEach(function (h, i) {
      h = String(h).trim();
      if (/타임스탬프|timestamp/i.test(h)) { col.ts = i; hasHead = true; }
      else if (/이름|성함|성명|신청자|name/i.test(h) && col.name < 0 && h.length <= 60) { col.name = i; hasHead = true; }
      else if (/사연|이유|내용/.test(h) && col.text < 0) col.text = i; // 예전 사연 설문의 칸 — 같은 응답을 두 번 넣지 않으려고 읽기만 한다
    });
    if (hasHead && col.name < 0) col.name = col.ts + 1;
    if (!hasHead) { var o = /^\d{4}\s?[.\-\/]/.test(String(rows[0][0]).trim()) ? 1 : 0; col = { ts: o - 1, name: o, text: -1 }; }
    var n = 0;
    rows.slice(hasHead ? 1 : 0).forEach(function (r) {
      var name = String(r[col.name] || '').trim(), text = col.text >= 0 ? String(r[col.text] || '').trim() : ''; if (!name) return;
      var id = 'f' + X.sha256((col.ts >= 0 ? r[col.ts] : '') + '|' + name + '|' + text).slice(0, 16);
      if (S.stories.some(function (x) { return x.id === id; }) || (S.applySkip || []).indexOf(id) >= 0) return; // 이미 있거나, 리셋으로 지운 응답
      S.stories.unshift({ id: id, name: name.slice(0, 20), text: '', pub: true, interview: false, at: Date.now(), src: src, isNew: src === 'form', pick: false, shown: false, hid: false }); n++;
    });
    if (n) commit();
    return n;
  }
  function sheetCsvUrl(u) {
    u = String(u || '').trim(); var m, g = u.match(/[?&#]gid=(\d+)/);
    if ((m = u.match(/docs\.google\.com\/spreadsheets\/d\/e\/([\w-]+)/))) return 'https://docs.google.com/spreadsheets/d/e/' + m[1] + '/pub?output=csv' + (g ? '&gid=' + g[1] : '');
    if ((m = u.match(/docs\.google\.com\/spreadsheets\/d\/([\w-]+)/))) return 'https://docs.google.com/spreadsheets/d/' + m[1] + '/gviz/tq?tqx=out:csv' + (g ? '&gid=' + g[1] : '');
    return u;
  }
  /* 자동 가져오기 간격 — 3초. 한 번 읽는 데 0.5~1.5초가 걸리고, 더 촘촘하면 구글이 요청을 막을 수 있어 이 값이 가장 짧다.
     읽지 못하면 15초 쉬었다 다시 읽는다. 앞 요청이 끝나기 전에는 새로 보내지 않는다. */
  var SHEET_MS = 3000, SHEET_RETRY = 15000, SHEET_TIMEOUT = 8000;
  function sheetStat() {
    var el = X.$('#gStat', root); if (!el) return;
    el.textContent = A.sheetErr ? '읽지 못함: ' + A.sheetErr : A.sheetOk ? '마지막 확인 ' + X.hms(A.sheetOk) + ' · 시트 응답 ' + A.sheetRows + '건' + (S.sheetAuto ? ' · ' + SHEET_MS / 1000 + '초마다 확인 중' : '') : '';
    el.style.color = A.sheetErr ? 'var(--red)' : '';
  }
  function sheetFetch(manual) {
    if (!S.sheetUrl) { if (manual) toast('응답 시트 주소를 적고 [주소 저장]을 먼저 눌러 주세요.', true); return; }
    if (A.fetching) return;
    A.lastFetch = Date.now(); A.fetching = true;
    var ac = window.AbortController ? new AbortController() : null, to = ac && setTimeout(function () { ac.abort(); }, SHEET_TIMEOUT);
    fetch(sheetCsvUrl(S.sheetUrl), { cache: 'no-store', signal: ac ? ac.signal : undefined }).then(function (r) { if (!r.ok) throw new Error('응답 ' + r.status); return r.text(); }).then(function (t) {
      if (/^\s*<(!doctype|html)/i.test(t)) throw new Error('시트가 공유되어 있지 않습니다');
      var rows = X.parseTable(t, ','), n = importRows(rows, 'form');
      clearTimeout(to); A.fetching = false; A.sheetErr = ''; A.sheetOk = Date.now(); A.sheetRows = Math.max(0, rows.length - 1); sheetStat();
      if (n) arrived(n); else if (manual) toast('새 응답이 없습니다');
    }).catch(function (err) {
      clearTimeout(to); A.fetching = false;
      A.sheetErr = err.name === 'AbortError' ? '응답이 늦음 (인터넷 확인)' : /Failed to fetch|NetworkError/i.test(err.message) ? '연결 실패 (인터넷 · 공유 설정 확인)' : /429/.test(err.message) ? '구글이 잠시 막음 — 15초 뒤 다시 읽습니다' : err.message; sheetStat();
      if (manual) toast('시트를 읽지 못했습니다. 공유 설정을 확인하거나 「여러 건 붙여넣기」를 써 주세요.', true);
    });
  }
  TOOL.story = function () {
    return (S.joinUrl ? '' : '<div class="notice">아직 <b>구글 설문 주소</b>가 없습니다. 지금 QR은 이 PC 안에서만 신청되고 회중 휴대전화에서는 신청되지 않습니다. 아래 「설문 주소」에 설문 링크를 넣고 [주소 저장]을 누르면 QR이 설문으로 바로 연결됩니다.</div>') +
      '<div class="box"><div class="row">' + stTag() + '</div>' +
      '<p class="hint" style="margin-top:8px">QR이 가리키는 곳: ' + e(joinUrl()) + (!S.joinUrl ? '' : ' — QR을 찍으면 설문이 바로 열립니다. 설문을 닫는 날짜는 구글 설문의 [게시] 설정에서 정합니다 (위 접수 열기/닫기는 앱 안 참여 화면에만 적용).') + '</p></div>' + storyBox(true) +
      '<div class="box"><h3>구글 설문 연결</h3><div class="g2"><div><label class="lbl" for="gForm">설문 주소 (QR이 가리킬 곳)</label><input class="inp" id="gForm" value="' + e(S.joinUrl) + '" placeholder="https://forms.gle/…"></div>' +
      '<div><label class="lbl" for="gSheet">응답 시트 주소 (자동으로 가져올 때만)</label><input class="inp" id="gSheet" value="' + e(S.sheetUrl) + '" placeholder="https://docs.google.com/spreadsheets/d/…"></div></div>' +
      '<div class="row" style="margin-top:10px"><button class="btn" data-a="gSave">주소 저장</button><button class="btn btn-sage" data-a="gFetch">시트에서 지금 가져오기</button><label class="row"><input type="checkbox" data-c="sheetAuto"' + (S.sheetAuto ? ' checked' : '') + '> ' + SHEET_MS / 1000 + '초마다 자동으로 가져오기</label><span class="sp"></span><span class="hint" id="gStat"></span></div>' +
      '<p class="hint" style="margin-top:8px">설문 문항은 <b>이름</b> 하나면 됩니다. 자동 가져오기는 <b>' + SHEET_MS / 1000 + '초 간격</b>이 가장 짧은 값입니다 (설문을 보낸 뒤 여기 뜨기까지 몇 초). 응답 시트를 「링크가 있는 모든 사용자 · 뷰어」로 공유해야 동작하고, 시트 주소창의 주소를 그대로 넣어야 합니다 — 「웹에 게시」 주소는 구글이 5분쯤마다만 갱신합니다. 이 관리자 창이 화면에 보이는 동안 가져옵니다.</p></div>' +
      '<div class="box"><h3>대신 입력 (현장 · 구두 신청)</h3><div class="row"><input class="inp" id="stName" maxlength="20" placeholder="이름" style="flex:1;min-width:160px"><button class="btn" data-a="stAdd">신청 추가</button></div>' +
      '<details style="margin-top:14px"><summary class="hint" style="cursor:pointer">이름 여러 개 붙여넣기</summary><p class="hint" style="margin:8px 0">한 줄에 한 명씩 적거나, 구글 응답 시트에서 줄을 골라 복사해 그대로 붙여넣습니다 (머리글 줄까지 같이 복사하면 「이름」 칸을 정확히 읽습니다). 이미 들어온 신청은 다시 들어가지 않습니다.</p><textarea class="ta" id="stBulk"></textarea><div class="row" style="margin-top:8px"><button class="btn" data-a="stBulk">붙여넣은 이름 추가</button></div></details>' +
      '<div class="row" style="margin-top:14px;padding-top:12px;border-top:1px solid var(--border)"><span class="hint">리허설 뒤에 신청 명단을 비울 때 (25일 「QR선물신청」의 리셋도 같은 일을 합니다)</span><span class="sp"></span>' +
      ((S.applySkip || []).length ? '<button class="btn btn-sm" data-a="apUnskip">지운 설문 응답 다시 받기 (' + S.applySkip.length + '건)</button>' : '') + '<button class="btn btn-sm btn-danger" data-a="apClear">신청 모두 지우기</button></div></div>';
  };

  /* 퀴즈 */
  function quizText() { return S.quiz.map(function (q) { return q.q + ' | ' + q.choices.join(' / ') + ' | ' + (q.answer + 1); }).join('\n'); }
  function quizSend(i, extra) {
    var q = S.quiz[i]; if (!q) return;
    S.ui.quizIdx = i; commit();
    var d = { no: i + 1, total: S.quiz.length, q: q.q, choices: q.choices, answer: q.answer, reveal: false, endAt: 0 };
    if (extra) Object.keys(extra).forEach(function (k) { d[k] = extra[k]; });
    send('quiz', d); paintTool();
  }
  TOOL.quiz = function () {
    var cur = A.live && A.live.scene === 'quiz' ? A.live.data.no - 1 : -1, h = '<div class="box">';
    if (!S.quiz.length) h += '<div class="empty">문제가 없습니다. 아래에서 문제를 입력해 주세요.</div>';
    S.quiz.forEach(function (q, i) {
      h += '<div class="qz-row' + (i === cur ? ' cur' : '') + '"><b>' + (i + 1) + '</b><span class="q">' + e(q.q) + '<br><span class="hint">정답: ' + e(q.choices[q.answer]) + '</span></span><button class="btn btn-sm" data-a="qzShow" data-i="' + i + '">띄우기</button></div>';
    });
    h += '<div class="row" style="margin-top:14px"><button class="btn" data-a="qzTimer"' + (cur < 0 ? ' disabled' : '') + '>초읽기 10초</button><button class="btn btn-primary btn-lg" data-a="qzReveal"' + (cur < 0 ? ' disabled' : '') + '>정답 공개</button><button class="btn" data-a="qzNext">' + (cur < 0 ? '1번 문제 띄우기' : '다음 문제') + '</button></div></div>' +
      '<div class="box"><h3>문제 고치기</h3><p class="hint" style="margin-bottom:8px">한 줄에 한 문제: 문제 | 보기1 / 보기2 / 보기3 / 보기4 | 정답 번호 &nbsp;(OX는 보기를 O / X 로)</p><textarea class="ta" id="qzTa" style="min-height:170px">' + e(quizText()) + '</textarea><div class="row" style="margin-top:8px"><button class="btn" data-a="qzSave">문제 저장</button></div></div>';
    return h;
  };

  /* 선물상자 */
  function boxData(last) { var B = S.box, op = {}; B.opened.forEach(function (i) { op[i] = B.items[i]; }); return { n: B.n, title: '선물상자를 골라 주세요', opened: op, last: last || null }; }
  TOOL.box = function () {
    var B = S.box, h = '<div class="box"><div class="g2"><div><label class="lbl" for="boxCount">상자 수 (6~20)</label><input class="inp" id="boxCount" type="number" min="6" max="20" data-c="boxCount" value="' + S.ui.boxCount + '"><label class="lbl" for="boxBlank" style="margin-top:10px">빈 상자 문구</label><input class="inp" id="boxBlank" maxlength="12" data-c="boxBlank" value="' + e(S.ui.boxBlank) + '"></div>' +
      '<div><label class="lbl" for="boxItems">내용물 (한 줄에 하나 · 선물명*수량)</label><textarea class="ta" id="boxItems" data-c="boxItems">' + e(S.ui.boxItems) + '</textarea></div></div><div class="row" style="margin-top:10px"><button class="btn ' + (B ? '' : 'btn-primary btn-lg') + '" data-a="boxNew">' + (B ? '새 판 만들기' : '판 만들기') + '</button></div></div>';
    if (B) {
      h += '<div class="box"><h3>진행 — 열린 상자 ' + B.opened.length + ' / ' + B.n + '</h3><div class="row"><button class="btn" data-a="boxShow">스크린에 띄우기</button></div><div class="bx-grid">';
      for (var i = 0; i < B.n; i++) { var op = B.opened.indexOf(i) >= 0; h += '<button class="' + (op ? 'op' : '') + '" data-a="boxOpen" data-i="' + i + '"' + (op ? ' disabled' : '') + '>' + (op ? (i + 1) + '번<br>' + e(B.items[i].t) : (i + 1)) + '</button>'; }
      h += '</div></div>';
    }
    return h;
  };

  /* 명단 · 설정 */
  TOOL.lists = function () {
    var L = S.lists, t = L.tickets;
    function ta(id, label, arr, hint) { return '<div><label class="lbl" for="' + id + '">' + label + ' (' + arr.length + ')</label><textarea class="ta" id="' + id + '" style="min-height:150px">' + e(arr.join('\n')) + '</textarea>' + (hint ? '<p class="hint">' + hint + '</p>' : '') + '</div>'; }
    var prev = X.load(CLOUD_PREV);
    return (S.sample ? '<div class="notice">지금은 <b>예시 명단</b>입니다. 실제 명단으로 바꾼 뒤 [명단 저장]을 눌러 주세요.</div>' : '') +
      '<div class="box cloud"><h3>인터넷 저장소</h3><p><span class="cloudTxt"></span></p><p class="hint">여기서 고친 명단 · 선물 · 설정 · 추첨 신청 · 당첨 기록은 인터넷 저장소에 올라가, 이 관리자 주소를 여는 <b>모든 PC</b>에 똑같이 나옵니다(5초 안). 날짜 선택 · 진행 시계 · 스크린 화면은 PC마다 따로입니다. 두 PC에서 같은 때 고치면 먼저 저장한 쪽이 남으니, 행사 중에는 방송실 PC 한 대에서만 눌러 주세요. 행사가 끝나면 아래 [전체 초기화]로 저장소의 내용도 함께 지워집니다.</p>' +
      (prev && prev.state ? '<div class="row" style="margin-top:8px"><button class="btn btn-sm" data-a="cloudPrev">이 PC의 이전 내용 되살리기 (' + X.hhmm(prev.at) + ' 저장)</button><span class="hint">저장소 내용을 받아오기 전에 이 PC에 있던 내용입니다.</span></div>' : '') + '</div>' +
      '<div class="box"><h3>24일 — 기관 · 부서 · 행운권</h3><div class="g2">' + ta('lsOrgs', '기관', L.orgs) + ta('lsDepts', '부서', L.depts) + '</div>' +
      '<div class="g3" style="margin-top:10px"><div><label class="lbl" for="lsFrom">행운권 시작 번호</label><input class="inp" id="lsFrom" type="number" value="' + t.from + '"></div><div><label class="lbl" for="lsTo">끝 번호</label><input class="inp" id="lsTo" type="number" value="' + t.to + '"></div><div><label class="lbl" for="lsEx">미배부 번호 (쉼표로)</label><input class="inp" id="lsEx" value="' + e(t.excluded.join(', ')) + '" placeholder="예: 98, 99, 100"></div></div></div>' +
      '<div class="box"><h3>25일 — 부서단장 · 초대손님 · 선물 · 제시어</h3><div class="g2">' + ta('lsLeaders', '부서단장', L.leaders) + ta('lsNew', '초대손님', L.newcomers) + ta('lsGifts', '초대손님 선물', L.gifts.map(function (g) { return g.name + '*' + g.qty; }), '선물명*수량') + ta('lsWords', '제시어 후보', L.words) + '</div>' +
      '<label class="row" style="margin-top:10px"><input type="checkbox" id="lsShowNew"' + (S.showNewName ? ' checked' : '') + '> 초대손님 이름을 스크린에 표시</label></div>' +
      '<div class="box"><h3>참여 주소 (QR이 가리키는 곳)</h3><input class="inp" id="lsJoin" value="' + e(S.joinUrl) + '" placeholder="' + e(appUrl('join.html')) + '"><p class="hint">비워 두면 지금 주소를 씁니다. 공개 주소에 올린 뒤에는 그 주소를 적어 주세요.</p>' +
      '<div class="row" style="margin-top:12px"><button class="btn btn-primary btn-lg" data-a="lsSave">명단 저장</button></div></div>' +
      '<div class="box"><h3>백업 · 초기화</h3><div class="row"><button class="btn" data-a="bkExport">백업 파일 내려받기</button><label class="btn">백업 불러오기<input type="file" accept=".json,application/json" data-c="bkImport" hidden></label><span class="sp"></span><button class="btn btn-danger" data-a="resetAll">전체 초기화</button></div></div>';
  };

  /* 당첨 기록 */
  TOOL.wins = function () {
    if (!S.wins.length) return '<div class="empty">아직 당첨 기록이 없습니다.</div>';
    return '<div class="box"><div class="row" style="margin-bottom:10px"><button class="btn" data-a="winCopy">전체 복사 (엑셀에 붙여넣기용)</button><span class="sp"></span><span class="hint">무효로 바꿔도 행운번호는 다시 나오지 않습니다.</span></div><table class="tbl"><tr><th>시각</th><th>날</th><th>종류</th><th>당첨</th><th>선물</th><th></th></tr>' +
      S.wins.map(function (w) { return '<tr class="' + (w.void ? 'void' : '') + '"><td>' + X.hhmm(w.at) + '</td><td>' + w.day + '일</td><td>' + e(X.KIND[w.kind] || w.kind) + '</td><td><b>' + e(w.who) + '</b></td><td>' + e(w.prize) + '</td><td><button class="btn btn-sm" data-a="winVoid" data-id="' + w.id + '">' + (w.void ? '되살리기' : '무효') + '</button></td></tr>'; }).join('') + '</table></div>';
  };

  /* ── 누르기 ── */
  var ACT = {
    go: function (t) { // 대시보드 쪽 이동 (24일 · 25일은 프로그램 화면으로)
      var to = t.dataset.t;
      if (to === 'd24' || to === 'd25') return ACT.enter({ dataset: { d: to.slice(1) } });
      if (/^(story|show|qr)$/.test(A.tool) && to !== 'story') { S.stories.forEach(function (s) { s.isNew = false; }); commit(); }
      A.page = to;
      if (A.view !== 'dash') return renderDash();
      A.tool = to; A.editStory = null; paintNav(); paintHead(); paintTool(); X.$('.mn', root).scrollTop = 0;
    },
    enter: function (t) { // 날짜(와 프로그램)로 들어가기
      S.day = String(t.dataset.d); A.prog = t.dataset.p || 'open';
      A.view = 'stage'; applyProg(curProg()); commit(); renderStage(); initScene(curProg());
    },
    prog: function (t) {
      if (/^(show|qr)$/.test(A.tool)) S.stories.forEach(function (s) { s.isNew = false; });
      A.prog = t.dataset.p; applyProg(curProg()); commit(); paintNav(); paintTool(); initScene(curProg());
    },
    back: function () { A.page = 'home'; renderDash(); },
    progReset: function () { // 이 프로그램만 처음 상태로 — 기록이 있을 때만 한 번 묻는다
      var pg = curProg(), day = S.day, kinds = { org: ['org'], dept: ['dept'], draw: ['ticket'], leader: ['leader'], special: ['special'], gift: ['gift'], box: ['box'], qr: ['apply'] }[pg.id] || [];
      function mine(w) { return kinds.indexOf(w.kind) >= 0 && (pg.id === 'gift' || pg.id === 'qr' || w.day === day); }
      var n = S.wins.filter(mine).length, m = pg.id === 'qr' ? S.stories.length : 0;
      function go() {
        S.wins = S.wins.filter(function (w) { return !mine(w); });
        if (pg.id === 'qr') applyWipe(); // 신청 명단 · 새 신청 알림까지 지운다 (사용자 지시 2026-12-24)
        if (pg.tool === 'ladder' && S.ladder && S.ladder.kind === pg.arg) S.ladder = null;
        if (pg.tool === 'word') S.usedWords = [];
        if (pg.tool === 'box') S.box = null;
        if (pg.tool === 'bg') delete S.progLine[pkey(pg)];
        if (pg.id === 'gift') S.ui.giftWho = '';
        A.busyUntil = 0; A.editStory = null; commit();
        initScene(pg, true); paintNav(); paintTool(); paintWins();
        toast(pg.label + ' — 처음 상태로 되돌렸습니다');
      }
      if (m) confirmDlg(pg.label + ' 리셋', '신청 ' + m + '건' + (n ? '과 당첨 기록 ' + n + '건' : '') + '이 지워지고 「지금까지 0명 신청」으로 돌아갑니다. 설문 시트에 이미 있는 응답은 자동으로는 다시 들어오지 않고, 이제부터 들어오는 응답만 받습니다.\n지운 명단을 다시 불러오려면 [시트에서 지금 가져오기]를 누르면 됩니다.', '리셋', go, true);
      else if (n) confirmDlg(pg.label + ' 리셋', '이 프로그램의 당첨 기록 ' + n + '건이 지워지고 처음 상태로 돌아갑니다. 되돌릴 수 없습니다.', '리셋', go, true); else go();
    },
    panel: function () { S.ui.panelOff = !S.ui.panelOff; commit(); X.$('#stg', root).classList.toggle('nopanel', S.ui.panelOff); fit(); },
    pgFilter: function (t) { A.pgFilter = t.dataset.f; paintTool(); },
    progBg: function (t) {
      var pg = curProg(), img = t.dataset.img; S.progBg[pkey(pg)] = img; commit(); A.bgOpen = true;
      if (A.live && A.live.prog === pg.id) { var d = JSON.parse(JSON.stringify(A.live.data)); if (A.live.scene === 'bg') d.img = img; else d.bg = img; send(A.live.scene, d); }
      paintNav(); paintTool();
    },
    bgShow: function () { var pg = curProg(); send('bg', { variant: pg.arg, line: S.progLine[pkey(pg)] || '' }); },
    bgPhotoOnly: function () { var pg = curProg(); send('bg', { variant: 'photo', line: S.progLine[pkey(pg)] || '' }); },
    openScreen: function () {
      if (winAlive()) { delegateFs(); try { A.win.focus(); } catch (err) {} return toast('스크린 창이 이미 열려 있습니다'); }
      if (screenOpen()) return toast('스크린 창이 이미 열려 있습니다 — 누르는 대로 그 창이 바뀝니다');
      openScreenWin();
    },
    closeWin: function () { var d = JSON.parse(JSON.stringify(A.live.data)); delete d.win; send(A.live.scene, d); },
    tToggle: function () {
      if (S.timer.running) { S.timer.acc = elapsed(); S.timer.running = false; } else { S.timer.running = true; S.timer.startedAt = Date.now(); }
      commit(); tick(); paintNav();
    },
    tReset: function () { confirmDlg('진행 시계를 처음으로 돌릴까요?', '경과 시간이 00:00이 됩니다.', '처음으로', function () { S.timer = { startedAt: 0, acc: 0, running: false }; commit(); tick(); paintNav(); }); },

    wheelKind: function (t) { S.ui.wheelKind = t.dataset.k; commit(); paintTool(); },
    wheelShow: function () { var w = wheelInfo(); if (!w.items.length) return toast('원판에 올릴 항목이 없습니다.', true); send('wheel', { cap: w.cap, title: w.title, sub: w.sub, items: w.items, result: null }); },
    wheelSpin: function () {
      if (busy()) return;
      var k = S.ui.wheelKind, w = wheelInfo(), items = w.items;
      if (k === 'gift') { if (!items.length) return toast('남은 선물이 없습니다.', true); if (!w.who) return toast('선물을 받을 초대손님이 없습니다. [명단 · 설정]에서 확인해 주세요.', true); }
      else if (items.length < 2) return toast('명단이 2개 이상 있어야 돌릴 수 있습니다. [명단 · 설정]에서 입력해 주세요.', true);
      var idx = X.rnd(items.length), now = Date.now(), dur = 6000, win;
      if (k === 'gift') { addWin('gift', w.who, items[idx]); win = { title: '축하합니다!', name: items[idx], sub: S.showNewName ? w.who + ' 님의 환영 선물' : '주성령교회에 오신 것을 환영합니다' }; S.ui.giftWho = ''; }
      else { addWin(k, items[idx], ''); win = { title: '축하합니다!', name: items[idx], sub: k === 'free' ? '' : '선물의 주인공입니다' }; }
      win.at = now + dur + 600; A.busyUntil = now + dur;
      send('wheel', { cap: w.cap, title: w.title, sub: w.sub, items: items, result: idx, off: (X.rnd(61) - 30) / 100, spinAt: now, dur: dur, resLabel: w.resLabel, win: win });
      paintWins(); paintTool();
    },

    drawShow: function () { send('draw', drawData(null, 0, 0)); },
    drawGo: function () {
      if (busy()) return;
      var pool = ticketPool(); if (!pool.length) return toast('남은 번호가 없습니다.', true);
      var n = pool[X.rnd(pool.length)], now = Date.now(), dur = S.ui.drawFast ? 1500 : 3000;
      addWin('ticket', n + '번', '', { no: n }); A.busyUntil = now + dur;
      send('draw', drawData(n, now, dur)); paintWins(); paintTool();
    },
    drawRedo: function () {
      if (busy()) return;
      var last = todays('ticket')[0]; if (!last) return;
      last.void = true; commit(); toast(last.who + ' 무효 — 다시 뽑습니다'); ACT.drawGo();
    },
    drawReset: function () { confirmDlg('오늘 행운번호 기록을 지울까요?', S.day + '일의 번호 추첨 기록 ' + todays('ticket', true).length + '건이 지워지고, 모든 번호가 다시 나올 수 있게 됩니다. 되돌릴 수 없습니다.', '지우기', function () { S.wins = S.wins.filter(function (w) { return !(w.kind === 'ticket' && w.day === S.day); }); commit(); paintWins(); paintTool(); ACT.drawShow(); }, true); },

    ladKind: function (t) { S.ui.ladderKind = t.dataset.k; commit(); paintTool(); },
    ladMake: function () {
      var k = S.ui.ladderKind, off = S.ui.ladderSel[k] || [], names = ladCands(k).filter(function (n) { return off.indexOf(n) < 0; }), n = names.length;
      if (n < 2 || n > 16) return toast('2~16명만 올릴 수 있습니다. 17명 이상이면 룰렛을 써 주세요.', true);
      function make() {
        var cnt = Math.min(S.ui.ladderWinners, n - 1), prize = S.ui.ladderPrize.trim() || '당첨', bottoms = new Array(n).fill('');
        X.shuffle(names.map(function (_, i) { return i; })).slice(0, cnt).forEach(function (i) { bottoms[i] = prize; });
        S.ladder = { kind: k, title: ladTitle(k), prize: prize, names: X.shuffle(names), bottoms: bottoms, rungs: X.ladderMake(n), shown: [] };
        commit(); sendLadder(); paintTool();
      }
      if (S.ladder && S.ladder.shown.length && S.ladder.shown.length < S.ladder.names.length) confirmDlg('진행 중인 사다리가 있습니다', '새로 만들면 지금 사다리는 사라집니다. 이미 나온 당첨 기록은 남습니다.', '새로 만들기', make); else make();
    },
    ladShow: function () { sendLadder(); },
    ladGo: function (t) {
      if (busy()) return;
      var L = S.ladder, i = +t.dataset.i; if (L.shown.indexOf(i) >= 0) return;
      var hit = !!L.bottoms[X.ladderPath(L.rungs, i).end], now = Date.now(), dur = 3200;
      L.shown.push(i); if (hit) addWin(L.kind === 'free' ? 'ladder' : L.kind, L.names[i], L.prize); else commit();
      A.busyUntil = now + dur;
      sendLadder({ who: [i], at: now, dur: dur }, hit ? { title: '축하합니다!', name: ladName(L, i), sub: L.prize, at: now + dur + 500 } : null);
      setTimeout(function () { if (A.tool === 'ladder') paintTool(); paintWins(); }, dur);
    },
    ladAll: function () {
      if (busy()) return;
      var L = S.ladder, rest = L.names.map(function (_, i) { return i; }).filter(function (i) { return L.shown.indexOf(i) < 0; }); if (!rest.length) return;
      var now = Date.now(), dur = 5200;
      rest.forEach(function (i) { L.shown.push(i); if (L.bottoms[X.ladderPath(L.rungs, i).end]) addWin(L.kind === 'free' ? 'ladder' : L.kind, L.names[i], L.prize); });
      commit();
      var winners = L.names.map(function (_, i) { return i; }).filter(function (i) { return !!L.bottoms[X.ladderPath(L.rungs, i).end]; }).map(function (i) { return ladName(L, i); });
      A.busyUntil = now + dur;
      sendLadder({ who: rest, at: now, dur: dur }, { title: '축하합니다!', name: winners.join(' · '), sub: L.prize, at: now + dur + 700 });
      setTimeout(function () { if (A.tool === 'ladder') paintTool(); paintWins(); }, dur);
    },

    wordShow: function (t) { showWord(t.dataset.w); },
    wordCustom: function () { var v = X.$('#wordIn', root).value.trim(); if (!v) return toast('제시어를 입력해 주세요.', true); showWord(v); },
    wordRandom: function () {
      var cur = A.live && A.live.scene === 'word' ? A.live.data.word : '', pool = S.lists.words.filter(function (w) { return S.usedWords.indexOf(w) < 0 && w !== cur; });
      if (!pool.length) return toast('남은 제시어가 없습니다. [쓴 표시 지우기]를 눌러 주세요.', true);
      showWord(pool[X.rnd(pool.length)]);
    },
    wordHide: function () { send('word', { word: '', hidden: true }); paintTool(); },
    wordClear: function () { S.usedWords = []; commit(); paintTool(); },

    stOpen: function () { S.storyOpen = !S.storyOpen; commit(); republish(); paintTool(); toast(S.storyOpen ? '신청 접수를 열었습니다 (' + X.STORY_UNTIL_TXT + '까지)' : '신청 접수를 닫았습니다'); },
    stQr: function () { try { X.qr.make(joinUrl()); } catch (err) { return toast(err.message, true); } send('qr', { url: joinUrl(), count: applyNames() }); if (!S.joinUrl) toast(stOn() ? 'QR을 띄웠습니다. 구글 설문 주소가 없어 이 QR은 이 PC에서만 신청됩니다 — [QR선물신청]에 설문 주소를 넣어 주세요.' : 'QR을 띄웠습니다. 접수는 닫혀 있습니다.', true); },
    stFilter: function (t) { S.ui.storyFilter = t.dataset.f; commit(); paintTool(); },
    apDraw: function () { // 결과를 먼저 정해 기록하고, 스크린은 그 결과로 가는 연출만 한다. 연달아 눌러도 된다 — 앞사람은 이미 기록됐다
      var pool = applyPool();
      if (!pool.length) { // 신청한 사람이 모두 당첨됐다 → 처음부터 다시 뽑을지 묻는다 (신청 명단은 그대로)
        var all = applyNames(); if (!all) return toast('아직 신청한 사람이 없습니다.', true);
        return confirmDlg('모두 당첨됐습니다', '신청한 ' + all + '명이 모두 당첨됐습니다. 선물 추첨의 당첨 기록을 지우고 처음부터 다시 뽑을까요? 신청 명단은 그대로 둡니다.', '다시 뽑기', function () {
          S.wins = S.wins.filter(function (w) { return w.kind !== 'apply'; }); commit(); paintWins(); ACT.apDraw();
        });
      }
      var pz = X.$('#apPrize', root); if (pz) S.ui.applyPrize = pz.value.trim().slice(0, 24);
      var idx = X.rnd(pool.length), who = pool[idx], total = applyNames(), prize = S.ui.applyPrize || '', now = Date.now(), dur = pool.length > 1 ? 3500 : 1200, prev = applyWinList();
      var roll = X.shuffle(pool.filter(function (n, i) { return i !== idx; })).slice(0, 30);
      S.stories.forEach(function (x) { x.isNew = false; });
      if (A.apSel) delete A.apSel[nameKey(who)];
      addWin('apply', who, prize);
      A.busyUntil = now + dur;
      applySend({ names: roll, result: who, results: [who], prev: prev, total: total, no: prev.length + 1, prize: prize, at: now, dur: dur, win: { title: '축하합니다!', name: who, sub: prize ? prize + '의 주인공입니다' : '선물의 주인공입니다', at: now + dur + 900 } });
    },
    apPickSel: function () { // 체크한 사람을 당첨자로 정한다
      var names = apSelNames(); if (!names.length) return toast('당첨시킬 이름을 먼저 체크해 주세요.', true);
      var pz = X.$('#apPrize', root); if (pz) S.ui.applyPrize = pz.value.trim().slice(0, 24);
      var total = applyNames(), prize = S.ui.applyPrize || '', now = Date.now(), dur = 900, prev = applyWinList(), label = names.join(' · ');
      S.stories.forEach(function (x) { x.isNew = false; });
      names.forEach(function (n) { addWin('apply', n, prize); });
      A.apSel = {}; A.busyUntil = now + dur;
      var d = { names: names, result: label, results: names, prev: prev, total: total, no: prev.length + names.length, prize: prize, at: now, dur: dur };
      if (label.length <= 14) d.win = { title: '축하합니다!', name: label, sub: prize ? prize + '의 주인공입니다' : '선물의 주인공입니다', at: now + dur + 900 }; // 이름이 길면 축하 창 없이 명단 화면만
      applySend(d);
    },
    apCheck: function (t) { // 프로그램 화면의 이름을 눌러 체크 — 다시 그리지 않고 표시만 바꾼다
      var k = nameKey(t.dataset.n); A.apSel = A.apSel || {};
      if (A.apSel[k]) delete A.apSel[k]; else A.apSel[k] = 1;
      t.classList.toggle('on', !!A.apSel[k]);
      var b = X.$('#tool .sv-sel', root); if (b) b.innerHTML = applySelBtn();
    },
    apClear: function () {
      if (!S.stories.length) return toast('지울 신청이 없습니다.');
      confirmDlg('신청 모두 지우기', '신청 ' + S.stories.length + '건이 모두 지워집니다. 당첨 기록은 그대로 남습니다. 설문 시트에 이미 있는 응답은 자동으로는 다시 들어오지 않고, 이제부터 들어오는 응답만 받습니다.\n지운 명단을 다시 불러오려면 [시트에서 지금 가져오기]를 누르면 됩니다.', '모두 지우기', function () {
        applyWipe(); commit(); paintTool(); paintNav(); paintHead(); if (A.live && A.live.scene === 'qr') send('qr', { url: joinUrl(), count: applyNames() }); toast('신청을 모두 지웠습니다');
      }, true);
    },
    apUnskip: function () { // 리셋으로 지운 설문 응답을 다시 받는다 (실수로 지웠을 때)
      var n = (S.applySkip || []).length; if (!n) return toast('다시 받을 응답이 없습니다.');
      confirmDlg('지운 설문 응답 다시 받기', '리셋이나 [신청 모두 지우기]로 지운 설문 응답 ' + n + '건을 다시 받습니다. 설문 시트에 남아 있는 응답이 신청 명단에 다시 들어옵니다.', '다시 받기', function () {
        S.applySkip = []; commit(); paintTool();
        if (S.sheetUrl) sheetFetch(true); else toast('응답 시트 주소가 없어 자동으로는 들어오지 않습니다. 시트에서 복사해 붙여넣어 주세요.', true);
      });
    },
    stHide: function (t) { var s = story(t.dataset.id); s.hid = !s.hid; s.isNew = false; commit(); paintTool(); paintNav(); paintHead(); },
    stAdd: function () {
      var name = X.$('#stName', root).value.trim();
      if (!name) return toast('이름을 적어 주세요.', true);
      S.stories.unshift({ id: X.uid(), name: name.slice(0, 20), text: '', pub: true, interview: false, at: Date.now(), src: 'manual', isNew: false, pick: false, shown: false, hid: false });
      commit(); paintTool(); toast(name + ' 님을 추가했습니다'); var el = X.$('#stName', root); if (el) el.focus();
    },
    stBulk: function () {
      var raw = X.$('#stBulk', root).value, rows = raw.indexOf('\t') >= 0 ? X.parseTable(raw, '\t') : X.lines(raw).map(function (r) { return [r]; });
      var n = importRows(rows, 'manual');
      if (!n) return toast('새로 추가할 이름이 없습니다. (이미 들어왔거나 비어 있습니다)', true);
      paintTool(); toast(n + '명을 추가했습니다');
    },
    gSave: function () {
      var f = X.$('#gForm', root).value.trim(), sh = X.$('#gSheet', root).value.trim();
      if (f && !/^https?:\/\//i.test(f)) return toast('설문 주소는 https:// 로 시작해야 합니다.', true);
      if (sh && !/^https?:\/\//i.test(sh)) return toast('시트 주소는 https:// 로 시작해야 합니다.', true);
      try { X.qr.make(f || appUrl('join.html')); } catch (err) { return toast(err.message + ' — 설문의 「보내기 › 링크 › URL 단축」 주소를 써 주세요.', true); }
      if (sh && sh !== S.sheetUrl) S.sheetAuto = true; // 시트 주소를 새로 넣으면 자동 가져오기를 바로 켠다
      if (!sh) S.sheetAuto = false;
      S.joinUrl = f; S.sheetUrl = sh; A.sheetErr = ''; A.sheetOk = 0; A.lastFetch = 0; commit(); paintTool(); toast(sh && S.sheetAuto ? '주소를 저장했습니다 · ' + SHEET_MS / 1000 + '초마다 자동으로 가져옵니다' : '주소를 저장했습니다');
      if (A.live && A.live.scene === 'qr') send('qr', { url: joinUrl(), count: applyNames() });
    },
    gFetch: function () { // 직접 누른 가져오기는 리셋으로 지운 응답까지 다시 불러온다 (사용자 지시 2026-12-24). 자동 가져오기는 지운 응답을 건너뛴다
      if ((S.applySkip || []).length) { S.applySkip = []; commit(); }
      sheetFetch(true);
    },

    qzShow: function (t) { quizSend(+t.dataset.i); },
    qzNext: function () { var cur = A.live && A.live.scene === 'quiz' ? A.live.data.no - 1 : -1; if (cur + 1 >= S.quiz.length) return toast('마지막 문제입니다.', true); quizSend(cur + 1); },
    qzTimer: function () { if (A.live && A.live.scene === 'quiz') quizSend(A.live.data.no - 1, { endAt: Date.now() + 10000 }); },
    qzReveal: function () { if (A.live && A.live.scene === 'quiz') quizSend(A.live.data.no - 1, { reveal: true }); },
    qzSave: function () {
      var out = [], bad = 0;
      X.lines(X.$('#qzTa', root).value).forEach(function (r) {
        var c = r.split('|').map(function (x) { return x.trim(); }), ch = (c[1] || '').split('/').map(function (x) { return x.trim(); }).filter(Boolean), a = parseInt(c[2], 10) - 1;
        if (!c[0] || ch.length < 2 || ch.length > 4 || !(a >= 0 && a < ch.length)) { bad++; return; }
        out.push({ q: c[0], choices: ch, answer: a });
      });
      if (bad) return toast(bad + '줄의 형식이 맞지 않습니다. 「문제 | 보기 / 보기 | 정답 번호」', true);
      S.quiz = out; commit(); paintTool(); toast('문제 ' + out.length + '개를 저장했습니다');
    },

    boxNew: function () {
      function make() {
        var n = Math.min(20, Math.max(6, parseInt(S.ui.boxCount, 10) || 12)), units = [];
        X.lines(S.ui.boxItems).forEach(function (r) { var m = r.match(/^(.*?)\s*[*x×]\s*(\d+)$/i), name = (m ? m[1] : r).trim(), q = m ? +m[2] : 1; for (var i = 0; i < q; i++) if (name) units.push({ t: name, win: true }); });
        if (units.length > n) { units = units.slice(0, n); toast('내용물이 상자 수보다 많아 ' + n + '개만 넣었습니다.', true); }
        while (units.length < n) units.push({ t: S.ui.boxBlank.trim() || '다음 기회에', win: false });
        S.box = { n: n, items: X.shuffle(units), opened: [] }; S.ui.boxCount = n; commit(); send('box', boxData()); paintTool();
      }
      if (S.box && S.box.opened.length) confirmDlg('새 판을 만들까요?', '지금 판(열린 상자 ' + S.box.opened.length + '개)이 사라집니다. 당첨 기록은 남습니다.', '새 판 만들기', make); else make();
    },
    boxShow: function () { send('box', boxData()); },
    boxOpen: function (t) {
      var B = S.box, i = +t.dataset.i; if (B.opened.indexOf(i) >= 0) return;
      B.opened.push(i); var it = B.items[i], now = Date.now(), d = boxData({ i: i, at: now });
      if (it.win) { addWin('box', (i + 1) + '번 상자', it.t); d.win = { title: (i + 1) + '번 상자', name: it.t, sub: '축하합니다!', at: now + 1400 }; } else commit();
      send('box', d); paintWins(); paintTool();
    },

    lsSave: function () {
      function v(id) { return X.$('#' + id, root).value; }
      var from = parseInt(v('lsFrom'), 10), to = parseInt(v('lsTo'), 10);
      if (!(from >= 0) || !(to >= from) || to - from > 999) return toast('행운권 번호 범위를 확인해 주세요. (시작 ≤ 끝, 최대 1000개)', true);
      var gifts = X.lines(v('lsGifts')).map(function (r) { var m = r.match(/^(.*?)\s*[*x×]\s*(\d+)$/i); return { name: (m ? m[1] : r).trim(), qty: m ? +m[2] : 1 }; }).filter(function (g) { return g.name; });
      var L = S.lists;
      L.orgs = X.lines(v('lsOrgs')); L.depts = X.lines(v('lsDepts')); L.leaders = X.lines(v('lsLeaders')); L.newcomers = X.lines(v('lsNew')); L.words = X.lines(v('lsWords')); L.gifts = gifts;
      L.tickets = { from: from, to: to, excluded: v('lsEx').split(/[,\s]+/).map(function (x) { return parseInt(x, 10); }).filter(function (x) { return x >= from && x <= to; }) };
      S.showNewName = X.$('#lsShowNew', root).checked; S.joinUrl = v('lsJoin').trim(); S.sample = false;
      commit(); paintTool(); toast('명단을 저장했습니다');
    },
    bkExport: function () {
      var a = document.createElement('a'), d = new Date();
      a.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' }));
      a.download = '하늘영광땅에평화_백업_' + d.getFullYear() + X.pad2(d.getMonth() + 1) + X.pad2(d.getDate()) + '_' + X.pad2(d.getHours()) + X.pad2(d.getMinutes()) + '.json';
      a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000); toast('백업 파일을 내려받았습니다');
    },
    cloudPrev: function () {
      var prev = X.load(CLOUD_PREV); if (!prev || !prev.state) return toast('되살릴 내용이 없습니다.');
      confirmDlg('이 PC의 이전 내용 되살리기', '지금의 명단 · 설정이 이 PC에 있던 이전 내용으로 바뀌고, 인터넷 저장소에도 그대로 올라가 모든 PC에 반영됩니다.', '되살리기', function () {
        X.save(X.K.state, prev.state); S = X.loadState(); localStorage.removeItem(CLOUD_PREV); commit(); paint(); toast('이전 내용을 되살렸습니다');
      });
    },
    resetAll: function () {
      confirmDlg('전체 초기화', '명단 · 추첨 신청 · 당첨 기록 · 사다리 · 선물상자가 모두 지워지고 예시 값으로 돌아갑니다. 인터넷 저장소의 내용도 함께 지워져 모든 PC에서 사라집니다.\n되돌릴 수 없으니 먼저 백업 파일을 내려받아 주세요.', '모두 지우기', function () {
        S = X.defaults(); commit(); X.save(X.K.inbox, []); A.live = null; send('bg', { variant: 'title' }); renderDash(); toast('초기화했습니다');
      }, true);
    },
    winVoid: function (t) { var w = S.wins.filter(function (x) { return x.id === t.dataset.id; })[0]; if (!w) return; w.void = !w.void; commit(); paintWins(); paintTool(); },
    winCopy: function () {
      var txt = '시각\t날\t종류\t당첨\t선물\t상태\n' + S.wins.slice().reverse().map(function (w) { return [X.hhmm(w.at), w.day + '일', X.KIND[w.kind] || w.kind, w.who, w.prize, w.void ? '무효' : ''].join('\t'); }).join('\n');
      (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { toast('복사했습니다. 엑셀에 붙여넣어 주세요.'); }, function () { toast('복사하지 못했습니다. 브라우저 권한을 확인해 주세요.', true); });
    }
  };
  function setTickets(from, to, ex) {
    if (!(from >= 0) || !(to >= from) || to - from > 999) { toast('번호 범위를 확인해 주세요. (시작 ≤ 끝, 최대 1000개)', true); return paintTool(); }
    S.lists.tickets = { from: from, to: to, excluded: ex.filter(function (x, i, a) { return x >= from && x <= to && a.indexOf(x) === i; }) };
    S.sample = false; commit();
    if (Date.now() >= A.busyUntil) send('draw', drawData(null, 0, 0));
    paintTool();
  }
  function story(id) { return S.stories.filter(function (s) { return s.id === id; })[0]; }
  function showWord(w) { if (S.usedWords.indexOf(w) < 0) S.usedWords.push(w); commit(); send('word', { word: w, hidden: false }); paintTool(); }

  /* ── 값 바꾸기 ── */
  var CH = {
    bgLine: function (t) { S.progLine[pkey(curProg())] = t.value.trim(); commit(); },
    wheelExcl: function (t) { S.ui.wheelExcl = t.checked; commit(); paintTool(); },
    giftWho: function (t) { S.ui.giftWho = t.value; commit(); },
    freeTitle: function (t) { S.ui.freeTitle = t.value.trim(); commit(); },
    freeItems: function (t) { S.ui.freeItems = t.value; commit(); paintTool(); },
    tkFrom: function (t) { setTickets(parseInt(t.value, 10), S.lists.tickets.to, S.lists.tickets.excluded); },
    tkTo: function (t) { setTickets(S.lists.tickets.from, parseInt(t.value, 10), S.lists.tickets.excluded); },
    tkEx: function (t) { setTickets(S.lists.tickets.from, S.lists.tickets.to, t.value.split(/[,\s]+/).map(function (x) { return parseInt(x, 10); })); },
    drawTotal: function (t) { S.ui.drawTotal = Math.min(30, Math.max(1, parseInt(t.value, 10) || 10)); commit(); paintTool(); },
    drawFast: function (t) { S.ui.drawFast = t.checked; commit(); },
    ladderFree: function (t) { S.ui.ladderFree = t.value; commit(); paintTool(); },
    ladSel: function (t) {
      var k = S.ui.ladderKind, off = S.ui.ladderSel[k] || [], n = t.dataset.n, i = off.indexOf(n);
      if (t.checked && i >= 0) off.splice(i, 1); if (!t.checked && i < 0) off.push(n);
      S.ui.ladderSel[k] = off; commit(); paintTool();
    },
    ladderWinners: function (t) { S.ui.ladderWinners = +t.value; commit(); },
    ladderPrize: function (t) { S.ui.ladderPrize = t.value; commit(); },
    storyShowName: function (t) { S.ui.storyShowName = t.checked; commit(); },
    apPrize: function (t) { S.ui.applyPrize = t.value.trim().slice(0, 24); commit(); },
    apSel: function (t) { // 관리 화면의 체크 칸
      var k = nameKey(t.dataset.n); A.apSel = A.apSel || {};
      if (t.checked) A.apSel[k] = 1; else delete A.apSel[k];
      var row = t.closest('.ap-it'); if (row) row.classList.toggle('on', t.checked);
      var b = X.$('#tool .sv-sel', root); if (b) b.innerHTML = applySelBtn();
    },
    sheetAuto: function (t) { if (t.checked && !S.sheetUrl) { t.checked = false; return toast('응답 시트 주소를 적고 [주소 저장]을 먼저 눌러 주세요.', true); } S.sheetAuto = t.checked; commit(); if (t.checked) sheetFetch(true); },
    boxCount: function (t) { S.ui.boxCount = Math.min(20, Math.max(6, parseInt(t.value, 10) || 12)); commit(); },
    boxBlank: function (t) { S.ui.boxBlank = t.value; commit(); },
    boxItems: function (t) { S.ui.boxItems = t.value; commit(); },
    bkImport: function (t) {
      var f = t.files[0]; if (!f) return;
      var rd = new FileReader();
      rd.onload = function () {
        var d; try { d = JSON.parse(rd.result); } catch (err) { d = null; }
        if (!d || d.v !== 1 || !d.lists || !Array.isArray(d.wins)) return toast('이 앱의 백업 파일이 아닙니다.', true);
        confirmDlg('백업을 불러올까요?', '지금의 명단 · 추첨 신청 · 기록이 백업 파일 내용으로 바뀝니다.', '불러오기', function () { X.save(X.K.state, d); S = X.loadState(); commit(); paint(); toast('백업을 불러왔습니다'); });
      };
      rd.readAsText(f); t.value = '';
    }
  };

  function mount(el) {
    root = el; S = X.loadState(); X.save(X.K.state, S);
    root.innerHTML = '<div class="boot">명단 · 설정을 불러오는 중…</div>';
    cloudInit().then(function () { // 저장소 것을 먼저 받아 온 뒤에 화면을 연다 — 예시 값이 저장소를 덮어쓰지 않게
      var p0 = X.load(X.K.screen); // 예전에 남은 「접수 닫힘」을 지금 상태로 맞춘다 (장면은 그대로 — seq · at 을 바꾸지 않는다)
      if (p0 && p0.storyOpen !== stOn()) { p0.storyOpen = stOn(); X.save(X.K.screen, p0); }
      start(); // 비밀번호 없음 — 관리자 주소(admin.html)를 아는 사람이 곧 관리자다 (사용자 지시 2026-12-23)
      paintCloud(); if (CLOUD.dirty) cloudPush();
    });
  }
  return { mount: mount };
})();
