/* Türkova — ana sayfanın göğü: yıldızlar, uçak ve yükseklik göstergesi. Kaydırdıkça uzaydan bulutlara inilir. */
'use strict';
(() => {
const D = document, $ = s => D.querySelector(s), kap = $('#home'), ic = $('#hic'), cv = $('#yildiz'), cv2 = $('#yildiz2'), bas = $('#bas'), yuk = $('#yuk'), atm = $('#atm'), bul = $('#bulut'), jet = $('#jet');
const az = matchMedia('(prefers-reduced-motion:reduce)'), kis = (v, a, b) => Math.min(b, Math.max(a, v));

/* ---------- yıldızlar: bir kez çizilir, her açılışta aynı gökyüzü ---------- */
let gen = 0, ust = 0;
const yildizlar = () => {
  const w = ic.clientWidth; if (!w) return; cv.style.transform = ''; const rim = atm.getBoundingClientRect().top - ic.getBoundingClientRect().top, h = Math.round(rim + 620); if (w === gen && Math.abs(rim - ust) < 2) return; gen = w; ust = rim;
  const r = Math.min(devicePixelRatio || 1, 2), q = cv.getContext('2d'); cv.width = w * r; cv.height = h * r; cv.style.height = h + 'px'; q.scale(r, r);
  let t = 20261029; const rnd = () => { t = t + 0x6D2B79F5 | 0; let x = Math.imul(t ^ t >>> 15, 1 | t); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }, gs = () => (rnd() + rnd() + rnd() - 1.5) / 1.5;
  /* Samanyolu: çapraz, soluk bir kuşak */
  const kx = w * .62, a = -.5, K = Math.max(w, 900);
  for (let i = 0; i < 22; i++) { const u = gs() * K * .75, v = gs() * 70, x = kx + u * Math.cos(a) - v * Math.sin(a), y = rim * .42 + u * Math.sin(a) + v * Math.cos(a), R = 70 + rnd() * 120, g = q.createRadialGradient(x, y, 0, x, y, R), c = rnd() < .25 ? '150,60,110' : '92,122,205'; g.addColorStop(0, `rgba(${c},.05)`); g.addColorStop(1, `rgba(${c},0)`); q.fillStyle = g; q.fillRect(x - R, y - R, 2 * R, 2 * R); }
  const RENK = ['255,255,255', '255,255,255', '214,228,255', '190,212,255', '255,236,200', '255,214,180'], n = Math.round(w * rim / 1900), sol = y => y < rim ? 1 : kis(1 - (y - rim) / 560, 0, 1) * .55;
  for (let i = 0; i < n * 1.9; i++) { const kus = i > n * 1.5, u = gs() * K * .8, v = gs() * 120, x = kus ? kx + u * Math.cos(a) - v * Math.sin(a) : rnd() * w, y = kus ? rim * .42 + u * Math.sin(a) + v * Math.cos(a) : rnd() * h, b = Math.pow(rnd(), kus ? 5 : 3), s = .42 + b * .95; if (y < 0 || y > h) continue; q.fillStyle = `rgba(${RENK[rnd() * 6 | 0]},${((.24 + b * .76) * sol(y)).toFixed(3)})`; q.beginPath(); q.arc(x, y, s, 0, 7); q.fill(); if (b > .9 && y < rim - 40) { const g = q.createRadialGradient(x, y, 0, x, y, s * 5); g.addColorStop(0, 'rgba(190,212,255,.26)'); g.addColorStop(1, 'rgba(190,212,255,0)'); q.fillStyle = g; q.fillRect(x - 10, y - 10, 20, 20); } }
  /* atmosferin içinde kalan son yıldızlar, mavi katmanın önünde */
  const y0 = Math.round(rim + 12), h2 = h - y0; cv2.width = w * r; cv2.height = h2 * r; cv2.style.cssText = `top:${y0}px;height:${h2}px`; cv2.getContext('2d').drawImage(cv, 0, y0 * r, w * r, h2 * r, 0, 0, w * r, h2 * r);
};
new ResizeObserver(yildizlar).observe(ic);

/* ---------- kaydırma: yıldızlar geride kalır, uçak geçer, yükseklik düşer ---------- */
const KAT = [[100, 'Uzay'], [85, 'Termosfer'], [50, 'Mezosfer'], [12, 'Stratosfer'], [0, 'Troposfer']], sayi = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 1 });
let bekle = 0;
const ciz = () => {
  bekle = 0; if (kap.hidden) return; const y = kap.scrollTop, H = kap.clientHeight, son = kap.scrollHeight - H, ust = atm.offsetTop + atm.offsetParent.offsetTop;
  bas.classList.toggle('ac', y > 24); yuk.classList.toggle('gor', y > H * .55);
  const c = ust - H * .35, km = y < c ? 400 - 300 * kis(y / c, 0, 1) : 100 * Math.pow(.015, kis((y - c) / Math.max(1, son - c), 0, 1)) - (y >= son - 2 ? 1.5 : 0);
  const v = Math.max(0, km), m = v < 1 ? Math.round(v * 100) * 10 + ' m' : (v >= 10 ? Math.round(v) : sayi.format(v)) + ' km'; $('#yukm').textContent = m; $('#yukk').textContent = v ? KAT.find(k => v >= k[0])[1] : 'Yeryüzü';
  if (!az.matches) { cv.style.transform = `translateY(${(y * .16).toFixed(1)}px)`; const b = bul.getBoundingClientRect(), p = kis((H - b.top) / (H + b.height), 0, 1); jet.style.transform = `translate(${(-22 + p * 112).toFixed(2)}cqw,${(-p * 46).toFixed(1)}px)`; }
};
const iste = () => { bekle = bekle || requestAnimationFrame(ciz); };
kap.addEventListener('scroll', iste, { passive: true }); addEventListener('resize', iste); az.addEventListener('change', iste); iste();
})();
