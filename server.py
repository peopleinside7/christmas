#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""하늘 영광 땅에 평화 Christmas — 진행용 작은 서버 (파이썬 기본 기능만 씀, 설치할 것 없음)

하는 일
  1. 앱 파일을 그대로 내준다. 점(.)으로 시작하는 폴더·파일과 .py · .bat 은 내주지 않는다.
  2. /api/screen : 관리자가 보낸 「지금 장면」 하나를 기억했다가 스크린 화면에게 돌려준다.
       읽기 = 누구나 / 쓰기 = 이 컴퓨터(진행 노트북)의 관리자 화면에서만
  3. /api/info   : 연결된 스크린 수, 이 컴퓨터의 주소

기본은 이 컴퓨터 안에서만 열린다(127.0.0.1).
--lan 을 주면 같은 와이파이·공유기의 다른 기기도 스크린 화면을 열 수 있다. 그때도 조작은 이 컴퓨터에서만 된다.
명단 · 사연 · 당첨 기록은 서버가 아니라 관리자 브라우저에만 저장된다.
"""
import argparse
import json
import os
import socket
import sys
import threading
import time
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlsplit

ROOT = os.path.dirname(os.path.abspath(__file__))
LOCK = threading.Lock()
STATE = {'payload': None}   # 지금 장면 (서버를 끄면 사라진다 — 관리자 화면이 다시 보내 준다)
SEEN = {}                   # 스크린 화면 → 마지막으로 물어본 시각
CLOUD = {'rev': 0, 'doc': None}   # /api/state — 명단 · 설정 (공개 주소에서는 Vercel 저장소가 이 일을 한다)
MAX_STATE = 900000
MAX_BODY = 300000
OPTS = {'lan': False, 'port': 8765}
LOOPBACK = ('127.0.0.1', '::1', '::ffff:127.0.0.1')


def now_ms():
    return int(time.time() * 1000)


def lan_ips():
    """이 컴퓨터가 공유기에서 받은 주소들 (바깥으로 아무것도 보내지 않는다)."""
    ips = []
    try:
        for info in socket.getaddrinfo(socket.gethostname(), None, socket.AF_INET):
            ip = info[4][0]
            if not ip.startswith('127.') and ip not in ips:
                ips.append(ip)
    except OSError:
        pass
    return ips


class Handler(SimpleHTTPRequestHandler):
    server_version = 'XmasStage/1'

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def log_message(self, fmt, *args):   # 검은 창을 조용하게
        pass

    def end_headers(self):               # 고친 파일이 바로 보이도록 브라우저가 묵혀 두지 않게 한다
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def is_local(self):
        return self.client_address[0] in LOOPBACK

    def send_json(self, code, obj):
        body = json.dumps(obj, ensure_ascii=False).encode('utf-8')
        self.send_response(code)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    @staticmethod
    def blocked(path):
        parts = [p for p in path.split('/') if p]
        if any(p.startswith('.') for p in parts):
            return True
        return bool(parts) and parts[-1].lower().endswith(('.py', '.bat', '.pyc'))

    def list_directory(self, path):      # 폴더 목록은 보여 주지 않는다
        self.send_error(404)
        return None

    def do_GET(self):
        url = urlsplit(self.path)
        if url.path == '/api/screen':
            q = parse_qs(url.query)
            key = self.client_address[0] + '|' + (q.get('c') or [''])[0][:24]
            if q.get('bye'):          # 스크린 창이 닫히면서 알려 온다
                with LOCK:
                    SEEN.pop(key, None)
            elif q.get('hb'):
                with LOCK:
                    SEEN[key] = time.time()
            return self.send_json(200, {'now': now_ms(), 'payload': STATE['payload']})
        if url.path == '/api/info':
            with LOCK:
                t = time.time()
                for k in [k for k, v in SEEN.items() if t - v > 30]:
                    del SEEN[k]
                screens = sum(1 for v in SEEN.values() if t - v < 4)
            p = STATE['payload'] or {}
            return self.send_json(200, {'now': now_ms(), 'seq': p.get('seq', 0), 'at': p.get('at', 0), 'screens': screens,
                                        'control': self.is_local(), 'shared': OPTS['lan'], 'lan': lan_ips() if OPTS['lan'] else [], 'port': OPTS['port']})
        if url.path == '/api/state':
            with LOCK:
                if 'rev' in parse_qs(url.query):
                    return self.send_json(200, {'rev': CLOUD['rev']})
                return self.send_json(200, CLOUD['doc'] or {'rev': 0, 'state': None})
        if url.path.startswith('/api/'):
            return self.send_json(404, {'error': 'not found'})
        if self.blocked(url.path):
            return self.send_error(404)
        return super().do_GET()

    def do_HEAD(self):
        if self.blocked(urlsplit(self.path).path):
            return self.send_error(404)
        return super().do_HEAD()

    def read_json(self, limit):
        try:
            n = int(self.headers.get('Content-Length') or 0)
        except ValueError:
            n = 0
        if n <= 0 or n > limit:
            return None
        try:
            return json.loads(self.rfile.read(n).decode('utf-8'))
        except (ValueError, UnicodeDecodeError):
            return None

    def put_state(self):
        if not self.is_local() or self.headers.get('X-Xmas') != '1':
            return self.send_json(403, {'error': 'forbidden'})
        b = self.read_json(MAX_STATE)
        st = b.get('state') if isinstance(b, dict) else None
        if not isinstance(st, dict) or st.get('v') != 1 or not isinstance(st.get('lists'), dict) or not isinstance(st.get('wins'), list) or not isinstance(st.get('stories'), list):
            return self.send_json(400, {'error': 'bad state'})
        with LOCK:
            cur = CLOUD['rev']
            if cur and b.get('base') != cur:
                return self.send_json(409, CLOUD['doc'])
            rev = max(now_ms(), cur + 1)
            CLOUD['rev'] = rev
            CLOUD['doc'] = {'rev': rev, 'at': now_ms(), 'by': str(b.get('by') or '')[:40], 'state': st}
        return self.send_json(200, {'rev': rev})

    def do_PUT(self):
        if urlsplit(self.path).path != '/api/state':
            return self.send_json(404, {'error': 'not found'})
        return self.put_state()

    def do_DELETE(self):
        if urlsplit(self.path).path != '/api/state':
            return self.send_json(404, {'error': 'not found'})
        if not self.is_local() or self.headers.get('X-Xmas') != '1':
            return self.send_json(403, {'error': 'forbidden'})
        with LOCK:
            CLOUD['rev'] = 0
            CLOUD['doc'] = None
        return self.send_json(200, {'ok': True})

    def do_POST(self):
        if urlsplit(self.path).path == '/api/state':
            return self.put_state()
        if urlsplit(self.path).path != '/api/screen':
            return self.send_json(404, {'error': 'not found'})
        if not self.is_local():
            return self.send_json(403, {'error': '조작은 진행 노트북에서만 할 수 있습니다', 'now': now_ms()})
        if self.headers.get('X-Xmas') != '1':   # 다른 사이트가 몰래 보내는 요청을 막는다
            return self.send_json(403, {'error': 'forbidden', 'now': now_ms()})
        try:
            n = int(self.headers.get('Content-Length') or 0)
        except ValueError:
            n = 0
        if n <= 0 or n > MAX_BODY:
            return self.send_json(413, {'error': 'too large', 'now': now_ms()})
        try:
            p = json.loads(self.rfile.read(n).decode('utf-8'))
            if not isinstance(p, dict) or not isinstance(p.get('scene'), str):
                raise ValueError('scene')
        except (ValueError, UnicodeDecodeError):
            return self.send_json(400, {'error': 'bad request', 'now': now_ms()})
        with LOCK:
            STATE['payload'] = p
        return self.send_json(200, {'ok': True, 'now': now_ms()})


def main():
    ap = argparse.ArgumentParser(description='하늘 영광 땅에 평화 Christmas 진행용 서버')
    ap.add_argument('--port', type=int, default=8765)
    ap.add_argument('--bind', default='', help='직접 정할 때만 (기본: 127.0.0.1, --lan 이면 0.0.0.0)')
    ap.add_argument('--directory', default='', help='쓰지 않음 (예전 실행 방식과 맞추기 위한 자리)')
    ap.add_argument('--lan', action='store_true', help='같은 와이파이의 다른 기기도 스크린을 열 수 있게 한다')
    a = ap.parse_args()
    OPTS['lan'] = a.lan
    OPTS['port'] = a.port
    host = a.bind or ('0.0.0.0' if a.lan else '127.0.0.1')
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except (AttributeError, ValueError):
        pass
    try:
        srv = ThreadingHTTPServer((host, a.port), Handler)
    except OSError as err:
        print('  서버를 켤 수 없습니다: %s' % err)
        print('  이미 켜져 있다면 그 창을 쓰면 됩니다. (포트 %d)' % a.port)
        return 1
    srv.daemon_threads = True
    base = 'http://localhost:%d/' % a.port
    print('')
    print('  ============================================================')
    print('    하늘 영광 땅에 평화 Christmas')
    print('')
    print('    관리자 : %sadmin.html' % base)
    print('    스크린 : %sscreen.html   (둘째 화면으로 옮겨 F11)' % base)
    if a.lan:
        ips = lan_ips()
        print('')
        print('    [다른 PC에서 스크린 열기 — 같은 와이파이 · 공유기]')
        for ip in ips:
            print('      http://%s:%d/screen.html' % (ip, a.port))
        if not ips:
            print('      이 컴퓨터의 네트워크 주소를 찾지 못했습니다.')
        print('    윈도우 방화벽이 물으면 「개인 네트워크」에서 허용해 주세요.')
        print('    조작(관리자)은 이 컴퓨터에서만 됩니다.')
    print('')
    print('    이 검은 창은 닫지 마세요. 닫으면 앱이 꺼집니다.')
    print('  ============================================================')
    print('')
    sys.stdout.flush()
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        srv.server_close()
    return 0


if __name__ == '__main__':
    sys.exit(main())
