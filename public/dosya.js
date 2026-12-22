/* Türkova — zip ve .turkova dosyası: tasarımı fotoğraflarıyla tek dosyada saklar, başka yerde açar */
'use strict';
(() => {
/* ---------- zip (sıkıştırmasız) ---------- */
const CT = (() => { const t = new Uint32Array(256); for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[i] = c >>> 0; } return t; })();
TK.zip = async files => { const T = new TextEncoder(), out = [], cen = []; let off = 0; for (const [n, b] of files) { const d = new Uint8Array(await b.arrayBuffer()), nm = T.encode(n); let c = ~0; for (let i = 0; i < d.length; i++) c = CT[(c ^ d[i]) & 255] ^ (c >>> 8); c = ~c >>> 0; const h = (sig, ex) => { const v = new DataView(new ArrayBuffer(sig === 0x04034b50 ? 30 : 46)); let p = 0; const u4 = x => { v.setUint32(p, x, true); p += 4; }, u2 = x => { v.setUint16(p, x, true); p += 2; }; u4(sig); if (ex) u2(20); u2(20); u2(0x800); u2(0); u2(0); u2(0x5B96); u4(c); u4(d.length); u4(d.length); u2(nm.length); u2(0); if (ex) { u2(0); u2(0); u2(0); u4(0); u4(off); } return new Uint8Array(v.buffer); }; cen.push(h(0x02014b50, 1), nm); out.push(h(0x04034b50), nm, d); off += 30 + nm.length + d.length; } const cs = cen.reduce((a, b) => a + b.length, 0), e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cs, true); e.setUint32(16, off, true); return new Blob([...out, ...cen, new Uint8Array(e.buffer)], { type: 'application/zip' }); };
/* zip okuyucu: dizinden okur; sıkıştırmasız (0) ve deflate (8) girdileri açar */
const zipAc = async blob => {
  const b = new Uint8Array(await blob.arrayBuffer()), v = new DataView(b.buffer), T = new TextDecoder(), out = new Map(); let e = b.length - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw new Error('zip değil');
  for (let i = 0, p = v.getUint32(e + 16, true), n = v.getUint16(e + 10, true); i < n; i++) {
    if (v.getUint32(p, true) !== 0x02014b50) throw new Error('bozuk'); const m = v.getUint16(p + 10, true), cs = v.getUint32(p + 20, true), nl = v.getUint16(p + 28, true), o = v.getUint32(p + 42, true), ad = T.decode(b.subarray(p + 46, p + 46 + nl)), at = o + 30 + v.getUint16(o + 26, true) + v.getUint16(o + 28, true); let d = b.subarray(at, at + cs);
    if (m === 8) d = new Uint8Array(await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()); else if (m) throw new Error('bozuk'); out.set(ad, d); p += 46 + nl + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
  }
  return out;
};

/* ---------- .turkova ---------- */
const TUR = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' }, imgs = d => { const s = new Set(), f = v => { if (typeof v === 'string' && v.startsWith('img_')) s.add(v); }; d.pages.forEach(p => { p.bg && f(p.bg.src); p.els.forEach(e => f(e.src)); }); return [...s]; };
TK.paketle = async d => {
  const g = {}, fs = []; let i = 0; for (const id of imgs(d)) { const b = await TK.getBlob(id).catch(() => null); if (!b) continue; const ad = `gorsel/${++i}.${TUR[b.type] || 'bin'}`; g[id] = { ad, tur: b.type }; fs.push([ad, b]); }
  return TK.zip([['tasarim.json', new Blob([JSON.stringify({ turkova: 1, n: d.n, w: d.w, h: d.h, mm: d.mm || null, f: d.f || '', pages: d.pages, gorsel: g })], { type: 'application/json' })], ...fs]);
};
/* Dosya başkasından gelebilir: tanımadığımız alanı, tür dışı değeri ve etiket taşıyabilecek metni almayız. */
const var1 = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k), YOL = /^[MmLlHhVvCcSsQqTtAaZz0-9 ,.eE+-]*$/, RENK = /^#[0-9a-f]{6}$/i, AD = /^[\p{L}\p{N} _.:+-]{0,60}$/u;
const renk = c => typeof c === 'string' ? (RENK.test(c) ? c : undefined) : c && Array.isArray(c.c) && /^[gm]$/.test(c.t) ? { t: c.t, c: c.c.filter(q => RENK.test(q)).slice(0, 6), ...(isFinite(c.a) ? { a: +c.a } : {}) } : undefined;
const sayi = v => typeof v === 'number' && isFinite(v) && Math.abs(v) < 1e6 ? v : undefined, sayilar = a => Array.isArray(a) ? a.map(Number).filter(isFinite).slice(0, 4000) : undefined, filtre = f => f && typeof f === 'object' && !Array.isArray(f) ? Object.fromEntries(Object.entries(f).filter(([k, v]) => AD.test(k) && (sayi(v) !== undefined || k === 'd' && Array.isArray(v) && v.length === 2 && v.every(c => RENK.test(c))))) : undefined;
const TURLER = ['text', 'shape', 'line', 'img', 'stk', 'ico', 'ink', 'emo', 'qr', 'chart'];
const oge = (e, yeni) => {
  if (!e || !TURLER.includes(e.k)) return null; const o = { id: TK.uid(), k: e.k };
  for (const [k, v] of Object.entries(e)) {
    if (k === 'id' || k === 'k') continue; let q;
    if (k === 's') q = e.k === 'qr' || e.k === 'emo' || e.k === 'text' ? String(v).slice(0, 20000) : sayi(v); else if (k === 'src') q = v === '' ? '' : (var1(yeni, v) && yeni[v]) || (typeof v === 'string' && v.startsWith('scn:') && var1(TK.SCN, v.slice(4)) ? v : ''); else if (['c', 'sc', 'fc', 'bc'].includes(k)) q = renk(v); else if (k === 'cs') q = Array.isArray(v) ? v.filter(c => RENK.test(c)).slice(0, 24) : typeof v === 'string' && AD.test(v) ? v : undefined;
    else if (k === 'd') q = e.k === 'chart' ? (Array.isArray(v) ? v.slice(0, 60).map(r => [String(r && r[0]).slice(0, 80), +(r && r[1]) || 0]) : undefined) : typeof v === 'string' && YOL.test(v) ? v : undefined;
    else if (k === 'gs') q = v && typeof v === 'object' ? { x: +v.x || 0, y: +v.y || 0, b: +v.b || 0, o: +v.o || 0, c: RENK.test(v.c) ? v.c : '#000000', ...(AD.test(v.k || '') && v.k ? { k: v.k } : {}) } : undefined;
    else if (k === 'f') q = e.k === 'img' ? filtre(v) : var1(TK.FONT, v) ? v : undefined; else if (k === 'vb') q = sayilar(v);
    else if (k === 'ss') q = Array.isArray(v) ? v.slice(0, 3000).filter(t => t && typeof t.d === 'string' && YOL.test(t.d)).map(t => ({ d: t.d, w: sayi(t.w) || 4, c: RENK.test(t.c) ? t.c : '#111111', ...(sayi(t.a) ? { a: t.a } : {}) })) : undefined;
    else if (typeof v === 'number') q = sayi(v); else if (typeof v === 'boolean') q = +v; else if (typeof v === 'string' && AD.test(v)) q = v;
    if (q !== undefined) o[k] = q;
  }
  for (const k of ['x', 'y', 'w', 'h']) if (typeof o[k] !== 'number') return null;
  if (o.k === 'text') { if (typeof o.s !== 'string') return null; if (!o.f) o.f = 'Figtree'; if (!(o.z > 0)) o.z = 40; if (o.c === undefined) o.c = '#111111'; } if (o.k === 'ink' && !(o.ss && o.ss.length && o.vb && o.vb.length === 2) || o.k === 'ico' && !o.d || o.k === 'chart' && !o.d) return null; if (o.k === 'shape' && !var1(TK.SH, o.p) || o.k === 'stk' && !var1(TK.STK, o.n) || o.k === 'img' && o.m !== undefined && !var1(TK.SH, o.m)) return null; return o;
};
const zemin = (b, yeni) => { if (!b) return '#FFFFFF'; if (typeof b === 'string' || b.t === 'g' || b.t === 'm') return renk(b) || '#FFFFFF'; if (b.t === 'p' && var1(TK.PAT, b.p)) return { t: 'p', p: b.p, c: TK.PAT[b.p].c.map((c, i) => RENK.test((b.c || [])[i]) ? b.c[i] : c), s: sayi(b.s) || 1 }; if (b.t === 'i') { const o = oge({ k: 'img', x: 0, y: 0, w: 1, h: 1, ...b, id: 0 }, yeni); if (o && o.src) { const { src, f, ox, oy, zm, dk, lt } = o; return JSON.parse(JSON.stringify({ t: 'i', src, f, ox, oy, zm, dk, lt })); } } return '#FFFFFF'; };
TK.paketAc = async blob => {
  const Z = await zipAc(blob), j = Z.get('tasarim.json'); if (!j) throw new Error('türkova değil'); const d = JSON.parse(new TextDecoder().decode(j)); if (!d.turkova || !Array.isArray(d.pages)) throw new Error('türkova değil');
  const yeni = {}, lim = v => Math.min(6000, Math.max(50, Math.round(+v) || 1080)); for (const [id, q] of Object.entries(d.gorsel || {}).slice(0, 300)) { const b = q && Z.get(q.ad); if (!b || !TUR[q.tur] || !/^img_\w+$/.test(id)) continue; const n = 'img_' + TK.uid() + TK.uid(); yeni[id] = n; await TK.store.L.put('gorsel', { id: n, buf: b.slice().buffer, type: q.tur, w: 0, h: 0, t: Date.now() }); }
  return { id: TK.uid() + TK.uid(), n: String(d.n || 'Adsız tasarım').slice(0, 80), f: AD.test(d.f || '') ? d.f || '' : '', w: lim(d.w), h: lim(d.h), mm: Array.isArray(d.mm) && d.mm.length === 2 && d.mm.every(v => v > 0 && v < 3000) ? d.mm.map(Number) : undefined, u: Date.now(), pages: d.pages.slice(0, 200).map(p => ({ id: TK.uid(), bg: zemin(p && p.bg, yeni), els: (Array.isArray(p && p.els) ? p.els : []).slice(0, 2000).map(e => oge(e, yeni)).filter(Boolean), ...(p && AD.test(p.an || '') && p.an ? { an: p.an } : {}), ...(p && sayi(p.d) ? { d: p.d } : {}) })) };
};
})();
