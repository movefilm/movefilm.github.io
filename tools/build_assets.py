#!/usr/bin/env python3
"""重新產生網站素材（手動執行：GitHub → Actions → build-assets → Run workflow）

  images  作品封面：YouTube 劇照、直式作品封面、頻道大頭貼 → img/
          每張存兩份：AVIF（小很多，新瀏覽器用）和 WebP（備用），再加一張超小的模糊預覽 → img/lq.js
  fonts   源樣黑體：只留下網站用到的字，拆成首屏先載、其他後載 → font/
  share   分享預覽圖與網站圖示 → img/
"""
import base64, functools, html, http.server, io, json, pathlib, re, shutil, subprocess, sys, tempfile, threading, urllib.request
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw, ImageFilter

ROOT = pathlib.Path(__file__).resolve().parent.parent
IMG, FONT = ROOT / 'img', ROOT / 'font'
UA = {'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/140 Safari/537.36'}


def get(url):
    if url.startswith('data:'):
        return base64.b64decode(url.split(',', 1)[1])
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
        return r.read()


def cover(im, w, h, cx=.5):
    """置中裁切成 w:h，只縮小、不放大。"""
    r = w / h
    if im.width / im.height > r:
        nw = im.height * r
        x = min(max(im.width * cx - nw / 2, 0), im.width - nw)
        im = im.crop((round(x), 0, round(x + nw), im.height))
    else:
        nh = im.width / r
        y = (im.height - nh) / 2
        im = im.crop((0, round(y), im.width, round(y + nh)))
    return im.resize((w, h), Image.LANCZOS) if im.width > w else im


def save(im, path, webp, avif):
    path.parent.mkdir(parents=True, exist_ok=True)
    im = im.convert('RGB')
    im.save(path.with_suffix('.webp'), 'WEBP', quality=webp, method=6)
    im.save(path.with_suffix('.avif'), 'AVIF', quality=avif, speed=4)


def tiny(im):
    """圖片還在路上時，先墊著的模糊預覽（約 100 bytes），調淡一點，跟白底比較安靜。"""
    b, up = io.BytesIO(), im.height > im.width
    im = im.convert('RGB').resize((36, 64) if up else (64, 36), Image.BOX).filter(ImageFilter.GaussianBlur(6))
    im = Image.blend(im.resize((9, 16) if up else (16, 9), Image.BOX), Image.new('RGB', (9, 16) if up else (16, 9), '#f4f4f4'), .35)
    im.save(b, 'WEBP', quality=50, method=6)
    return base64.b64encode(b.getvalue()).decode()


def images():
    spec = json.loads((ROOT / 'tools/assets.json').read_text('utf8'))
    small = IMG / 'lq.js'
    tones = json.loads(small.read_text().split('=', 1)[1].rstrip(';\n')) if small.exists() else {}
    bad, widths = [], {}
    listed = re.findall(r'^  (?:long|event): \[(.*?)^  \]', (ROOT / 'site.js').read_text('utf8'), re.S | re.M)
    for line in '\n'.join(listed).splitlines():             # 新加的長片還沒指定畫面時，先用第 2 張
        m = re.search(r'id: "([\w-]{11})"', line)
        if m: spec['stills'].setdefault(m[1], [2, 'tall', .5] if 'cat: "sponsored"' in line else [2])

    def still(vid, frame, kind='wide', opt=0):
        im = Image.open(io.BytesIO(get(f"https://i.ytimg.com/vi/{vid}/{f'maxres{frame}' if frame else 'maxresdefault'}.jpg"))).convert('RGB')
        if kind == 'tall':                                  # 直式影片放在橫式畫面裡：取中間那一條
            im = cover(im, 540, 960, opt or .5)
            save(im, IMG / f't/{vid}-540.webp', 80, 52)
        else:
            cut = round(im.height * opt)                    # 去掉上下黑邊
            im = cover(im.crop((0, cut, im.width, im.height - cut)), 1280, 720)
            save(im, IMG / f'w/{vid}-1280.webp', 76, 54)
            save(im.resize((800, 450), Image.LANCZOS), IMG / f'w/{vid}-800.webp', 74, 50)
        tones[vid] = tiny(im)

    def tall(code, url):
        im = Image.open(io.BytesIO(get(url))).convert('RGB')
        widths[code] = im.width
        cut = round(im.width * spec['trim'].get(code, 0))   # 去掉封面邊緣的黑線、黑角
        im = im.crop((cut, cut, im.width - cut, im.height - cut))
        big = cover(im, 1080, 1920)
        if big.width >= 900: save(big, IMG / f't/{code}-1080.webp', 74, 54)
        save(cover(im, 540, 960), IMG / f't/{code}-540.webp', 76, 50)
        tones[code] = tiny(big)

    def avatar(slug, url):
        save(cover(Image.open(io.BytesIO(get(url))).convert('RGB'), 176, 176), IMG / f'ch/{slug}.webp', 84, 60)

    jobs = [(still, k, *v) for k, v in spec['stills'].items()]
    page = (ROOT / 'index.html').read_text('utf8')
    for slug, src in spec['avatars'].items():
        if not src.startswith('http'):                      # 舊網站裡直接寫在頁面上的大頭貼
            m = re.search(re.escape(src) + r'.*?img: "(data:image/[^"]+)"', page)
            if not m: continue
            src = m[1]
        jobs.append((avatar, slug, src))
    covers = ROOT / 'tools/covers.txt'                      # 每行：代碼 封面網址
    if covers.exists():
        jobs += [(tall, *l.split()) for l in covers.read_text().splitlines() if l.strip()]

    def run(job):
        try: job[0](*job[1:])
        except Exception as e: bad.append(f'{job[1]} → {type(e).__name__} {str(e)[:120]}')

    IMG.mkdir(exist_ok=True)
    with ThreadPoolExecutor(8) as ex: list(ex.map(run, jobs))
    small.write_text('window.LQ=' + json.dumps(tones, separators=(',', ':'), sort_keys=True) + ';\n')
    (IMG / 'meta.json').unlink(missing_ok=True)
    print(f'{len(jobs) - len(bad)}/{len(jobs)} 張完成｜直式封面原始寬度 {widths}')
    for b in bad: print('失敗：', b)


PROBE = """<script>
addEventListener('load', async () => {
  const wait = ms => new Promise(r => setTimeout(r, ms)), S = { a4: new Set, a5: new Set, b4: new Set, b5: new Set };
  const walk = () => {
    const it = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n; n = it.nextNode();) {
      const p = n.parentElement;
      if (/^(SCRIPT|STYLE|NOSCRIPT)$/.test(p.tagName)) continue;
      const k = (p.closest('#nav,.hero') ? 'a' : 'b') + (parseInt(getComputedStyle(p).fontWeight) >= 450 ? 5 : 4);
      for (const c of n.data) S[k].add(c);
    }
  };
  await wait(300); walk();
  for (const t of document.querySelectorAll('[role=tab]')) {
    t.click(); await wait(50); walk();
    for (const b of document.querySelectorAll('.sub button')) { b.click(); walk(); }
  }
  const top = new Set(Object.values(SITE.hero).flat(3)), put = t => { for (const c of t) S.b4.add(c); };   // 首頁大圖會輪播到的片名
  for (const w of [...SITE.long, ...SITE.event, ...SITE.short]) if (top.has(w.id)) put(w.t + w.c);
  for (const s of SITE.drama) if (s.ep.some(id => top.has(id))) put(s.name + s.c + s.sub.join('') + '第一二三四五六七八九十話');
  const o = document.createElement('script'); o.type = 'application/json'; o.id = 'probe';
  o.textContent = JSON.stringify(Object.fromEntries(Object.entries(S).map(([k, v]) => [k, [...v].map(c => c.codePointAt(0))])));
  document.body.append(o);
});
</script>"""


def glyphs(page):
    """用瀏覽器打開網站、每個分頁點一次，記下哪些字用哪個粗細、哪些字在首屏。"""
    chrome = shutil.which('google-chrome') or shutil.which('chromium')
    quiet = type('H', (http.server.SimpleHTTPRequestHandler,), {'log_message': lambda *a: None})
    web = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(quiet, directory=str(ROOT)))
    threading.Thread(target=web.serve_forever, daemon=True).start()
    copy = ROOT / '__probe.html'
    try:
        copy.write_text(page.read_text('utf8').replace('</body>', PROBE + '</body>'), 'utf8')
        dom = subprocess.run([chrome, '--headless=new', '--no-sandbox', '--window-size=1440,900', '--virtual-time-budget=9000', '--dump-dom',
                              f'http://127.0.0.1:{web.server_port}/{copy.name}'], check=True, capture_output=True, timeout=120).stdout.decode('utf8')
        data = json.loads(html.unescape(re.search(r'<script type="application/json" id="probe">(.*?)</script>', dom, re.S)[1]))
        return {k: {chr(c) for c in v if c >= 32} for k, v in data.items()}
    finally:
        copy.unlink(missing_ok=True); web.shutdown()


def spans(chars):
    """{'A','B','D'} → U+41-42,U+44"""
    out = []
    for c in sorted(map(ord, chars)):
        if out and c == out[-1][1] + 1: out[-1][1] = c
        else: out.append([c, c])
    return ','.join(f'U+{a:X}' if a == b else f'U+{a:X}-{b:X}' for a, b in out)


def fonts():
    """每個粗細三份：a 首屏（頁面一開始就載）、b 其他段落、c 備用字（平常不會下載）。"""
    page = ROOT / 'next.html'                               # 有草稿頁時，以草稿頁為準
    if not page.exists(): page = ROOT / 'index.html'
    js = ''.join(p.read_text('utf8') for p in ROOT.glob('*.js'))
    every = {c for c in page.read_text('utf8') + (ROOT / '404.html').read_text('utf8') + js if ord(c) >= 32}
    latin = {chr(c) for c in range(32, 127)} | set('　、。，．・：；！？「」『』（）《》—…～／→↗✓’')
    code = re.sub(r'/\*.*?\*/', '', (ROOT / 'app.js').read_text('utf8'), flags=re.S)
    say = {c for c in code if ord(c) > 127}                 # 程式裡會跳出來的提示文字
    use = glyphs(page)
    css = []
    for f in FONT.glob('genyo-*'): f.unlink()
    FONT.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        tmp = pathlib.Path(tmp)
        for name, weight in (('R', 400), ('M', 500)):
            src = tmp / f'{name}.otf'
            src.write_bytes(get(f'https://raw.githubusercontent.com/ButTaiwan/genyog-font/master/otf/TW/GenYoGothic2TW-{name}.otf'))
            a = use[f'a{weight // 100}'] | set('　')
            b = (use[f'b{weight // 100}'] | latin | say) - a
            for part, chars in (('a', a), ('b', b), ('c', every - a - b)):
                if not chars: continue
                (tmp / 'c.txt').write_text(''.join(sorted(chars)), 'utf8')
                out = FONT / f'genyo-{weight}-{part}.woff2'
                subprocess.run([sys.executable, '-m', 'fontTools.subset', str(src), f"--text-file={tmp / 'c.txt'}", '--flavor=woff2',
                                '--layout-features=kern,palt,halt', '--no-hinting', f'--output-file={out}'], check=True)
                if part != 'a':
                    css.append(f'@font-face{{font-family:"GenYo";font-weight:{weight};font-display:swap;src:url({out.name}) format("woff2");unicode-range:{spans(chars)}}}')
                print(out.name, len(chars), '字', out.stat().st_size // 1024, 'KB')
    (FONT / 'genyo.css').write_text('\n'.join(css) + '\n')


def share():
    chrome = shutil.which('google-chrome') or shutil.which('chromium')
    with tempfile.TemporaryDirectory() as tmp:
        png = pathlib.Path(tmp) / 'og.png'
        subprocess.run([chrome, '--headless=new', '--no-sandbox', '--hide-scrollbars', '--allow-file-access-from-files', '--virtual-time-budget=4000',
                        '--window-size=1200,630', f'--screenshot={png}', (ROOT / 'tools/og.html').as_uri()], check=True, stderr=subprocess.DEVNULL)
        Image.open(png).convert('RGB').crop((0, 0, 1200, 630)).save(IMG / 'og.jpg', quality=86, optimize=True, progressive=True)
    for size in (180, 512):                                 # 圖示：一個 16:9，剛好是三個 9:16
        k = 4; S = size * k
        im = Image.new('RGB', (S, S), '#ffffff'); d = ImageDraw.Draw(im)
        W = S * .64; H = W * 9 / 16; w = W * 81 / 256; g = W * 13 / 512
        for i in range(3):
            x, y = (S - W) / 2 + i * (w + g), (S - H) / 2
            d.rounded_rectangle((x, y, x + w, y + H), radius=W * .03, fill='#232323')
        im.resize((size, size), Image.LANCZOS).save(IMG / f'icon-{size}.png', optimize=True)
    print('分享圖與圖示完成')


if __name__ == '__main__':
    for step in sys.argv[1:] or ['images', 'fonts', 'share']:
        {'images': images, 'fonts': fonts, 'share': share}[step]()
