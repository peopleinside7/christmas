/* 하늘 영광 땅에 평화 Christmas — 공통 (저장 · 무작위 · 기본값 · 큐시트 · 사다리 계산)
   기획서: docs/성탄레크앱_웹앱기획서_v1.0.html 14장 데이터 모델 */
'use strict';
var X = window.X = {};
X.VERSION = 'v0.16.2';
X.K = { state: 'jsr.state', screen: 'jsr.screen', inbox: 'jsr.inbox', hb: 'jsr.hb', lock: 'jsr.lock' };

X.$ = function (s, r) { return (r || document).querySelector(s); };
X.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
X.esc = function (s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
};
X.load = function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
X.save = function (k, v) { localStorage.setItem(k, JSON.stringify(v)); };
X.lines = function (t) { return String(t || '').split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean); };
X.pad2 = function (n) { return (n < 10 ? '0' : '') + n; };
X.hhmm = function (ts) { var d = new Date(ts); return X.pad2(d.getHours()) + ':' + X.pad2(d.getMinutes()); };
X.hms = function (ts) { return X.hhmm(ts) + ':' + X.pad2(new Date(ts).getSeconds()); };
/* 사연 접수 기간 — 따로 열지 않아도 이 날 끝(한국 시각)까지 열려 있다 (사용자 지시 2026-12-23) */
X.STORY_UNTIL = Date.parse('2026-12-26T23:59:59+09:00');
X.STORY_UNTIL_TXT = '12월 26일';
X.storyInTime = function () { return Date.now() <= X.STORY_UNTIL; };
X.mmss = function (sec) { sec = Math.max(0, Math.floor(sec)); return X.pad2(Math.floor(sec / 60)) + ':' + X.pad2(sec % 60); };

/* 표 읽기 — CSV(쉼표) · 시트에서 복사한 글(탭). 따옴표 안의 줄바꿈 · 쉼표를 지킨다 */
X.parseTable = function (text, delim) {
  var rows = [], row = [], cell = '', q = false, i, c;
  text = String(text || '').replace(/\r\n?/g, '\n');
  for (i = 0; i < text.length; i++) {
    c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
    else if (c === '"' && cell === '') q = true;
    else if (c === delim) { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return rows.filter(function (r) { return r.some(function (x) { return x.trim(); }); });
};

/* 무작위 — crypto 기반, 치우침 없는 정수 [0, n) */
X.rnd = function (n) {
  var a = new Uint32Array(1), lim = Math.floor(4294967296 / n) * n;
  do { crypto.getRandomValues(a); } while (a[0] >= lim);
  return a[0] % n;
};
X.shuffle = function (arr) {
  var a = arr.slice();
  for (var i = a.length - 1; i > 0; i--) { var j = X.rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
};
X.uid = function () { return Date.now().toString(36) + X.rnd(1679616).toString(36); };

/* SHA-256 (동기) — 관리자 비밀번호를 값 그대로 저장하지 않기 위한 용도 */
X.sha256 = function (str) {
  function rr(v, a) { return (v >>> a) | (v << (32 - a)); }
  var ascii = unescape(encodeURIComponent(str));
  var mp = Math.pow, maxWord = mp(2, 32), i, j, result = '', words = [], bitLen = ascii.length * 8;
  var hash = [], k = [], pc = 0, comp = {};
  for (var c = 2; pc < 64; c++) {
    if (!comp[c]) {
      for (i = 0; i < 313; i += c) comp[i] = c;
      hash[pc] = (mp(c, 0.5) * maxWord) | 0;
      k[pc++] = (mp(c, 1 / 3) * maxWord) | 0;
    }
  }
  ascii += '\x80';
  while (ascii.length % 64 - 56) ascii += '\x00';
  for (i = 0; i < ascii.length; i++) { j = ascii.charCodeAt(i); words[i >> 2] |= j << ((3 - i) % 4) * 8; }
  words[words.length] = (bitLen / maxWord) | 0;
  words[words.length] = bitLen | 0;
  for (j = 0; j < words.length;) {
    var w = words.slice(j, j += 16), old = hash;
    hash = hash.slice(0, 8);
    for (i = 0; i < 64; i++) {
      var w15 = w[i - 15], w2 = w[i - 2], a = hash[0], e = hash[4];
      var t1 = hash[7] + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & hash[5]) ^ ((~e) & hash[6])) + k[i] +
        (w[i] = (i < 16) ? w[i] : (w[i - 16] + (rr(w15, 7) ^ rr(w15, 18) ^ (w15 >>> 3)) + w[i - 7] + (rr(w2, 17) ^ rr(w2, 19) ^ (w2 >>> 10))) | 0);
      var t2 = (rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
      hash = [(t1 + t2) | 0].concat(hash);
      hash[4] = (hash[4] + t1) | 0;
    }
    for (i = 0; i < 8; i++) hash[i] = (hash[i] + old[i]) | 0;
  }
  for (i = 0; i < 8; i++) for (j = 3; j + 1; j--) { var b = (hash[i] >> (j * 8)) & 255; result += (b < 16 ? '0' : '') + b.toString(16); }
  return result;
};

/* 기본값 — 명단은 전부 예시. 실명은 코드에 넣지 않는다 (기획서 15장) */
X.defaults = function () {
  return {
    v: 1, day: '24', pw: '', joinUrl: '', sheetUrl: '', sheetAuto: false, showNewName: true, storyOpen: true, storyAuto: 1, sample: true, progBg: {}, progLine: {},
    lists: {
      orgs: ['1기관', '2기관', '3기관', '4기관', '5기관', '6기관', '7기관', '8기관'],
      depts: ['예시부서 A', '예시부서 B', '예시부서 C', '예시부서 D', '예시부서 E', '예시부서 F', '예시부서 G', '예시부서 H', '예시부서 I', '예시부서 J'],
      leaders: ['단장 A', '단장 B', '단장 C', '단장 D', '단장 E', '단장 F', '단장 G', '단장 H'],
      newcomers: ['초대손님 1', '초대손님 2', '초대손님 3', '초대손님 4', '초대손님 5', '초대손님 6'],
      words: ['아파트', '삼겹살', 'AI', '발냄새', '마라탕', '주식', '감기', '공부', '인생네컷', '쌍꺼풀', '양', '퇴사', '응가', '음메', '인스타'],
      gifts: [{ name: '예시 선물 가', qty: 2 }, { name: '예시 선물 나', qty: 2 }, { name: '예시 선물 다', qty: 1 }, { name: '예시 선물 라', qty: 1 }],
      tickets: { from: 1, to: 100, excluded: [] }
    },
    quiz: [
      { q: '동방박사가 아기 예수님께 드린 예물은 황금 · 유향 · 몰약이다.', choices: ['O', 'X'], answer: 0 },
      { q: '예수님이 태어나신 곳은 어디일까요?', choices: ['나사렛', '베들레헴', '예루살렘', '갈릴리'], answer: 1 },
      { q: '성경에는 동방박사가 "세 명"이라고 적혀 있다.', choices: ['O', 'X'], answer: 1 },
      { q: '천사가 예수님의 탄생 소식을 가장 먼저 전한 사람들은?', choices: ['목자들', '동방박사', '헤롯 왕', '제사장'], answer: 0 },
      { q: '"임마누엘"의 뜻은 무엇일까요?', choices: ['평화의 왕', '기름 부음 받은 자', '하나님이 우리와 함께 계시다', '구원의 반석'], answer: 2 },
      { q: '2% 부족한 황금 박사가 "황금"이라며 들고 온 것은?', choices: ['금반지', '배추', '금메달', '황금 향'], answer: 1 },
      { q: '동방박사들은 별을 보고 아기 예수님을 찾아왔다.', choices: ['O', 'X'], answer: 0 }
    ],
    stories: [], wins: [], usedWords: [], applySkip: [],
    ladder: null, box: null,
    timer: { startedAt: 0, acc: 0, running: false },
    ui: { wheelKind: 'org', wheelExcl: true, freeTitle: '자유 룰렛', freeItems: '', ladderKind: 'leader', ladderSel: {}, ladderWinners: 1, ladderPrize: '선물 당첨',
      ladderFree: '', panelOff: false, drawTotal: 10, drawFast: false, storyShowName: true, storyFilter: 'all', applyPrize: '', boxCount: 12, boxItems: '예시 선물 가*1\n예시 선물 나*2\n사탕 한 봉지*3', boxBlank: '다음 기회에', bgLine: '' }
  };
};
X.loadState = function () {
  var d = X.defaults(), s = X.load(X.K.state);
  if (!s || s.v !== 1) return d;
  if (s.lists && s.lists.newcomers) s.lists.newcomers = s.lists.newcomers.map(function (n) { return String(n).replace(/^\uC0C8\uAC00\uC871 (\d+)$/, '초대손님 $1'); }); // v0.14.0 — 예전 예시 이름(「…가족 1」)만 새 이름으로
  if (!s.storyAuto) { s.storyOpen = true; s.storyAuto = 1; } // v0.9.0 — 접수는 기간 동안 열림이 기본 (예전 저장값은 한 번만 열림으로 맞춘다)
  // 새 버전에서 생긴 칸은 기본값으로 채운다 (기존 값은 건드리지 않음)
  Object.keys(d).forEach(function (k) { if (s[k] === undefined) s[k] = d[k]; });
  Object.keys(d.lists).forEach(function (k) { if (s.lists[k] === undefined) s.lists[k] = d.lists[k]; });
  Object.keys(d.ui).forEach(function (k) { if (s.ui[k] === undefined) s.ui[k] = d.ui[k]; });
  if (!s.progBg) s.progBg = {}; if (!s.progLine) s.progLine = {};
  return s;
};

X.DAYS = {
  '24': { badge: '12.24 성탄 전야', kicker: '주성령교회 · 2026 크리스마스이브 레크리에이션', title: '하늘 영광 땅에 평화 Christmas', sub: '별을 따라 주성령교회에 도착 · 성탄 선물 대축제', img: 'bg24', game: 'x_teal' },
  '25': { badge: '12.25 성탄절', kicker: '주성령교회 · 2026 크리스마스 레크리에이션', title: '하늘 영광 땅에 평화 Christmas', sub: '예수님의 탄생을 축하합니다 · 성탄 선물 대축제', img: 'bg25', game: 'x_red' }
};
X.IMGS = { bg24: '사막의 동방박사', bg25: '왕실 예복 단체', x_red: '빨간 성탄 트리', x_cream: '크림빛 트리와 눈사람', x_teal: '청록 금빛 장식', x_lantern: '랜턴과 눈사람', earth: '지구와 별', desert: '별빛 사막', hall: '황금빛 예배당', heaven: '빛의 교회' };
X.IMG_DAY = { bg24: '24', bg25: '25', x_teal: '24', earth: '24', desert: '24', x_red: '25', x_cream: '25', x_lantern: '25', hall: '25', heaven: '25' };
X.KIND = { org: '기관 룰렛', dept: '부서 룰렛', ticket: '행운번호', leader: '단장 사다리', gift: '초대손님 선물', special: '초대손님 특별선물', free: '자유 룰렛', ladder: '자유 사다리', box: '선물상자', apply: '선물 추첨' };

/* 날짜별 프로그램 — 관리자 「24일 · 25일」 메뉴에 들어가면 가운데 위에 뜨는 메뉴 (행사기획서 V13 큐시트 순서).
   t = 시작(초), tool = 조작판 종류, arg = 종류 안 선택값, bg = 기본 배경 사진, extra = 큐시트에 없는 예비 프로그램 */
X.PROGS = {
  '24': [
    { id: 'open', label: '오프닝', t: 0, tool: 'bg', arg: 'title', bg: 'bg24' },
    { id: 'org', label: '기관 룰렛', t: 240, tool: 'wheel', arg: 'org', bg: 'x_red' },
    { id: 'dept', label: '부서 룰렛', t: 360, tool: 'wheel', arg: 'dept', bg: 'x_teal' },
    { id: 'draw', label: '행운번호', t: 480, tool: 'draw', bg: 'x_lantern' },
    { id: 'coming', label: '예고', t: 840, tool: 'bg', arg: 'coming', bg: 'x_cream' },
    { id: 'quiz', label: '퀴즈', extra: true, tool: 'quiz', bg: 'x_cream' },
    { id: 'box', label: '선물상자', extra: true, tool: 'box', bg: 'x_red' }
  ],
  '25': [
    { id: 'open', label: '오프닝', t: 0, tool: 'bg', arg: 'title', bg: 'bg25' },
    { id: 'qr', label: 'QR선물신청', t: 150, tool: 'qr', bg: 'x_cream', again: [390, 570] }, // again = 추첨하러 다시 돌아오는 시간 (예전 「감동사연」 자리 — v0.13.0 사용자 지시로 메뉴를 합침)
    { id: 'word', label: '제시어', t: 180, tool: 'word', bg: 'x_teal' },
    { id: 'leader', label: '단장 사다리', t: 330, tool: 'ladder', arg: 'leader', bg: 'x_red' },
    { id: 'gift', label: '초대손님 선물', t: 570, tool: 'wheel', arg: 'gift', bg: 'x_cream' },
    { id: 'special', label: '특별선물 사다리', t: 780, tool: 'ladder', arg: 'special', bg: 'x_teal' },
    { id: 'merry', label: '엔딩', t: 840, tool: 'bg', arg: 'merry', bg: 'x_red' },
    { id: 'quiz', label: '퀴즈', extra: true, tool: 'quiz', bg: 'x_cream' },
    { id: 'box', label: '선물상자', extra: true, tool: 'box', bg: 'x_red' }
  ]
};

/* 큐시트 — 행사기획서 V13 그대로. s·e = 시작·끝(초), tool = 열릴 도구, arg = 도구 안 선택값 */
X.CUES = {
  '24': [
    { s: -1, e: 0, title: '행운권 1~100번 배부', cue: '실제 배부 번호 · 미배부 번호 입력', tool: 'lists' },
    { s: 0, e: 60, title: '영상 · 버진로드 등장', cue: '도착 영상 → 징글벨 → 페이드아웃', tool: 'bg', arg: 'title' },
    { s: 60, e: 150, title: '동방박사 만담 · 예물 공개', cue: '무대 전체 · 소품 클로즈업', tool: 'bg', arg: 'title' },
    { s: 150, e: 240, title: '목동 회원 인터뷰 1~2명', cue: '지미집 객석 연결 / 음악 낮춤', tool: 'bg', arg: 'title' },
    { s: 240, e: 360, title: '기관 룰렛 1개', cue: '기관명 룰렛 / 신나는 음악', tool: 'wheel', arg: 'org' },
    { s: 360, e: 480, title: '부서 룰렛 1개', cue: '부서명 룰렛 / 신나는 음악', tool: 'wheel', arg: 'dept' },
    { s: 480, e: 840, title: '개인 룰렛 10명 · 선물', cue: '행운번호 · 당첨 화면 / 빠른 전달', tool: 'draw' },
    { s: 840, e: 900, title: '성탄절 행사 예고', cue: '무대 전경 / Coming Soon', tool: 'bg', arg: 'coming' }
  ],
  '25': [
    { s: 0, e: 90, title: '변신 영상 · 입장 · 간식 증정', cue: '변신 영상 → 펠리스 나비다', tool: 'bg', arg: 'title' },
    { s: 90, e: 150, title: '예물 의미 · 박사 자기소개', cue: '음악 페이드아웃 / 무대 전경', tool: 'bg', arg: 'title' },
    { s: 150, e: 180, title: 'QR 감동사연 접수 안내', cue: 'QR 전체 화면 송출', tool: 'story', arg: 'qr' },
    { s: 180, e: 330, title: '부서단장 제시어 자기소개', cue: '제시어 화면 / 마이크 전달', tool: 'word' },
    { s: 330, e: 390, title: '부서단장 사다리타기', cue: '사다리 화면 · 당첨자 발표', tool: 'ladder', arg: 'leader' },
    { s: 390, e: 570, title: '감동사연 소개 · 목동 인터뷰', cue: '선정 사연 화면 / 잔잔한 음악', tool: 'story' },
    { s: 570, e: 720, title: '초대손님 선물 룰렛', cue: '룰렛 화면 / 자리로 선물 전달', tool: 'wheel', arg: 'gift' },
    { s: 720, e: 780, title: '초대손님 인도자 인터뷰 1명 이내', cue: '지미집 객석 연결 / 음악 낮춤', tool: 'bg', arg: 'title' },
    { s: 780, e: 840, title: '초대손님 특별선물 사다리타기', cue: '사다리 결과 / 축하음악', tool: 'ladder', arg: 'special' },
    { s: 840, e: 900, title: '성탄 축하 · 감사 인사', cue: '무대 전체 · 박수 / 종료', tool: 'bg', arg: 'merry' }
  ]
};

/* 사다리 — rungs[r] = 가로대가 놓인 칸 번호 배열 (c 는 c번 세로줄과 c+1번 세로줄 사이) */
X.ladderMake = function (n) {
  var rows = Math.max(9, n + 5), rungs = [], r, c;
  for (r = 0; r < rows; r++) {
    var row = [];
    for (c = 0; c < n - 1; c++) if (row.indexOf(c - 1) < 0 && X.rnd(100) < 42) row.push(c);
    rungs.push(row);
  }
  for (c = 0; c < n - 1; c++) { // 모든 칸에 가로대가 최소 2개
    var cnt = rungs.filter(function (row) { return row.indexOf(c) >= 0; }).length, guard = 0;
    while (cnt < 2 && guard++ < 200) {
      r = X.rnd(rows);
      if (rungs[r].indexOf(c) < 0 && rungs[r].indexOf(c - 1) < 0 && rungs[r].indexOf(c + 1) < 0) { rungs[r].push(c); cnt++; }
    }
  }
  return rungs;
};
/* 출발 줄 → 경로 점들 [[줄, 높이 0~1], …] 과 도착 줄 */
X.ladderPath = function (rungs, start) {
  var rows = rungs.length, c = start, pts = [[c, 0]];
  for (var r = 0; r < rows; r++) {
    var y = (r + 1) / (rows + 1);
    if (rungs[r].indexOf(c) >= 0) { pts.push([c, y]); c++; pts.push([c, y]); }
    else if (rungs[r].indexOf(c - 1) >= 0) { pts.push([c, y]); c--; pts.push([c, y]); }
  }
  pts.push([c, 1]);
  return { end: c, pts: pts };
};

/* 진행용 서버(server.py)와 주고받기 — 서버가 있으면 다른 브라우저 · 다른 PC의 스크린도 관리자를 따라온다.
   서버가 없으면(그냥 파일만 올린 경우) 조용히 넘어가고 같은 브라우저 안에서만 연동된다.
   skew = 서버 시계와 이 기기 시계의 차이. 스크린은 X.now() 로 연출 시각을 맞춘다. */
X.net = { on: null, skew: 0, retryAt: 0 };
X.now = function () { return Date.now() + X.net.skew; };
X.api = function (path, body) {
  if (location.protocol === 'file:' || (X.net.on === false && Date.now() < X.net.retryAt)) return Promise.resolve(null);
  var t0 = Date.now(), opt = body ? { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Xmas': '1' }, body: JSON.stringify(body) } : { cache: 'no-store' };
  return fetch(path, opt).then(function (r) {
    if (r.status === 404 || r.status === 405 || r.status === 501) { X.net.on = false; X.net.retryAt = Date.now() + 30000; return null; }
    return r.json().then(function (j) {
      X.net.on = true;
      if (j && j.now) X.net.skew = Math.round(j.now - (t0 + Date.now()) / 2);
      if (j) j.status = r.status;
      return j;
    });
  }).catch(function () { X.net.on = false; X.net.retryAt = Date.now() + 5000; return null; });
};

/* 창 사이 알림 — storage 이벤트가 막힌 환경을 위한 보조 통로 */
try { X.bc = new BroadcastChannel('jsr-xmas-2026'); } catch (e) { X.bc = null; }
