/* 霂影像官網：互動。作品與聯絡資料請改 site.js */
(async () => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = t => String(t || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
const phone = matchMedia('(max-width: 639px)');
const wait = ms => new Promise(r => setTimeout(r, ms));

/* ---------- 作品目錄 ---------- */
const byDate = (a, b) => (b.date || '').localeCompare(a.date || '');
const long = SITE.long.slice().sort(byDate).map(w => ({ ...w, yt: 1, tall: w.cat === 'sponsored' }));
const event = SITE.event.slice().sort(byDate).map(w => ({ ...w, yt: 1 }));
const short = SITE.short.map(w => ({ ...w, tall: 1 }));
const num = '零一二三四五六七八九十';
const drama = SITE.drama.map(s => s.ep.map((id, i) => ({ id, tall: 1, t: `第${num[i + 1] || i + 1}話${s.sub[i] ? '　' + s.sub[i] : ''}`, c: s.name, by: s.c, ep: 1 })));
const all = [...long, ...event, ...short, ...drama.flat()], book = new Map(all.map(w => [w.id, w]));

/* 新瀏覽器用 AVIF（檔案小很多），舊的用 WebP */
const type = await new Promise(r => { const i = new Image(); i.onload = i.onerror = () => r(i.width === 2 ? 'avif' : 'webp'); i.src = 'data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUEAAADrbWV0YQAAAAAAAAAhaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAAAAAAAOcGl0bQAAAAAAAQAAAB5pbG9jAAAAAEQAAAEAAQAAAAEAAAETAAAAHwAAAChpaW5mAAAAAAABAAAAGmluZmUCAAAAAAEAAGF2MDFDb2xvcgAAAABqaXBycAAAAEtpcGNvAAAAFGlzcGUAAAAAAAAAAgAAAAIAAAAQcGl4aQAAAAADCAgIAAAADGF2MUOBIAAAAAAAE2NvbHJuY2x4AAEADQAGgAAAABdpcG1hAAAAAAAAAAEAAQQBAoMEAAAAJ21kYXQSAAoHOAA2kBDQaTISHEJi5OmmmmFgAACQNY48fRdQ'; });
const file = (w, big) => (w.tall ? `img/t/${w.id}-${big ? 1080 : 540}.` : `img/w/${w.id}-${big ? 1280 : 800}.`) + type;
const blur = w => window.LQ?.[w.id] ? ` style="background-image:url(data:image/webp;base64,${LQ[w.id]})"` : '';
const pic = (w, sizes) => `<img class="wait" src="${file(w)}"${w.tall ? '' : ` srcset="${file(w)} 800w, ${file(w, 1)} 1280w" sizes="${sizes}"`} alt="" loading="lazy" decoding="async" data-id="${w.id}">`;
const card = (w, { cls = '', by = true, t = w.t, sizes = '(max-width:639px) 60vw, (max-width:1080px) 42vw, 27vw' } = {}) => `
  <a class="card ${w.tall ? 'tall' : 'wide'} ${cls}" href="#v=${w.id}"><span class="ph"${blur(w)}>${pic(w, sizes)}</span><b>${esc(t)}</b>${by ? `<small>${esc(w.c)}</small>` : ''}</a>`;

/* 圖片載入後淡入。找不到封面時依序改試 WebP、YouTube 縮圖，都沒有就留淺灰底 */
document.addEventListener('load', e => { const i = e.target; if (i.tagName === 'IMG') { i.classList.remove('wait'); i.style.visibility = ''; } }, true);
document.addEventListener('error', e => {
  const i = e.target; if (i.tagName !== 'IMG') return;
  const w = book.get(i.dataset.id), n = i.dataset.miss = +(i.dataset.miss || 0) + 1;
  i.removeAttribute('srcset');
  if (w && n === 1 && type === 'avif') i.src = file(w).replace('.avif', '.webp');
  else if (w?.yt && n < 3) i.src = `https://i.ytimg.com/vi/${w.id}/hqdefault.jpg`;
  else i.style.visibility = 'hidden';
}, true);

/* ---------- 滑塊跟隨：滑鼠移到哪滑到哪，離開回到目前項目 ---------- */
function glide(bar, items, isOn) {
  const s = $('.slide', bar);
  let over = false;
  const put = el => {
    if (!el) { bar.classList.remove('has'); items().forEach(x => x.classList.remove('on')); return; }
    const first = !bar.classList.contains('has');
    if (first) bar.classList.add('snap');
    s.style.width = el.offsetWidth + 'px';
    s.style.transform = `translateX(${el.offsetLeft}px)`;
    if (first) { void s.offsetWidth; bar.classList.remove('snap'); }
    bar.classList.add('has');
    items().forEach(x => x.classList.toggle('on', x === el));
  };
  const home = () => { if (!over) put(items().find(isOn)); };
  bar.addEventListener('pointerover', e => {
    const el = e.pointerType === 'mouse' && items().find(x => x.contains(e.target));
    if (el) { over = true; put(el); }
  });
  bar.addEventListener('pointerleave', () => { over = false; home(); });
  addEventListener('resize', home);
  document.fonts?.ready.then(home);
  return home;
}

/* ---------- 導覽列 ---------- */
const nav = $('#nav'), menu = $('#menu'), links = $$('a', menu), secs = $$('main section[id]');
let here = '', jump = false;
const navHome = glide(menu, () => links.filter(a => a.offsetParent !== null), a => a.hash === '#' + here);
function spy() {
  nav.classList.toggle('solid', scrollY > 8);
  const line = innerHeight * .42;
  let id = '';
  secs.forEach(s => { if (s.getBoundingClientRect().top <= line) id = s.id; });
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) id = 'contact';
  if (id === 'channels') id = 'about';
  if (id !== here) { here = id; navHome(); }
}
let tick = 0;
addEventListener('scroll', () => { tick ||= requestAnimationFrame(() => { tick = 0; spy(); }); }, { passive: true });
spy();
/* 從選單跳段落時，先暫停自動載入，免得位置跑掉 */
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || a.hash.startsWith('#v=')) return;
  jump = true;
  const free = () => { jump = false; };
  if ('onscrollend' in window) addEventListener('scrollend', free, { once: true });
  setTimeout(free, 1600);
});

/* ---------- 首頁畫面：一個 16:9 剛好是三個 9:16（手機相反） ---------- */
(() => {
  const st = $('#stage'), panes = $$('.pane', st), base = $('.base', st), cap = $('#cap'), btns = $$('#ratio button'), H = SITE.hero;
  panes.forEach(p => p.innerHTML = '<img class="one" alt="" decoding="async"><img class="tri" alt="" decoding="async">');
  let k = 0, mode = 'one', auto = !calm, busy = false, seen = false, held = false, timer;
  const ones = () => phone.matches ? H.tall : H.wide, threes = () => phone.matches ? H.wides : H.talls;
  const isTall = () => (mode === 'one') === phone.matches;
  const ratio = glide($('#ratio'), () => btns, b => (b.dataset.r === 'tall') === isTall());
  const ready = urls => Promise.race([Promise.all(urls.map(u => { const i = new Image(); i.src = u; return i.decode().then(() => true, () => false); })).then(a => a.every(Boolean)), wait(6000).then(() => false)]);
  const at = (list, i) => list[i % list.length];

  function label() {
    const ids = mode === 'one' ? [at(ones(), k)] : at(threes(), k);
    panes.forEach((p, i) => {
      const id = ids[i] || ids[0], w = book.get(id);
      p.href = '#v=' + id;
      p.setAttribute('aria-label', `播放：${w.t}，${w.c}`);
      p.tabIndex = i < ids.length ? 0 : -1;
      p.toggleAttribute('aria-hidden', i >= ids.length);
    });
    btns.forEach(b => b.setAttribute('aria-pressed', (b.dataset.r === 'tall') === isTall()));
    ratio();
    cap.classList.add('swap');
    setTimeout(() => {
      cap.innerHTML = ids.map(id => { const w = book.get(id); return `<li><a href="#v=${id}">${esc(w.t)}<small>${esc(w.c)}</small></a></li>`; }).join('');
      cap.classList.remove('swap');
    }, cap.innerHTML ? 300 : 0);
  }
  async function go(to) {
    if (busy || to === mode) return;
    busy = true; clearTimeout(timer);
    if (to === 'three') {
      const ids = at(threes(), k), src = ids.map(id => file(book.get(id), 1));
      if (!await ready(src) && auto) { busy = false; k++; plan(); return; }
      panes.forEach((p, i) => { $('.tri', p).src = src[i]; });
      st.classList.remove('settled');
    } else {
      k++;
      const src = file(book.get(at(ones(), k)), 1);
      if (!await ready([src]) && auto) { busy = false; plan(); return; }
      setOne(src); st.classList.remove('apart');
    }
    mode = to; st.dataset.mode = to; label();
    await wait(1180);
    st.classList.add(to === 'one' ? 'settled' : 'apart');
    busy = false; plan();
  }
  function setOne(src) {
    panes.forEach(p => { $('.one', p).src = src; });
    $$('source', base).forEach(s => s.remove()); $('img', base).src = src;
  }
  function plan(ms) {
    clearTimeout(timer);
    if (auto && seen && !held && !document.hidden) timer = setTimeout(() => go(mode === 'one' ? 'three' : 'one'), ms || (mode === 'one' ? 3000 : 4600));
  }
  function start() {
    k = 0; mode = 'one'; st.dataset.mode = 'one'; st.classList.add('settled'); st.classList.remove('apart');
    const now = $('img', base).currentSrc, src = file(book.get(at(ones(), 0)), 1);
    if (now.endsWith(src)) panes.forEach(p => { $('.one', p).src = now; }); else setOne(src);   /* 首屏那張已經在載了，不重抓 */
    label(); plan(1900);
  }
  start();
  phone.addEventListener('change', start);
  btns.forEach(b => b.addEventListener('click', () => {
    auto = false; clearTimeout(timer);
    if ((b.dataset.r === 'tall') !== isTall()) go(mode === 'one' ? 'three' : 'one');
  }));
  st.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { held = true; clearTimeout(timer); } });
  st.addEventListener('pointerleave', () => { held = false; if (!busy) plan(1600); });
  document.addEventListener('visibilitychange', () => { if (!busy) plan(); });
  new IntersectionObserver(es => { seen = es[0].isIntersecting; if (!busy) plan(1900); }, { threshold: .25 }).observe(st);
})();

/* ---------- 無限捲動：捲到底，轉圈約一秒，下一批依序浮上來 ---------- */
const rise = els => { if (!calm) els.forEach((el, i) => el.animate([{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], { duration: 650, delay: i * 120, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' })); };
function feed(host, items, first, more, done) {
  items.slice(first).forEach(e => e.classList.add('hold'));
  let i = first, busy = false;
  if (i >= items.length) { done?.(); return; }
  host.insertAdjacentHTML('beforeend', '<div class="load" role="status"><i aria-hidden="true"></i><span>載入更多…</span></div>');
  const ld = host.lastElementChild;
  const io = new IntersectionObserver(async es => {
    if (!es[0].isIntersecting || busy) return;
    if (jump) { io.unobserve(ld); setTimeout(() => io.observe(ld), 400); return; }
    busy = true; ld.classList.add('now-on');
    await wait(calm ? 200 : 900);
    const next = items.slice(i, i += more);
    next.forEach(e => e.classList.remove('hold'));
    ld.classList.remove('now-on');
    rise(next); busy = false;
    if (i >= items.length) { io.disconnect(); ld.remove(); done?.(); }
    else { io.unobserve(ld); io.observe(ld); }
  });
  io.observe(ld);
}

/* ---------- 作品分頁 ---------- */
const face = Object.fromEntries(SITE.channels.map(c => [c.n, c.i]));
const listLink = key => `<p class="end"><a class="link out" href="https://www.youtube.com/playlist?list=${SITE.playlists[key]}" target="_blank" rel="noopener">在 YouTube 看完整播放清單 <i>↗</i></a></p>`;
const group = (name, items, cols, open, note = `${items.length} 支`) => `
  <div class="group" data-list>
    <div class="ghead">${face[name] ? `<img src="img/ch/${face[name]}.webp" alt="" loading="lazy">` : ''}<h3>${esc(name)}</h3><span>${note}</span>${items.length > open ? `<button type="button" data-open>看全部</button>` : ''}</div>
    <div class="grid ${cols} shelf">${items.map((w, i) => card(w, { by: false, cls: i >= open ? 'rest' : '' })).join('')}</div>
  </div>`;
const groups = new Map();
long.filter(w => !w.cat).forEach(w => groups.set(w.c, [...(groups.get(w.c) || []), w]));

const draw = {
  pick(el) {
    el.innerHTML = `<div class="picks" data-list>${SITE.picks.map(r => `<div class="row">${r.map(id => card(book.get(id), { sizes: '(max-width:639px) 66vw, 52vw' })).join('')}</div>`).join('')}</div>
      <p class="end"><button class="link" type="button" data-tab="long">看全部 ${all.length} 支作品 <i>→</i></button></p>`;
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    $$('.card', el).forEach(c => io.observe(c));
  },
  long(el) {
    const subs = [['channel', '頻道合作', long.filter(w => !w.cat)], ['reality', '實境秀', long.filter(w => w.cat === 'reality')], ['sponsored', '業配拍攝', long.filter(w => w.cat === 'sponsored')]];
    el.innerHTML = `<div class="sub scroll"><div class="bar" role="group" aria-label="長片分類"><i class="slide" aria-hidden="true"></i>${subs.map(([k, n, l]) => `<button type="button" data-k="${k}" aria-pressed="false">${n}<sup>${l.length}</sup></button>`).join('')}</div></div><div class="body"></div>`;
    const body = $('.body', el), bs = $$('.sub button', el), home = glide($('.sub .bar', el), () => bs, b => b.getAttribute('aria-pressed') === 'true');
    const show = k => {
      bs.forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); home();
      if (k === 'channel') {
        body.innerHTML = [...groups].map(([n, l]) => group(n, l, 'g3', 3)).join('');
        feed(body, [...body.children], 3, 3, () => body.insertAdjacentHTML('beforeend', listLink('long')));
      } else if (k === 'reality') {
        const l = subs[1][2];
        body.innerHTML = `<div class="group" data-list><div class="ghead"><h3>弈世界玩家</h3><span>圍棋實境秀，共 ${l.length} 集</span></div><div class="grid g3">${l.map(w => card(w, { by: false, t: w.t.replace('弈世界玩家 ', '') })).join('')}</div></div>`;
        const g = $('.grid', body); feed(g, [...g.children], 6, 6);
      } else {
        body.innerHTML = `<div class="grid g4" data-list>${subs[2][2].map(w => card(w)).join('')}</div><p class="end"><button class="link" type="button" data-tab="short">看更多品牌短影音 <i>→</i></button></p>`;
      }
      rise($$('.card:not(.rest):not(.hold)', body).filter(c => c.offsetParent).slice(0, 6));
    };
    el.addEventListener('click', e => { const b = e.target.closest('.sub button'); if (b) show(b.dataset.k); });
    el.sub = show; show('channel');
  },
  short(el) {
    el.innerHTML = `<div class="grid g4" data-list>${short.map(w => card(w)).join('')}</div>`;
    const g = $('.grid', el), n = phone.matches ? 6 : 8; feed(g, [...g.children], n, n);
  },
  drama(el) { el.innerHTML = SITE.drama.map((s, i) => group(s.name, drama[i], 'g5', 99, `${s.c}，共 ${s.ep.length} 話`)).join(''); },
  event(el) { el.innerHTML = `<div class="grid g3" data-list>${event.map(w => card(w)).join('')}</div>${listLink('event')}`; }
};
const TABS = [['pick', '精選'], ['long', 'YouTube 長片', long.length], ['short', '短影音', short.length], ['drama', '直式短劇', drama.flat().length], ['event', '活動紀錄', event.length]];
const tabBar = $('#tabs'), panels = $('#panels');
tabBar.insertAdjacentHTML('beforeend', TABS.map(([k, n, c]) => `<button type="button" role="tab" id="t-${k}" aria-controls="p-${k}" aria-selected="false" tabindex="-1">${n}${c ? `<sup>${c}</sup>` : ''}</button>`).join(''));
panels.innerHTML = TABS.map(([k]) => `<div class="panel" role="tabpanel" id="p-${k}" aria-labelledby="t-${k}" hidden></div>`).join('');
const tabs = $$('[role=tab]', tabBar), tabHome = glide(tabBar, () => tabs, t => t.getAttribute('aria-selected') === 'true');
function tab(k, sub) {
  tabs.forEach(t => {
    const on = t.id === 't-' + k;
    t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1;
    if (on && phone.matches) { const s = tabBar.parentElement; s.scrollTo({ left: t.offsetLeft - (s.clientWidth - t.offsetWidth) / 2 + 20, behavior: calm ? 'auto' : 'smooth' }); }
  });
  tabHome();
  $$('.panel', panels).forEach(p => { p.hidden = p.id !== 'p-' + k; });
  const p = $('#p-' + k), fresh = !p.dataset.ok;
  if (fresh) { p.dataset.ok = 1; draw[k](p); if (k !== 'pick' && k !== 'long') rise($$('.card:not(.hold)', p).slice(0, 10)); }
  if (sub) p.sub?.(sub);
  dispatchEvent(new Event('resize'));
}
tabBar.addEventListener('click', e => { const t = e.target.closest('[role=tab]'); if (t) tab(t.id.slice(2)); });
tabBar.addEventListener('keydown', e => {
  const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return;
  const i = tabs.findIndex(t => t.tabIndex === 0), n = tabs[(i + d + tabs.length) % tabs.length];
  tab(n.id.slice(2)); n.focus();
});
document.addEventListener('click', e => {
  const t = e.target.closest('[data-tab]');
  if (t) { tab(t.dataset.tab, t.dataset.sub); if (t.tagName === 'BUTTON') $('#works').scrollIntoView(); return; }
  const o = e.target.closest('[data-open]');
  if (o) { const r = $$('.rest', o.closest('.group')); r.forEach(x => x.classList.remove('rest')); rise(r); o.remove(); }
});
tab('pick');

/* 滑鼠停在長片上，翻看影片裡的三個畫面 */
if (mouse && !calm) document.addEventListener('pointerover', e => {
  const c = e.target.closest?.('.card.wide');
  if (!c || c.contains(e.relatedTarget)) return;
  const ph = $('.ph', c), id = c.hash.slice(3);
  let on = true, t, n = 0;
  const im = [1, 2, 3].map(k => Object.assign(new Image(), { src: `https://i.ytimg.com/vi/${id}/sd${k}.jpg`, className: 'fr', alt: '' }));
  Promise.all(im.map(i => i.decode())).then(() => {
    if (!on) return;
    ph.append(...im);
    const step = () => { im.forEach((x, k) => x.classList.toggle('on', k === n % 3)); n++; t = setTimeout(step, 950); };
    t = setTimeout(step, 60);
  }).catch(() => {});
  c.addEventListener('pointerleave', () => { on = false; clearTimeout(t); im.forEach(i => i.classList.remove('on')); setTimeout(() => im.forEach(i => i.remove()), 380); }, { once: true });
});

/* ---------- 放大播放 ---------- */
const th = $('#th'), scr = $('#screen'), film = $('#film'), bg = $('.th-bg', th), EASE = 'cubic-bezier(.32,.72,0,1)';
let cur = null, list = [], opener = null, pushed = false, moving = null;
const mail = (sub, body) => `mailto:${SITE.email}?subject=${encodeURIComponent(sub)}&body=${encodeURIComponent(body)}`;
const form = ref => `${SITE.contact} 你好，\n\n品牌／頻道：\n想拍的類型（YouTube 長片／短影音／直式短劇／業配／活動紀錄）：\n預計時間：\n預算範圍：\n參考影片：${ref || ''}\n`;
const linkOf = w => w.yt ? `https://www.youtube.com/watch?v=${w.id}` : `https://www.instagram.com/reel/${w.id}/`;
const inView = r => r.width && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;

/* 畫面上已經載好的圖直接拿來用，放大時不會先空白一下 */
const shown = w => { const l = [...document.images].filter(i => i.complete && i.naturalWidth && i.currentSrc.includes(`/${w.id}-`)).map(i => i.currentSrc); return l.find(s => /-1(28|08)0\./.test(s)) || l[0]; };
function fill(w) {
  cur = w;
  const name = w.ep ? `《${w.c}》${w.t}` : w.t;
  $('#th-t').textContent = name;
  $('#th-c').textContent = w.by || w.c;
  th.style.setProperty('--bar', $('.th-bar', th).offsetHeight + 'px');
  th.classList.toggle('up', !w.yt);
  scr.className = 'screen' + (w.yt ? '' : ' ig');
  scr.style.height = w.yt ? '' : Math.round(scr.clientWidth * 1.25 + 209) + 'px';
  scr.innerHTML = `<img class="poster${w.tall ? ' t' : ''}" src="${shown(w) || file(w)}" alt="" data-id="${w.id}">`;
  const out = $('#th-out');
  out.href = linkOf(w); out.innerHTML = `在 ${w.yt ? 'YouTube' : 'Instagram'} 開啟 <i>↗</i>`;
  $('#th-mail').href = mail(`【合作洽詢】想拍像「${name}」這樣的影片`, form(linkOf(w)));
  const i = list.indexOf(w.id);
  $('.prev', th).style.visibility = i > 0 ? '' : 'hidden';
  $('.next', th).style.visibility = i > -1 && i < list.length - 1 ? '' : 'hidden';
  const key = list.join();
  if (film.dataset.key !== key) {
    film.dataset.key = key; film.hidden = list.length < 2;
    film.classList.toggle('eps', list.every(id => book.get(id).ep));
    film.innerHTML = list.map(id => { const x = book.get(id); return `<a href="#v=${id}" aria-label="${esc(x.t)}"><img src="${file(x)}" alt="" loading="lazy" width="${x.tall ? 9 : 16}" height="${x.tall ? 16 : 9}" data-id="${id}"><span><b>${esc(x.t)}</b><small>${esc(x.c)}</small></span></a>`; }).join('');
  }
  $$('a', film).forEach(a => a.toggleAttribute('aria-current', a.hash === '#v=' + w.id));
  const on = $('[aria-current]', film);
  if (on) film.scrollTo({ left: on.offsetLeft - (film.clientWidth - on.offsetWidth) / 2, top: on.offsetTop - (film.clientHeight - on.offsetHeight) / 2, behavior: calm ? 'auto' : 'smooth' });
}
function play(w) {
  if (cur !== w || !th.open) return;
  scr.classList.add('live');
  const f = document.createElement('iframe');
  f.title = w.t; f.allowFullscreen = true;
  f.allow = 'autoplay; encrypted-media; picture-in-picture; clipboard-write; web-share; fullscreen';
  if (w.yt) { f.referrerPolicy = 'strict-origin-when-cross-origin'; f.src = `https://www.youtube-nocookie.com/embed/${w.id}?autoplay=1&rel=0&playsinline=1`; }
  else { f.scrolling = 'no'; f.src = `https://www.instagram.com/reel/${w.id}/embed/?cr=1&v=14&wp=${scr.clientWidth}`; }
  f.addEventListener('load', () => setTimeout(() => f.classList.add('ok'), w.yt ? 150 : 350));
  scr.append(f);
}
/* Instagram 內嵌會回報自己的高度 */
addEventListener('message', e => {
  if (!/(^|\.)instagram\.com$/.test(new URL(e.origin || 'https://x').hostname) || !cur || cur.yt) return;
  try { const d = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; if (d.type === 'MEASURE') scr.style.height = d.details.height + 'px'; } catch {}
});
/* 從縮圖放大到播放器，關閉時縮回去 */
function morph(from, back) {
  const p = $('.poster', scr), a = from.getBoundingClientRect(), b = p.getBoundingClientRect(), s = a.width / b.width;
  p.style.translate = 'none'; p.style.left = b.left - scr.getBoundingClientRect().left + 'px';
  const small = { transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${s})`, borderRadius: 10 / s + 'px' }, full = { transform: 'none', borderRadius: getComputedStyle(p).borderRadius };
  return p.animate(back ? [full, small] : [small, full], { duration: back ? 380 : 520, easing: EASE, fill: 'both' });
}
async function open(id, o = {}) {
  const w = book.get(id); if (!w || moving) return;
  opener = o.from || null; list = o.list || [id];
  if (o.push) { history.pushState({ v: id }, '', '#v=' + id); pushed = true; }
  if (!th.open) th.showModal();
  fill(w);
  $('.th-in', th).scrollTop = 0;
  const box = opener && $('.ph', opener) || opener, r = box?.getBoundingClientRect();
  const ui = $$('.th-bar,.th-foot,.th-nav', th);
  if (calm) { play(w); return; }
  bg.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'ease', fill: 'both' });
  ui.forEach(x => x.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 220, fill: 'both' }));
  if (r && inView(r) && Math.abs(r.width / r.height - (w.tall ? .5625 : 1.7778)) < .05) {
    box.style.visibility = 'hidden';
    moving = morph(box);
    await moving.finished.catch(() => {});
    box.style.visibility = '';
  } else {
    moving = $('.poster', scr).animate([{ opacity: 0, scale: .96 }, { opacity: 1, scale: 1 }], { duration: 380, easing: EASE });
    await moving.finished.catch(() => {});
  }
  moving = null; play(w);
}
async function shut() {
  if (!th.open || moving) return;
  const w = cur, box = opener && opener.isConnected && ($('.ph', opener) || opener), r = box?.getBoundingClientRect();
  $$('iframe', scr).forEach(f => f.remove()); scr.classList.remove('live');
  if (!calm) {
    $$('.th-bar,.th-foot,.th-nav', th).forEach(x => x.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, fill: 'both' }));
    bg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 340, easing: 'ease', fill: 'both' });
    if (r && inView(r) && opener.hash === '#v=' + w.id && Math.abs(r.width / r.height - (w.tall ? .5625 : 1.7778)) < .05) {
      box.style.visibility = 'hidden'; moving = morph(box, true);
      await moving.finished.catch(() => {}); box.style.visibility = '';
    } else { moving = scr.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: 'forwards' }); await moving.finished.catch(() => {}); moving.cancel(); }
    moving = null;
  }
  scr.innerHTML = ''; cur = null; th.close();
}
const leave = () => { if (moving) return; if (pushed) { pushed = false; history.back(); } else { history.replaceState(null, '', location.pathname + location.search); shut(); } };
const turn = d => { const i = list.indexOf(cur?.id) + d; if (i >= 0 && list[i]) swap(list[i], d); };
const swap = (id, d) => {
  if (moving || id === cur?.id) return;
  opener = $$(`a.card[href="#v=${id}"]`).find(a => a.offsetParent) || null;
  history.replaceState(history.state, '', '#v=' + id);
  const stay = phone.matches && cur.yt && book.get(id).yt;
  fill(book.get(id)); if (!stay) $('.th-in', th).scrollTop = 0;
  if (!calm) $('.poster', scr).animate([{ opacity: 0, transform: `translateX(${d * 40}px)` }, { opacity: 1, transform: 'none' }], { duration: 360, easing: EASE });
  const w = cur; setTimeout(() => play(w), 380);
};
/* 滑過或碰到作品時，先跟影片網站連線，點下去比較快 */
const warmed = new Set();
document.addEventListener(mouse ? 'pointerover' : 'touchstart', e => {
  const a = e.target.closest?.('a[href^="#v="]'), w = a && book.get(a.hash.slice(3)), href = w && (w.yt ? 'https://www.youtube-nocookie.com' : 'https://www.instagram.com');
  if (href && !warmed.has(href)) { warmed.add(href); document.head.append(Object.assign(document.createElement('link'), { rel: 'preconnect', href })); }
}, { passive: true });
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#v="]');
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  if (film.contains(a)) { const id = a.hash.slice(3); swap(id, list.indexOf(id) > list.indexOf(cur.id) ? 1 : -1); return; }
  const box = a.closest('[data-list]'), id = a.hash.slice(3);
  const ids = box ? [...new Set($$('a[href^="#v="]', box).map(x => x.hash.slice(3)))] : [id];
  if (a.closest('.sres')) closeS();
  open(id, { from: a.classList.contains('card') ? a : a.classList.contains('pane') ? paneBox(a) : null, list: ids, push: true });
});
/* 首頁三格：放大時從那一格的位置開始 */
function paneBox(p) {
  const st = $('#stage'), i = $$('.pane', st).indexOf(p), three = st.dataset.mode === 'three', v = phone.matches;
  const k = $('.ghost-box', st) || st.appendChild(Object.assign(document.createElement('span'), { className: 'ghost-box' }));
  const off = i * 34.1796875 + '%', sz = '31.640625%';
  k.style.cssText = 'position:absolute;pointer-events:none;' + (three ? (v ? `left:0;width:100%;top:${off};height:${sz}` : `top:0;height:100%;left:${off};width:${sz}`) : 'inset:0');
  k.hash = p.hash;
  return k;
}
$('#th-x').onclick = leave;
$('.prev', th).onclick = () => turn(-1);
$('.next', th).onclick = () => turn(1);
th.addEventListener('cancel', e => { e.preventDefault(); leave(); });
/* 點旁邊的空白處也能關；滑鼠離開影片後，鍵盤的 Esc 和左右鍵還給網頁 */
th.addEventListener('click', e => { if (mouse && e.target.matches('.th-in,.th-bar,.th-mid,.th-foot')) leave(); });
th.addEventListener('pointerover', () => { if (document.activeElement?.tagName === 'IFRAME') th.focus({ preventScroll: true }); });
th.addEventListener('keydown', e => { if (e.key === 'ArrowRight') turn(1); if (e.key === 'ArrowLeft') turn(-1); });
addEventListener('popstate', () => { pushed = false; const m = location.hash.match(/^#v=(.+)/); if (m && book.has(m[1])) { if (cur?.id !== m[1]) open(m[1]); } else shut(); });
$('#th-share').onclick = async () => {
  const url = location.origin + location.pathname + '#v=' + cur.id;
  if (navigator.share && !mouse) { try { await navigator.share({ title: `${cur.t}｜霂影像`, url }); } catch {} return; }
  try { await navigator.clipboard.writeText(url); $('#toast').textContent = '已複製連結'; } catch { $('#toast').textContent = url; }
  $('#toast').classList.add('show'); setTimeout(() => $('#toast').classList.remove('show'), 1800);
};
{ const m = location.hash.match(/^#v=(.+)/); if (m && book.has(m[1])) { const w = book.get(m[1]), g = [long, event, short, ...drama].find(l => l.includes(w)); open(m[1], { list: g.map(x => x.id) }); } }

/* ---------- 展開搜尋框 ---------- */
const S = $('#search'), sIn = $('#s-in'), sBtn = $('#s-btn'), sRes = $('#s-res');
function openS() { S.classList.add('open'); sIn.tabIndex = 0; sBtn.setAttribute('aria-expanded', true); sBtn.setAttribute('aria-label', '搜尋'); menu.classList.add('away'); sIn.focus({ preventScroll: true }); }
function closeS() { sIn.value = ''; sRes.classList.remove('show'); S.classList.remove('open'); sIn.tabIndex = -1; sIn.blur(); sBtn.setAttribute('aria-expanded', false); sBtn.setAttribute('aria-label', '開啟搜尋'); menu.classList.remove('away'); }
function find() {
  const q = sIn.value.trim().toLowerCase().replace(/\s+/g, ' ');
  if (!q) { sRes.classList.remove('show'); return; }
  const hit = all.filter(w => `${w.t} ${w.c} ${w.by || ''}`.toLowerCase().replace(/　/g, ' ').includes(q)).slice(0, 24);
  sRes.innerHTML = hit.length ? hit.map(w => `<a href="#v=${w.id}"><span class="im"><img src="${file(w)}" alt="" data-id="${w.id}"></span><span><b>${esc(w.t)}</b><small>${esc(w.c)}</small></span></a>`).join('') : '<p>找不到相關作品。試試品牌或創作者的名字。</p>';
  sRes.scrollTop = 0; sRes.classList.add('show'); sRes.toggleAttribute('data-list', true);
}
sBtn.addEventListener('mousedown', e => e.preventDefault());
sBtn.addEventListener('click', () => { if (!S.classList.contains('open')) openS(); else if (sIn.value.trim()) $('a', sRes)?.click(); else closeS(); });
sIn.addEventListener('input', find);
sIn.addEventListener('focus', find);
sIn.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeS(); sBtn.focus(); }
  if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); $('a', sRes)?.click(); }
  if (e.key === 'ArrowDown') { e.preventDefault(); $('a', sRes)?.focus(); }
});
S.addEventListener('focusout', () => setTimeout(() => {
  if (S.contains(document.activeElement) || th.open) return;
  if (!sIn.value.trim()) closeS(); else { sRes.classList.remove('show'); menu.classList.remove('away'); }
}, 120));

/* ---------- 服務：線條 2.4 秒往下延伸，經過的服務依序滑入 ---------- */
{
  const tl = $('#tl'), line = $('.tl-line', tl), rows = $$('li', tl), ease = t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
  const run = () => {
    if (calm) { line.style.transform = 'none'; rows.forEach(r => r.classList.add('on')); return; }
    const h = line.offsetHeight, top = rows.map(r => r.offsetTop), t0 = performance.now();
    const f = now => {
      const p = Math.min((now - t0) / 2400, 1), y = ease(p);
      line.style.transform = `scaleY(${y})`;
      rows.forEach((r, i) => { if (y * h >= top[i] - 2) r.classList.add('on'); });
      if (p < 1) requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  };
  const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); run(); } }, { rootMargin: '0px 0px -30% 0px' });
  io.observe(tl);
}

/* ---------- 合作頻道、聯絡、進場 ---------- */
$('#ch').innerHTML = SITE.channels.map(c => `<li><a href="${c.u}" target="_blank" rel="noopener"><img src="img/ch/${c.i}.webp" alt="" width="104" height="104" loading="lazy"><b>${esc(c.n)}</b><small>${esc(c.s)}</small></a></li>`).join('');
const go = $('#m-btn'), addr = $('#m-addr'), copy = $('#m-copy');
$('#m-name').textContent = SITE.contact;
addr.textContent = SITE.email;
addr.href = go.href = mail('【合作洽詢】', form());
copy.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(SITE.email); copy.textContent = '已複製 ✓'; } catch { copy.textContent = '請長按信箱複製'; }
  setTimeout(() => { copy.textContent = '複製信箱'; }, 2000);
});
/* 箭頭接力：手機沒有滑鼠，按鈕進到畫面時示範一次，點按時再播一次 */
const relay = ms => { go.classList.add('play'); setTimeout(() => go.classList.remove('play'), ms); };
go.addEventListener('touchstart', () => relay(900), { passive: true });
if (!mouse) { const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); setTimeout(relay, 600, 1400); } }, { threshold: 1 }); io.observe(go); }

const rv = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rv.unobserve(e.target); } }), { rootMargin: '0px 0px -7% 0px' });
$$('.rv').forEach(e => rv.observe(e));
$('#yr').textContent = new Date().getFullYear();
})();
