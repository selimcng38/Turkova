/* Türkova — çizim motoru: yazı düzeni, efektler, fotoğraf, dışa aktarma */
'use strict';
(() => {
const D = document, PI = Math.PI;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, uid = () => Math.random().toString(36).slice(2, 10);
const mk = (w, h) => { const c = D.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };

/* ---------- renk ---------- */
const hex = c => { c = String(c || '#000').replace('#', ''); if (c.length === 3) c = [...c].map(x => x + x).join(''); return [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16) || 0); };
const toHex = a => '#' + a.map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('').toUpperCase();
const mix = (a, b, t) => { const p = hex(a), q = hex(b); return toHex(p.map((v, i) => v + (q[i] - v) * t)); };
const lum = c => { const [r, g, b] = hex(c).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const rgba = (c, a) => { const [r, g, b] = hex(c); return `rgba(${r},${g},${b},${a})`; };
const solid = f => typeof f === 'string' ? f : f && f.c ? f.c[0] : '#000000';
const fillOf = (g, f, w, h) => {
  if (!f) return 'rgba(0,0,0,0)';
  if (typeof f === 'string') return f;
  const a = (f.a || 0) * PI / 180, L = Math.abs(w * Math.sin(a)) + Math.abs(h * Math.cos(a)), dx = Math.sin(a) * L / 2, dy = -Math.cos(a) * L / 2, x = w / 2, y = h / 2;
  const q = f.r ? g.createRadialGradient(x, y, 0, x, y, Math.max(1, Math.hypot(w, h) / 2)) : g.createLinearGradient(x - dx, y - dy, x + dx, y + dy);
  f.c.forEach((k, i) => q.addColorStop(f.c.length > 1 ? i / (f.c.length - 1) : 0, k));
  return q;
};
const cssFill = f => !f ? 'transparent' : typeof f === 'string' ? f : f.r ? `radial-gradient(circle,${f.c.join(',')})` : `linear-gradient(${f.a || 0}deg,${f.c.join(',')})`;

/* ---------- yazı tipleri ---------- */
let fv = 0; const css = {}, faces = {};
const SAMPLE = 'Aağşİı₺';
const fontCss = n => css[n] || (css[n] = new Promise(r => {
  const F = TK.FONT[n]; if (!F) return r();
  const l = D.createElement('link'); l.rel = 'stylesheet'; l.onload = l.onerror = () => r();
  l.href = 'https://fonts.googleapis.com/css2?family=' + n.replace(/ /g, '+') + (F.q ? ':' + F.q : '') + '&display=swap'; D.head.append(l); setTimeout(r, 9000);
}));
const nearW = (n, b) => { const w = (TK.FONT[n] || {}).w || [400]; return w.reduce((p, c) => Math.abs(c - b) < Math.abs(p - b) ? c : p, w[0]); };
const loadFace = (n, b = 400, i = false) => { b = nearW(n, b); i = i && !!(TK.FONT[n] || {}).it; const k = n + b + (i ? 'i' : ''); return faces[k] || (faces[k] = fontCss(n).then(() => Promise.race([D.fonts.load(`${i ? 'italic ' : ''}${b} 40px "${n}"`, SAMPLE), new Promise(r => setTimeout(r, 9000))])).catch(() => {}).then(() => { fv++; faces[k].ok = true; })); };
const fontsOf = els => { const s = new Map(); for (const e of els) { if (e.k === 'text') s.set(e.f + e.b + !!e.i, [e.f, e.b, e.i]); if (e.k === 'chart') s.set(e.f + 600, [e.f, 600]); } return [...s.values()]; };
const loadFonts = els => Promise.all(fontsOf(els).map(a => loadFace(...a)));

/* ---------- yazı düzeni ---------- */
const mc = mk(4, 4).getContext('2d');
const FB = { serif: 'Georgia,serif', el: 'cursive', mono: 'monospace' };
const fstr = (e, z = e.z) => { const F = TK.FONT[e.f] || {}; return `${e.i && F.it ? 'italic ' : ''}${nearW(e.f, e.b || 400)} ${z}px "${e.f}",${FB[F.g] || 'sans-serif'}`; };
const seg = s => /^[\x20-\u024F]*$/.test(s) ? s.split('') : (self.Intl && Intl.Segmenter) ? [...new Intl.Segmenter('tr', { granularity: 'grapheme' }).segment(s)].map(x => x.segment) : Array.from(s);
const LC = new Map();
/* küçük harfi olmayan yazı tiplerinde i harfi noktasız çıkar; Türkçe büyütme noktayı geri getirir */
const cased = e => e.cs === 'up' || (TK.FONT[e.f] || {}).cap ? e.s.toLocaleUpperCase('tr') : e.cs === 'low' ? e.s.toLocaleLowerCase('tr') : e.s;
const lay = e => {
  const key = [e.s, e.f, e.z, e.b, e.i ? 1 : 0, e.cs || '', e.al, e.lh, e.ls || 0, e.cv ? 'c' + e.cv : Math.round(e.w * 10), e.li || '', fv].join('\u0001');
  let L = LC.get(key); if (L) return L;
  const z = e.z, ls = (e.ls || 0) * z / 1000, s = cased(e); mc.font = fstr(e);
  const m = mc.measureText('Hğ'), asc = m.fontBoundingBoxAscent || z * .92, desc = m.fontBoundingBoxDescent || z * .24, lh = (e.lh || 1.2) * z;
  const tw = t => mc.measureText(t).width + (ls ? ls * Math.max(0, seg(t).length - 1) : 0);
  if (e.cv) {
    const ch = seg(s.replace(/\s*\n\s*/g, ' ')).map(c => ({ c, w: mc.measureText(c).width + ls })), T = ch.reduce((a, c) => a + c.w, 0) || 1, th = e.cv / 100 * PI * 1.9, r = T / Math.abs(th), up = e.cv > 0;
    const b = mc.measureText('ĞÜH'), a2 = b.actualBoundingBoxAscent || z * .8, d2 = mc.measureText('ğçyş').actualBoundingBoxDescent || z * .22; let p = -T / 2, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const c of ch) { const a = (p + c.w / 2) / r; p += c.w; c.x = r * Math.sin(a); c.y = (up ? 1 : -1) * (r - r * Math.cos(a)); c.r = up ? a : -a; const co = Math.cos(c.r), si = Math.sin(c.r); for (const [q, t] of [[-c.w / 2, -a2], [c.w / 2, -a2], [-c.w / 2, d2], [c.w / 2, d2]]) { const X = c.x + q * co - t * si, Y = c.y + q * si + t * co; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); } }
    L = { cv: 1, ch, x0, y0, W: x1 - x0, H: y1 - y0, r, up, T, a2, d2 };
  } else {
    const lines = [], W = e.w + .5; let n = 0;
    s.split('\n').forEach(par => {
      const ind = e.li ? z * (e.li === 'n' ? 1.45 : 1.1) : 0, mx = Math.max(z * .5, W - ind); let cur = null, first = true; if (par.trim()) n++;
      const push = (t, last) => { lines.push({ t, w: tw(t), ind, mk: first && e.li && par.trim() ? (e.li === 'n' ? n + '.' : '•') : '', last }); first = false; };
      const tk = []; par.split(' ').forEach((w, i) => w.replace(/(\p{L}-)(?=\p{L})/gu, '$1\0').split('\0').forEach((q, j) => tk.push([q, i && !j ? ' ' : '']))); // tireden sonra da bölünebilir
      for (let [w, sp] of tk) {
        const t = cur === null ? w : cur + sp + w;
        if (tw(t) <= mx) { cur = t; continue; }
        if (cur !== null) push(cur);
        if (tw(w) > mx) { let a = seg(w); while (a.length > 1 && tw(a.join('')) > mx) { let k = a.length; while (k > 1 && tw(a.slice(0, k).join('')) > mx) k--; push(a.slice(0, k).join('')); a = a.slice(k); } w = a.join(''); }
        cur = w;
      }
      push(cur || '', true);
    });
    lines.forEach((l, i) => { l.y = i * lh + (lh - asc - desc) / 2 + asc; const fr = e.w - l.ind - l.w; l.x = l.ind + (e.al === 'center' ? fr / 2 : e.al === 'right' ? fr : 0); if (e.al === 'justify' && !l.last && l.t.includes(' ')) l.sp = fr / (l.t.split(' ').length - 1); });
    L = { lines, H: lines.length * lh, W: Math.max(...lines.map(l => l.w + l.ind)), asc, desc, lh };
  }
  L.ls = ls; if (LC.size > 600) LC.clear(); LC.set(key, L); return L;
};
const glyphs = (g, e, L, stroke, lim) => {
  g.font = fstr(e); g.textBaseline = 'alphabetic'; g.textAlign = 'left'; let left = lim == null ? 1e9 : lim;
  const put = (t, x, y) => stroke ? g.strokeText(t, x, y) : g.fillText(t, x, y);
  if (L.cv) { for (const c of L.ch) { if (left-- <= 0) return; g.save(); g.translate(c.x, c.y); g.rotate(c.r); put(c.c, -c.w / 2, 0); g.restore(); } return; }
  mc.font = g.font;
  for (const l of L.lines) {
    if (left <= 0) return; let t = l.t; if (left < t.length) t = seg(t).slice(0, left).join('');
    if (l.mk) put(l.mk, e.al === 'center' || e.al === 'right' ? l.x - l.ind : 0, l.y);
    if (l.sp != null) { let x = l.x; for (const w of t.split(' ')) { put(w, x, l.y); x += mc.measureText(w + ' ').width + l.sp + (L.ls ? L.ls * (seg(w).length + 1) : 0); if (L.ls) { /* aralıklı iki yana yasla */ } } }
    else if (L.ls) { const a = seg(t); let pre = ''; a.forEach((c, i) => { put(c, l.x + mc.measureText(pre + c).width - mc.measureText(c).width + i * L.ls, l.y); pre += c; }); }
    else put(t, l.x, l.y);
    left -= l.t.length;
    if (!stroke && (e.u || e.st) && l.t) { const z = e.z, w = l.sp != null ? e.w - l.ind : l.w; if (e.u) g.fillRect(l.x, l.y + z * .1, w, z * .065); if (e.st) g.fillRect(l.x, l.y - z * .28, w, z * .065); }
  }
};
const drips = (e, L) => { // "Akan boya": harflerin alt kenarından süzülen damlalar
  if (L.dr) return L.dr; const z = e.z, q = Math.min(1, 90 / z), out = [], W = L.cv ? L.W : e.w, c = mk(W * q + 2, L.H * q + 2), g = c.getContext('2d', { willReadFrequently: true });
  if (L.cv) return L.dr = out; g.setTransform(q, 0, 0, q, 0, 0); g.fillStyle = '#000'; glyphs(g, e, L); const r = TK.rnd(e.s.length * 97 + 13);
  L.lines.forEach((l, li) => { const y = Math.round((l.y - z * .035) * q); if (y < 0 || y >= c.height) return; const d = g.getImageData(0, y, c.width, 1).data; let a = -1; for (let x = 0; x <= c.width; x++) { const on = x < c.width && d[x * 4 + 3] > 140; if (on && a < 0) a = x; if (!on && a >= 0) { const w = (x - a) / q; if (w > z * .045 && r() < .62) { const t = z * (.05 + r() * .04), n = w > z * .3 && r() > .5 ? 2 : 1; for (let i = 0; i < n; i++) out.push({ x: a / q + w * (n > 1 ? .22 + i * .56 : .3 + r() * .4), y: l.y - z * .03, w: Math.min(t, w * .8), l: z * (.08 + r() * r() * .75), li }); } a = -1; } } });
  return L.dr = out;
};
const drawText = (g, e, res, o) => {
  const L = lay(e), z = e.z, k = (e.fa == null ? 50 : e.fa) / 100, ec = e.fc || '#E0312B', W = L.cv ? L.W : e.w, H = L.H, lim = o && o.ch != null ? Math.ceil(o.ch * e.s.length) : null;
  g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
  const main = () => { g.fillStyle = fillOf(g, e.c, W, H); }, run = (st, dx = 0, dy = 0) => { g.save(); g.translate(dx - (L.cv ? L.x0 : 0), dy - (L.cv ? L.y0 : 0)); glyphs(g, e, L, st, lim); g.restore(); };
  switch (e.fx) {
    case 'golge': { const d = z * (.02 + .12 * k); g.fillStyle = ec; run(0, d, d); main(); run(0); break; }
    case 'yumusak': g.shadowColor = `rgba(0,0,0,${.25 + .5 * k})`; g.shadowBlur = z * .32 * res; g.shadowOffsetY = z * .07 * res; main(); run(0); break;
    case 'kontur': g.strokeStyle = ec; g.lineWidth = z * (.03 + .24 * k); run(1); main(); run(0); break;
    case 'bos': g.strokeStyle = fillOf(g, e.c, W, H); g.lineWidth = z * (.01 + .05 * k); g.lineJoin = 'miter'; g.miterLimit = 2; run(1); break;
    case 'kaydir': { const d = z * (.02 + .1 * k); g.fillStyle = ec; run(0, d, d); g.strokeStyle = fillOf(g, e.c, W, H); g.lineWidth = z * .026; g.lineJoin = 'miter'; g.miterLimit = 2; run(1); break; }
    case 'yanki': { const a0 = g.globalAlpha, d = z * (.03 + .13 * k); main(); [3, 2, 1].forEach(i => { g.globalAlpha = a0 * (.62 - i * .16); run(0, d * i, d * i); }); g.globalAlpha = a0; run(0); break; }
    case 'neon': { const c = solid(e.c); g.fillStyle = mix(c, '#FFFFFF', .82); g.shadowColor = c; for (const b of [.7, .36, .16, .06]) { g.shadowBlur = z * b * res * (.35 + k); run(0); } break; }
    case 'fon': { const p = z * (.06 + .34 * k), rd = z * .16; g.fillStyle = ec; if (L.cv) { g.strokeStyle = ec; g.lineWidth = (L.a2 + L.d2) + p; const mid = (L.a2 - L.d2) / 2, R = L.up ? L.r + mid : L.r - mid, cy = (L.up ? L.r : -L.r) - L.y0, a = L.T / 2 / L.r; g.beginPath(); L.up ? g.arc(-L.x0, cy, R, -PI / 2 - a, -PI / 2 + a) : g.arc(-L.x0, cy, Math.max(1, R), PI / 2 - a, PI / 2 + a); g.stroke(); } else for (const l of L.lines) if (l.t.trim()) { const t = l.y - L.asc * .82 - p * .35, q = new Path2D(); rrect(q, l.x - p, t, l.w + 2 * p, L.asc * .82 + L.desc * .8 + p * .7, rd); g.fill(q); } main(); run(0); break; }
    case 'glitch': { const d = z * (.015 + .07 * k); g.fillStyle = '#00D8E8'; run(0, -d, -d * .35); g.fillStyle = '#FF2E63'; run(0, d, d * .35); main(); run(0); break; }
    case 'uc': { const n = Math.min(60, Math.ceil(z * (.05 + .28 * k) * Math.min(res, 2))), s = z * (.05 + .28 * k) / n; g.fillStyle = ec; for (let i = n; i > 0; i--) run(0, i * s, i * s); main(); run(0); break; }
    case 'akan': main(); run(0); if (lim == null || lim >= e.s.length) for (const d of drips(e, L)) { const w = d.w, l = w * 1.4 + d.l * (.35 + 1.3 * k), x = d.x, y = d.y; g.beginPath(); g.moveTo(x - w * 1.35, y); g.quadraticCurveTo(x - w / 2, y + w * .15, x - w / 2, y + w * 1.3); g.lineTo(x - w / 2, y + l); g.arc(x, y + l, w * .58, PI * .86, PI * .14, true); g.lineTo(x + w / 2, y + w * 1.3); g.quadraticCurveTo(x + w / 2, y + w * .15, x + w * 1.35, y); g.closePath(); g.fill(); } break;
    default: main(); run(0);
  }
  g.restore();
};

/* ---------- şekil ---------- */
const rrect = (p, x, y, w, h, r) => { r = Math.min(r, w / 2, h / 2); p.moveTo(x + r, y); p.arcTo(x + w, y, x + w, y + h, r); p.arcTo(x + w, y + h, x, y + h, r); p.arcTo(x, y + h, x, y, r); p.arcTo(x, y, x + w, y, r); p.closePath(); };
const P0 = {};
const pathOf = (k, w, h, r) => {
  const p = new Path2D();
  if (k === 'rect' || !TK.SH[k]) { r > .1 ? rrect(p, 0, 0, w, h, r) : p.rect(0, 0, w, h); return p; }
  p.addPath(P0[k] || (P0[k] = new Path2D(TK.SH[k].d)), new DOMMatrix([w / 100, 0, 0, h / 100, 0, 0])); return p;
};
const dashOf = (e, s) => e.sd === 1 ? [s * 3, s * 2] : e.sd === 2 ? [.01, s * 2] : [];
const border = (g, e, P) => { if (!e.sw || !e.sc) return; g.save(); g.strokeStyle = fillOf(g, e.sc, e.w, e.h); g.setLineDash(dashOf(e, e.sw)); if (e.sd === 2) { g.lineCap = 'round'; g.lineWidth = e.sw; } else { g.clip(P); g.lineWidth = e.sw * 2; } g.stroke(P); g.restore(); };
const drawLine = (g, e) => {
  const y = e.h / 2, s = e.sw || 6; let a = 0, b = e.w; g.save(); g.strokeStyle = g.fillStyle = fillOf(g, e.c, e.w, e.h); g.lineWidth = s; g.lineJoin = 'round'; g.lineCap = e.sd === 1 ? 'butt' : 'round';
  const hl = s * 3.4, head = (t, x, d) => { if (!t) return 0; g.beginPath(); if (t === 'ok') { g.moveTo(x, y); g.lineTo(x - d * hl, y - hl * .62); g.lineTo(x - d * hl, y + hl * .62); g.closePath(); g.fill(); return hl * .9; } if (t === 'nokta') { g.arc(x - d * s * 1.6, y, s * 1.6, 0, 7); g.fill(); return s * 1.6; } g.rect(x - (d > 0 ? s : 0), y - s * 2, s, s * 4); g.fill(); return s * .5; };
  a += head(e.h0, 0, -1); b -= head(e.h1, e.w, 1); if (!e.h0 && g.lineCap === 'round') a += s / 2; if (!e.h1 && g.lineCap === 'round') b -= s / 2;
  g.setLineDash(dashOf(e, s)); g.beginPath();
  if (e.ln === 'dalga') { const A = s * 1.7, L = Math.max(1, b - a), n = Math.max(1, Math.round(L / (s * 9))); g.moveTo(a, y); for (let x = 2; x <= L; x += 2) g.lineTo(a + x, y + Math.sin(x / L * PI * 2 * n) * A); g.lineTo(b, y); }
  else if (e.ln === 'zikzak') { const A = s * 1.7, n = Math.max(2, Math.round((b - a) / (s * 3.4))), k = (b - a) / n; g.moveTo(a, y); for (let i = 0; i < n; i++) g.lineTo(a + (i + .5) * k, y + (i % 2 ? A : -A)); g.lineTo(b, y); }
  else { g.moveTo(a, y); g.lineTo(Math.max(a, b), y); }
  g.stroke(); g.restore();
};

/* ---------- görseller ---------- */
const IM = new Map(), FM = new Map();
const drop1 = m => { const k = m.keys().next().value, v = m.get(k), c = v.c || v; m.delete(k); if (c.getContext) c.width = c.height = 0; }; // iOS tuval belleğini hemen geri ver
const poke = () => TK.onReady && TK.onReady();
const img = src => {
  let m = IM.get(src); if (m) return m.st === 1 ? m : null;
  m = { st: 0 }; IM.set(src, m);
  if (src.startsWith('scn:')) { const s = TK.SCN[src.slice(4)] || TK.SCN.dag; const c = mk(1400, 1400); s.f(c.getContext('2d'), 1400); Object.assign(m, { st: 1, c, w: 1400, h: 1400 }); return m; }
  m.p = TK.getBlob(src).then(decode).then(r => { Object.assign(m, r, { st: 1 }); poke(); }).catch(() => { m.st = 2; poke(); });
  return null;
};
const decode = blob => new Promise((ok, no) => { if (!blob) return no(new Error('yok')); const u = URL.createObjectURL(blob), i = new Image(); i.onload = () => { ok({ c: i, w: i.naturalWidth, h: i.naturalHeight }); setTimeout(() => URL.revokeObjectURL(u), 60000); }; i.onerror = () => { URL.revokeObjectURL(u); no(new Error('açılamadı')); }; i.src = u; });
const hasF = f => !!f && !!(f.b || f.c || f.s || f.w || f.fd || f.bl || f.d);
const pix = (im, f, max) => {
  const q = Math.min(1, max / Math.max(im.w, im.h)), W = Math.max(1, Math.round(im.w * q)), H = Math.max(1, Math.round(im.h * q)); let c = mk(W, H); const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(im.c, 0, 0, W, H);
  if (f.b || f.c || f.s || f.w || f.fd || f.d) {
    const id = g.getImageData(0, 0, W, H), d = id.data, K0 = (f.c || 0) * 1.25, K = 259 * (K0 + 255) / (255 * (259 - K0)), B = (f.b || 0) * 1.1, S = 1 + (f.s || 0) / 100 * (f.s > 0 ? 1.3 : 1), w = (f.w || 0) * .42, q2 = (f.fd || 0) / 100 * .5;
    const lut = o => { const t = new Uint8ClampedArray(256); for (let v = 0; v < 256; v++) { let x = K * (v + B - 128) + 128 + o; x = x * (1 - q2) + (70 + v * .55) * q2; t[v] = x; } return t; }, lr = lut(w), lg = lut(w * .12), lb = lut(-w), D0 = f.d && hex(f.d[0]), D1 = f.d && hex(f.d[1]);
    for (let i = 0; i < d.length; i += 4) { let r = lr[d[i]], v = lg[d[i + 1]], b = lb[d[i + 2]]; const l = .299 * r + .587 * v + .114 * b; if (D0) { const t = l / 255; r = D0[0] + (D1[0] - D0[0]) * t; v = D0[1] + (D1[1] - D0[1]) * t; b = D0[2] + (D1[2] - D0[2]) * t; } else if (S !== 1) { r = l + (r - l) * S; v = l + (v - l) * S; b = l + (b - l) * S; } d[i] = r; d[i + 1] = v; d[i + 2] = b; }
    g.putImageData(id, 0, 0);
  }
  if (f.bl) { let k = 1 + f.bl / 100 * Math.max(W, H) * .045, cur = c; const st = []; while (k > 1.05) { const s = Math.min(2, k), n = mk(cur.width / s, cur.height / s), x = n.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(cur, 0, 0, n.width, n.height); st.push([cur.width, cur.height]); cur = n; k /= s; } while (st.length) { const [a, b] = st.pop(), n = mk(a, b), x = n.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(cur, 0, 0, a, b); cur = n; } c = cur; }
  return c;
};
const filtered = (src, im, f, need) => {
  if (!hasF(f)) return im.c; const max = need > 1300 ? 2000 : need > 700 ? 1300 : need > 300 ? 700 : 300, k = src + JSON.stringify(f) + max; let c = FM.get(k);
  if (!c) { c = pix(im, f, max); if (FM.size > 12) drop1(FM); FM.set(k, c); } return c;
};
const cover = (e, im) => { const s = Math.max(e.w / im.w, e.h / im.h) * (e.zm || 1), dw = im.w * s, dh = im.h * s; return { x: (e.w - dw) * (e.ox == null ? .5 : e.ox), y: (e.h - dh) * (e.oy == null ? .5 : e.oy), dw, dh }; };
const ghost = (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#C9DDE6'); q.addColorStop(1, '#EEF3EF'); g.fillStyle = q; g.fillRect(0, 0, w, h); const m = Math.min(w, h); g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(w * .5 + m * .22, h * .5 - m * .2, m * .1, 0, 7); g.fill(); g.fillStyle = '#9FB9B5'; g.beginPath(); g.moveTo(0, h); g.lineTo(0, h * .72); g.lineTo(w * .3, h * .5); g.lineTo(w * .62, h * .84); g.lineTo(w * .78, h * .68); g.lineTo(w, h * .86); g.lineTo(w, h); g.fill(); g.fillStyle = '#7E9E9B'; g.beginPath(); g.moveTo(0, h); g.lineTo(0, h * .9); g.lineTo(w * .34, h * .78); g.lineTo(w, h * .97); g.lineTo(w, h); g.fill(); };
const drawImg = (g, e, res) => {
  const P = pathOf(e.m || 'rect', e.w, e.h, e.rad), im = e.src ? img(e.src) : null; g.save(); g.clip(P);
  if (im) { const r = cover(e, im); g.imageSmoothingQuality = 'high'; g.drawImage(filtered(e.src, im, e.f, Math.max(r.dw, r.dh) * res), r.x, r.y, r.dw, r.dh); }
  else ghost(g, e.w, e.h);
  if (e.f && e.f.v) { const q = g.createRadialGradient(e.w / 2, e.h / 2, Math.min(e.w, e.h) * .3, e.w / 2, e.h / 2, Math.hypot(e.w, e.h) / 2); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, `rgba(0,0,0,${e.f.v / 100 * .85})`); g.fillStyle = q; g.fillRect(0, 0, e.w, e.h); }
  g.restore(); border(g, e, P);
};
const cutout = (im, tol) => { // düz renkli arka planı kenarlardan başlayarak sil
  const q = Math.min(1, 1500 / Math.max(im.w, im.h)), W = Math.round(im.w * q), H = Math.round(im.h * q), c = mk(W, H), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im.c, 0, 0, W, H); const id = g.getImageData(0, 0, W, H), d = id.data, N = W * H;
  let r = 0, v = 0, b = 0, n = 0; const edge = []; for (let x = 0; x < W; x++) edge.push(x, (H - 1) * W + x); for (let y = 0; y < H; y++) edge.push(y * W, y * W + W - 1);
  const px = edge.map(i => [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]]); const med = k => px.map(p => p[k]).sort((a, z) => a - z)[px.length >> 1]; r = med(0); v = med(1); b = med(2);
  const T = 12 + tol * 1.9, dist = i => Math.hypot(d[i * 4] - r, d[i * 4 + 1] - v, d[i * 4 + 2] - b), near = (i, j) => Math.hypot(d[i * 4] - d[j * 4], d[i * 4 + 1] - d[j * 4 + 1], d[i * 4 + 2] - d[j * 4 + 2]);
  const M = new Uint8Array(N), Q = new Int32Array(N); let h = 0, t = 0; for (const i of edge) if (!M[i] && dist(i) < T) { M[i] = 1; Q[t++] = i; }
  while (h < t) { const i = Q[h++], x = i % W; for (const j of [x ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < N && !M[j]) { const q2 = dist(j); if (q2 < T || (q2 < T * 1.7 && near(i, j) < 5 + tol * .12)) { M[j] = 1; Q[t++] = j; } } }
  for (let i = 0; i < N; i++) { if (M[i]) { d[i * 4 + 3] = 0; continue; } const x = i % W; let k = 0; for (const j of [x ? i - 1 : i, x < W - 1 ? i + 1 : i, i >= W ? i - W : i, i < N - W ? i + W : i]) k += M[j]; if (k) d[i * 4 + 3] = clamp((dist(i) - T * .6) / (T * .9), .15, 1) * 255 * (1 - k * .08); }
  g.putImageData(id, 0, 0); return { c, share: t / N };
};
const palette = (im, n = 5) => { const c = mk(40, 40), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im.c, 0, 0, 40, 40); const d = g.getImageData(0, 0, 40, 40).data, P = []; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 128) P.push([d[i], d[i + 1], d[i + 2]]); if (!P.length) return ['#000000']; P.sort((a, b) => a[0] + a[1] + a[2] - b[0] - b[1] - b[2]); let K = Array.from({ length: n }, (_, i) => P[Math.floor((i + .5) * P.length / n)].slice()); for (let t = 0; t < 9; t++) { const s = K.map(() => [0, 0, 0, 0]); for (const p of P) { let b = 0, m = 1e9; K.forEach((k, i) => { const q = (k[0] - p[0]) ** 2 + (k[1] - p[1]) ** 2 + (k[2] - p[2]) ** 2; if (q < m) { m = q; b = i; } }); s[b][0] += p[0]; s[b][1] += p[1]; s[b][2] += p[2]; s[b][3]++; } K = K.map((k, i) => s[i][3] ? s[i].slice(0, 3).map(v => v / s[i][3]) : k); } return [...new Set(K.map(toHex))]; };

/* ---------- karekod, grafik, emoji ---------- */
const QM = new Map();
const qr = s => { if (QM.has(s)) return QM.get(s); if (!self.qrcode) { TK.need('karekod.js').then(poke); return null; } let m = null; try { const b = unescape(encodeURIComponent(s || ' ')), q = qrcode(0, 'M'); q.addData(b, 'Byte'); q.make(); m = { n: q.getModuleCount(), f: (r, c) => q.isDark(r, c) }; } catch (_) { m = { n: 0 }; } QM.set(s, m); return m; };
const drawQr = (g, e) => { const m = qr(e.s); if (e.bc) { const p = new Path2D(); rrect(p, 0, 0, e.w, e.h, e.w * .05); g.fillStyle = e.bc; g.fill(p); } if (!m || !m.n) return; const q = e.bc ? e.w * .07 : 0, u = (e.w - 2 * q) / m.n; g.fillStyle = solid(e.c); const eye = (r, c) => (r < 7 && c < 7) || (r < 7 && c >= m.n - 7) || (r >= m.n - 7 && c < 7); g.beginPath(); for (let r = 0; r < m.n; r++) for (let c = 0; c < m.n; c++) if (m.f(r, c)) { const x = q + c * u, y = q + r * u; if (e.st2 && !eye(r, c)) { g.moveTo(x + u * .94, y + u / 2); g.arc(x + u / 2, y + u / 2, u * .44, 0, 7); } else g.rect(x, y, u + .35, u + .35); } g.fill(); };
const drawChart = (g, e) => {
  const d = (e.d || []).filter(r => isFinite(r[1])), cs = e.cs && e.cs.length ? e.cs : ['#E0312B', '#17B3AC', '#FFC43A', '#2A3F8F', '#F2657A'], z = e.z || 28, ink = e.c || '#2A1230', W = e.w, H = e.h; if (!d.length) return;
  g.save(); g.font = `600 ${z}px "${e.f || 'Figtree'}",sans-serif`; g.textBaseline = 'middle'; const mx = Math.max(...d.map(r => r[1]), 0) || 1, fmt = v => v.toLocaleString('tr-TR'), n = d.length;
  if (e.ct === 'pasta' || e.ct === 'halka') { const T = d.reduce((a, r) => a + Math.max(0, r[1]), 0) || 1, wide = W > H * 1.25, R = Math.min(wide ? W * .3 : W / 2, wide ? H / 2 : H / 2 - n * z * .7), cx = wide ? R : W / 2, cy = wide ? H / 2 : R; let a = -PI / 2; d.forEach((r, i) => { const b = a + r[1] / T * PI * 2; g.fillStyle = cs[i % cs.length]; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, Math.max(1, R), a, b); g.closePath(); g.fill(); a = b; }); if (e.ct === 'halka') { g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(cx, cy, Math.max(1, R * .56), 0, 7); g.fill(); g.restore(); } const lx = wide ? R * 2 + z * 1.4 : W * .12, ly = wide ? H / 2 - (n - 1) * z * .8 : R * 2 + z * 1.2, st = wide ? z * 1.6 : z * 1.4; g.textAlign = 'left'; d.forEach((r, i) => { const y = ly + i * st; g.fillStyle = cs[i % cs.length]; g.beginPath(); g.arc(lx, y, z * .38, 0, 7); g.fill(); g.fillStyle = ink; g.fillText(`${r[0]}  %${Math.round(r[1] / T * 100)}`, lx + z * .8, y); }); }
  else if (e.ct === 'yatay') { const lw = Math.max(...d.map(r => g.measureText(r[0]).width)) + z * .6, vw = Math.max(...d.map(r => g.measureText(fmt(r[1])).width)) + z * .6, s = H / n; d.forEach((r, i) => { const y = s * (i + .5), w = Math.max(2, (W - lw - vw) * Math.max(0, r[1]) / mx), p = new Path2D(); g.textAlign = 'right'; g.fillStyle = ink; g.fillText(r[0], lw - z * .6, y); rrect(p, lw, y - s * .32, w, s * .64, Math.min(z * .35, s * .2)); g.fillStyle = cs[i % cs.length]; g.fill(p); g.textAlign = 'left'; g.fillStyle = ink; g.fillText(fmt(r[1]), lw + w + z * .35, y); }); }
  else { const top = z * 1.5, bot = z * 1.7, h = H - top - bot, s = W / n; g.textAlign = 'center'; if (e.ct === 'cizgi') { const P = d.map((r, i) => [s * (i + .5), top + h * (1 - Math.max(0, r[1]) / mx)]); g.strokeStyle = rgba(ink, .16); g.lineWidth = Math.max(1, z * .06); for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(0, top + h * i / 3); g.lineTo(W, top + h * i / 3); g.stroke(); } g.fillStyle = rgba(cs[0], .16); g.beginPath(); g.moveTo(P[0][0], top + h); P.forEach(p => g.lineTo(...p)); g.lineTo(P[n - 1][0], top + h); g.fill(); g.strokeStyle = cs[0]; g.lineWidth = z * .28; g.lineJoin = g.lineCap = 'round'; g.beginPath(); P.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); g.stroke(); P.forEach((p, i) => { g.fillStyle = cs[0]; g.beginPath(); g.arc(p[0], p[1], z * .34, 0, 7); g.fill(); g.fillStyle = ink; g.fillText(fmt(d[i][1]), p[0], p[1] - z * .95); g.fillText(d[i][0], p[0], H - z * .7); }); } else d.forEach((r, i) => { const bh = Math.max(2, h * Math.max(0, r[1]) / mx), x = s * i + s * .16, p = new Path2D(); rrect(p, x, top + h - bh, s * .68, bh, Math.min(z * .35, s * .12)); g.fillStyle = cs[i % cs.length]; g.fill(p); g.fillStyle = ink; g.fillText(fmt(r[1]), s * (i + .5), top + h - bh - z * .7); g.fillText(r[0], s * (i + .5), H - z * .7); }); }
  g.restore();
};

/* ---------- öğe ve sayfa ---------- */
const IP = new Map();
const paint = (g, e, res, o) => {
  switch (e.k) {
    case 'text': return drawText(g, e, res, o);
    case 'shape': { const P = pathOf(e.p, e.w, e.h, e.rad); if (e.c) { g.fillStyle = fillOf(g, e.c, e.w, e.h); g.fill(P); } return border(g, e, P); }
    case 'line': return drawLine(g, e);
    case 'img': return drawImg(g, e, res);
    case 'stk': { const s = TK.STK[e.n]; if (!s) return; const vb = s.vb || [200, 200]; g.save(); g.scale(e.w / vb[0], e.h / vb[1]); TK.drawStk(g, s, e.cs); g.restore(); return; }
    case 'ico': g.save(); g.fillStyle = fillOf(g, e.c, e.w, e.h); { const p = new Path2D(); p.addPath(IP.get(e.d) || (IP.set(e.d, new Path2D(e.d)), IP.get(e.d)), new DOMMatrix([e.w / 256, 0, 0, e.h / 256, 0, 0])); g.fill(p); } g.restore(); return;
    case 'ink': g.save(); g.scale(e.w / e.vb[0], e.h / e.vb[1]); g.lineCap = g.lineJoin = 'round'; for (const s of e.ss) { g.globalAlpha = s.a || 1; g.strokeStyle = e.c || s.c; g.lineWidth = s.w; g.stroke(new Path2D(s.d)); } g.restore(); return;
    case 'emo': g.save(); g.font = `${e.h * .84}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#000'; g.fillText(e.s, e.w / 2, e.h * .54); g.restore(); return;
    case 'qr': return drawQr(g, e);
    case 'chart': return drawChart(g, e);
  }
};
const LY = new Map(), VOL = { x: 1, y: 1, r: 1, o: 1, id: 1, gs: 1, gid: 1, lk: 1, an: 1, fh: 1, fv: 1 };
const layer = (e, res, o) => {
  const im = e.k === 'img' && e.src ? (IM.get(e.src) || {}).st : e.k === 'qr' ? !!self.qrcode : 0, key = o.nc ? 0 : JSON.stringify(e, (k, v) => VOL[k] && v !== e ? undefined : v) + fv + '|' + im + '|' + (o.ch == null ? '' : o.ch);
  let L = !o.nc && LY.get(e.id); const pad = e.k === 'text' ? e.z * (e.fx ? 1.1 : .5) : e.k === 'line' ? (e.sw || 6) * 3 : 2, r = Math.min(res, 3400 / Math.max(e.w + 2 * pad, e.h + 2 * pad));
  if (L && L.key === key && (o.busy || Math.abs(L.r - r) / r < .02)) return L;
  const c = mk((e.w + 2 * pad) * r, (e.h + 2 * pad) * r), g = c.getContext('2d'); g.setTransform(r, 0, 0, r, pad * r, pad * r); paint(g, e, r, o); L = { key, c, pad, r }; if (!o.nc) { if (!LY.has(e.id) && LY.size > 30) drop1(LY); LY.set(e.id, L); } return L;
};
const heavy = e => e.gs || e.k === 'stk' || e.k === 'chart' || (e.k === 'text' && (e.fx === 'neon' || e.fx === 'uc' || e.fx === 'yumusak' || e.fx === 'akan')) || (e.o != null && e.o < 1 && e.k !== 'ico' && e.k !== 'line');
const drawEl = (g, e, res, o = {}) => {
  if (e.hd) return; const a = o.an ? o.an(e) : null; if (a && a.o <= 0) return;
  g.save(); g.globalAlpha *= (e.o == null ? 1 : e.o) * (a ? a.o : 1); g.translate(e.x + e.w / 2 + (a ? a.dx : 0), e.y + e.h / 2 + (a ? a.dy : 0)); const rot = (e.r || 0) + (a ? a.r : 0); if (rot) g.rotate(rot * PI / 180); const s = a ? a.s : 1; if (s !== 1 || e.fh || e.fv) g.scale(e.fh ? -s : s, e.fv ? -s : s); g.translate(-e.w / 2, -e.h / 2);
  if (a && a.wipe < 1) { g.beginPath(); g.rect(-20, -e.h, (e.w + 40) * a.wipe, e.h * 3); g.clip(); }
  const oo = a && a.ch < 1 ? { ...o, ch: a.ch } : o;
  if (heavy(e)) { const L = layer(e, res, oo); if (e.gs) { g.shadowColor = rgba(e.gs.c, e.gs.o); g.shadowBlur = e.gs.b * res; g.shadowOffsetX = e.gs.x * res; g.shadowOffsetY = e.gs.y * res; } g.drawImage(L.c, -L.pad, -L.pad, L.c.width / L.r, L.c.height / L.r); }
  else paint(g, e, res, oo);
  g.restore();
};
const BG = new Map();
const mesh = (g, W, H, c) => { g.fillStyle = c[0]; g.fillRect(0, 0, W, H); const R = Math.max(W, H) * .78;[[.08, .1, 1], [.95, .22, 2], [.3, 1, 3], [.9, .92, 1]].forEach(([x, y, i]) => { const k = c[i % c.length], q = g.createRadialGradient(W * x, H * y, 0, W * x, H * y, R); q.addColorStop(0, k); q.addColorStop(.35, rgba(k, .62)); q.addColorStop(1, rgba(k, 0)); g.fillStyle = q; g.fillRect(0, 0, W, H); }); };
const drawBg = (g, b, W, H, res, o = {}) => {
  if (!b || typeof b === 'string') { g.fillStyle = b || '#FFFFFF'; g.fillRect(0, 0, W, H); return; }
  if (b.t === 'g') { g.fillStyle = fillOf(g, b, W, H); g.fillRect(0, 0, W, H); return; }
  if (b.t === 'i') { drawImg(g, { x: 0, y: 0, w: W, h: H, src: b.src, f: b.f, ox: b.ox, oy: b.oy, zm: b.zm }, res); if (b.dk) { g.fillStyle = `rgba(0,0,0,${b.dk / 100})`; g.fillRect(0, 0, W, H); } if (b.lt) { g.fillStyle = `rgba(255,255,255,${b.lt / 100})`; g.fillRect(0, 0, W, H); } return; }
  const r = Math.min(o.nc ? res : [.12, .25, .5, 1, 2].find(x => x >= res * .98) || 2, 3400 / Math.max(W, H)), k = JSON.stringify(b) + W + 'x' + H + '@' + r; let c = BG.get(k);
  if (!c) { c = mk(W * r, H * r); const x = c.getContext('2d'); x.scale(r, r); if (b.t === 'm') mesh(x, W, H, b.c); else { const P = TK.PAT[b.p] || TK.PAT.puan; P.f(x, W, H, b.c && b.c.length ? b.c : P.c, b.s || 1); } if (!o.nc) { if (BG.size > 5) drop1(BG); BG.set(k, c); } }
  g.drawImage(c, 0, 0, W, H);
};
const renderPage = (g, pg, W, H, res, o = {}) => { if (!o.clear) drawBg(g, pg.bg, W, H, res, o); for (const e of pg.els) if (!(o.skip && o.skip.has(e.id))) drawEl(g, e, res, o); };

/* ---------- ölçü düzeltme ---------- */
const keep = (e, w, h, ax, ay) => { const a = (e.r || 0) * PI / 180, c = Math.cos(a), s = Math.sin(a), ox = (ax - .5) * e.w, oy = (ay - .5) * e.h, px = e.x + e.w / 2 + ox * c - oy * s, py = e.y + e.h / 2 + ox * s + oy * c, nx = (ax - .5) * w, ny = (ay - .5) * h; e.w = w; e.h = h; e.x = px - (nx * c - ny * s) - w / 2; e.y = py - (nx * s + ny * c) - h / 2; };
/* en uzun sözcük kutuya sığana kadar küçült */
const shrink = (e, lines) => { if (e.k !== 'text' || e.cv) return; mc.font = fstr(e); const ls = (e.ls || 0) * e.z / 1000, W = Math.max(...cased(e).split(lines ? '\n' : /\s+/).map(w => mc.measureText(w).width + ls * Math.max(0, seg(w).length - 1))); if (W > e.w) e.z = Math.floor(e.z * e.w / W * .985); };
const fitText = e => { if (e.k !== 'text') return; const L = lay(e); if (L.cv) { if (Math.abs(L.W - e.w) > .01 || Math.abs(L.H - e.h) > .01) keep(e, L.W, L.H, .5, .5); } else if (Math.abs(L.H - e.h) > .01) keep(e, e.w, L.H, .5, 0); };
const wait = async pg => { await loadFonts(pg.els); if (pg.els.some(e => e.k === 'qr') && !self.qrcode) await TK.need('karekod.js'); const s = pg.els.filter(e => e.k === 'img' && e.src).map(e => e.src); if (pg.bg && pg.bg.t === 'i') s.push(pg.bg.src); await Promise.all(s.map(x => { img(x); return (IM.get(x) || {}).p; })); pg.els.forEach(fitText); };

/* ---------- hareket ---------- */
const eo = t => 1 - (1 - t) ** 3, back = t => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2, bnc = t => { const n = 7.5625, d = 2.75; return t < 1 / d ? n * t * t : t < 2 / d ? n * (t -= 1.5 / d) * t + .75 : t < 2.5 / d ? n * (t -= 2.25 / d) * t + .9375 : n * (t -= 2.625 / d) * t + .984375; };
const AN = {
  belir: { n: 'Belir', f: p => ({ o: p }) }, yuksel: { n: 'Yüksel', f: (p, S) => ({ o: p, dy: (1 - eo(p)) * S * .09 }) }, soldan: { n: 'Soldan gir', f: (p, S) => ({ o: Math.min(1, p * 2), dx: -(1 - eo(p)) * S * .4 }) }, sagdan: { n: 'Sağdan gir', f: (p, S) => ({ o: Math.min(1, p * 2), dx: (1 - eo(p)) * S * .4 }) },
  buyu: { n: 'Büyü', f: p => ({ o: Math.min(1, p * 2.5), s: Math.max(.01, .3 + .7 * back(p)) }) }, dus: { n: 'Düş', f: (p, S) => ({ o: Math.min(1, p * 4), dy: -(1 - bnc(p)) * S * .5 }) }, don: { n: 'Dön', f: p => ({ o: Math.min(1, p * 2), r: -(1 - eo(p)) * 120, s: .4 + .6 * eo(p) }) }, perde: { n: 'Perde', f: p => ({ wipe: eo(p) }) }, daktilo: { n: 'Daktilo', d: 1.4, f: p => ({ ch: p, o: p > 0 ? 1 : 0 }) },
  salla: { n: 'Sallan', loop: t => ({ r: Math.sin(t * 3.2) * 6 }) }, nabiz: { n: 'Nabız', loop: t => ({ s: 1 + .055 * Math.sin(t * 5) }) }, suzul: { n: 'Süzül', loop: (t, S) => ({ dy: Math.sin(t * 2.1) * S * .014 }) }
};
const animAt = (pg, t, S) => { const n = pg.els.length, gap = Math.min(.14, 1.7 / Math.max(1, n)), ix = new Map(pg.els.map((e, i) => [e.id, i])); return e => { const k = e.an || pg.an, A = AN[k], b = { o: 1, dx: 0, dy: 0, r: 0, s: 1, wipe: 1, ch: 1 }; if (!A) return b; if (A.loop) return Object.assign(b, A.loop(t + ix.get(e.id) * .4, S)); const p = clamp((t - .15 - ix.get(e.id) * gap) / (A.d || .75), 0, 1); return Object.assign(b, A.f(p, S)); }; };

/* ---------- dışa aktarma ---------- */
const toCanvas = async (d, i, sc, o = {}) => { const pg = d.pages[i]; await wait(pg); const c = mk(d.w * sc, d.h * sc), g = c.getContext('2d', { alpha: !!o.clear }); g.setTransform(c.width / d.w, 0, 0, c.height / d.h, 0, 0); renderPage(g, pg, d.w, d.h, sc, { nc: 1, ...o }); return c; };
const blobOf = (c, type, q) => new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('görüntü çok büyük')), type, q));
const pdf = async (d, sc, step) => {
  const T = new TextEncoder(), parts = [], off = []; let len = 0; const add = x => { const b = typeof x === 'string' ? T.encode(x) : x; parts.push(b); len += b.length; }, n = d.pages.length, k = d.mm ? d.mm[0] / 25.4 * 72 / d.w : .75, pw = (d.w * k).toFixed(2), ph = (d.h * k).toFixed(2);
  add('%PDF-1.4\n'); add(new Uint8Array([37, 226, 227, 207, 211, 10])); const obj = (i, f) => { off[i] = len; add(i + ' 0 obj\n'); f(); add('\nendobj\n'); };
  obj(1, () => add('<</Type/Catalog/Pages 2 0 R>>')); obj(2, () => add(`<</Type/Pages/Count ${n}/Kids[${d.pages.map((_, i) => 3 + i * 3 + ' 0 R').join(' ')}]>>`));
  for (let i = 0; i < n; i++) { step && step(i, n); const c = await toCanvas(d, i, sc), j = new Uint8Array(await (await blobOf(c, 'image/jpeg', .93)).arrayBuffer()), s = `q ${pw} 0 0 ${ph} 0 0 cm /I Do Q`, b = 3 + i * 3; obj(b, () => add(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${pw} ${ph}]/Resources<</XObject<</I ${b + 1} 0 R>>>>/Contents ${b + 2} 0 R>>`)); obj(b + 1, () => { add(`<</Type/XObject/Subtype/Image/Width ${c.width}/Height ${c.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${j.length}>>stream\n`); add(j); add('\nendstream'); }); obj(b + 2, () => add(`<</Length ${s.length}>>stream\n${s}\nendstream`)); c.width = c.height = 1; }
  const x = len, N = 3 + n * 3; add(`xref\n0 ${N}\n0000000000 65535 f \n`); for (let i = 1; i < N; i++) add(String(off[i]).padStart(10, '0') + ' 00000 n \n'); add(`trailer\n<</Size ${N}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`); return new Blob(parts, { type: 'application/pdf' });
};
const vmime = () => { if (!self.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) return null; return ['video/mp4;codecs=avc1.640028', 'video/mp4;codecs=avc1.42E01E', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find(m => MediaRecorder.isTypeSupported(m)) || null; };
const video = async (d, step, signal) => {
  for (const p of d.pages) await wait(p); const m = vmime(); if (!m) throw new Error('video yok'); const sc = Math.min(1, 1350 / Math.max(d.w, d.h)), c = mk(Math.round(d.w * sc / 2) * 2, Math.round(d.h * sc / 2) * 2), g = c.getContext('2d', { alpha: false }), S = Math.min(d.w, d.h), D2 = d.pages.map(p => p.d || 4), T = D2.reduce((a, b) => a + b, 0);
  const st = c.captureStream(30), R = new MediaRecorder(st, { mimeType: m, videoBitsPerSecond: 9e6 }), ch = []; R.ondataavailable = e => e.data.size && ch.push(e.data); const done = new Promise((ok, no) => { R.onstop = ok; R.onerror = no; });
  const fr = t => { let i = 0, u = t; while (i < D2.length - 1 && u >= D2[i]) u -= D2[i++]; g.setTransform(c.width / d.w, 0, 0, c.height / d.h, 0, 0); renderPage(g, d.pages[i], d.w, d.h, sc, { an: animAt(d.pages[i], u, S) }); }; fr(0); R.start(500); const t0 = performance.now();
  await new Promise(ok => { const f = () => { const t = (performance.now() - t0) / 1000; if (signal && signal.aborted || t >= T) return ok(); fr(t); step && step(t / T); requestAnimationFrame(f); }; requestAnimationFrame(f); }); await new Promise(r => setTimeout(r, 120)); R.stop(); await done; st.getTracks().forEach(t => t.stop()); if (signal && signal.aborted) throw new Error('durduruldu'); return { blob: new Blob(ch, { type: m.split(';')[0] }), ext: m.startsWith('video/mp4') ? 'mp4' : 'webm' };
};
const thumb = async (cv, d, i, w, o = {}) => { const pg = d.pages[i], r = w / d.w; cv.width = Math.round(w); cv.height = Math.round(d.h * r); const g = cv.getContext('2d'); await wait(pg); g.setTransform(r, 0, 0, r, 0, 0); renderPage(g, pg, d.w, d.h, r, { nc: 1, ...o }); };

/* dosyayı gerektiğinde yükle */
const NEED = {}; const need = f => NEED[f] || (NEED[f] = new Promise((ok, no) => { const s = D.createElement('script'); s.src = f; s.onload = ok; s.onerror = () => { delete NEED[f]; no(new Error(f)); }; D.head.append(s); }));

Object.assign(TK, { clamp, uid, mk, hex, toHex, mix, lum, contrast, rgba, solid, cssFill, fillOf, loadFace, fontCss, nearW, loadFonts, lay, fitText, shrink, keep, pathOf, img, IM, decode, cover, hasF, cutout, palette, drawEl, drawBg, renderPage, wait, AN, animAt, toCanvas, blobOf, pdf, video, vmime, thumb, need, fstr, seg, cased });
})();
