"""Playwright QA for TOEIC Dictionary.
Usage: python3 qa/run_qa.py  (serves repo on :8123 including /Toeic/ subpath, writes qa/report.json + qa/screenshots/*)
"""
import functools
import http.server
import json
import os
import socketserver
import threading
import time
from playwright.sync_api import sync_playwright

VPS = [
    (320, 740), (360, 800), (390, 844), (430, 932), (844, 390), (932, 430),
    (768, 1024), (820, 1180), (1180, 820), (1024, 768), (1366, 768), (1440, 900), (1920, 1080)
]
ROUTES = 'welcome dashboard dictionary word flashcards review roadmap grammar listening reading speaking writing mocktest buddy settings data'.split()


class SubpathHandler(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, path):
        if path == '/Toeic' or path.startswith('/Toeic/'):
            path = path[6:] or '/'
        return super().translate_path(path)

    def log_message(self, format, *args):
        pass


class ReusableTCPServer(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True


def start_server(port=8123):
    handler = functools.partial(SubpathHandler, directory='.')
    try:
        httpd = ReusableTCPServer(('127.0.0.1', port), handler)
    except OSError:
        httpd = ReusableTCPServer(('127.0.0.1', 0), handler)
    actual_port = httpd.server_address[1]
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    return httpd, actual_port


def prof(w):
    return 'mobile' if w < 600 else 'tablet' if w < 1024 else 'desktop' if w < 1440 else 'large'


def main():
    os.makedirs('qa/screenshots', exist_ok=True)
    srv, port = start_server(8123)
    time.sleep(0.3)
    R = {}
    base_urls = [f'http://127.0.0.1:{port}/index.html', f'http://127.0.0.1:{port}/Toeic/index.html']
    U = base_urls[0]
    try:

        with sync_playwright() as p:
            b = p.chromium.launch()
            for w, h in VPS:
                k = f'{w}x{h}'
                r = R[k] = {'profile': prof(w), 'issues': []}
                errs = []
                ctx = b.new_context(viewport={'width': w, 'height': h}, has_touch=w < 1024, device_scale_factor=1)
                pg = ctx.new_page()
                pg.on('pageerror', lambda e: errs.append(str(e)))
                pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
                pg.goto(U)
                pg.wait_for_selector('#main h1')

                for rt in ROUTES:
                    pg.evaluate(f"location.hash='#/{rt}'")
                    pg.wait_for_timeout(80)
                    o = pg.evaluate("""()=>({
                        ov: document.documentElement.scrollWidth - innerWidth,
                        h1: !!document.querySelector('#main h1'),
                        cur: !!document.querySelector('[aria-current=page]'),
                        clip: [...document.querySelectorAll('.btn,.chip,.nv:not([hidden]),.badge')].filter(e=>e.offsetParent&&getComputedStyle(e).overflow!='visible'&&e.scrollWidth>e.clientWidth+1&&e.getBoundingClientRect().width>20).length,
                        small: [...document.querySelectorAll('#main .btn,#main .chip,.bn a,.bn button,.hdr .btn')].filter(e=>{const rc=e.getBoundingClientRect();return rc.width&&(rc.width<43.5||rc.height<43.5)}).length
                    })""")
                    assert o['h1'], f'{k} {rt}: empty route'
                    if o['ov'] > 0:
                        r['issues'].append(f'{rt}: horizontal overflow {o["ov"]}px')
                    if rt not in ('word', 'welcome') and not o['cur']:
                        r['issues'].append(f'{rt}: no active nav')
                    if o['clip']:
                        r['issues'].append(f'{rt}: {o["clip"]} clipped controls')
                    if o['small']:
                        r['issues'].append(f'{rt}: {o["small"]} targets <44px')

                pg.evaluate("location.hash='#/dashboard'")
                pg.wait_for_timeout(300)
                pg.screenshot(path=f'qa/screenshots/{k}-dashboard.png')

                # Robot Buddy chat geometry & interactions (no '-' button in header)
                pg.click('.fab')
                pg.wait_for_timeout(200)
                assert pg.locator('.chat [data-a=min]').count() == 0, f'{k}: unexpected minimize button'
                c = pg.evaluate("""()=>{const r=e=>e.getBoundingClientRect(),c=r(document.querySelector('.chat')),x=r(document.querySelector('.chat [data-a=close]')),f=r(document.querySelector('.chat form')),n=document.querySelector('.bn'),nb=n&&getComputedStyle(n).display!='none'?r(n).top:innerHeight;
                    return{inVp:c.left>=0&&c.top>=0&&c.right<=innerWidth&&c.bottom<=innerHeight,close:x.left>=c.left&&x.right<=c.right+0.5&&x.top>=c.top&&x.bottom<=c.bottom,form:f.bottom<=c.bottom+0.5&&f.top>c.top,navOverlap:c.bottom>nb+0.5}}""")
                r['chat'] = c
                assert c['inVp'] and c['close'] and c['form'] and not c['navOverlap'], f'{k}: bad chat geometry {c}'

                pg.fill('.chat input', 'thi thử')
                pg.press('.chat input', 'Enter')
                pg.wait_for_timeout(100)
                assert pg.locator('.chat .msg').count() >= 3, f'{k}: buddy did not reply'
                pg.click('.chat [data-a=close]')
                pg.wait_for_timeout(100)
                assert pg.locator('.chat').is_hidden() and pg.locator('.fab').is_visible(), f'{k}: buddy close failed'

                # Toast non-overlap check on Settings (trigger via Save/Reset prefs button or export)
                pg.evaluate("location.hash='#/settings'")
                pg.wait_for_timeout(100)
                pg.click('[data-act=resetPrefs]')
                pg.wait_for_timeout(150)
                toast_ov = pg.evaluate("""()=>{
                    const r=e=>e.getBoundingClientRect();
                    const ov=(a,b)=>!(a.right<=b.left||a.left>=b.right||a.bottom<=b.top||a.top>=b.bottom);
                    const ts=[...document.querySelectorAll('.toast')].map(r);
                    const btns=[...document.querySelectorAll('#main .btn, .fab, .bn a, .bn button')].filter(e=>e.offsetParent).map(r);
                    return ts.some(t=>btns.some(b=>ov(t,b)));
                }""")
                if toast_ov:
                    r['issues'].append('toast overlaps action buttons')
                r['console_errors'] = errs[:5]
                assert not errs, f'{k}: console errors {errs[:3]}'
                ctx.close()

            # Behaviour & subpath /Toeic/ tests
            B = {}
            for idx, url in enumerate(base_urls):
                label = 'root' if idx == 0 else 'subpath_Toeic'
                ctx = b.new_context(viewport={'width': 1366, 'height': 768})
                pg = ctx.new_page()
                pg.goto(url)
                pg.wait_for_selector('#ob-name')
                pg.fill('#ob-name', 'Minh Hoàng')
                pg.click('[data-act=obstart]')
                pg.wait_for_selector('[data-eval-group="graded"]')
                assert 'Chưa hỗ trợ chấm điểm tự động' in pg.inner_text('#main'), f'{label}: dashboard honest evaluation missing'
                B[f'{label}_dashboard_eval'] = True

                # Flashcards 10 cards + reload resume
                pg.goto(url + '#/flashcards')
                pg.wait_for_selector('[data-act=fstart]')
                pg.click('[data-act=fstart]')
                pg.click('[data-act=flip]')
                pg.click('[data-act=fnext]')
                pg.reload()
                pg.wait_for_selector('#main h1')
                pg.goto(url + '#/flashcards')
                pg.wait_for_timeout(150)
                txt = pg.inner_text('#main')
                assert '2 / 10' in txt and '/ 10' in txt, f'{label}: flashcard resume failed'
                B[f'{label}_flashcard_10_resume'] = True

                # Mocktest Start screen, Timer, Pause/Resume, L&R, History & no leak before confirm
                pg.goto(url + '#/mocktest')
                pg.wait_for_selector('[data-act=mstart]')
                pg.click('[data-act=mstart]')
                pg.wait_for_selector('[data-act=ans]')
                assert pg.locator('#mk-timer').count() == 1, f'{label}: mock timer missing'
                pg.click('[data-act=mpause]')
                pg.wait_for_selector('[data-act=mresume]')
                assert pg.locator('[data-act=ans]').count() == 0, f'{label}: question visible while paused'
                pg.click('[data-act=mresume]')
                pg.wait_for_selector('[data-act=ans]')
                pg.click('[data-act=ans][data-arg="0"]')
                assert pg.locator('.opt.ok').count() == 0, f'{label}: answer leaked before confirm'
                pg.click('[data-act=msubmit]')
                assert 'Xác nhận' in pg.inner_text('#main'), f'{label}: summary missing confirm'
                pg.click('[data-act=mconfirm]')
                pg.wait_for_selector('dialog[open]')
                pg.click('dialog [data-v=ok]')
                pg.wait_for_timeout(150)
                assert pg.locator('.opt.ok').count() == 1, f'{label}: answer not revealed after confirm'
                assert pg.locator('.qmap .chip.ok, .qmap .chip.bad').count() >= 1, f'{label}: question map ok/bad missing'
                assert 'Option A' not in pg.inner_text('#main'), f'{label}: Option A leaked in choices'
                pg.click('[data-act=mreset]')
                pg.wait_for_selector('[data-act=mstart]')
                assert 'Lịch sử 10 lần thi gần nhất' in pg.inner_text('#main'), f'{label}: mock history missing'
                # Mocktest L&R 40 mode: TTS, no transcript, reload persistence (pool, order, answers, marked, time)
                pg.click('[data-act=mmode]:has-text("TOEIC L&R Rút gọn")')
                pg.wait_for_selector('[data-act=mstart]')
                pg.click('[data-act=mstart]')
                pg.wait_for_selector('[data-act=mplay]')
                assert 'Từng lượt thoại' not in pg.inner_text('#main'), f'{label}: mock LR leaked transcript'
                assert 'Câu 1 / 40' in pg.inner_text('#main'), f'{label}: LR40 total != 40'
                pg.click('[data-act=ans][data-arg="1"]')
                pg.click('[data-act=mmark]')
                q0_text = pg.inner_text('.card.q h3')
                pg.reload()
                pg.wait_for_selector('#main h1')
                pg.goto(url + '#/mocktest')
                pg.wait_for_selector('[data-act=ans]')
                assert 'Câu 1 / 40' in pg.inner_text('#main') and pg.inner_text('.card.q h3') == q0_text, f'{label}: LR40 reload failed'
                assert pg.locator('.opt.sel').count() == 1 and 'Bỏ đánh dấu' in pg.inner_text('#main'), f'{label}: LR40 answer/mark lost on reload'
                B[f'{label}_mocktest_lr40_reload'] = True

                # Mocktest L&R 200 mode: reload persistence
                pg.click('[data-act=msubmit]')
                pg.click('[data-act=mconfirm]')
                pg.wait_for_selector('dialog[open]')
                pg.click('dialog [data-v=ok]')
                pg.wait_for_timeout(150)
                pg.click('[data-act=mreset]')
                pg.click('[data-act=mmode]:has-text("TOEIC L&R Đầy đủ")')
                pg.wait_for_selector('[data-act=mstart]')
                pg.click('[data-act=mstart]')
                pg.wait_for_selector('[data-act=ans]')
                assert 'Câu 1 / 200' in pg.inner_text('#main'), f'{label}: LR200 total != 200'
                pg.click('[data-act=ans][data-arg="0"]')
                pg.reload()
                pg.wait_for_selector('#main h1')
                pg.goto(url + '#/mocktest')
                pg.wait_for_selector('[data-act=ans]')
                assert 'Câu 1 / 200' in pg.inner_text('#main') and pg.locator('.opt.sel').count() == 1, f'{label}: LR200 reload failed'

                # Part 1 no-shuffle verification & legacy shuffled Part 1 session recovery
                part1_check = pg.evaluate("""async () => {
                    const s = JSON.parse(localStorage.getItem('tw.sessions.mirror.v1') || '{}');
                    const m = s.mocktest;
                    if (!m || !Array.isArray(m.qids)) return {ok: false, reason: 'no session'};
                    const p1Idx = m.qids.findIndex(k => String(k).startsWith('L:part1-'));
                    if (p1Idx < 0) return {ok: true, skipped: true};
                    const perm = m.perms[p1Idx];
                    const isIdent = Array.isArray(perm) && perm.every((v, i) => v === i);
                    m.perms[p1Idx] = [3, 2, 1, 0];
                    m.ans[p1Idx] = 2;
                    m.cur = p1Idx;
                    localStorage.setItem('tw.sessions.mirror.v1', JSON.stringify(s));
                    return {ok: isIdent, p1Idx};
                }""")
                assert part1_check['ok'], f'{label}: Part 1 permutation was shuffled: {part1_check}'
                if not part1_check.get('skipped'):
                    pg.reload()
                    pg.wait_for_selector('#main h1')
                    pg.goto(url + '#/mocktest')
                    pg.wait_for_selector('[data-act=ans]')
                    legacy_ok = pg.evaluate("""(idx) => {
                        const s = JSON.parse(localStorage.getItem('tw.sessions.mirror.v1') || '{}');
                        const m = s.mocktest;
                        return m.perms[idx].every((v, i) => v === i) && m.ans[idx] === 2;
                    }""", part1_check['p1Idx'])
                    assert legacy_ok, f'{label}: legacy shuffled Part 1 recovery failed'

                # Timer 5-min warn, 1-min err, and auto-submit on expiry without duplicate
                pg.evaluate("""() => {
                    const s = JSON.parse(localStorage.getItem('tw.sessions.mirror.v1') || '{}');
                    s.mocktest.limitSec = 300; s.mocktest.elapsedMs = 1000; s.mocktest.startedAt = Date.now();
                    localStorage.setItem('tw.sessions.mirror.v1', JSON.stringify(s));
                }""")
                pg.reload(); pg.wait_for_selector('#main h1'); pg.goto(url + '#/mocktest')
                pg.wait_for_selector('#mk-timer.badge-warn')
                pg.evaluate("""() => {
                    const s = JSON.parse(localStorage.getItem('tw.sessions.mirror.v1') || '{}');
                    s.mocktest.limitSec = 60; s.mocktest.elapsedMs = 1000; s.mocktest.startedAt = Date.now();
                    localStorage.setItem('tw.sessions.mirror.v1', JSON.stringify(s));
                }""")
                pg.reload(); pg.wait_for_selector('#main h1'); pg.goto(url + '#/mocktest')
                pg.wait_for_selector('#mk-timer.badge-err')
                pg.evaluate("""() => {
                    const s = JSON.parse(localStorage.getItem('tw.sessions.mirror.v1') || '{}');
                    s.mocktest.limitSec = 2; s.mocktest.elapsedMs = 2000; s.mocktest.startedAt = Date.now();
                    localStorage.setItem('tw.sessions.mirror.v1', JSON.stringify(s));
                }""")
                pg.reload(); pg.wait_for_selector('#main h1'); pg.goto(url + '#/mocktest')
                pg.wait_for_timeout(1400)
                assert 'Đáp án và giải thích' in pg.inner_text('#main') and pg.locator('#mk-timer').count() == 0, f'{label}: timer auto-submit failed'
                B[f'{label}_mocktest_flow'] = True

                # Listening: Part 1 title & transcript hidden before submit, revealed after
                pg.goto(url + '#/listening')
                pg.wait_for_selector('[data-act=lans]')
                lis_txt = pg.inner_text('#main')
                assert 'Từng lượt thoại' not in lis_txt and 'Hiện transcript' not in lis_txt, f'{label}: listening leaked transcript'
                assert 'Part Directions' in lis_txt and pg.locator('[data-act=lquestion],[data-act=lchoice],[data-act=lseg]').count() == 0, f'{label}: Part Directions missing or per-line audio still present'
                assert 'Bài nghe Part 1' in lis_txt, f'{label}: Part 1 placeholder title missing before submit'
                assert 'Option A' not in lis_txt, f'{label}: Option A leaked in listening Part 1'
                pg.click('[data-act=lans][data-arg="0"]')
                pg.click('[data-act=lconfirm]')
                pg.wait_for_timeout(150)
                if pg.locator('dialog[open]').count():
                    pg.click('dialog [data-v=ok]')
                    pg.wait_for_timeout(150)
                assert 'Transcript' in pg.inner_text('#main'), f'{label}: listening transcript not revealed after submit'
                assert pg.locator('[data-act=lseg],[data-act=rdtitle],[data-act=rddoc],[data-act=rdpassage],[data-act=rdquestion],[data-act=rdchoice]').count() == 0, f'{label}: per-item audio leaked'
                B[f'{label}_listening_flow'] = True

                # Mocktest: Ôn câu từng sai empty state & review past history item
                pg.goto(url + '#/mocktest')
                pg.click('[data-act=mreset]')
                pg.wait_for_selector('[data-act=mhist]')
                pg.click('[data-act=mhist]')
                pg.wait_for_timeout(150)
                assert 'Đáp án và giải thích' in pg.inner_text('#main'), f'{label}: mock history review failed'
                pg.click('[data-act=mreset]')
                pg.click('[data-act=mmode]:has-text("Ôn câu từng sai")')
                pg.wait_for_timeout(150)
                assert 'Không tải được ngân hàng câu hỏi' not in pg.inner_text('#main'), f'{label}: wrong mode threw load error'

                # Listening unified split layout
                pg.goto(url + '#/listening')
                pg.wait_for_selector('.read-split')

                # Reading: split layout & whole-passage submit
                pg.goto(url + '#/reading')
                pg.wait_for_selector('.read-split')
                assert pg.locator('[data-act=rdconfirm]').count() == 1, f'{label}: reading submit button missing'
                B[f'{label}_reading_flow'] = True

                # Buddy identity rule
                pg.click('.fab')
                pg.wait_for_timeout(150)
                pg.fill('.chat input', 'ai tạo ra bạn')
                pg.press('.chat input', 'Enter')
                pg.wait_for_timeout(450)
                assert 'Vũ Nguyễn Hoàng Phúc' in pg.inner_text('.chat .conv'), f'{label}: buddy creator identity missing'
                pg.click('.chat [data-a=close]')
                B[f'{label}_buddy_identity'] = True

                # Dictionary .scroll-pane, compact topic select, pagination & search
                pg.goto(url + '#/dictionary')
                pg.wait_for_selector('.dict-split .scroll-pane')
                assert pg.locator('select[data-ch=dtopic]').count() == 1, f'{label}: compact topic select missing'
                pg.click('[data-act=dpage][data-arg="1"]')
                pg.wait_for_timeout(100)
                assert 'trang 2/' in pg.inner_text('#res'), f'{label}: dict pagination failed'
                pg.fill('[data-in=dict]', 'zzzznotfound')
                pg.wait_for_timeout(150)
                assert 'Không tìm thấy' in pg.inner_text('#main'), f'{label}: dict empty state missing'
                B[f'{label}_dictionary_search'] = True

                # Đợt 9 checks: collapsed rail centering, résumé search + topic-tag badge, grammar highlights, qmap ok/bad, profile + Buddy 2.0
                pg.click('#col')
                pg.wait_for_timeout(120)
                rail_center = pg.evaluate("""() => {
                    const nv = document.querySelector('.shell.col .nv');
                    const sv = nv?.querySelector('svg');
                    if (!nv || !sv) return 999;
                    const nr = nv.getBoundingClientRect(), sr = sv.getBoundingClientRect();
                    return Math.abs((sr.left + sr.width / 2) - (nr.left + nr.width / 2));
                }""")
                assert rail_center < 2.0, f'{label}: collapsed rail icon off-center by {rail_center}px'
                pg.click('#col')

                pg.fill('[data-in=dict]', 'resume')
                pg.wait_for_timeout(150)
                assert 'résumé' in pg.inner_text('#main').lower(), f'{label}: accent-folded resume->résumé search failed'
                pg.click('#res .item >> nth=0')
                pg.wait_for_timeout(100)
                assert pg.locator('.badge.topic-tag').count() >= 1, f'{label}: topic-tag badge missing'

                pg.goto(url + '#/grammar')
                pg.wait_for_selector('.hl-legend')
                assert pg.locator('.hl-cue, .hl-scope, .hl-pos, .hl-ok').count() >= 2, f'{label}: grammar highlights missing'

                # Roadmap & Placement reload persistence
                pg.goto(url + '#/roadmap')
                pg.wait_for_selector('[data-act=rmtab]')
                pg.click('[data-act=rmtab]:has-text("Kiểm tra đầu vào")')
                pg.wait_for_selector('[data-act=pl_ans]')
                pg.click('[data-act=pl_ans] >> nth=0')
                pg.click('[data-act=pl_sub]')
                pg.wait_for_timeout(120)
                pg.reload()
                pg.wait_for_selector('#main h1')
                pg.goto(url + '#/roadmap')
                pg.click('[data-act=rmtab]:has-text("Kiểm tra đầu vào")')
                pg.wait_for_timeout(120)
                assert 'Làm lại' in pg.inner_text('#main'), f'{label}: placement persistence failed on reload'
                B[f'{label}_roadmap_placement_reload'] = True

                # Profile 24-char save / 10-char compact header
                long_name = 'Nguyen Van Minh Hoang 24'
                pg.click('#who')
                pg.wait_for_selector('#dlg-pname')
                pg.fill('#dlg-pname', long_name)
                pg.click('dialog [data-v=ok]')
                pg.wait_for_timeout(150)
                assert pg.inner_text('#who').strip() == long_name[:10], f'{label}: #who did not compact to 10 chars'
                saved_len = pg.evaluate("() => JSON.parse(localStorage.getItem('tw.prefs.v1')||'{}').learnerName?.length || 0")
                assert saved_len == len(long_name), f'{label}: profile learnerName truncated to {saved_len}'
                B[f'{label}_dot9_ui_profile_highlights'] = True

                # Backup page export button check
                pg.goto(url + '#/data')
                pg.wait_for_selector('[data-act=export]')
                assert pg.locator('#imp').count() == 1, f'{label}: backup import input missing'
                B[f'{label}_backup_controls'] = True

                # Speaking 17 sets accessible
                pg.goto(url + '#/speaking')
                pg.wait_for_timeout(150)
                assert pg.locator('[data-act=spsel]').count() == 17, f'{label}: speaking sets != 17'
                B[f'{label}_speaking_17_sets'] = True

                if label == 'subpath_Toeic':
                    # Wait for Service Worker registration and activation under /Toeic/
                    pg.evaluate("""async () => {
                        if (!('serviceWorker' in navigator)) return;
                        const reg = await navigator.serviceWorker.ready;
                        if (!navigator.serviceWorker.controller && reg.active) {
                            await new Promise(r => setTimeout(r, 200));
                        }
                    }""")
                    cdp = ctx.new_cdp_session(pg)
                    ctx.set_offline(True)
                    for attempt in range(6):
                        cdp.send('Network.clearBrowserCache')
                        pg.reload(wait_until='domcontentloaded')
                        pg.wait_for_selector('#main h1', timeout=5000)
                        assert len(pg.inner_text('#main').strip()) > 0, f'offline /Toeic/ blank on attempt {attempt+1}'
                    ctx.set_offline(False)
                    B['subpath_Toeic_offline_6x_no_http_cache'] = True

                ctx.close()

            b.close()
        R['behaviours'] = B
        with open('qa/report.json', 'w', encoding='utf-8') as f:
            json.dump(R, f, ensure_ascii=False, indent=1)
        vp_keys = [k for k in R if 'x' in k]
        lines = ['# QA Report (Playwright)', '', f'- Server port: {port}', f'- Viewports checked: {len(vp_keys)}', '', '## Behaviours']
        for k, v in B.items():
            lines.append(f'- `{k}`: {"PASS" if v else "FAIL"}')
        all_issues = [f'{k}: {iss}' for k in vp_keys for iss in R[k].get('issues', [])]
        if all_issues:
            lines += ['', '## Issues (FAIL)'] + [f'- {iss}' for iss in all_issues]
        with open('qa/REPORT_LATEST.md', 'w', encoding='utf-8') as f:
            f.write('\n'.join(lines) + '\n')
        assert not all_issues, f'UI QA failed with {len(all_issues)} issue(s): {all_issues[:5]}'
        print('QA_COMPLETE', json.dumps(B))
    finally:
        srv.shutdown()
        srv.server_close()


if __name__ == '__main__':
    main()
