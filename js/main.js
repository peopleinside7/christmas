/* 주소 나누기 — #/ 첫 화면 · #/screen 스크린 · #/join 참여자 · #/admin 관리자 (기획서 5장) */
'use strict';
(function () {
  var app = X.$('#app');
  function home() {
    document.body.className = 'r-home';
    app.innerHTML = '<div class="home"><div class="in"><div class="k">주성령교회 · 2026 성탄절 2부 레크리에이션</div><h1>하늘 영광 땅에 평화 <em>Christmas</em></h1>' +
      '<p class="d">12월 24일 · 25일 각 15분 — 룰렛 · 행운번호 · 사다리 · 제시어 · 감동사연 · 퀴즈 · 선물상자</p><div class="cards">' +
      '<a class="c" href="#/screen" target="_blank" rel="noopener"><i>전체에게 보여 주는 화면</i><b>스크린 열기</b><span>무대 대형 스크린에 띄우는 16:9 화면입니다. 새 창으로 열어 둘째 화면으로 옮긴 뒤 F11.</span></a>' +
      '<a class="c" href="#/join" target="_blank" rel="noopener"><i>사용자 화면 · 로그인 없음</i><b>참여하기</b><span>QR로 들어오는 휴대전화 화면입니다. 이름과 사연만 적어 보냅니다.</span></a>' +
      '<a class="c" href="#/admin"><i>어드민 · 비밀번호</i><b>관리자</b><span>명단 · 추첨 · 사연 선정 · 스크린 제어. 진행 노트북에서만 엽니다.</span></a>' +
      '</div><div class="ver">' + X.VERSION + ' · 프로토타입 (서버 없음 · 이 브라우저에 저장)</div></div></div>';
  }
  var r = location.hash.replace(/^#\/?/, '').split('?')[0];
  if (r === 'screen') X.screen.mount(app);
  else if (r === 'join') X.join.mount(app);
  else if (r === 'admin') X.admin.mount(app);
  else home();
  window.addEventListener('hashchange', function () { location.reload(); });
})();
