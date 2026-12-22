/* QR 코드 생성 — 바이트 모드 · 오류정정 M · 버전 1~10 (외부 서비스 호출 없음)
   X.qr.make(text, forceMask?) → { size, m[y][x], version, mask }   X.qr.draw(canvas, text, px) */
'use strict';
X.qr = (function () {
  var EXP = new Uint8Array(512), LOG = new Uint8Array(256);
  (function () { var x = 1, i; for (i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11d; } for (i = 255; i < 512; i++) EXP[i] = EXP[i - 255]; })();
  function mul(a, b) { return a && b ? EXP[LOG[a] + LOG[b]] : 0; }
  function rsGen(n) {
    var g = [1];
    for (var i = 0; i < n; i++) { var ng = new Array(g.length + 1).fill(0); for (var j = 0; j < g.length; j++) { ng[j] ^= g[j]; ng[j + 1] ^= mul(g[j], EXP[i]); } g = ng; }
    return g;
  }
  function rsEnc(data, n) {
    var g = rsGen(n), r = new Array(n).fill(0);
    data.forEach(function (d) { var f = d ^ r[0]; r.shift(); r.push(0); for (var i = 0; i < n; i++) r[i] ^= mul(g[i + 1], f); });
    return r;
  }
  // 오류정정 M: [블록당 EC 코드워드, 1군 블록 수, 1군 데이터, 2군 블록 수, 2군 데이터]
  var ECM = [null, [10, 1, 16, 0, 0], [16, 1, 28, 0, 0], [26, 1, 44, 0, 0], [18, 2, 32, 0, 0], [24, 2, 43, 0, 0], [16, 4, 27, 0, 0], [18, 4, 31, 0, 0], [22, 2, 38, 2, 39], [22, 3, 36, 2, 37], [26, 4, 43, 1, 44]];
  var ALIGN = [null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
  function dataCw(v) { var e = ECM[v]; return e[1] * e[2] + e[3] * e[4]; }
  function utf8(s) { return Array.prototype.slice.call(new TextEncoder().encode(s)); }

  function codewords(bytes, v) {
    var cap = dataCw(v), bits = [];
    function put(val, len) { for (var i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); }
    put(4, 4); put(bytes.length, v < 10 ? 8 : 16);
    bytes.forEach(function (b) { put(b, 8); });
    put(0, Math.min(4, cap * 8 - bits.length));
    while (bits.length % 8) bits.push(0);
    if (X.qr_testZeroByte && bits.length / 8 < cap) put(0, 8); // 검증 전용: 비교 대상 라이브러리와 같은 채움 방식
    var cw = [], i;
    for (i = 0; i < bits.length; i += 8) cw.push(parseInt(bits.slice(i, i + 8).join(''), 2));
    for (i = 0; cw.length < cap; i++) cw.push(i % 2 ? 0x11 : 0xEC);
    // 블록 나누기 → EC 계산 → 섞어 넣기
    var e = ECM[v], blocks = [], ecs = [], p = 0, b;
    for (b = 0; b < e[1] + e[3]; b++) { var len = b < e[1] ? e[2] : e[4]; var d = cw.slice(p, p + len); p += len; blocks.push(d); ecs.push(rsEnc(d, e[0])); }
    var out = [], maxLen = Math.max(e[2], e[4]);
    for (i = 0; i < maxLen; i++) blocks.forEach(function (d) { if (i < d.length) out.push(d[i]); });
    for (i = 0; i < e[0]; i++) ecs.forEach(function (c) { out.push(c[i]); });
    return out;
  }
  function fmtBits(mask) { // 오류정정 M = 00
    var data = mask, rem = data;
    for (var i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    return ((data << 10) | rem) ^ 0x5412;
  }
  function verBits(v) { var rem = v; for (var i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1F25); return (v << 12) | rem; }
  var MASK = [
    function (x, y) { return (x + y) % 2 === 0; }, function (x, y) { return y % 2 === 0; }, function (x, y) { return x % 3 === 0; },
    function (x, y) { return (x + y) % 3 === 0; }, function (x, y) { return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0; },
    function (x, y) { return x * y % 2 + x * y % 3 === 0; }, function (x, y) { return (x * y % 2 + x * y % 3) % 2 === 0; },
    function (x, y) { return ((x + y) % 2 + x * y % 3) % 2 === 0; }
  ];

  function build(cw, v, mask) {
    var size = v * 4 + 17, m = [], f = [], x, y, i, j;
    for (y = 0; y < size; y++) { m.push(new Array(size).fill(false)); f.push(new Array(size).fill(false)); }
    function set(px, py, on) { if (px < 0 || py < 0 || px >= size || py >= size) return; m[py][px] = !!on; f[py][px] = true; }
    for (i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    [[3, 3], [size - 4, 3], [3, size - 4]].forEach(function (c) {
      for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) { var d = Math.max(Math.abs(dx), Math.abs(dy)); set(c[0] + dx, c[1] + dy, d !== 2 && d !== 4); }
    });
    var al = ALIGN[v], n = al.length;
    for (i = 0; i < n; i++) for (j = 0; j < n; j++) {
      if ((i === 0 && j === 0) || (i === 0 && j === n - 1) || (i === n - 1 && j === 0)) continue;
      for (var dy = -2; dy <= 2; dy++) for (var dx = -2; dx <= 2; dx++) set(al[i] + dx, al[j] + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }
    function drawFmt(bits) {
      function bit(k) { return (bits >>> k) & 1; }
      for (i = 0; i <= 5; i++) set(8, i, bit(i));
      set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8));
      for (i = 9; i < 15; i++) set(14 - i, 8, bit(i));
      for (i = 0; i < 8; i++) set(size - 1 - i, 8, bit(i));
      for (i = 8; i < 15; i++) set(8, size - 15 + i, bit(i));
      set(8, size - 8, true);
    }
    drawFmt(0);
    if (v >= 7) { var vb = verBits(v); for (i = 0; i < 18; i++) { var on = (vb >>> i) & 1, a = size - 11 + i % 3, b = Math.floor(i / 3); set(a, b, on); set(b, a, on); } }
    // 데이터 지그재그 배치
    var k = 0, total = cw.length * 8;
    for (var right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (var vert = 0; vert < size; vert++) for (j = 0; j < 2; j++) {
        x = right - j; var up = ((right + 1) & 2) === 0; y = up ? size - 1 - vert : vert;
        if (!f[y][x] && k < total) { m[y][x] = ((cw[k >>> 3] >>> (7 - (k & 7))) & 1) === 1; k++; }
      }
    }
    for (y = 0; y < size; y++) for (x = 0; x < size; x++) if (!f[y][x] && MASK[mask](x, y)) m[y][x] = !m[y][x];
    drawFmt(fmtBits(mask));
    return { size: size, m: m };
  }
  function penalty(q) {
    var s = q.size, m = q.m, p = 0, x, y, run, dark = 0;
    for (y = 0; y < s; y++) { run = 1; for (x = 1; x < s; x++) { if (m[y][x] === m[y][x - 1]) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1; } }
    for (x = 0; x < s; x++) { run = 1; for (y = 1; y < s; y++) { if (m[y][x] === m[y - 1][x]) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1; } }
    for (y = 0; y < s - 1; y++) for (x = 0; x < s - 1; x++) if (m[y][x] === m[y][x + 1] && m[y][x] === m[y + 1][x] && m[y][x] === m[y + 1][x + 1]) p += 3;
    for (y = 0; y < s; y++) for (x = 0; x < s; x++) if (m[y][x]) dark++;
    p += Math.floor(Math.abs(dark * 20 - s * s * 10) / (s * s)) * 10;
    return p;
  }
  function make(text, forceMask, forceVer) {
    var bytes = utf8(text), v = 0;
    for (var t = forceVer || 1; t <= 10; t++) { if (bytes.length <= dataCw(t) - (t < 10 ? 2 : 3)) { v = t; break; } }
    if (!v) throw new Error('주소가 너무 깁니다 (최대 213바이트)');
    var cw = codewords(bytes, v), best = null, bestP = Infinity, bestM = 0;
    for (var mk = 0; mk < 8; mk++) {
      if (forceMask != null && mk !== forceMask) continue;
      var q = build(cw, v, mk), p = penalty(q);
      if (p < bestP) { bestP = p; best = q; bestM = mk; }
    }
    best.version = v; best.mask = bestM;
    return best;
  }
  function draw(canvas, text, px) {
    var q = make(text), quiet = 4, n = q.size + quiet * 2, cell = Math.floor(px / n), ctx = canvas.getContext('2d');
    canvas.width = canvas.height = cell * n;
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#000';
    for (var y = 0; y < q.size; y++) for (var x = 0; x < q.size; x++) if (q.m[y][x]) ctx.fillRect((x + quiet) * cell, (y + quiet) * cell, cell, cell);
    return q;
  }
  return { make: make, draw: draw, _rs: rsEnc };
})();
