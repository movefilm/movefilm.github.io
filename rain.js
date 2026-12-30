/* 細雨。角度取自標誌的斜雨（與垂直線 33°）。
   首頁與聯絡：雨點。關於我們：往下捲，雨點慢慢拉成雨線（快門慢一點，雨就成了線）。
   只在看得到的時候動；系統設定「減少動態」時停在一格。 */
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const A = 33 * Math.PI / 180, DX = -Math.sin(A), DY = Math.cos(A);
  const clamp = v => Math.max(0, Math.min(1, v));

  function rain(host, { area, alpha, stretch }) {
    const cv = document.createElement('canvas'), c = cv.getContext('2d');
    cv.className = 'rain'; cv.setAttribute('aria-hidden', 'true'); host.prepend(cv);
    let w = 0, h = 0, drops = [], on = false, raf = 0, last = 0, k = 0;

    const make = () => {                       // z：0 遠、1 近
      const z = Math.random();
      return { x: Math.random() * (w + h * .65), y: Math.random() * h, z, len: 7 + z * 9, line: 70 + z * 110, v: 70 + z * 95, a: (.45 + z * .55) * alpha, t: 1.3 + z * 1.1 };
    };
    const draw = () => {
      c.clearRect(0, 0, w, h); c.lineCap = 'round'; c.strokeStyle = '#232323';
      for (const d of drops) {
        const l = d.len + (d.line - d.len) * k;
        c.globalAlpha = d.a * (1 - .35 * k); c.lineWidth = d.t * (1 - .35 * k);
        c.beginPath(); c.moveTo(d.x, d.y); c.lineTo(d.x - DX * l, d.y - DY * l); c.stroke();
      }
    };
    const size = () => {
      const r = host.getBoundingClientRect(), s = Math.min(devicePixelRatio || 1, 2);
      if (Math.abs(r.width - w) < 1 && Math.abs(r.height - h) < 1) return;
      w = r.width; h = r.height; cv.width = w * s; cv.height = h * s; c.setTransform(s, 0, 0, s, 0, 0);
      drops = Array.from({ length: Math.round((w + h * .65) * h / area) }, make);
      if (stretch && calm) k = 1;
      draw();
    };
    const tick = t => {
      raf = 0; if (!on) return;
      const dt = Math.min(.05, (t - last) / 1000 || 0); last = t;
      if (stretch) { const y = stretch.getBoundingClientRect().top / innerHeight, to = clamp((1 - y) / .55); k += (to * to * (3 - 2 * to) - k) * Math.min(1, dt * 5); }
      for (const d of drops) {
        d.x += DX * d.v * dt; d.y += DY * d.v * dt;
        const l = d.len + (d.line - d.len) * k;
        if (d.y - DY * l > h || d.x - DX * l < 0) { Object.assign(d, make()); d.y = 0; }
      }
      draw(); raf = requestAnimationFrame(tick);
    };
    new ResizeObserver(size).observe(host);
    if (!calm) new IntersectionObserver(es => { on = es[es.length - 1].isIntersecting; if (on && !raf) { last = 0; raf = requestAnimationFrame(tick); } }).observe(cv);
  }

  const $ = s => document.querySelector(s);
  rain($('.hero'), { area: 9500, alpha: .2 });
  rain($('#about'), { area: 13000, alpha: .2, stretch: $('.name') });
  rain($('#contact'), { area: 11000, alpha: .2 });
})();
