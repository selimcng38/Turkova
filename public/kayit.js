/* Türkova — kayıt: önce bu cihaza (IndexedDB), hesap varsa buluta da. Bulutun kendisi hesap.js içinde. */
'use strict';
(() => {
const H = TK.hesap; let idb = null, disk = true, ad = 'turkova'; const mem = { tasarim: new Map(), gorsel: new Map() };
const ac = ad => new Promise(r => { try { const q = indexedDB.open(ad, 1); q.onupgradeneeded = () => { q.result.createObjectStore('tasarim', { keyPath: 'id' }); q.result.createObjectStore('gorsel', { keyPath: 'id' }); }; q.onsuccess = () => r(q.result); q.onerror = q.onblocked = () => r(null); setTimeout(() => r(null), 3500); } catch (_) { r(null); } });
/* girişli kişinin tasarımları bu cihazda ayrı bir yerde durur; çıkınca silinir */
const open = H.hazir.then(() => { if (H.kisi) ad = 'turkova_' + H.kisi.id; return ac(ad); }).then(d => { if (d) d.onversionchange = () => { d.close(); if (idb === d) idb = null; }; return idb = d; });
const isle = (d, st, mode, f) => new Promise((ok, no) => { const t = d.transaction(st, mode), q = f(t.objectStore(st)); t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => no(t.error); }), run = (st, mode, f) => isle(idb, st, mode, f);
const L = {
  async put(st, o) { await open; mem[st].set(o.id, o); if (idb) try { await run(st, 'readwrite', s => s.put(o)); return disk = true; } catch (_) { } return disk = false; },
  async get(st, id) { await open; if (mem[st].has(id)) return mem[st].get(id); if (idb) try { return await run(st, 'readonly', s => s.get(id)); } catch (_) { } },
  async all(st) { await open; if (idb) try { const a = await run(st, 'readonly', s => s.getAll()); a.forEach(o => mem[st].has(o.id) || mem[st].set(o.id, o)); } catch (_) { } return [...mem[st].values()]; },
  async del(st, id) { await open; mem[st].delete(id); if (idb) try { await run(st, 'readwrite', s => s.delete(id)); } catch (_) { } }
};

/* ---------- bulut ---------- */
let B = null; const aid = {}; // görsel kimliği → bulut kimliği
const cloud = H.depo.then(d => B = d).catch(() => null);
const say = s => { store.durum = s; if (TK.onSave) TK.onSave(s); };
const imgsOf = d => { const s = new Set(), f = v => { if (typeof v === 'string' && v.startsWith('img_')) s.add(v); }; d.pages.forEach(p => { p.bg && f(p.bg.src); p.els.forEach(e => f(e.src)); }); return [...s]; };
const pack = d => ({ n: d.n, w: d.w, h: d.h, mm: d.mm || null, f: d.f || '', u: d.u, pg: JSON.stringify(d.pages), im: Object.fromEntries(imgsOf(d).filter(i => aid[i]).map(i => [i, aid[i]])) });
const unpack = (id, b) => { Object.assign(aid, b.im || {}); return { id, n: String(b.n || 'Adsız tasarım'), w: +b.w || 1080, h: +b.h || 1080, mm: b.mm || undefined, f: b.f || '', u: +b.u || 0, pages: JSON.parse(b.pg), im: b.im || {}, s: 1 }; };
const upload = async id => { if (aid[id] || !B || !B.up) return; const r = await L.get('gorsel', id); if (!r) return; const a = await B.up(new Blob([r.buf], { type: r.type })); aid[id] = a; r.aid = a; await L.put('gorsel', r); };
const DOLU = ['quota_exceeded', 'dolu'], busy = new Map(), wait = new Map();
const push = async id => { // aynı belgeye aynı anda tek yazma
  if (busy.get(id)) { busy.set(id, 2); return; } busy.set(id, 1); let ok = false;
  try { const d = await L.get('tasarim', id); if (d && !d.del) { let ek = null; for (const i of imgsOf(d)) await upload(i).catch(e => { ek = e || {}; }); const b = pack(d); if (b.pg.length > B.max) say('buyuk'); else { await B.set(id, b); const n = await L.get('tasarim', id); if (n && n.u === d.u) await L.put('tasarim', { ...n, im: b.im, s: ek ? 0 : 1 }); ok = !ek; say(!ek ? 'bulut' : DOLU.includes(ek.code) ? 'dolu' : 'foto'); } } }
  catch (e) { const k = e && e.code; say(DOLU.includes(k) ? 'dolu' : k === 'giris' ? 'oturum' : disk ? 'cihaz' : 'gecici'); }
  const again = busy.get(id) === 2; busy.delete(id); return again ? push(id) : ok;
};
const later = id => { clearTimeout(wait.get(id)); wait.set(id, setTimeout(() => { wait.delete(id); cloud.then(c => c ? push(id) : say(disk ? 'cihaz' : 'gecici')); }, 1600)); };

const store = {
  L, cloud, durum: '', hasCloud: () => !!B,
  async list() { const a = await L.all('tasarim'); a.forEach(d => { if (d.im) Object.assign(aid, d.im); }); (await L.all('gorsel')).forEach(r => { if (r.aid) aid[r.id] = r.aid; }); return a.filter(d => !d.del).sort((x, y) => y.u - x.u); },
  async save(d) { say('yaziliyor'); await L.put('tasarim', JSON.parse(JSON.stringify({ ...d, s: 0 }))); later(d.id); },
  async remove(id) { clearTimeout(wait.get(id)); const d = await L.get('tasarim', id); await L.put('tasarim', { id, del: 1, u: Date.now(), pages: [] }); const c = await cloud; if (c) try { await c.del(id); await L.del('tasarim', id); } catch (_) { } return d; },
  /* silinen tasarımın başka yerde kullanılmayan fotoğraflarını buluttan da kaldır */
  async sweep(d) { await store.sync().catch(() => { }); const rest = new Set((await store.list()).flatMap(imgsOf)); for (const i of imgsOf(d)) if (!rest.has(i)) { if (B && B.rm && aid[i]) await Promise.resolve(B.rm(aid[i])).catch(() => { }); delete aid[i]; await L.del('gorsel', i); } },
  async sync() {
    const c = await cloud; if (!c) return false; let baslik; try { baslik = await c.heads(); store.kapali = false; } catch (e) { store.kapali = !e || e.code !== 'baglanti'; throw e; } const { sure, m: R } = baslik, loc = await L.all('tasarim'); let ch = false;
    for (const l of loc) { const u = R.get(l.id); if (l.del) { if (u !== undefined && u <= l.u) await c.del(l.id); if (sure) await L.del('tasarim', l.id); R.delete(l.id); continue; } if (u === undefined) { if (!sure) continue; if (l.s) { await L.del('tasarim', l.id); ch = true; } else push(l.id); } else if (l.u > u || !l.s && l.u === u) push(l.id); }
    for (const [id, u] of R) { const l = loc.find(x => x.id === id); try { if (!l || l.u < u) { await L.put('tasarim', unpack(id, await c.body(id))); ch = true; } else if (c.yakin) Object.assign(aid, (await c.body(id)).im || {}); } catch (_) { } } return ch;
  },
  async addImage(file) { // büyük fotoğrafı küçült, sakla, kimliğini döndür
    const im = await TK.decode(file), q = Math.min(1, 2000 / Math.max(im.w, im.h)), w = Math.max(1, Math.round((im.w || 800) * q)), h = Math.max(1, Math.round((im.h || 800) * q)), c = TK.mk(w, h), g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(im.c, 0, 0, w, h);
    let alpha = false; if (!/jpe?g/.test(file.type)) { const t = TK.mk(64, 64), x = t.getContext('2d', { willReadFrequently: true }); x.drawImage(c, 0, 0, 64, 64); const d = x.getImageData(0, 0, 64, 64).data; for (let i = 3; i < d.length; i += 4) if (d[i] < 250) { alpha = true; break; } }
    return store.addCanvas(c, alpha);
  },
  async addCanvas(c, alpha) { const b = await TK.blobOf(c, alpha ? 'image/png' : 'image/jpeg', .9), id = 'img_' + TK.uid() + TK.uid(), r = { id, buf: await b.arrayBuffer(), type: b.type, w: c.width, h: c.height, t: Date.now() }; await L.put('gorsel', r); TK.IM.set(id, { st: 1, c, w: c.width, h: c.height }); cloud.then(() => upload(id)).catch(() => { }); return { id, w: r.w, h: r.h }; },
  async images() { return (await L.all('gorsel')).sort((a, b) => b.t - a.t); },
  /* giriş yapmadan çizilenleri hesaba taşı */
  async misafir() { await open; if (ad === 'turkova') return []; const g = await ac('turkova'); if (!g) return []; const a = await isle(g, 'tasarim', 'readonly', s => s.getAll()).catch(() => []); g.close(); return a.filter(d => !d.del && d.pages && d.pages.some(p => p.els.length)); },
  async tasi() { const g = await ac('turkova'); if (!g) return 0; const [T, F] = [await isle(g, 'tasarim', 'readonly', s => s.getAll()), await isle(g, 'gorsel', 'readonly', s => s.getAll())]; let n = 0; for (const f of F) await L.put('gorsel', { ...f, aid: undefined }); for (const d of T) if (!d.del) { await L.put('tasarim', { ...d, im: {}, s: 0 }); n++; } if (disk) { await isle(g, 'tasarim', 'readwrite', s => s.clear()); await isle(g, 'gorsel', 'readwrite', s => s.clear()); } g.close(); (async () => { if (await cloud) for (const d of T) if (!d.del) await push(d.id); })(); return n; },
  /* çıkmadan önce buluta gitmemiş ne varsa gönder; kalanların sayısını döndür */
  async bosalt() { const c = await cloud, b = async () => (await L.all('tasarim')).filter(d => !d.del && !d.s); if (c) for (const d of await b()) { clearTimeout(wait.get(d.id)); await push(d.id); } return (await b()).length; },
  async kapat() { await open; if (idb) { idb.close(); idb = null; } mem.tasarim.clear(); mem.gorsel.clear(); await new Promise(r => { const q = indexedDB.deleteDatabase(ad); q.onsuccess = q.onerror = q.onblocked = r; setTimeout(r, 1500); }); }
};
TK.getBlob = async id => { const r = await L.get('gorsel', id); if (r) { if (r.aid) aid[id] = r.aid; return new Blob([r.buf], { type: r.type }); } await cloud; if (!aid[id] || !B) throw new Error('yok'); const q = await fetch(B.url(aid[id])); if (!q.ok) throw new Error('yok'); const b = await q.blob(); L.put('gorsel', { id, buf: await b.arrayBuffer(), type: b.type, w: 0, h: 0, t: Date.now(), aid: aid[id] }); return b; };
TK.store = store;
})();
