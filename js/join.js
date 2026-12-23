/* 참여자 (휴대전화 · 로그인 없음) — 선물 추첨 신청: 이름만 적는다 (v0.14.0, 사용자 지시 2026-12-23)
   신청은 jsr.inbox(같은 브라우저)에 쌓인다. 회중 휴대전화의 신청은 구글 설문으로 받는다. */
'use strict';
X.join = (function () {
  var root, open = null, view = '';
  // 접수 기간(X.STORY_UNTIL) 안이면 열려 있다 — 진행자가 [접수 닫기]를 눌렀을 때만 닫힌다
  function isOpen() { if (!X.storyInTime()) return false; var p = X.load(X.K.screen); return p ? p.storyOpen !== false : true; }
  // 이 화면에서 보낸 신청은 같은 브라우저의 관리자에게만 간다. 관리자를 연 적 없는 기기(회중 휴대전화)에서는 보낼 길이 없다
  function reach() { return !!(X.load(X.K.state) || X.load(X.K.screen)); }
  function shellHtml(inner) {
    return '<div class="join"><div class="in"><div class="hdr"><div class="k">하늘 영광 땅에 평화 ~ Merry Christmas !!</div><h1>QR <em>선물신청</em></h1></div><div class="card">' + inner + '</div><div class="foot">시범 모드 · 이 기기에서 보낸 신청만 관리자 화면에 전달됩니다</div></div></div>';
  }
  function render() {
    open = isOpen();
    if (view === 'done') return;
    if (!open) {
      view = 'closed';
      root.innerHTML = shellHtml(X.storyInTime()
        ? '<div class="done"><i>Merry Christmas</i><b>지금은 신청 시간이 아닙니다</b><p>진행자의 안내를 기다려 주세요.<br>접수가 열리면 이 화면이 자동으로 바뀝니다.</p></div>'
        : '<div class="done"><i>Merry Christmas</i><b>선물 추첨 신청이 끝났습니다</b><p>' + X.STORY_UNTIL_TXT + '까지 받았습니다.<br>신청해 주신 분들께 감사드립니다.</p></div>');
      return;
    }
    if (!reach()) { // 사라질 신청을 받지 않는다 — 구글 설문 QR로 안내
      view = 'closed';
      root.innerHTML = shellHtml('<div class="done"><i>Merry Christmas</i><b>선물 추첨 신청을 준비하고 있습니다</b><p>잠시 후 스크린의 QR을 다시 찍어 주세요.</p><p class="hint">진행자 안내: 관리자 [QR선물신청]에 구글 설문 주소를 넣으면 QR이 설문으로 바로 연결됩니다.</p></div>');
      return;
    }
    view = 'form';
    root.innerHTML = shellHtml('<form novalidate><p class="agree">선물을 받고 싶은 분은 아래 신청자 이름란에 <b>본인 이름</b>을 적어 주세요!<br>추첨을 통해 푸짐한 선물을 드립니다~</p>' +
      '<div class="fld"><label class="lbl" for="jn">신청자 이름</label><input class="inp" id="jn" maxlength="20" autocomplete="name" placeholder="예: 홍길동 (같은 이름이 있으면 부서도 함께)"></div>' +
      '<div class="err" role="alert"></div><button class="btn btn-primary btn-lg" type="submit">신청하기</button></form>');
    X.$('form', root).addEventListener('submit', submit);
  }
  function submit(ev) {
    ev.preventDefault();
    var name = X.$('#jn', root).value.trim(), err = X.$('.err', root);
    if (!name) { err.textContent = '이름을 적어 주세요.'; X.$('#jn', root).focus(); return; }
    if (!isOpen()) { err.textContent = '접수가 마감되었습니다. 진행자에게 말씀해 주세요.'; return; }
    var inbox = X.load(X.K.inbox) || [];
    inbox.push({ id: X.uid(), name: name, text: '', pub: true, interview: false, at: Date.now() });
    X.save(X.K.inbox, inbox);
    view = 'done';
    root.innerHTML = shellHtml('<div class="done"><i>Merry Christmas</i><b>신청되었습니다!</b><p>' + X.esc(name) + ' 님, 선물 추첨을 기다려 주세요.<br>당첨자는 스크린에 나옵니다.</p><button class="btn btn-lg" id="jmore" type="button">다른 이름으로 한 번 더</button></div>');
    X.$('#jmore', root).addEventListener('click', function () { view = ''; render(); });
  }
  function check() {
    var o = isOpen(); if (o === open) return;
    if (view === 'form' && !o && X.$('#jn', root).value) { open = o; return; } // 적던 이름은 지우지 않는다 — 신청하기에서 마감을 알린다
    render();
  }
  function mount(el) {
    root = el; document.body.className = 'r-join'; render();
    window.addEventListener('storage', function (ev) { if (ev.key === X.K.screen) check(); });
    setInterval(check, 1500);
  }
  return { mount: mount };
})();
