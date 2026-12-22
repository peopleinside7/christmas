/* 참여자 (휴대전화 · 로그인 없음) — J1 안내 · J2 사연 쓰기 · J3 접수 완료 (기획서 8장)
   프로토타입: 사연은 jsr.inbox(같은 브라우저)에 쌓인다. 2단계에서 submit() 안의 저장 한 줄만 서버 호출로 바꾼다. */
'use strict';
X.join = (function () {
  var root, open = null, view = '';
  function isOpen() { var p = X.load(X.K.screen); return !!(p && p.storyOpen); }
  function shellHtml(inner) {
    return '<div class="join"><div class="in"><div class="hdr"><div class="k">주성령교회 · 2026 성탄절</div><h1>오늘 내가 꼭 <em>선물</em>을<br>받아야 하는 이유!</h1></div><div class="card">' + inner + '</div><div class="foot">시범 모드 · 이 기기에서 보낸 사연만 관리자 화면에 전달됩니다</div></div></div>';
  }
  function render() {
    open = isOpen();
    if (view === 'done') return;
    if (!open) {
      view = 'closed';
      root.innerHTML = shellHtml('<div class="done"><i>Merry Christmas</i><b>지금은 사연 접수 시간이 아닙니다</b><p>진행자의 안내를 기다려 주세요.<br>접수가 열리면 이 화면이 자동으로 바뀝니다.</p></div>');
      return;
    }
    view = 'form';
    root.innerHTML = shellHtml('<form novalidate><div class="fld"><label class="lbl" for="jn">이름</label><input class="inp" id="jn" maxlength="20" autocomplete="name" placeholder="예: 홍길동"></div>' +
      '<div class="fld"><label class="lbl" for="jt">사연 (재미있는 사연 · 감사한 사연 모두 좋아요)</label><textarea class="ta" id="jt" maxlength="300" placeholder="오늘 내가 선물을 받아야 하는 이유를 적어 주세요"></textarea><div class="cnt"><span id="jc">0</span> / 300</div></div>' +
      '<label class="ck"><input type="checkbox" id="jp"><span>내 사연을 <b>스크린에 공개</b>해도 좋습니다</span></label>' +
      '<label class="ck"><input type="checkbox" id="ji"><span>선정되면 <b>현장 인터뷰</b>에 응하겠습니다</span></label>' +
      '<div class="err" role="alert"></div><button class="btn btn-primary btn-lg" type="submit">보내기</button></form>');
    var ta = X.$('#jt', root);
    ta.addEventListener('input', function () { X.$('#jc', root).textContent = ta.value.length; });
    X.$('form', root).addEventListener('submit', submit);
  }
  function submit(ev) {
    ev.preventDefault();
    var name = X.$('#jn', root).value.trim(), text = X.$('#jt', root).value.trim(), err = X.$('.err', root);
    if (!name) { err.textContent = '이름을 적어 주세요.'; X.$('#jn', root).focus(); return; }
    if (text.length < 5) { err.textContent = '사연을 조금만 더 적어 주세요. (5자 이상)'; X.$('#jt', root).focus(); return; }
    if (!isOpen()) { err.textContent = '접수가 마감되었습니다. 진행자에게 말씀해 주세요.'; return; }
    var inbox = X.load(X.K.inbox) || [];
    inbox.push({ id: X.uid(), name: name, text: text, pub: X.$('#jp', root).checked, interview: X.$('#ji', root).checked, at: Date.now() });
    X.save(X.K.inbox, inbox);
    view = 'done';
    root.innerHTML = shellHtml('<div class="done"><i>Merry Christmas</i><b>접수되었습니다!</b><p>' + X.esc(name) + ' 님의 사연이 진행자에게 전달되었습니다.<br>스크린을 봐 주세요.</p><button class="btn btn-lg" id="jmore" type="button">하나 더 쓰기</button></div>');
    X.$('#jmore', root).addEventListener('click', function () { view = ''; render(); });
  }
  function check() {
    var o = isOpen(); if (o === open) return;
    if (view === 'form' && !o && (X.$('#jt', root).value || X.$('#jn', root).value)) { open = o; return; } // 쓰던 글은 지우지 않는다 — 보내기에서 마감을 알린다
    render();
  }
  function mount(el) {
    root = el; document.body.className = 'r-join'; render();
    window.addEventListener('storage', function (ev) { if (ev.key === X.K.screen) check(); });
    setInterval(check, 1500);
  }
  return { mount: mount };
})();
