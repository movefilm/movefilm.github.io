#!/usr/bin/env python3
"""重新產生網站素材（手動執行：GitHub → Actions → build-assets → Run workflow）

  images  作品封面：YouTube 劇照、直式作品封面、頻道大頭貼 → img/
  fonts   源樣黑體：只留下網站用到的字 → font/
  share   分享預覽圖與網站圖示 → img/
"""
import base64, io, json, pathlib, re, shutil, subprocess, sys, tempfile, urllib.request
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw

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


def save(im, path, q):
    path.parent.mkdir(parents=True, exist_ok=True)
    im.convert('RGB').save(path, 'WEBP', quality=q, method=6)


def tone(im):
    return '#%02x%02x%02x' % im.convert('RGB').resize((1, 1), Image.BOX).getpixel((0, 0))


def images():
    spec = json.loads((ROOT / 'tools/assets.json').read_text('utf8'))
    meta = IMG / 'meta.json'
    tones = json.loads(meta.read_text()) if meta.exists() else {}
    bad, widths = [], {}

    def still(vid, frame, kind='wide', opt=0):
        im = Image.open(io.BytesIO(get(f"https://i.ytimg.com/vi/{vid}/{f'maxres{frame}' if frame else 'maxresdefault'}.jpg"))).convert('RGB')
        if kind == 'tall':                                  # 直式影片放在橫式畫面裡：取中間那一條
            im = cover(im, 540, 960, opt or .5)
            save(im, IMG / f't/{vid}-540.webp', 80)
        else:
            cut = round(im.height * opt)                    # 去掉上下黑邊
            im = cover(im.crop((0, cut, im.width, im.height - cut)), 1280, 720)
            save(im, IMG / f'w/{vid}-1280.webp', 76)
            save(im.resize((800, 450), Image.LANCZOS), IMG / f'w/{vid}-800.webp', 74)
        tones[vid] = tone(im)

    def tall(code, url):
        im = Image.open(io.BytesIO(get(url))).convert('RGB')
        widths[code] = im.width
        cut = round(im.width * spec['trim'].get(code, 0))   # 去掉封面邊緣的黑線、黑角
        im = im.crop((cut, cut, im.width - cut, im.height - cut))
        big = cover(im, 1080, 1920)
        if big.width >= 900: save(big, IMG / f't/{code}-1080.webp', 74)
        save(cover(im, 540, 960), IMG / f't/{code}-540.webp', 76)
        tones[code] = tone(big)

    def avatar(slug, url):
        save(cover(Image.open(io.BytesIO(get(url))).convert('RGB'), 176, 176), IMG / f'ch/{slug}.webp', 84)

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
    meta.write_text(json.dumps(tones, indent=0, sort_keys=True))
    print(f'{len(jobs) - len(bad)}/{len(jobs)} 張完成｜直式封面原始寬度 {widths}')
    for b in bad: print('失敗：', b)


def fonts():
    """網站上出現的每一個字，加上標點與英數。"""
    draft = ROOT / 'next.html'                              # 有草稿頁時，以草稿頁為準
    text = ''.join(p.read_text('utf8') for p in [*([draft] if draft.exists() else ROOT.glob('*.html')), *ROOT.glob('*.js')])
    text = re.sub(r'data:image/[^"]+', '', text)
    chars = {c for c in text if ord(c) >= 32} | {chr(c) for c in range(32, 127)} | set('　、。，．・：；！？「」『』（）《》〈〉【】—…⋯～％＋－×÷→↗←↓↑’“”‘｜／')
    FONT.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        tmp = pathlib.Path(tmp)
        (tmp / 'c.txt').write_text(''.join(sorted(chars)), 'utf8')
        for name, weight in (('R', 400), ('M', 500)):
            src = tmp / f'{name}.otf'
            src.write_bytes(get(f'https://raw.githubusercontent.com/ButTaiwan/genyog-font/master/otf/TW/GenYoGothic2TW-{name}.otf'))
            out = FONT / f'genyo-{weight}.woff2'
            subprocess.run([sys.executable, '-m', 'fontTools.subset', str(src), f"--text-file={tmp / 'c.txt'}", '--flavor=woff2',
                            '--layout-features=kern,palt,halt', '--no-hinting', f'--output-file={out}'], check=True)
            print(out.name, len(chars), '字', out.stat().st_size // 1024, 'KB')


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
