/* Türkova — hazır çizimler: şekiller, çıkartmalar, desenler, manzaralar */
'use strict';
(() => {
const PI = Math.PI, f1 = v => Math.round(v * 10) / 10;

/* ---------- yol yardımcıları ---------- */
const C = (x, y, r) => `M${f1(x - r)} ${y}a${r} ${r} 0 1 1 ${r * 2} 0a${r} ${r} 0 1 1 ${-r * 2} 0Z`;
const CH = (x, y, r) => `M${f1(x - r)} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`; // delik (ters yön)
const E = (x, y, a, b) => `M${f1(x - a)} ${y}a${a} ${b} 0 1 1 ${a * 2} 0a${a} ${b} 0 1 1 ${-a * 2} 0Z`;
const R = (x, y, w, h, r = 0) => r ? `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}Z` : `M${x} ${y}h${w}v${h}h${-w}Z`;
const line = p => p.map((q, i) => (i ? 'L' : 'M') + f1(q[0]) + ' ' + f1(q[1])).join('') + 'Z';
const fit = p => { // noktaları 0–100 kutusuna oturt
  const xs = p.map(q => q[0]), ys = p.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  return { p: p.map(q => [(q[0] - x0) / (x1 - x0) * 100, (q[1] - y0) / (y1 - y0) * 100]), ar: (x1 - x0) / (y1 - y0) };
};
const starP = (n, k, rot = -90) => Array.from({ length: n * 2 }, (_, i) => { const r = i % 2 ? k * 50 : 50, a = (rot + i * 180 / n) * PI / 180; return [r * Math.cos(a), r * Math.sin(a)]; });
const polyP = (n, rot = -90) => Array.from({ length: n }, (_, i) => { const a = (rot + i * 360 / n) * PI / 180; return [50 * Math.cos(a), 50 * Math.sin(a)]; });
const smooth = p => { // kapalı Catmull-Rom → bezier
  const n = p.length; let s = `M${f1(p[0][0])} ${f1(p[0][1])}`;
  for (let i = 0; i < n; i++) {
    const a = p[(i - 1 + n) % n], b = p[i], c = p[(i + 1) % n], d = p[(i + 2) % n];
    s += `C${f1(b[0] + (c[0] - a[0]) / 6)} ${f1(b[1] + (c[1] - a[1]) / 6)} ${f1(c[0] - (d[0] - b[0]) / 6)} ${f1(c[1] - (d[1] - b[1]) / 6)} ${f1(c[0])} ${f1(c[1])}`;
  }
  return s + 'Z';
};
const mkS = (n, pts, sm) => { const q = fit(pts); return { n, d: sm ? smooth(q.p) : line(q.p), ar: q.ar }; };
const radii = (rs, rot = 0) => rs.map((r, i) => { const a = (rot + i * 360 / rs.length) * PI / 180; return [r * Math.cos(a), r * Math.sin(a)]; });
const scallop = (n, d) => { // çiçek/dantel kenarlı daire
  let s = ''; const r = 50 - d, k = 2 * r * Math.sin(PI / n) / 2 * 1.04;
  for (let i = 0; i <= n; i++) { const a = i * 2 * PI / n, x = f1(50 + r * Math.cos(a)), y = f1(50 + r * Math.sin(a)); s += i ? `A${f1(k)} ${f1(k)} 0 0 1 ${x} ${y}` : `M${x} ${y}`; }
  return s + 'Z';
};

/* ---------- şekiller ---------- */
TK.SH = {
  rect: { n: 'Dikdörtgen', d: 'M0 0H100V100H0Z' },
  circle: { n: 'Daire', d: C(50, 50, 50) },
  tri: { n: 'Üçgen', d: 'M50 0L100 100H0Z', ar: 1.15 },
  rtri: { n: 'Dik üçgen', d: 'M0 0L100 100H0Z' },
  diamond: { n: 'Baklava', d: 'M50 0L100 50L50 100L0 50Z' },
  penta: mkS('Beşgen', polyP(5)),
  hexa: mkS('Altıgen', polyP(6, 0)),
  octa: mkS('Sekizgen', polyP(8, 22.5)),
  star5: mkS('Yıldız', starP(5, .4)),
  star4: { n: 'Işıltı', d: 'M50 0C54 34 66 46 100 50C66 54 54 66 50 100C46 66 34 54 0 50C34 46 46 34 50 0Z' },
  star6: mkS('Altı köşe yıldız', starP(6, .58)),
  star8: mkS('Selçuklu yıldızı', starP(8, .7654, 0)),
  burst: mkS('Patlama', starP(16, .78)),
  burst2: mkS('Güneş patlaması', starP(12, .6)),
  scal: { n: 'Dantel', d: scallop(12, 9) },
  flower: { n: 'Çiçek', d: scallop(6, 17) },
  heart: { n: 'Kalp', d: 'M50 100C18 76 0 56 0 31C0 13 13 0 29 0C38 0 46 5 50 14C54 5 62 0 71 0C87 0 100 13 100 31C100 56 82 76 50 100Z', ar: 1.08 },
  bubble: { n: 'Konuşma balonu', d: 'M12 0H88A12 14 0 0 1 100 14V62A12 14 0 0 1 88 76H46L22 100V76H12A12 14 0 0 1 0 62V14A12 14 0 0 1 12 0Z', ar: 1.3 },
  bubble2: { n: 'Yuvarlak balon', d: 'M50 0C78 0 100 18 100 41C100 64 78 82 50 82C44 82 38 81 33 80L10 100L16 72C6 64 0 53 0 41C0 18 22 0 50 0Z', ar: 1.2 },
  arrow: { n: 'Ok', d: 'M0 30H56V0L100 50L56 100V70H0Z', ar: 1.5 },
  arrow2: { n: 'Çift ok', d: 'M0 50L28 0V30H72V0L100 50L72 100V70H28V100Z', ar: 2 },
  chev: { n: 'Köşeli ok', d: 'M0 0H64L100 50L64 100H0L36 50Z', ar: 1.4 },
  plus: { n: 'Artı', d: 'M33 0H67V33H100V67H67V100H33V67H0V33H33Z' },
  cross: { n: 'Çarpı', d: 'M18 0L50 32L82 0L100 18L68 50L100 82L82 100L50 68L18 100L0 82L32 50L0 18Z' },
  cloud: { n: 'Bulut', d: 'M25 100C10 100 0 88 0 72C0 57 9 45 21 44C23 18 36 0 53 0C68 0 79 13 82 33C92 35 100 48 100 66C100 86 89 100 76 100Z', ar: 1.6 },
  drop: { n: 'Damla', d: 'M50 0C50 0 100 44 100 68C100 86 78 100 50 100C22 100 0 86 0 68C0 44 50 0 50 0Z', ar: .72 },
  leaf: { n: 'Yaprak', d: 'M0 100C0 40 40 0 100 0C100 60 60 100 0 100Z' },
  half: { n: 'Yarım daire', d: 'M0 100A50 100 0 0 1 100 100Z', ar: 2 },
  quarter: { n: 'Çeyrek daire', d: 'M0 0A100 100 0 0 1 100 100H0Z' },
  ring: { n: 'Halka', d: C(50, 50, 50) + CH(50, 50, 30) },
  arc: { n: 'Kemer şerit', d: 'M0 100A50 100 0 0 1 100 100H74A24 48 0 0 0 26 100Z', ar: 2 },
  arch: { n: 'Kemer', d: 'M0 100V36A50 36 0 0 1 100 36V100Z', ar: .72 },
  crescent: { n: 'Hilal', d: 'M74 5A50 50 0 1 0 74 95A41 41 0 1 1 74 5Z', ar: .9 },
  para: { n: 'Paralelkenar', d: 'M24 0H100L76 100H0Z', ar: 1.8 },
  trap: { n: 'Yamuk', d: 'M20 0H80L100 100H0Z', ar: 1.5 },
  shield: { n: 'Kalkan', d: 'M50 0L100 14V48C100 74 80 92 50 100C20 92 0 74 0 48V14Z', ar: .88 },
  tag: { n: 'Etiket', d: 'M0 50L24 0H100V100H24Z' + 'M19 50a5 8 0 1 0 10 0a5 8 0 1 0-10 0Z', ar: 1.8 },
  ticket: { n: 'Bilet', d: 'M0 0H100V34A8 16 0 0 0 100 66V100H0V66A8 16 0 0 0 0 34Z', ar: 2.1 },
  ribbon: { n: 'Kurdele', d: 'M0 0H100L90 50L100 100H0L10 50Z', ar: 4.4 },
  squir: { n: 'Yumuşak kare', d: 'M50 0C90 0 100 10 100 50C100 90 90 100 50 100C10 100 0 90 0 50C0 10 10 0 50 0Z' },
  blob1: mkS('Leke 1', radii([50, 41, 47, 38, 52, 43, 46, 39], 12), 1),
  blob2: mkS('Leke 2', radii([54, 36, 48, 50, 34, 46, 52], 40), 1),
  blob3: mkS('Leke 3', radii([60, 46, 34, 44, 58, 42, 33, 45], 20), 1),
  wave: { n: 'Dalga', d: 'M0 0H100V62C88 100 74 100 62 74C50 48 38 48 27 74C18 96 8 98 0 84Z', ar: 2.4 },
  brush: { n: 'Fırça darbesi', d: 'M3 34C1 16 14 8 30 11C50 14 78 2 97 7C93 18 101 24 99 38C94 46 101 58 97 74C93 88 74 86 58 90C38 95 14 102 3 91C7 80-2 72 2 58C5 48 1 44 3 34Z', ar: 4.2 },
  drip: { n: 'Boya akıntısı', d: 'M0 0H100V36C100 48 92 48 92 37C92 28 84 29 84 40V76C84 90 73 90 73 76V50C73 39 64 39 64 50V60C64 71 55 71 55 60V38C55 27 46 28 46 38V88C46 104 33 104 33 88V46C33 35 24 35 24 45V58C24 70 14 70 14 58V42C14 33 7 33 7 41C7 50 0 49 0 40Z', ar: 1.9 },
  splat: { n: 'Boya lekesi', d: 'M49 14C55 13 55 2 61 2C68 3 63 14 68 18C74 21 82 12 88 17C93 22 82 28 84 35C86 41 99 40 99 48C98 56 86 52 83 58C80 65 91 73 86 79C80 84 73 74 66 76C59 79 63 96 54 98C46 98 49 83 43 79C36 76 28 88 21 83C15 77 27 70 25 63C22 56 3 60 2 51C2 42 19 46 22 39C24 32 12 23 18 17C25 11 32 23 39 20C44 18 44 15 49 14Z' + C(94, 8, 4) + C(8, 78, 4.4) + C(82, 95, 3) },
  cizgi: { n: 'Kesik köşe', d: 'M12 0H100V82L88 100H0V18Z', ar: 1.8 }
};
TK.SH_ORDER = 'rect circle squir tri rtri diamond penta hexa octa star5 star4 star8 star6 burst burst2 scal flower heart bubble bubble2 arrow arrow2 chev plus cross brush drip splat blob1 blob2 blob3 wave cloud drop leaf half quarter ring arc arch crescent para trap shield tag ticket ribbon cizgi'.split(' ');
TK.MASKS = 'rect circle squir arch heart hexa star8 scal flower blob1 blob2 leaf drop diamond brush splat shield quarter cloud star5'.split(' ');

/* ---------- çıkartmalar: f = dolgu katmanı, s = çizgi katmanı ---------- */
const F = (d, c, o) => ({ d, f: c, o }), S = (d, s, w, o) => ({ d, s, w, o });
const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const seeds = (() => { // simit susamları
  const r = rnd(77); let s = '';
  for (let i = 0; i < 74; i++) { const a = i * 2.399, q = 45 + r() * 31, x = 100 + q * Math.cos(a), y = 100 + q * Math.sin(a), t = r() * PI, dx = Math.cos(t) * 3.1, dy = Math.sin(t) * 3.1; s += `M${f1(x - dx)} ${f1(y - dy)}L${f1(x + dx)} ${f1(y + dy)}`; }
  return s;
})();
const twist = (() => { let s = ''; for (let i = 0; i < 15; i++) { const a = i * 24 * PI / 180, b = a + .52, m = a + .16; s += `M${f1(100 + 41 * Math.cos(a))} ${f1(100 + 41 * Math.sin(a))}Q${f1(100 + 62 * Math.cos(m))} ${f1(100 + 62 * Math.sin(m))} ${f1(100 + 81 * Math.cos(b))} ${f1(100 + 81 * Math.sin(b))}`; } return s; })();
const rays = (() => { let s = ''; for (let i = 0; i < 12; i++) { const a = i * 30 * PI / 180; s += `M${f1(100 + 66 * Math.cos(a))} ${f1(100 + 66 * Math.sin(a))}L${f1(100 + (i % 2 ? 82 : 90) * Math.cos(a))} ${f1(100 + (i % 2 ? 82 : 90) * Math.sin(a))}`; } return s; })();
const petal = (n, r0, r1, w, off = 0) => { let s = ''; for (let i = 0; i < n; i++) { const a = off + i * 2 * PI / n, c = Math.cos(a), q = Math.sin(a), px = -q, py = c, m = (r0 + r1) / 2; s += `M${f1(100 + r0 * c)} ${f1(100 + r0 * q)}Q${f1(100 + m * c + w * px)} ${f1(100 + m * q + w * py)} ${f1(100 + r1 * c)} ${f1(100 + r1 * q)}Q${f1(100 + m * c - w * px)} ${f1(100 + m * q - w * py)} ${f1(100 + r0 * c)} ${f1(100 + r0 * q)}Z`; } return s; };
const st8 = (r, rot = 0) => line(starP(8, .7654, rot).map(p => [100 + p[0] * r / 50, 100 + p[1] * r / 50]));
const step = (cx, cy, n, u) => { // basamaklı kilim baklavası
  const p = []; for (let i = 0; i < n; i++) { p.push([cx + (i + 1) * u - u / 2, cy - (n - i) * u + u / 2], [cx + (i + 1) * u - u / 2, cy - (n - i - 1) * u + u / 2 - u]); }
  const q = []; const s = [];
  for (let i = 0; i < n; i++) s.push([(i + .5) * u, -(n - i - .5) * u], [(i + 1.5) * u, -(n - i - .5) * u]);
  s.pop();
  const quad = s.map(([x, y]) => [x, y]);
  [[1, 1, 0], [1, -1, 1], [-1, -1, 0], [-1, 1, 1]].forEach(([sx, sy, rev]) => { const a = quad.map(([x, y]) => [cx + sx * x, cy + sy * y]); q.push(...(rev ? a.reverse() : a)); });
  return line(q);
};
const windows = (x, y, n, w, h, gap, r = 2) => Array.from({ length: n }, (_, i) => R(f1(x + i * (w + gap)), y, w, h, r)).join('');
const star5at = (x, y, r, rot = -90) => line(starP(5, .382, rot).map(p => [x + p[0] * r / 50, y + p[1] * r / 50]));
const snow = (() => { let s = ''; for (let i = 0; i < 6; i++) { const a = i * PI / 3, P = (r, d = 0) => `${f1(100 + r * Math.cos(a) - d * Math.sin(a))} ${f1(100 + r * Math.sin(a) + d * Math.cos(a))}`; s += `M100 100L${P(88)}M${P(48)}L${P(66, 18)}M${P(48)}L${P(66, -18)}M${P(66)}L${P(80, 13)}M${P(66)}L${P(80, -13)}`; } return s; })();

TK.STK = {
  cay: { n: 'Çay', q: 'çay bardak içecek kahvaltı', c: ['#B93A1D', '#D9592F', '#DDEDEE', '#FFFFFF', '#D9302C', '#7E2411'], p: [
    F(E(100, 178, 78, 15), 3), F(E(100, 176, 78, 13), 2, .5), S(E(100, 176, 66, 9.5), 4, 4), F(E(100, 174, 40, 6), 2),
    F('M60 22C60 52 77 66 77 89C77 105 62 113 62 134C62 153 75 166 84 171H116C125 166 138 153 138 134C138 113 123 105 123 89C123 66 140 52 140 22Z', 2, .92),
    F('M64 44C67 63 81 72 81 89C81 107 66 115 66 134C66 150 77 161 86 165H114C123 161 134 150 134 134C134 115 119 107 119 89C119 72 133 63 136 44Z', 0),
    F('M119 89C119 72 133 63 136 44H121C119 62 107 72 107 89C107 107 121 115 121 134C121 150 110 161 101 165H114C123 161 134 150 134 134C134 115 119 107 119 89Z', 5, .55),
    F(E(100, 44, 36, 6), 1), S('M73 34C75 55 88 68 88 89C88 105 75 114 74 132', 3, 5, .62), S(E(100, 22, 40, 6.5), 3, 3.5, .95),
    F('M26 150L44 143L60 151L42 159ZM26 150V163L42 172V159ZM42 159V172L60 163V151Z', 3), F('M42 159V172L60 163V151Z', 2)] },
  simit: { n: 'Simit', q: 'simit susam kahvaltı ekmek', c: ['#C6752A', '#9B5319', '#E39A49', '#FBE7B8'], p: [
    F(C(100, 100, 84) + CH(100, 100, 37), 0), F('M184 100A84 84 0 0 1 16 100A84 74 0 0 0 184 100Z', 1, .6), F('M63 100A37 37 0 0 1 137 100A37 30 0 0 0 63 100Z', 1, .75),
    S(twist, 1, 6, .55), S('M34 74A72 72 0 0 1 92 29', 2, 11, .8), S(seeds, 3, 4.6)] },
  nazar: { n: 'Nazar boncuğu', q: 'nazar boncuk göz şans', c: ['#1537A8', '#FFFFFF', '#5CC1EE', '#0B1236', '#0D2272'], p: [
    F(C(100, 100, 90), 0), F('M190 100A90 90 0 0 1 10 100A90 78 0 0 0 190 100Z', 4, .7), F(C(100, 102, 61), 1), F(C(100, 104, 42), 2), F(C(100, 106, 22), 3), F(E(62, 48, 20, 10), 1, .5), F(C(92, 98, 6), 1, .9)] },
  lale: { n: 'Lale', q: 'lale çiçek bahar iznik çini', c: ['#D8322B', '#A81D22', '#1E8A5B', '#12613F', '#FFE9DC'], p: [
    S('M100 108C101 140 99 168 100 196', 2, 8), F('M100 190C66 184 44 152 38 112C70 124 95 152 100 190Z', 2), F('M100 190C95 152 70 124 38 112C64 134 86 160 100 190Z', 3),
    F('M100 194C128 184 152 164 164 134C134 138 108 160 100 194Z', 3), F('M100 194C108 160 134 138 164 134C138 146 116 166 100 194Z', 2),
    F('M52 26C78 44 96 74 98 116C68 118 50 98 46 74C43 56 44 40 52 26Z', 0), F('M148 26C122 44 104 74 102 116C132 118 150 98 154 74C157 56 156 40 148 26Z', 1),
    F('M100 8C126 38 134 74 121 108C114 119 86 119 79 108C66 74 74 38 100 8Z', 0), F('M100 8C126 38 134 74 121 108C117 114 109 117 100 117C116 84 114 44 100 8Z', 1, .75),
    S('M100 40C98 62 97 80 99 100M88 60C87 76 88 88 91 100M62 52C68 66 74 80 77 92', 4, 3.4, .85)] },
  vapur: { n: 'Vapur', q: 'vapur gemi istanbul boğaz deniz', c: ['#FFFFFF', '#1D2B4F', '#F2A71B', '#2E86B8', '#D8302C', '#DCE4EA', '#8FD0E8'], p: [
    F('M112 40C118 30 132 34 134 26C140 14 160 20 158 32C170 32 170 44 160 46H122C112 48 106 46 112 40Z', 5, .9),
    F(R(94, 40, 25, 40, 3), 2), F(R(110, 40, 9, 40), 4, .3), F(R(92, 38, 29, 8, 2), 1), S('M104 54v14M99 62c1 6 9 6 10 0', 0, 2.6),
    F(R(56, 74, 92, 27, 4), 0), F(R(56, 95, 92, 6), 5), F(windows(64, 80, 7, 8, 11, 4), 1),
    F(R(34, 98, 136, 30, 4), 0), F(R(34, 120, 136, 8), 5), F(windows(42, 104, 10, 8.4, 12, 4.2), 1),
    F('M10 126H192C190 148 182 162 170 170H34C22 160 14 146 10 126Z', 0), F('M15 144H187C183 156 178 164 170 170H34C25 163 19 154 15 144Z', 1), F('M12 134H191L190 141H13Z', 2),
    S('M152 98V76M152 76L166 80L152 84', 4, 3), F('M0 168C12 160 24 160 36 168S60 176 72 168S96 160 108 168S132 176 144 168S168 160 180 168S192 172 200 168V200H0Z', 3), S('M8 184C18 178 28 178 38 184M76 188C86 182 96 182 106 188M140 184C150 178 160 178 170 184', 6, 4)] },
  balon: { n: 'Sıcak hava balonu', q: 'balon kapadokya uçuş gezi', c: ['#E2382F', '#FFD9A0', '#1FA7A2', '#8C4A23', '#5F2D13', '#FFFFFF'], p: [
    S('M80 156L88 176M120 156L112 176M100 158V176', 4, 2.6),
    F('M100 6C152 6 180 44 180 82C180 118 148 138 124 160H76C52 138 20 118 20 82C20 44 48 6 100 6Z', 0),
    F('M100 6C134 10 156 46 156 84C156 120 134 140 118 160H124C148 138 180 118 180 82C180 44 152 6 100 6Z', 2), F('M100 6C66 10 44 46 44 84C44 120 66 140 82 160H76C52 138 20 118 20 82C20 44 48 6 100 6Z', 2),
    F('M100 6C116 16 128 50 128 86C128 120 116 142 110 160H90C84 142 72 120 72 86C72 50 84 16 100 6Z', 1),
    F('M100 6C152 6 180 44 180 82C180 118 148 138 124 160H112C142 128 156 100 150 66C146 36 126 12 100 6Z', 4, .16), S('M34 64C40 40 54 24 72 17', 5, 6, .55),
    F(R(84, 176, 32, 20, 5), 3), F(R(82, 174, 36, 6, 3), 4)] },
  galata: { n: 'Galata Kulesi', q: 'galata kule istanbul', c: ['#E2CBA2', '#C2A272', '#3F6C93', '#2B4C6B', '#54402A', '#D8302C'], p: [
    S('M100 4V20', 4, 3), F('M100 4L114 9L100 14Z', 5), F('M100 16C118 34 132 52 140 74H60C68 52 82 34 100 16Z', 2), F('M100 16C118 34 132 52 140 74H108C112 52 108 34 100 16Z', 3),
    F(R(64, 72, 72, 26), 0), F('M116 72H136V98H116Z', 1), F([70, 84, 98, 112, 124].map(x => `M${x} 94V83a4 4 0 0 1 8 0V94Z`).join(''), 4), F(R(56, 96, 88, 9, 3), 1), F(R(56, 96, 88, 4, 2), 0),
    F('M62 105H138L142 196H58Z', 0), F('M118 105H138L142 196H120Z', 1), F('M93 196V178a8 8 0 0 1 16 0V196Z' + [[76, 118], [96, 118], [76, 146], [96, 146]].map(([x, y]) => `M${x} ${y + 14}V${y + 4}a4 4 0 0 1 8 0V${y + 14}Z`).join(''), 4),
    S('M66 112h10M88 136h14M68 164h12M112 128h8M104 166h12', 1, 3, .8), F(R(50, 194, 100, 6, 2), 1)] },
  marti: { n: 'Martı', q: 'martı kuş deniz istanbul', c: ['#FFFFFF', '#93A5B5', '#F39A1F', '#26313D', '#DCE5EC', '#5F7383'], p: [
    S('M98 150V182M118 148V182M98 182H112M118 182H132', 2, 5), F('M16 126C32 118 44 100 62 92C86 82 108 86 120 90C124 66 138 44 160 44C176 44 186 56 186 70C186 80 182 88 176 92C174 128 146 154 108 154C70 154 42 142 16 126Z', 0),
    F('M176 92C174 128 146 154 108 154C78 154 52 146 30 134C72 142 130 144 152 92Z', 4), F('M44 112C66 90 112 90 134 116C112 140 70 140 6 122C22 122 34 120 44 112Z', 1), F('M44 112C40 118 24 122 6 122C22 127 38 130 52 132C48 126 44 120 44 112Z', 3), S('M62 118C80 112 98 112 116 120', 5, 4, .7),
    F('M183 62L200 70C198 76 190 78 182 77Z', 2), F(C(166, 64, 4.6), 3)] },
  fincan: { n: 'Türk kahvesi', q: 'kahve türk kahvesi fincan içecek', c: ['#FFFFFF', '#1C3F9E', '#5A2E17', '#8A5230', '#D8302C', '#DFE6EE'], p: [
    S('M78 40C70 30 88 24 80 10M102 42C94 32 112 24 104 8', 5, 6), F(E(94, 170, 82, 17), 0), F(E(94, 168, 82, 14), 5, .6), S(E(94, 167, 66, 9.5), 1, 4),
    S('M144 84C172 78 178 118 136 124', 0, 13), S('M144 84C172 78 178 118 136 124', 5, 4, .7), F('M42 66H146C147 110 132 156 116 162H72C56 156 41 110 42 66Z', 0), F('M124 66H146C147 110 132 156 116 162H100C118 146 126 108 124 66Z', 5),
    F('M94 88L112 112L94 138L76 112Z', 1), F('M94 98L104 112L94 127L84 112Z', 4), F('M58 96L66 108L60 122L51 108ZM130 96L122 108L128 122L137 108Z', 1), F(E(94, 66, 52, 13), 5), F(E(94, 67, 46, 10), 2), F(E(88, 65, 24, 4.6), 3)] },
  karpuz: { n: 'Karpuz', q: 'karpuz yaz meyve', c: ['#E63B3F', '#1F8A4C', '#D7F0C2', '#3A1715', '#0F5E33', '#FF7A74'], p: [
    F('M8 58H192A92 98 0 0 1 8 58Z', 1), F('M100 156A92 98 0 0 0 192 58H182A84 88 0 0 1 100 156Z', 4), F('M19 58H181A81 84 0 0 1 19 58Z', 2), F('M28 58H172A72 74 0 0 1 28 58Z', 0), S('M44 70C52 94 68 110 88 118', 5, 6, .8),
    F([[62, 76], [88, 78], [114, 76], [140, 78], [76, 98], [102, 100], [126, 98], [100, 120]].map(([x, y]) => `M${x} ${y}c6 6 5 13 0 14c-5-1-6-8 0-14Z`).join(''), 3)] },
  kova: { n: 'Boya kovası', q: 'boya kova sanat resim', c: ['#17B3AC', '#0E7F7C', '#FFFFFF', '#2A1230', '#E0312B', '#8FE4DD'], p: [
    S('M34 60C34 4 166 4 166 60', 3, 6), F('M28 60H172L156 178C154 188 46 188 44 178Z', 0), F('M128 60H172L156 178C155 184 130 186 112 186C124 150 128 104 128 60Z', 1), S('M44 82L54 166', 5, 7, .8),
    F(E(100, 60, 74, 18), 1), F(E(100, 61, 66, 13.5), 4), F('M52 68C52 68 50 104 60 104C70 104 66 82 74 82C82 82 78 134 90 134C102 134 98 92 106 90C114 88 112 112 121 112C131 112 128 74 128 70C104 78 74 76 52 68Z', 4), S('M60 78V92M88 88V120', 2, 4, .5)] },
  gunes: { n: 'Güneş', q: 'güneş yaz hava', c: ['#FFB52E', '#F58A1F', '#FFE08A'], p: [S(rays, 1, 12), F(C(100, 100, 52), 0), F('M152 100A52 52 0 0 1 48 100A52 42 0 0 0 152 100Z', 1, .5), S('M66 84C72 72 80 66 92 63', 2, 8)] },
  bulut: { n: 'Bulut', q: 'bulut hava gökyüzü', c: ['#FFFFFF', '#CFE3F0'], p: [F('M50 150C24 150 8 133 8 111C8 90 24 74 44 73C50 47 72 32 98 32C124 32 143 47 149 70C174 70 192 87 192 110C192 133 174 150 150 150Z', 0), F('M150 150C174 150 192 133 192 110C192 101 189 93 185 87C180 116 156 130 126 128C96 144 44 140 12 100C6 128 24 150 50 150Z', 1)] },
  kilim: { n: 'Kilim motifi', q: 'kilim motif desen anadolu', c: ['#C42B2B', '#F6E7CC', '#1B3E73', '#E8A02E', '#1D1A20'], p: [F(step(100, 100, 7, 14), 2), F(step(100, 100, 6, 14), 1), F(step(100, 100, 5, 14), 0), F(step(100, 100, 3, 14), 3), F(step(100, 100, 2, 14), 4), F(R(93, 93, 14, 14), 1),
    F(R(93, 38, 14, 14) + R(93, 148, 14, 14) + R(38, 93, 14, 14) + R(148, 93, 14, 14), 1)] },
  cini: { n: 'Çini yıldız', q: 'çini iznik selçuklu yıldız desen', c: ['#153B8C', '#17A9B0', '#FFFFFF', '#D6342C', '#0E2A66'], p: [F(st8(96), 0), F(st8(84), 2), F(st8(76), 1), F(petal(8, 18, 70, 17), 2), F(petal(8, 24, 62, 10), 0), F(petal(8, 12, 50, 9, PI / 8), 3), F(C(100, 100, 17), 2), F(C(100, 100, 11), 3), F(C(100, 100, 4.5), 2)] },
  kedi: { n: 'Kedi', q: 'kedi hayvan sokak kedisi', c: ['#F0953A', '#C96F1D', '#FFF3E2', '#2A1B17', '#F27C7C', '#69B36B'], p: [
    S('M148 180C186 184 190 142 168 128', 0, 17), S('M176 146C182 150 184 152 186 158', 1, 6), F('M68 92C46 116 40 152 46 192H154C160 152 154 116 132 92Z', 0), F('M132 92C154 116 160 152 154 192H128C140 152 138 120 120 96Z', 1, .55), F('M100 116C80 124 74 160 80 192H120C126 160 120 124 100 116Z', 2),
    S('M52 138L66 142M48 156L64 158M148 138L134 142M152 156L136 158', 1, 6), F('M50 58L44 12L80 32C93 28 107 28 120 32L156 12L150 58C156 88 134 112 100 112C66 112 44 88 50 58Z', 0), F('M56 42L53 26L68 34ZM144 42L147 26L132 34Z', 4),
    S('M100 32V48M86 34L89 47M114 34L111 47M48 72L62 74M50 84L62 83M152 72L138 74M150 84L138 83', 1, 6), F(E(76, 68, 9, 10), 5), F(E(124, 68, 9, 10), 5), F(E(76, 68, 3.6, 9), 3), F(E(124, 68, 3.6, 9), 3), F(E(88, 90, 14, 11), 2), F(E(112, 90, 14, 11), 2), F('M92 80H108L100 89Z', 4), S('M100 89V94M100 94C96 100 90 99 88 96M100 94C104 100 110 99 112 96', 3, 2.6)] },
  bayrak: { n: 'Türk bayrağı', q: 'bayrak türkiye hilal ay yıldız', vb: [300, 200], c: ['#E30A17', '#FFFFFF'], p: [F(R(0, 0, 300, 200), 0), F(C(100, 100, 50) + CH(112.5, 100, 40), 1), F(star5at(164.2, 100, 25, 180), 1)] },
  cam: { n: 'Yılbaşı ağacı', q: 'yılbaşı çam ağaç yeni yıl kış', c: ['#1F7A4D', '#145637', '#E2382F', '#FFC53D', '#7A4522', '#FFFFFF'], p: [
    F(R(88, 170, 24, 26, 3), 4), F('M100 20L144 76H126L162 122H140L180 176H20L60 122H38L74 76H56Z', 0), F('M100 20L144 76H126L162 122H140L180 176H112C124 124 118 66 100 20Z', 1), S('M70 88C90 100 116 98 134 86M50 138C84 156 124 154 152 136', 3, 5), F(star5at(100, 18, 19), 3),
    F(C(84, 72, 7) + C(120, 118, 8) + C(66, 160, 8), 2), F(C(114, 62, 6) + C(78, 118, 7.5) + C(142, 162, 8), 5), F(C(104, 142, 8), 3)] },
  kar: { n: 'Kar tanesi', q: 'kar kış yılbaşı', c: ['#7CC7EA'], p: [S(snow, 0, 9)] },
  hediye: { n: 'Hediye', q: 'hediye doğum günü yılbaşı kutu', c: ['#E2382F', '#B31F24', '#FFD15C', '#E9A92A', '#FF6A5E'], p: [
    F('M100 62C70 60 40 48 46 28C52 10 86 22 100 62C114 22 148 10 154 28C160 48 130 60 100 62Z', 2), F('M98 54C82 52 60 44 62 34C66 26 86 36 98 54ZM102 54C118 52 140 44 138 34C134 26 114 36 102 54Z', 3),
    F(R(26, 92, 148, 98, 6), 0), F('M128 92H168A6 6 0 0 1 174 98V184A6 6 0 0 1 168 190H128Z', 1, .7), F(R(16, 62, 168, 36, 6), 4), F('M128 62H178A6 6 0 0 1 184 68V92A6 6 0 0 1 178 98H128Z', 1, .55), F(R(86, 62, 28, 128), 2), F(R(102, 62, 12, 128), 3)] },
  roket: { n: 'Roket', q: 'roket uzay teknoloji bilim', c: ['#FFFFFF', '#D3DCE8', '#E2382F', '#A81D22', '#17A9B0', '#FFB52E', '#22314F'], p: [
    F('M82 156C78 176 88 186 100 198C112 186 122 176 118 156Z', 5), F('M91 156C89 168 94 176 100 184C106 176 111 168 109 156Z', 2), F('M62 96C40 108 32 130 36 158C48 146 58 140 72 140Z', 2), F('M138 96C160 108 168 130 164 158C152 146 142 140 128 140Z', 3),
    F('M100 4C136 32 148 78 134 148C124 156 76 156 66 148C52 78 64 32 100 4Z', 0), F('M100 4C136 32 148 78 134 148C129 152 119 154 108 154C126 104 122 44 100 4Z', 1), F('M100 4C116 16 127 32 134 50C112 58 88 58 66 50C73 32 84 16 100 4Z', 2), F('M100 4C116 16 127 32 134 50C128 52 122 54 116 55C114 36 109 18 100 4Z', 3),
    F(C(100, 86, 20), 6), F(C(100, 86, 14), 4), F(E(94, 80, 5, 4), 0, .85), F(R(64, 140, 72, 10, 4), 6), F('M94 118H106V158H94Z', 2)] },
  dunya: { n: 'Dünya', q: 'dünya küre harita çevre', c: ['#2C8FD6', '#1D6BA8', '#3FAF62', '#2B8449', '#BFE6FF'], p: [F(C(100, 100, 88), 0), F('M46 44C62 30 82 28 92 38C100 48 84 54 86 64C88 76 72 78 68 90C64 102 46 96 38 84C28 72 36 54 46 44ZM86 104C102 100 122 108 122 122C122 138 106 142 104 158C102 172 90 172 86 156C82 140 74 128 76 116C77 109 80 105 86 104ZM120 34C142 30 168 52 176 82C168 94 154 84 148 94C142 106 128 98 126 84C124 70 134 66 130 56C126 48 110 38 120 34ZM150 120C162 114 176 116 180 118C174 140 162 156 148 164C140 154 140 126 150 120Z', 2), F('M100 12A88 88 0 0 1 100 188C142 164 158 60 100 12Z', 1, .32), S('M30 72C40 46 58 30 78 24', 4, 7, .7)] },
  kupa: { n: 'Kupa', q: 'kupa ödül birinci yarışma', c: ['#FFC43A', '#E59B1B', '#FFE59A', '#6B2F1C', '#8C4326'], p: [S('M56 44H26C24 78 42 98 66 100M144 44H174C176 78 158 98 134 100', 1, 11), F('M50 22H150C152 76 138 118 110 126V146H90V126C62 118 48 76 50 22Z', 0), F('M122 22H150C152 76 138 118 110 126V146H100V126C120 104 126 62 122 22Z', 1), S('M66 36C66 66 74 92 86 104', 2, 8), F(star5at(98, 68, 21), 2), F(R(72, 144, 56, 14, 4), 1), F(R(56, 158, 88, 34, 5), 3), F(R(72, 168, 56, 14, 3), 0)] },
  megafon: { n: 'Megafon', q: 'duyuru megafon haber', c: ['#E2382F', '#B31F24', '#FFFFFF', '#17A9B0', '#DCE4EA', '#0E7F7C'], p: [F('M62 124L80 176C84 186 104 182 100 170L88 120Z', 5), F('M34 78H72V128H34C10 128 10 78 34 78Z', 3), F('M20 108H72V128H34C24 128 18 120 20 108Z', 5), F('M70 76L146 32V174L70 130Z', 0), F('M70 112L146 134V174L70 130Z', 1), F(E(146, 103, 17, 71), 2), F(E(147, 103, 9, 54), 4), S('M174 74L192 62M178 103H198M174 132L192 144', 3, 8)] },
  dondurma: { n: 'Dondurma', q: 'dondurma maraş tatlı yaz', c: ['#F7EBD2', '#F2657A', '#8CC98A', '#D9953F', '#B0701F', '#FFFFFF'], p: [F('M54 104H146L100 198Z', 3), S('M66 128L122 152M80 158L112 172M134 128L82 152M118 160L90 176M58 112L140 118', 4, 3.6), F(C(66, 78, 33), 1), F(C(134, 78, 33), 2), F(C(100, 48, 37), 0), F('M46 104C46 92 154 92 154 104C154 116 142 118 136 110C130 120 118 122 112 112C106 122 94 122 88 112C82 122 70 120 64 110C58 118 46 116 46 104Z', 0), S('M80 34C86 26 92 23 100 22M46 68C48 60 52 56 58 54', 5, 6, .8), F(C(116, 34, 8), 1)] },
  kitap: { n: 'Kitaplar', q: 'kitap okul ders kütüphane', c: ['#E2382F', '#17A9B0', '#FFC43A', '#FFFFFF', '#1D2B4F', '#E3E7EC'], p: [F(R(22, 144, 150, 40, 6), 0), F(R(34, 151, 138, 26), 3), F(R(34, 164, 138, 3) + R(34, 157, 138, 2), 5), F(R(40, 102, 140, 40, 6), 1), F(R(40, 109, 128, 26), 3), F(R(40, 115, 128, 2) + R(40, 124, 128, 3), 5), F('M48 96L36 60L160 22L172 60Z', 2), F('M52 88L44 64L158 29L165 53Z', 3), F('M36 60L160 22L163 32L39 70Z', 4), S('M60 78L156 48', 5, 3)] },
  kalem: { n: 'Kurşun kalem', q: 'kalem okul yaz çiz', c: ['#FFC43A', '#E59B1B', '#F6DDB6', '#2A1B2E', '#F2657A', '#D3DCE8'], p: [F('M148 14C156 6 170 6 178 14L186 22C194 30 194 44 186 52L176 62L138 24Z', 4), F('M138 24L176 62L164 74L126 36Z', 5), F('M126 36L145 55L46 154L27 135Z', 0), F('M145 55L164 74L65 173L46 154Z', 1), F('M27 135L65 173L10 190Z', 2), F('M18 165L35 182L10 190Z', 3)] }
};
TK.STK_ORDER = 'cay simit nazar lale vapur galata marti balon fincan kedi karpuz dondurma kilim cini bayrak kova cam hediye kar roket dunya kupa megafon kitap kalem gunes bulut'.split(' ');

/* ---------- desenler (g, genişlik, yükseklik, renkler, ölçek) ---------- */
const poly = (g, p) => { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); };
TK.PAT = {
  cini: { n: 'Çini', c: ['#F4FAF9', '#12469B', '#17A9B0', '#D6342C'], f(g, W, H, c, s) {
    const u = 150 * s, r = u * .5; g.fillStyle = c[0]; g.fillRect(0, 0, W, H);
    for (let y = -u; y < H + u; y += u) for (let x = -u; x < W + u; x += u) {
      const cx = x + u / 2, cy = y + u / 2, P = (k, rot) => starP(8, .7654, rot).map(p => [cx + p[0] * r * k / 50, cy + p[1] * r * k / 50]);
      g.fillStyle = c[1]; poly(g, P(.96, 0)); g.fill(); g.fillStyle = c[0]; poly(g, P(.82, 0)); g.fill(); g.fillStyle = c[2]; poly(g, P(.72, 0)); g.fill();
      for (let i = 0; i < 8; i++) { g.save(); g.translate(cx, cy); g.rotate(i * PI / 4); g.fillStyle = c[0]; g.beginPath(); g.ellipse(0, -r * .36, r * .1, r * .23, 0, 0, 7); g.fill(); g.restore(); }
      g.fillStyle = c[3]; g.beginPath(); g.arc(cx, cy, r * .15, 0, 7); g.fill();
      g.fillStyle = c[2]; poly(g, [[x, y - r * .3], [x + r * .1, y - r * .1], [x + r * .3, y], [x + r * .1, y + r * .1], [x, y + r * .3], [x - r * .1, y + r * .1], [x - r * .3, y], [x - r * .1, y - r * .1]]); g.fill();
    } } },
  kilim: { n: 'Kilim', c: ['#B3262A', '#F4E3C6', '#1B3E73', '#E8A02E'], f(g, W, H, c, s) {
    const u = 14 * s, bh = u * 16; g.fillStyle = c[0]; g.fillRect(0, 0, W, H);
    const dia = (cx, cy, n, col) => { g.fillStyle = col; for (let i = -n; i <= n; i++) { const w = n - Math.abs(i) + .5; g.fillRect(cx - w * u, cy + (i - .5) * u, w * 2 * u + .6, u + .6); } };
    let b = 0; for (let y = 0; y < H + bh; y += bh, b++) {
      g.fillStyle = c[2]; g.fillRect(0, y, W, u * 3); g.fillStyle = c[1];
      for (let x = 0; x < W + u; x += u * 4) { g.fillRect(x, y + u, u, u); g.fillRect(x + u, y, u, u); g.fillRect(x + 2 * u, y + u, u, u); g.fillRect(x + u, y + 2 * u, u, u); }
      const cy = y + u * 9.5, sp = u * 13; for (let x = W / 2 % sp - sp; x < W + sp; x += sp) { dia(x, cy, 5, c[1]); dia(x, cy, 4, b % 2 ? c[2] : c[3]); dia(x, cy, 2, c[0]); dia(x, cy, 1, c[1]); dia(x + sp / 2, cy - u * 4, 1, c[3]); dia(x + sp / 2, cy + u * 4, 1, c[3]); dia(x + sp / 2, cy, 1, c[1]); }
    } } },
  lale: { n: 'Lale bahçesi', c: ['#FDF3E7', '#D8322B', '#1E8A5B'], f(g, W, H, c, s) {
    g.fillStyle = c[0]; g.fillRect(0, 0, W, H); const u = 120 * s, k = u / 260, a = new Path2D('M100 8C126 38 134 74 121 108C114 119 86 119 79 108C66 74 74 38 100 8ZM52 26C70 38 80 60 74 84C76 100 84 114 98 116C68 118 50 98 46 74C43 56 44 40 52 26ZM148 26C130 38 120 60 126 84C124 100 116 114 102 116C132 118 150 98 154 74C157 56 156 40 148 26Z'), b = new Path2D('M97 116H103V196H97ZM100 190C66 184 44 152 38 112C70 124 95 152 100 190ZM100 194C128 184 152 164 164 134C134 138 108 160 100 194Z');
    let r = 0; for (let y = -u; y < H + u; y += u * .86, r++) for (let x = -u + (r % 2) * u / 2; x < W + u; x += u) { g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = c[1]; g.fill(a); g.fillStyle = c[2]; g.fill(b); g.restore(); } } },
  puan: { n: 'Puantiye', c: ['#FFFFFF', '#E0312B'], f(g, W, H, c, s) { g.fillStyle = c[0]; g.fillRect(0, 0, W, H); g.fillStyle = c[1]; const u = 64 * s; let r = 0; for (let y = 0; y < H + u; y += u * .5, r++) for (let x = (r % 2) * u / 2; x < W + u; x += u) { g.beginPath(); g.arc(x, y, u * .13, 0, 7); g.fill(); } } },
  serit: { n: 'Çizgili', c: ['#FFF7EC', '#17A9B0'], f(g, W, H, c, s) { g.fillStyle = c[0]; g.fillRect(0, 0, W, H); g.save(); g.translate(W / 2, H / 2); g.rotate(-PI / 4); g.fillStyle = c[1]; const L = Math.hypot(W, H), u = 72 * s; for (let x = -L / 2 - L / 2 % u; x < L; x += u) g.fillRect(x, -L, u / 2, L * 2); g.restore(); } },
  dama: { n: 'Dama', c: ['#FFFFFF', '#2A1230'], f(g, W, H, c, s) { g.fillStyle = c[0]; g.fillRect(0, 0, W, H); g.fillStyle = c[1]; const u = 90 * s; for (let y = 0, r = 0; y < H; y += u, r++) for (let x = (r % 2) * u; x < W; x += u * 2) g.fillRect(x, y, u, u); } },
  kareli: { n: 'Kareli defter', c: ['#FDFDF8', '#B9D7E8', '#E58A86'], f(g, W, H, c, s) { g.fillStyle = c[0]; g.fillRect(0, 0, W, H); g.fillStyle = c[1]; const u = 44 * s, t = Math.max(1, 2 * s); for (let x = u; x < W; x += u) g.fillRect(x, 0, t, H); for (let y = u; y < H; y += u) g.fillRect(0, y, W, t); g.fillStyle = c[2]; g.fillRect(u * 3, 0, t * 1.6, H); } },
  isin: { n: 'Işın', c: ['#FFC43A', '#FFD873'], f(g, W, H, c, s) { g.fillStyle = c[0]; g.fillRect(0, 0, W, H); g.fillStyle = c[1]; const n = Math.max(6, Math.round(16 / s)), L = Math.hypot(W, H); for (let i = 0; i < n; i++) { const a = i * 2 * PI / n; g.beginPath(); g.moveTo(W / 2, H / 2); g.lineTo(W / 2 + L * Math.cos(a), H / 2 + L * Math.sin(a)); g.lineTo(W / 2 + L * Math.cos(a + PI / n), H / 2 + L * Math.sin(a + PI / n)); g.fill(); } } },
  dalga: { n: 'Dalgalar', c: ['#0F6E8C', '#17A9B0', '#EAF8F6'], f(g, W, H, c, s) { g.fillStyle = c[0]; g.fillRect(0, 0, W, H); const u = 110 * s; let r = 0; for (let y = 0; y < H + u; y += u * .27, r++) for (let x = -u + (r % 2) * u / 2; x < W + u; x += u) { [[.5, c[2]], [.44, c[0]], [.33, c[2]], [.28, c[1]], [.14, c[2]]].forEach(([k, q]) => { g.fillStyle = q; g.beginPath(); g.arc(x + u / 2, y + u / 2, u * k, 0, 7); g.fill(); }); } } },
  konfeti: { n: 'Konfeti', c: ['#FFF4E3', '#E0312B', '#17A9B0', '#FFB52E', '#2A3F8F'], f(g, W, H, c, s) { g.fillStyle = c[0]; g.fillRect(0, 0, W, H); const r = rnd(9), n = Math.min(900, W * H / (5200 * s * s)); for (let i = 0; i < n; i++) { g.save(); g.translate(r() * W, r() * H); g.rotate(r() * 7); g.fillStyle = c[1 + i % (c.length - 1)]; const k = 12 * s; if (i % 3 === 0) { g.beginPath(); g.arc(0, 0, k * .6, 0, 7); g.fill(); } else if (i % 3 === 1) g.fillRect(-k, -k * .35, k * 2, k * .7); else { g.lineWidth = k * .5; g.strokeStyle = g.fillStyle; g.lineCap = 'round'; g.beginPath(); g.moveTo(-k, 0); g.quadraticCurveTo(-k / 2, -k, 0, 0); g.quadraticCurveTo(k / 2, k, k, 0); g.stroke(); } g.restore(); } } },
  mozaik: { n: 'Mozaik', c: ['#F3EDE4', '#D66A4E', '#2F5D62', '#E9B44C', '#A7C4BC'], f(g, W, H, c, s) { g.fillStyle = c[0]; g.fillRect(0, 0, W, H); const r = rnd(21), u = 74 * s; for (let y = 0; y < H + u; y += u) for (let x = 0; x < W + u; x += u) { const n = 4 + Math.floor(r() * 4), cx = x + r() * u, cy = y + r() * u, q = u * (.14 + r() * .24), a0 = r() * 7; g.fillStyle = c[1 + Math.floor(r() * (c.length - 1))]; poly(g, Array.from({ length: n }, (_, i) => { const a = a0 + i * 2 * PI / n, k = q * (.7 + r() * .5); return [cx + k * Math.cos(a), cy + k * Math.sin(a)]; })); g.fill(); } } },
  grenli: { n: 'Kâğıt dokusu', c: ['#EFE6D8', '#B79F80'], f(g, W, H, c, s) { g.fillStyle = c[0]; g.fillRect(0, 0, W, H); const r = rnd(5), n = Math.min(9000, W * H / 260); g.fillStyle = c[1]; for (let i = 0; i < n; i++) { g.globalAlpha = .05 + r() * .22; const k = (1 + r() * 2.4) * s; g.fillRect(r() * W, r() * H, k, k * (r() > .8 ? 5 : 1)); } g.globalAlpha = 1; } }
};

/* ---------- manzaralar: fotoğraf yerine kullanılan, kodla çizilmiş sahneler ---------- */
const lin = (g, y0, y1, ...st) => { const q = g.createLinearGradient(0, y0, 0, y1); st.forEach((c, i) => q.addColorStop(i / (st.length - 1), c)); return q; };
const glow = (g, x, y, r, c, a = 1) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, c); q.addColorStop(1, c.slice(0, 7) + '00'); g.save(); g.globalAlpha = a; g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); };
const ridge = (g, S, base, amp, seed, rough, fill) => { const r = rnd(seed), n = 9; const p = Array.from({ length: n + 1 }, (_, i) => [i * S / n, base - r() * amp]); g.fillStyle = fill; g.beginPath(); g.moveTo(0, S); g.lineTo(p[0][0], p[0][1]); for (let i = 0; i < n; i++) { const [x0, y0] = p[i], [x1, y1] = p[i + 1]; if (rough) for (let k = 1; k <= 6; k++) { const t = k / 6; g.lineTo(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + (r() - .5) * amp * rough * (k < 6 ? 1 : 0)); } else g.bezierCurveTo(x0 + S / n / 2, y0, x1 - S / n / 2, y1, x1, y1); } g.lineTo(S, S); g.fill(); };
const stars = (g, S, n, h, seed) => { const r = rnd(seed); g.fillStyle = '#fff'; for (let i = 0; i < n; i++) { g.globalAlpha = .3 + r() * .7; g.beginPath(); g.arc(r() * S, r() * h, .8 + r() * r() * 3.4, 0, 7); g.fill(); } g.globalAlpha = 1; };
const stk = (g, k, x, y, w, cs, a = 1, cut = 0) => { g.save(); g.globalAlpha = a; g.translate(x, y); const s = TK.STK[k], vb = s.vb || [200, 200]; g.scale(w / vb[0], w / vb[0]); TK.drawStk(g, cut ? { c: s.c, p: s.p.slice(0, -cut) } : s, cs); g.restore(); };
TK.drawStk = (g, s, cs) => { const c = cs && cs.length ? cs : s.c, a0 = g.globalAlpha; g.lineCap = 'round'; g.lineJoin = 'round'; for (const l of s.p) { const P = l.P || (l.P = new Path2D(l.d)); g.globalAlpha = a0 * (l.o == null ? 1 : l.o); if (l.s != null) { g.strokeStyle = c[l.s] || s.c[l.s]; g.lineWidth = l.w; g.stroke(P); } else { g.fillStyle = c[l.f] || s.c[l.f]; g.fill(P); } } g.globalAlpha = a0; };
const skyline = (g, S, y, col, k = 1) => { // İstanbul silueti
  g.fillStyle = col; g.fillRect(0, y, S, S - y); const r = rnd(33);
  for (let x = 0; x < S; x += 26 * k) { const h = (14 + r() * 40) * k; g.fillRect(x, y - h, 24 * k, h + 2); if (r() > .5) { g.beginPath(); g.moveTo(x - 2, y - h); g.lineTo(x + 12 * k, y - h - 10 * k); g.lineTo(x + 26 * k, y - h); g.fill(); } }
  const dome = (x, w, h, n) => { g.fillRect(x - w / 2, y - h, w, h + 2); g.beginPath(); g.ellipse(x, y - h, w * .36, w * .3, 0, PI, 0); g.fill(); g.fillRect(x - 1.6 * k, y - h - w * .3 - 14 * k, 3.2 * k, 16 * k);[-1, 1].forEach(q => { g.beginPath(); g.ellipse(x + q * w * .36, y - h + 6 * k, w * .16, w * .14, 0, PI, 0); g.fill(); }); for (let i = 0; i < n; i++) { const mx = x + (i % 2 ? 1 : -1) * (w * .56 + Math.floor(i / 2) * w * .16), mh = h + w * (.72 - Math.floor(i / 2) * .16); g.fillRect(mx - 3.4 * k, y - mh, 6.8 * k, mh + 2); g.beginPath(); g.moveTo(mx - 5 * k, y - mh); g.lineTo(mx, y - mh - 26 * k); g.lineTo(mx + 5 * k, y - mh); g.fill(); g.fillRect(mx - 6 * k, y - mh * .72, 12 * k, 4 * k); } };
  dome(S * .27, 190 * k, 62 * k, 4); dome(S * .66, 150 * k, 50 * k, 2);
  const gx = S * .87; g.fillRect(gx - 19 * k, y - 150 * k, 38 * k, 152 * k); g.fillRect(gx - 24 * k, y - 152 * k, 48 * k, 8 * k); g.beginPath(); g.moveTo(gx - 21 * k, y - 170 * k); g.lineTo(gx, y - 222 * k); g.lineTo(gx + 21 * k, y - 170 * k); g.fill(); g.fillRect(gx - 19 * k, y - 172 * k, 38 * k, 22 * k);
};
const glints = (g, S, y0, y1, cx, spread, col, seed) => { const r = rnd(seed); g.fillStyle = col; for (let i = 0; i < 170; i++) { const t = r(), y = y0 + t * t * (y1 - y0), w = (12 + r() * 60) * (.4 + t), x = cx + (r() - .5) * spread * (.35 + t * 1.5); g.globalAlpha = .12 + r() * .5; g.beginPath(); g.ellipse(x, y, w, 1.6 + t * 3.4, 0, 0, 7); g.fill(); } g.globalAlpha = 1; };
TK.SCN = {
  bogaz: { n: 'Boğaz, gün batımı', f(g, S) {
    g.fillStyle = lin(g, 0, S * .58, '#2B1B52', '#8C2F6B', '#F0603F', '#FFC46B'); g.fillRect(0, 0, S, S * .6); glow(g, S * .47, S * .5, S * .5, '#FFE3A0', .9); g.fillStyle = '#FFF1C4'; g.beginPath(); g.arc(S * .47, S * .49, S * .075, 0, 7); g.fill();
    g.fillStyle = '#FFB27A'; [[.12, .2, .2], [.3, .245, .13], [.74, .16, .22], [.9, .22, .12], [.6, .3, .16]].forEach(([x, y, w]) => { g.globalAlpha = .32; g.beginPath(); g.ellipse(S * x, S * y, S * w, S * .009, 0, 0, 7); g.fill(); }); g.globalAlpha = 1;
    ridge(g, S, S * .56, S * .05, 4, 0, '#6E2A5E'); skyline(g, S, S * .585, '#2A1238', S / 1400);
    g.fillStyle = lin(g, S * .585, S, '#E8694A', '#8A2F63', '#2A1845', '#1B1033'); g.fillRect(0, S * .585, S, S); stk(g, 'vapur', S * .1, S * .585, S * .25, ['#F6E7E2', '#2A1238', '#F2A71B', '#5C2A5A', '#D8302C', '#D9BFC4', '#F09A78'], 1, 2);
    g.fillStyle = '#5B2350'; g.beginPath(); g.ellipse(S * .225, S * .8, S * .125, S * .008, 0, 0, 7); g.fill(); glints(g, S, S * .59, S, S * .47, S * .34, '#FFE0A0', 8);
    g.strokeStyle = '#2A1238'; g.lineWidth = S * .0036; g.lineCap = 'round'; [[.72, .3, 1], [.78, .345, .7], [.65, .36, .6], [.26, .33, .7]].forEach(([x, y, k]) => { const q = S * .024 * k; g.beginPath(); g.moveTo(S * x - q, S * y - q * .3); g.quadraticCurveTo(S * x - q * .4, S * y - q * .8, S * x, S * y); g.quadraticCurveTo(S * x + q * .4, S * y - q * .8, S * x + q, S * y - q * .3); g.stroke(); }); } },
  kapadokya: { n: 'Kapadokya', f(g, S) {
    g.fillStyle = lin(g, 0, S, '#4E7FC4', '#F3B9A5', '#FFD9A6', '#FFE9C7'); g.fillRect(0, 0, S, S); glow(g, S * .3, S * .56, S * .5, '#FFF3D0', .9); ridge(g, S, S * .68, S * .07, 12, 0, '#E7A98F'); ridge(g, S, S * .75, S * .08, 5, 0, '#D98B6C');
    [[.62, .12, .2, 0], [.17, .1, .13, 1], [.42, .3, .1, 2], [.86, .37, .08, 1], [.3, .45, .06, 0], [.72, .5, .05, 2], [.07, .4, .07, 2]].forEach(([x, y, w, k]) => stk(g, 'balon', S * (x - w / 2), S * y, S * w, [['#E2382F', '#FFE1B0', '#C22A2B', '#8C4A23', '#5F2D13', '#fff'], ['#1FA7A2', '#FFF0D0', '#14807C', '#8C4A23', '#5F2D13', '#fff'], ['#F2A71B', '#FFF4DC', '#D9782B', '#8C4A23', '#5F2D13', '#fff']][k]));
    const chim = (x, h, w, a, b, c) => { const y = S; g.fillStyle = a; g.beginPath(); g.moveTo(x - w, y); g.bezierCurveTo(x - w * .7, y - h * .5, x - w * .42, y - h * .6, x - w * .3, y - h * .86); g.lineTo(x + w * .3, y - h * .86); g.bezierCurveTo(x + w * .42, y - h * .6, x + w * .7, y - h * .5, x + w, y); g.fill(); g.fillStyle = b; g.beginPath(); g.moveTo(x + w * .08, y - h * .86); g.lineTo(x + w * .3, y - h * .86); g.bezierCurveTo(x + w * .42, y - h * .6, x + w * .7, y - h * .5, x + w, y); g.lineTo(x + w * .3, y); g.bezierCurveTo(x + w * .3, y - h * .5, x + w * .1, y - h * .6, x + w * .08, y - h * .86); g.fill(); g.fillStyle = c; g.beginPath(); g.moveTo(x - w * .46, y - h * .84); g.quadraticCurveTo(x - w * .3, y - h * 1.0, x, y - h * 1.02); g.quadraticCurveTo(x + w * .36, y - h, x + w * .46, y - h * .84); g.quadraticCurveTo(x, y - h * .8, x - w * .46, y - h * .84); g.fill(); g.fillStyle = '#5B2B22'; g.beginPath(); g.ellipse(x - w * .1, y - h * .42, w * .09, w * .15, 0, 0, 7); g.ellipse(x + w * .16, y - h * .3, w * .08, w * .13, 0, 0, 7); g.fill(); };
    chim(S * .12, S * .27, S * .085, '#E9B08E', '#C8805F', '#7E4636'); chim(S * .3, S * .2, S * .075, '#F0BE9C', '#D08C69', '#8A4E3C'); chim(S * .9, S * .33, S * .1, '#E6A884', '#BF7354', '#74402F'); chim(S * .72, S * .22, S * .08, '#F2C3A2', '#D08C69', '#8A4E3C'); chim(S * .5, S * .15, S * .07, '#F5CBAA', '#D9966F', '#8A4E3C'); } },
  dag: { n: 'Dağlar, sabah', f(g, S) {
    g.fillStyle = lin(g, 0, S * .8, '#F6C9B0', '#F9E0C4', '#FFF2DA'); g.fillRect(0, 0, S, S); glow(g, S * .66, S * .3, S * .42, '#FFFFFF', .85); g.fillStyle = '#FFF8E6'; g.beginPath(); g.arc(S * .66, S * .3, S * .07, 0, 7); g.fill();
    ridge(g, S, S * .56, S * .24, 3, .35, '#D9B6B8'); ridge(g, S, S * .66, S * .22, 8, .3, '#A88BA6'); ridge(g, S, S * .76, S * .2, 14, .3, '#6F6690'); ridge(g, S, S * .86, S * .16, 27, .25, '#3F4A75');
    const r = rnd(44); g.fillStyle = '#1D2A4D'; g.fillRect(0, S * .93, S, S); for (let i = 0; i < 64; i++) { const x = r() * S, h = S * (.05 + r() * .09), y = S * .945; g.beginPath(); g.moveTo(x, y - h); g.lineTo(x + h * .24, y); g.lineTo(x - h * .24, y); g.fill(); } } },
  gece: { n: 'Yıldızlı gece', f(g, S) {
    g.fillStyle = lin(g, 0, S, '#0A1033', '#1B2560', '#3D3A8A', '#8C5BA0'); g.fillRect(0, 0, S, S); stars(g, S, 420, S * .8, 71); glow(g, S * .3, S * .3, S * .6, '#6C7BFF', .25);
    glow(g, S * .74, S * .22, S * .22, '#FFF3C9', .55); g.save(); g.fillStyle = '#FFF5D6'; g.beginPath(); g.arc(S * .74, S * .22, S * .075, .9, 5.38); g.arc(S * .772, S * .22, S * .062, 5.1, 1.18, true); g.fill(); g.restore();
    ridge(g, S, S * .82, S * .13, 9, 0, '#2B2F6E'); ridge(g, S, S * .9, S * .1, 17, 0, '#181C4A'); ridge(g, S, S * .97, S * .06, 6, 0, '#0C0F2C');
    g.strokeStyle = '#fff'; g.lineCap = 'round'; const q = g.createLinearGradient(S * .18, S * .2, S * .38, S * .3); q.addColorStop(0, '#ffffff'); q.addColorStop(1, '#ffffff00'); g.strokeStyle = q; g.lineWidth = S * .004; g.beginPath(); g.moveTo(S * .18, S * .2); g.lineTo(S * .38, S * .3); g.stroke(); } },
  deniz: { n: 'Ege kıyısı', f(g, S) {
    g.fillStyle = lin(g, 0, S * .5, '#48A9E0', '#BFE7F5'); g.fillRect(0, 0, S, S); glow(g, S * .8, S * .14, S * .3, '#FFFFFF', .8); g.fillStyle = '#FFF9DC'; g.beginPath(); g.arc(S * .8, S * .14, S * .055, 0, 7); g.fill();
    stk(g, 'bulut', S * .06, S * .06, S * .24, null, .95); stk(g, 'bulut', S * .46, S * .17, S * .15, null, .85); ridge(g, S, S * .47, S * .11, 15, 0, '#7FB7A6'); ridge(g, S, S * .485, S * .06, 23, 0, '#4E937F');
    g.fillStyle = lin(g, S * .48, S * .86, '#1284B0', '#17A9B8', '#6FDCD2'); g.fillRect(0, S * .48, S, S); glints(g, S, S * .49, S * .84, S * .5, S * .9, '#FFFFFF', 19);
    const boat = (x, y, k) => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x, y - k * 1.5); g.lineTo(x + k * .8, y - k * .16); g.lineTo(x, y - k * .16); g.fill(); g.fillStyle = '#E2382F'; g.beginPath(); g.moveTo(x - k * .08, y - k * 1.3); g.lineTo(x - k * .08, y - k * .16); g.lineTo(x - k * .6, y - k * .16); g.fill(); g.fillStyle = '#22314F'; g.beginPath(); g.moveTo(x - k * .8, y - k * .08); g.lineTo(x + k * .95, y - k * .08); g.quadraticCurveTo(x + k * .7, y + k * .28, x + k * .4, y + k * .28); g.lineTo(x - k * .45, y + k * .28); g.fill(); }; boat(S * .3, S * .6, S * .075); boat(S * .74, S * .53, S * .032);
    g.fillStyle = '#EAF9F5'; g.beginPath(); g.moveTo(0, S * .84); g.bezierCurveTo(S * .2, S * .79, S * .34, S * .9, S * .55, S * .85); g.bezierCurveTo(S * .74, S * .81, S * .86, S * .88, S, S * .84); g.lineTo(S, S); g.lineTo(0, S); g.fill(); g.fillStyle = lin(g, S * .86, S, '#F7DFB2', '#EDC68B'); g.beginPath(); g.moveTo(0, S * .865); g.bezierCurveTo(S * .2, S * .815, S * .34, S * .925, S * .55, S * .875); g.bezierCurveTo(S * .74, S * .835, S * .86, S * .905, S, S * .865); g.lineTo(S, S); g.lineTo(0, S); g.fill(); } },
  kar: { n: 'Karlı gece', f(g, S) {
    g.fillStyle = lin(g, 0, S * .9, '#12264F', '#27518A', '#7FA9CF'); g.fillRect(0, 0, S, S); stars(g, S, 120, S * .5, 13); glow(g, S * .24, S * .2, S * .26, '#FFFFFF', .4); g.fillStyle = '#F7FBFF'; g.beginPath(); g.arc(S * .24, S * .2, S * .06, 0, 7); g.fill();
    ridge(g, S, S * .66, S * .12, 31, .2, '#A9C6E0'); ridge(g, S, S * .76, S * .06, 2, 0, '#D5E5F2');
    const tree = (x, y, h, a, b) => { g.fillStyle = '#4B3326'; g.fillRect(x - h * .03, y - h * .06, h * .06, h * .1); for (let i = 0; i < 4; i++) { const w = h * (.3 - i * .055), y0 = y - h * (.06 + i * .2); g.fillStyle = a; g.beginPath(); g.moveTo(x, y0 - h * .36); g.lineTo(x + w, y0); g.lineTo(x - w, y0); g.fill(); g.fillStyle = b; g.beginPath(); g.moveTo(x, y0 - h * .36); g.lineTo(x + w * .62, y0 - h * .13); g.quadraticCurveTo(x + w * .2, y0 - h * .19, x, y0 - h * .1); g.quadraticCurveTo(x - w * .3, y0 - h * .2, x - w * .62, y0 - h * .13); g.fill(); } };
    tree(S * .14, S * .82, S * .3, '#1F5C4B', '#EFF7FD'); tree(S * .86, S * .84, S * .36, '#1B5243', '#EFF7FD'); tree(S * .7, S * .8, S * .2, '#2B6B58', '#E3EFF8'); tree(S * .32, S * .79, S * .17, '#2B6B58', '#E3EFF8'); g.fillStyle = '#F4F9FD'; g.beginPath(); g.moveTo(0, S * .82); g.quadraticCurveTo(S * .3, S * .76, S * .55, S * .83); g.quadraticCurveTo(S * .8, S * .89, S, S * .82); g.lineTo(S, S); g.lineTo(0, S); g.fill();
    const r = rnd(88); g.fillStyle = '#fff'; for (let i = 0; i < 230; i++) { g.globalAlpha = .35 + r() * .6; g.beginPath(); g.arc(r() * S, r() * S, S * (.0012 + r() * r() * .005), 0, 7); g.fill(); } g.globalAlpha = 1; } },
  uzay: { n: 'Uzay', f(g, S) {
    g.fillStyle = lin(g, 0, S, '#120A2C', '#2A1457', '#0E1440'); g.fillRect(0, 0, S, S); glow(g, S * .8, S * .24, S * .55, '#C2348C', .45); glow(g, S * .16, S * .72, S * .5, '#1FA7C4', .4); stars(g, S, 520, S, 29);
    const cx = S * .6, cy = S * .5, R0 = S * .2, ring = (a, b) => { g.save(); g.translate(cx, cy); g.rotate(-.38); [[1.75, '#FFD9A0', .035], [1.52, '#F58E6B', .055], [1.95, '#C96BB8', .02]].forEach(([k, c, w]) => { g.strokeStyle = c; g.lineWidth = S * w; g.globalAlpha = .92; g.beginPath(); g.ellipse(0, 0, R0 * k, R0 * k * .27, 0, a, b); g.stroke(); }); g.restore(); };
    ring(PI, PI * 2); g.save(); g.beginPath(); g.arc(cx, cy, R0, 0, 7); g.clip(); g.fillStyle = lin(g, cy - R0, cy + R0, '#FFE1A6', '#FF9F6B', '#E0527A', '#7A3391'); g.fillRect(cx - R0, cy - R0, R0 * 2, R0 * 2); g.translate(cx, cy); g.rotate(-.38); g.fillStyle = '#fff'; g.globalAlpha = .16; [-.62, -.2, .18, .52].forEach((y, i) => g.fillRect(-R0 * 1.4, y * R0, R0 * 2.8, R0 * (.1 + i * .02))); g.restore();
    g.save(); g.beginPath(); g.arc(cx, cy, R0, 0, 7); g.clip(); { const q = g.createRadialGradient(cx - R0 * .4, cy - R0 * .4, R0 * .5, cx - R0 * .4, cy - R0 * .4, R0 * 1.65); q.addColorStop(0, '#2A145700'); q.addColorStop(1, '#2A1457dd'); g.fillStyle = q; g.fillRect(cx - R0, cy - R0, R0 * 2, R0 * 2); } g.restore(); ring(0, PI);
    g.fillStyle = '#BFC9E8'; g.beginPath(); g.arc(S * .2, S * .24, S * .055, 0, 7); g.fill(); g.fillStyle = '#8E98C4'; [[.185, .225, .014], [.215, .25, .01], [.205, .21, .007]].forEach(([x, y, k]) => { g.beginPath(); g.arc(S * x, S * y, S * k, 0, 7); g.fill(); }); } },
  boya: { n: 'Akrilik boya', f(g, S) {
    g.fillStyle = '#17A9B0'; g.fillRect(0, 0, S, S); const cs = ['#E0312B', '#FFC43A', '#FFF6E8', '#0F6E8C', '#F2657A', '#17A9B0', '#2A1230', '#FF8A3D'], r = rnd(61);
    for (let k = 0; k < 15; k++) { const y0 = S * (k / 14) - S * .04, a = S * (.05 + r() * .05), f = 1 + r() * 1.6, ph = r() * 7; g.fillStyle = cs[k % cs.length]; g.beginPath(); g.moveTo(0, S); for (let x = 0; x <= S; x += S / 60) g.lineTo(x, y0 + Math.sin(x / S * PI * 2 * f + ph) * a + Math.sin(x / S * PI * 5 + ph * 2) * a * .35 + x * .12); g.lineTo(S, S); g.fill(); g.strokeStyle = '#ffffff'; g.globalAlpha = .22; g.lineWidth = S * .006; g.stroke(); g.globalAlpha = 1; }
    for (let i = 0; i < 26; i++) { g.fillStyle = cs[(i * 3) % cs.length]; g.beginPath(); g.arc(r() * S, r() * S, S * (.004 + r() * .016), 0, 7); g.fill(); } } }
};
TK.rnd = rnd;
})();
