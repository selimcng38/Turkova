/* Türkova — hesap ve bulut bağlantısı.
   Claude içinde kişinin Claude hesabı, kendi sitesinde (api/ ile) Google hesabı kullanılır. İkisi de yoksa her şey bu cihazda kalır. */
'use strict';
(() => {
const IC = !!(self.claude && claude.use);
const H = TK.hesap = { tur: IC ? 'claude' : 'cihaz', kisi: null, google: '', sihir: false, hak: null, kota: null };
H.use = n => IC ? Promise.resolve(claude.use(n)).catch(() => null) : Promise.resolve(null);
const kod = (k, durum) => Object.assign(new Error(k), { code: k, status: durum });

/* ---------- Claude içinde ---------- */
const claudeDepo = async () => {
  const [db, user] = await Promise.all([H.use('db'), H.use('user')]); if (!db || !user) return null; const id = await user.id(); if (!id) return null;
  const cl = db.collection('data/users/' + id), as = await H.use('assets'); let c = new Map();
  return {
    max: 230000, yakin: true, heads: async () => { const s = await cl.get(); c = new Map(s.docs.map(q => [q.id, q.data()])); return { sure: !s.metadata.fromCache, m: new Map([...c].map(([i, b]) => [i, +b.u || 0])) }; }, body: async i => c.get(i),
    set: (i, b) => cl.doc(i).set(b), del: i => cl.doc(i).delete(), up: as ? async b => (await as.upload(b)).id : null, rm: as ? i => as.delete(i) : null, url: i => '/_blob/' + i
  };
};

/* ---------- kendi sitesinde ---------- */
const api = H.api = async (yol, { json, ...o } = {}) => {
  const h = new Headers(o.headers); if (json !== undefined) { h.set('content-type', 'application/json'); o.body = JSON.stringify(json); }
  if (H.kisi) h.set('x-kisi', H.kisi.id); // başka sekmede hesap değiştiyse sunucu reddeder
  let r; try { r = await fetch('/api/' + yol, { credentials: 'same-origin', ...o, headers: h }); } catch (e) { throw kod(e && e.name === 'AbortError' ? 'cancelled' : 'baglanti'); }
  if (r.ok) return r; let k = ''; try { k = (await r.json()).hata; } catch (_) { } throw kod(k || 'hata', r.status);
};
const sigdir = async b => { for (let i = 0; b.size > 4e6 && i < 8; i++) { const im = await TK.decode(b), c = TK.mk(Math.round(im.w * .8), Math.round(im.h * .8)); c.getContext('2d').drawImage(im.c, 0, 0, c.width, c.height); b = await TK.blobOf(c, b.type, .88); } return b; }; // sunucu tek istekte en çok 4 MB alır
const siteDepo = () => ({
  max: 1500000, heads: async () => ({ sure: true, m: new Map(await (await api('tasarim', { cache: 'no-store' })).json()) }), body: async i => (await api('tasarim/' + i, { cache: 'no-store' })).json(),
  set: (i, b) => api('tasarim/' + i, { method: 'PUT', json: b }), del: i => api('tasarim/' + i, { method: 'DELETE' }),
  up: async b => { b = await sigdir(b); return (await (await api('gorsel', { method: 'POST', body: b, headers: { 'content-type': b.type } })).json()).id; }, rm: i => api('gorsel/' + i, { method: 'DELETE' }), url: i => '/api/gorsel/' + i
});
const siteSihir = async (p, { signal, onText } = {}) => { // yanıt satır satır JSON: {d: metin} … {son: 1, hak: kalan}
  if (!H.kisi) throw kod('giris'); const r = await api('sihir', { method: 'POST', json: p, signal }), rd = r.body.getReader(), T = new TextDecoder(); let buf = '', text = '', son = false;
  const isle = s => { if (!s) return; const o = JSON.parse(s); if (o.hak != null) H.hak = o.hak; if (o.hata) throw kod(o.hata); if (o.d) { text += o.d; if (onText) onText({ delta: o.d }); } if (o.son) son = true; };
  try { for (; ;) { const { value, done } = await rd.read(); if (done) break; buf += T.decode(value, { stream: true }); const a = buf.split('\n'); buf = a.pop(); a.forEach(isle); } } catch (e) { throw signal && signal.aborted ? kod('cancelled') : e && e.code ? e : kod('baglanti'); }
  if (!son) throw kod('baglanti'); return { text };
};

/* ---------- kim girmiş ---------- */
const AK = 'turkova_hesap', oku = () => { try { return JSON.parse(localStorage.getItem(AK)); } catch (_) { return null; } }, yaz = k => { try { k ? localStorage.setItem(AK, JSON.stringify(k)) : localStorage.removeItem(AK); } catch (_) { } };
H.hazir = IC ? Promise.resolve() : fetch('/api/ben', { credentials: 'same-origin', cache: 'no-store' }).then(r => r.ok && /json/.test(r.headers.get('content-type') || '') ? r.json() : Promise.reject(kod('api', r.status)))
  .then(b => { Object.assign(H, { tur: 'site', kisi: b.kisi || null, google: b.google || '', sihir: !!b.sihir, hak: b.hak == null ? null : b.hak, kota: b.kota || null }); yaz(H.kisi); })
  .catch(e => { const k = e && e.status === 404 ? null : oku(); if (k) Object.assign(H, { tur: 'site', kisi: k, cevrimdisi: true }); }); // bağlantı yokken de kendi tasarımların açılsın
H.depo = H.hazir.then(() => IC ? claudeDepo() : H.kisi ? siteDepo() : null).catch(() => null);
const liste = () => ({ pat: Object.keys(TK.PAT), scn: Object.keys(TK.SCN), sh: TK.SH_ORDER, stk: TK.STK_ORDER });
H.ai = H.hazir.then(async () => { if (!IC) return H.sihir ? siteSihir : null; const f = await H.use('sample'); return f ? (p, o) => f(TK.ISTEM[p.is](p, { ...liste(), bicim: (TK.FMT.find(x => x.k === p.f) || { n: 'özel boyut' }).n }), { cache: false, ...o }) : null; }).catch(() => null);

/* ---------- Google ile giriş, çıkış ---------- */
let gsi = null; const gis = () => gsi || (gsi = new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = () => self.google && google.accounts && google.accounts.id ? ok(google.accounts.id) : no(kod('google')); s.onerror = () => { gsi = null; s.remove(); no(kod('google')); }; document.head.append(s); }));
H.dugme = async (el, oldu) => { const g = await gis(); g.initialize({ client_id: H.google, callback: r => oldu(r.credential), ux_mode: 'popup', auto_select: false }); el.textContent = ''; g.renderButton(el, { type: 'standard', theme: 'outline', size: 'large', text: 'continue_with', shape: 'rectangular', logo_alignment: 'left', locale: 'tr', width: Math.round(Math.min(360, el.clientWidth || 300)) }); };
const kanal = !IC && self.BroadcastChannel ? new BroadcastChannel('turkova') : null, duyur = () => { if (kanal) kanal.postMessage('hesap'); };
if (kanal) kanal.onmessage = () => { if (TK.S && TK.S.d) { if (H.degisti) H.degisti(); } else location.reload(); };
H.giris = async credential => { await api('giris', { method: 'POST', json: { credential } }); duyur(); location.reload(); };
H.cikis = async () => { await api('cikis', { method: 'POST' }); await TK.store.kapat(); yaz(null); duyur(); location.reload(); };
H.sil = async () => { await api('hesap', { method: 'DELETE' }); await TK.store.kapat(); yaz(null); duyur(); location.reload(); };
})();
