"""Real-browser test (optional): pip install playwright && python test/browser.py"""
import json, os, re, shutil, subprocess, sys, tempfile, threading, time, pathlib
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp())
OUT.mkdir(exist_ok=True)
queue, sent = [], []

class TG(BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_POST(self):
        data = json.loads(self.rfile.read(int(self.headers.get('Content-Length', 0))) or b'{}')
        method, result = self.path.split('/')[-1], True
        if method == 'getMe': result = {'username': 'nova_test_bot'}
        elif method == 'getUpdates':
            time.sleep(.05); result = queue[:]; queue.clear()
        elif method == 'sendMessage': sent.append(data)
        body = json.dumps({'ok': True, 'result': result}).encode()
        self.send_response(200); self.end_headers(); self.wfile.write(body)

def code(tg, **extra):
    n = len(sent)
    queue.append({'update_id': int(time.time() * 1000), 'message': {'chat': {'id': tg, 'type': 'private'}, 'from': {'id': tg}, **extra}})
    for _ in range(100):
        time.sleep(.05)
        for m in sent[n:]:
            found = re.search(r'<code>(\d{10})</code>', m['text'])
            if found: return found[1]
    raise RuntimeError('no code')

tg = ThreadingHTTPServer(('127.0.0.1', 0), TG)
threading.Thread(target=tg.serve_forever, daemon=True).start()
data = tempfile.mkdtemp()
env = {**os.environ, 'PORT': '3912', 'DATABASE_URL': f'{data}/nova.db', 'TELEGRAM_BOT_TOKEN': 'T', 'OWNER_TELEGRAM_ID': '777',
       'TELEGRAM_API_BASE': f'http://127.0.0.1:{tg.server_port}'}
server = subprocess.Popen(['node', 'server.js'], cwd=ROOT, env=env)
errors = []

def wait(pg, js, seconds=10):
    end = time.time() + seconds
    while time.time() < end:
        if pg.evaluate(js): return
        time.sleep(.1)
    raise AssertionError('timeout: ' + js)

try:
    time.sleep(1.5)
    with sync_playwright() as p:
        args = ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream']
        browser = p.chromium.launch(channel=os.environ.get('CHANNEL', 'chrome'), args=args)
        def page(w, h):
            ctx = browser.new_context(viewport={'width': w, 'height': h}, permissions=['microphone', 'camera'])
            pg = ctx.new_page()
            pg.set_default_timeout(8000)
            pg.on('pageerror', lambda e: errors.append(str(e)))
            pg.on('console', lambda m: m.type == 'error' and errors.append(m.text))
            pg.goto('http://127.0.0.1:3912/')
            return pg
        o = page(1280, 800)
        o.wait_for_selector('#b-owner')
        o.screenshot(path=OUT / '1-login.png')
        o.click('#b-owner')
        o.fill('input[name=phone]', '+2480975'); o.fill('input[name=code]', code(777, text='/start'))
        o.click('form button[type=submit]')
        o.wait_for_selector('#shell')
        # group
        o.click('#b-new'); o.fill('.modal input >> nth=0', 'General Group'); o.click('#b-create')
        o.wait_for_selector('#text')
        o.click('#b-info'); invite = o.inner_text('#invite-code'); o.click('.modal >> text=بستن')

        u = page(390, 780)
        u.click('#b-normal')
        assert '[object' not in u.inner_text('.modal') and '/start' in u.inner_text('.modal')
        u.screenshot(path=OUT / '2-normal-login.png')
        queue.append({'update_id': 1, 'message': {'chat': {'id': 101, 'type': 'private'}, 'from': {'id': 101}, 'text': '/start'}})
        time.sleep(.3)
        u.fill('input[name=phone]', '09121111111'); u.fill('input[name=code]', code(101, contact={'user_id': 101, 'phone_number': '989121111111'}))
        u.fill('input[name=name]', 'Ali'); u.click('form button[type=submit]')
        u.wait_for_selector('#shell')
        u.click('#b-new'); u.fill('.modal input >> nth=1', invite); u.click('#b-join')
        u.wait_for_selector('#text')
        u.fill('#text', 'سلام به همه! ]کد تایید[ <img src=x onerror=alert(1)>'); u.click('#b-send')
        o.wait_for_selector('.spoiler')
        o.click('.spoiler'); assert 'shown' in o.get_attribute('.spoiler', 'class')
        assert o.locator('.bubble img').count() == 0, 'XSS'
        u.click('#b-stickers'); assert u.locator('.stickers').count() == 0, 'normal users have no stickers'
        # owner: stickers, colored text, reply, react, delete
        o.click('#b-stickers'); assert o.locator('.stickers .sticker').count() == 60
        o.screenshot(path=OUT / '3-stickers.png')
        o.click('[data-sticker="1"]'); o.click('[data-sticker="35"]'); o.click('#b-stickers')
        wait(u, "document.querySelectorAll('#messages .sticker').length === 2")
        o.click('#nav-settings'); o.click('[role=switch][aria-label="پیام رنگی متحرک"]')
        o.screenshot(path=OUT / '4-settings.png')
        o.click('#nav-chats'); o.click('[data-chat] >> text=General Group')
        o.fill('#text', '🌟 اینم پیام رنگی متحرک پرو! 🌟'); o.press('#text', 'Enter')
        u.wait_for_selector('.rainbow')
        u.click('.bubble >> nth=-1', position={'x': 8, 'y': 8}); u.click('.modal .icon >> nth=2')
        o.wait_for_selector('.reacts button')
        u.click('.bubble >> nth=-1', position={'x': 8, 'y': 8}); u.click('#m-reply')
        u.fill('#text', 'آره داداش، واقعاً بی‌نظیره!'); u.click('#b-send')
        o.wait_for_selector('.msg .quote')
        # media + voice
        png = OUT / 'pic.png'; u.screenshot(path=png)
        u.set_input_files('#attach', str(png)); o.wait_for_selector('.bubble img')
        u.click('[aria-label=voice]'); time.sleep(1.2); u.click('[aria-label=voice]')
        o.wait_for_selector('.bubble audio')
        o.screenshot(path=OUT / '5-desktop-chat.png')
        u.screenshot(path=OUT / '6-mobile-chat.png')
        n = u.locator('.msg').count()
        u.click('.msg.mine .bubble >> nth=0', position={'x': 8, 'y': 8}); u.click('#m-delete')
        wait(o, f"document.querySelectorAll('.msg').length === {n - 1}")
        u.click('#b-back'); u.screenshot(path=OUT / '7-mobile-list.png')
        # language, search, private chat and video call (owner starts it)
        o.click('#nav-contacts'); o.fill('#search', 'Ali'); o.click('.scroll .row .row')
        o.fill('#text', 'خصوصی'); o.press('#text', 'Enter')
        u.wait_for_selector('[data-chat] >> text=Owner')
        o.click('[aria-label="تماس تصویری"]')
        u.click('#b-answer')
        wait(u, "[...document.querySelectorAll('.modal video')].some(v => v.videoWidth > 0 && !v.muted)", 15)
        o.click('.modal .btn.danger')
        u.wait_for_selector('.modal', state='detached')
        u.click('#nav-settings'); u.click('#b-theme'); u.click('[data-theme=space]')
        assert 'simple-midnight' in u.get_attribute('body', 'class'), 'neon theme must stay locked'
        u.click('[data-theme=ocean]'); u.click('.modal >> text=بستن')
        u.click('.lang >> text=EN'); assert u.get_attribute('html', 'dir') == 'ltr'
        u.screenshot(path=OUT / '8-mobile-settings-en.png')
        o.click('#nav-settings')
        for theme in ('hearts', 'poetry'):
            o.click('#b-theme'); o.click(f'[data-theme={theme}]'); o.click('.modal >> text=بستن'); time.sleep(.5)
            o.screenshot(path=OUT / f'9-{theme}.png')
        o.click('#a-users'); o.wait_for_selector('.modal .section'); o.click('.modal >> text=بستن')
        o.click('#a-chats'); o.fill('.modal input', '12'); o.click('.modal >> text=افزودن'); o.wait_for_selector('.modal >> text=14 عضو')
        o.click('.modal >> text=بستن')
        g = page(390, 780); g.click('#b-guest'); g.wait_for_selector('#guest-left')
        g.reload(); g.wait_for_selector('#guest-left')
        u.click('#b-logout'); u.wait_for_selector('#b-normal')
        browser.close()
finally:
    server.terminate(); tg.shutdown(); shutil.rmtree(data, ignore_errors=True)
print('ERRORS:', errors) if errors else print('BROWSER TEST PASSED', OUT)
sys.exit(1 if errors else 0)
