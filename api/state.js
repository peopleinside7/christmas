/* 인터넷 저장소 통로 (Vercel 서버 함수) — 명단 · 설정을 한곳에 두고 모든 PC가 같이 읽고 쓴다 (v0.15.0, 사용자 지시 2026-12-23)
   저장하는 곳: Vercel 프로젝트에 연결한 Redis(Upstash)의 REST 주소. 주소와 열쇠는 Vercel 환경 변수에만 있다 — 이 파일에 적지 않는다.
   잠금 없음(사용자 지시): 이 주소를 아는 사람은 읽고 쓸 수 있다. 행사 뒤 [전체 초기화]로 내용을 지운다.
   GET  /api/state        → { rev, at, by, state }   (비어 있으면 { rev: 0, state: null })
   GET  /api/state?rev=1  → { rev }                  (바뀌었는지만 가볍게 묻는다)
   PUT  /api/state  { base, by, state } → { rev }    (그사이 다른 PC가 고쳤으면 409 와 지금 내용)
   DELETE /api/state      → { ok: true } */
'use strict';
const KEY = 'jsr:state', REV = 'jsr:rev', MAX = 900000;

function env(names) { // Vercel 이 넣어 주는 이름 — 앞에 다른 말을 붙여 연결해도 찾는다
  for (const n of names) if (process.env[n]) return process.env[n];
  for (const k of Object.keys(process.env)) for (const n of names) if (k.endsWith('_' + n) && process.env[k]) return process.env[k];
  return '';
}
const BASE = env(['KV_REST_API_URL', 'UPSTASH_REDIS_REST_URL']);
const TOKEN = env(['KV_REST_API_TOKEN', 'UPSTASH_REDIS_REST_TOKEN']);

async function redis(cmd) {
  const r = await fetch(BASE, { method: 'POST', headers: { Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify(cmd) });
  const j = await r.json().catch(() => ({ error: 'bad response ' + r.status }));
  if (!r.ok || j.error) throw new Error(String(j.error || r.status));
  return j.result;
}
function json(res, code, text) { res.statusCode = code; res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.end(text); }

module.exports = async function (req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!BASE || !TOKEN) return json(res, 503, '{"error":"storage-not-configured"}');
  try {
    if (req.method === 'GET') {
      if (/[?&]rev=/.test(req.url || '')) return json(res, 200, JSON.stringify({ rev: Number(await redis(['GET', REV])) || 0 }));
      return json(res, 200, (await redis(['GET', KEY])) || '{"rev":0,"state":null}');
    }
    if (req.headers['x-xmas'] !== '1') return json(res, 403, '{"error":"forbidden"}'); // 다른 사이트가 몰래 보내는 요청을 막는다
    if (req.method === 'PUT' || req.method === 'POST') {
      let b = req.body;
      if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = null; } }
      const st = b && b.state;
      if (!st || st.v !== 1 || !st.lists || !Array.isArray(st.wins) || !Array.isArray(st.stories)) return json(res, 400, '{"error":"bad state"}');
      const cur = Number(await redis(['GET', REV])) || 0;
      if (cur && Number(b.base) !== cur) return json(res, 409, (await redis(['GET', KEY])) || '{"rev":0,"state":null}');
      const rev = Math.max(Date.now(), cur + 1);
      const doc = JSON.stringify({ rev: rev, at: Date.now(), by: String(b.by || '').slice(0, 40), state: st });
      if (doc.length > MAX) return json(res, 413, '{"error":"too large"}');
      await redis(['MSET', KEY, doc, REV, String(rev)]);
      return json(res, 200, JSON.stringify({ rev: rev }));
    }
    if (req.method === 'DELETE') { await redis(['DEL', KEY, REV]); return json(res, 200, '{"ok":true}'); }
    return json(res, 405, '{"error":"method"}');
  } catch (err) {
    return json(res, 502, JSON.stringify({ error: String(err && err.message || err).slice(0, 200) }));
  }
};
