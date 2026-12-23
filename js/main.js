/* 주소 나누기 — 화면마다 파일이 따로다: index.html 첫 화면 · admin.html 관리자 · screen.html 스크린 · join.html 참여자
   (예전 주소 index.html#/admin · #/screen · #/join 도 그대로 열린다) */
'use strict';
(function () {
  var app = X.$('#app');
  function home() {
    document.body.className = 'r-home';
    app.innerHTML = '<div class="home"><div class="in"><div class="k">주성령교회 · 2026 성탄절 2부 레크리에이션</div><h1>하늘 영광 땅에 평화 <em>Christmas</em></h1>' +
      '<p class="d">12월 24일 · 25일 각 15분 — 룰렛 · 행운번호 · 사다리 · 제시어 · QR 선물 추첨 · 퀴즈 · 선물상자</p><div class="cards">' +
      '<a class="c" href="admin.html"><i>진행자 · 바로 접속</i><b>관리자</b><span>프로그램 진행 · 명단 · 선물 추첨 · 스크린 제어. 진행 노트북에서 엽니다.</span></a>' +
      '<a class="c" href="screen.html" target="_blank" rel="noopener"><i>전체에게 보여 주는 화면</i><b>스크린</b><span>무대 대형 스크린에 띄우는 16:9 화면. 관리자에서 누르는 대로 자동으로 바뀝니다.</span></a>' +
      '<a class="c" href="join.html" target="_blank" rel="noopener"><i>사용자 화면 · 로그인 없음</i><b>참여하기</b><span>선물 추첨 신청 — 이름만 적어 보냅니다.</span></a>' +
      '</div><div class="ver">' + X.VERSION + ' · 프로토타입</div></div></div>';
  }
  var r = window.X_ROUTE || location.hash.replace(/^#\/?/, '').split('?')[0];
  if (r === 'screen') X.screen.mount(app);
  else if (r === 'join') X.join.mount(app);
  else if (r === 'admin') X.admin.mount(app);
  else home();
  if (!window.X_ROUTE) window.addEventListener('hashchange', function () { location.reload(); });
})();
