/* Türkova — sunucu. Bütün /api istekleri buradan geçer.
   Dışarıya bağlanan her şey (veritabanı, Google, Claude) kur() ile dışarıdan verilir. */
import { createHash, randomBytes } from 'node:crypto';
import '../public/istem.js';
import veri from './veri.js';

const { ISTEM } = globalThis.TK;
const OTURUM_GUN = 180, KIMLIK = /^[A-Za-z0-9_-]{1,64}$/, FOTO_AZAMI = 4_300_000, BELGE_AZAMI = 1_900_000;
class Dur extends Error { constructor(kod, durum) { super(kod); this.kod = kod; this.durum = durum; } }

const ozet = t => createHash('sha256').update(t).digest('hex');
const json = (o, durum = 200, ek = {}) => new Response(typeof o === 'string' ? o : JSON.stringify(o), { status: durum, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...ek } });
const kisa = (v, n) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, n);

/* ---------- istek yardımcıları ---------- */
const guvenli = r => (r.headers.get('x-forwarded-proto') || new URL(r.url).protocol.replace(':', '')).split(',')[0].trim() === 'https';
const cerezAdi = r => guvenli(r) ? '__Host-turkova' : 'turkova';
const cerezOku = r => { const ad = cerezAdi(r) + '='; const c = (r.headers.get('cookie') || '').split(/;\s*/).find(x => x.startsWith(ad)); return c ? c.slice(ad.length) : ''; };
const cerezYaz = (r, t, sn) => `${cerezAdi(r)}=${t}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${sn}${guvenli(r) ? '; Secure' : ''}`;
/* Değişiklik yapan istekler yalnızca bu sitenin kendi sayfasından gelebilir. */
const ayniSite = r => {
  const o = r.headers.get('origin'); if (!o) return false; let h; try { h = new URL(o).host; } catch { return false; }
  return [new URL(r.url).host, r.headers.get('host'), r.headers.get('x-forwarded-host')].includes(h);
};
const baytlar = async (r, azami) => {
  if (+r.headers.get('content-length') > azami) throw new Dur('buyuk', 413);
  const p = []; let n = 0; if (r.body) for await (const c of r.body) { n += c.length; if (n > azami) throw new Dur('buyuk', 413); p.push(c); }
  return Buffer.concat(p);
};
const govde = async (r, azami) => {
  if (!/^application\/json/.test(r.headers.get('content-type') || '')) throw new Dur('istek', 415);
  let o; try { o = JSON.parse((await baytlar(r, azami)).toString('utf8')); } catch (e) { if (e instanceof Dur) throw e; throw new Dur('istek', 400); }
  if (!o || typeof o !== 'object' || Array.isArray(o)) throw new Dur('istek', 400); return o;
};
/* içerik türü başlıkla değil, dosyanın ilk baytlarıyla belirlenir */
const fotoTuru = b => b.length < 16 ? '' : b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff ? 'image/jpeg' : b.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) ? 'image/png' : b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP' ? 'image/webp' : /^GIF8[79]a/.test(b.toString('latin1', 0, 6)) ? 'image/gif' : '';

/* ---------- tasarım belgesi ---------- */
const belge = o => {
  const say = (v, a, b) => typeof v === 'number' && v >= a && v <= b, n = kisa(o.n, 80) || 'Adsız tasarım';
  if (!say(o.w, 10, 20000) || !say(o.h, 10, 20000) || !Number.isSafeInteger(o.u) || o.u < 0 || typeof o.pg !== 'string') throw new Dur('istek', 400);
  let pg; try { pg = JSON.parse(o.pg); } catch { throw new Dur('istek', 400); } if (!Array.isArray(pg) || !pg.length) throw new Dur('istek', 400);
  const im = Object.fromEntries(Object.entries(o.im && typeof o.im === 'object' ? o.im : {}).filter(([a, b]) => KIMLIK.test(a) && typeof b === 'string' && KIMLIK.test(b)).slice(0, 2000));
  return { n, w: o.w, h: o.h, mm: Array.isArray(o.mm) && o.mm.length === 2 && o.mm.every(v => say(v, 1, 5000)) ? o.mm : null, f: KIMLIK.test(o.f || '') ? o.f : '', u: o.u, pg: o.pg, im };
};

/* ---------- Sihir ---------- */
const sihirIstegi = p => {
  if (p.is === 'tasarim') {
    const q = kisa(p.q, 1500), w = Math.round(p.w), h = Math.round(p.h); if (!q || !(w >= 50 && w <= 6000 && h >= 50 && h <= 6000)) throw new Dur('istek', 400);
    return { bedel: 10, azami: 16000, metin: ISTEM.tasarim({ q, stil: ISTEM.STIL.includes(p.stil) ? p.stil : '', w, h, f: veri.bicim[p.f] ? p.f : '' }, { ...veri, bicim: veri.bicim[p.f] || 'özel boyut' }) };
  }
  if (p.is === 'yazi') { const s = String(p.s ?? '').slice(0, 4000), q = kisa(p.q, 400); if (!s.trim() || !q) throw new Dur('istek', 400); return { bedel: 1, azami: 6000, metin: ISTEM.yazi({ s, q }) }; }
  throw new Dur('istek', 400);
};
const GUN = `(now() at time zone 'Europe/Istanbul')::date`; // hak her gece yarısı yenilenir

/* ayar: { google, iletisim, kisiMB, toplamMB, tasarim, sihirKisi, sihirToplam } */
export const kur = ({ db, googleDogrula, claude, ayar }) => {
  const q = (s, p) => db.sorgu(s, p), satir = async (s, p) => (await q(s, p)).rows[0];
  const TAVAN = ayar.kisiMB * 1048576, KISI = ayar.sihirKisi * 10, TOPLAM = ayar.sihirToplam * 10, sihirAcik = !!claude && KISI > 0;

  const oturum = async r => {
    const t = cerezOku(r); if (!/^[\w-]{43}$/.test(t)) return null;
    return await satir('select k.id, k.ad, k.eposta, k.resim, o.bitis < now() + interval \'90 days\' as eski from oturum o join kisi k on k.id = o.kisi where o.h = $1 and o.bitis > now()', [ozet(t)]) || null;
  };
  const girisli = async r => { const k = await oturum(r); if (!k) throw new Dur('giris', 401); const x = r.headers.get('x-kisi'); if (x && x !== k.id) throw new Dur('degisti', 409); return k; };
  const dolu = async k => +(await satir('select (select coalesce(sum(boy), 0) from gorsel where kisi = $1) + (select coalesce(sum(boy), 0) from tasarim where kisi = $1) as n', [k.id])).n;
  const kalan = async k => { const s = await satir(`select n from sihir where kisi = $1 and gun = ${GUN}`, [k.id]); return Math.max(0, Math.floor((KISI - (s ? s.n : 0)) / 10)); };
  const yuz = k => ({ id: k.id, ad: k.ad, eposta: k.eposta, resim: k.resim });

  const Y = {
    /* kim girmiş, sitede neler açık */
    'GET ben': async r => {
      if (!db) return json({ google: '', sihir: false, kisi: null, hak: null, kota: null });
      const k = await oturum(r), ek = {}; if (k && k.eski) { const t = cerezOku(r); await q(`update oturum set bitis = now() + interval '${OTURUM_GUN} days' where h = $1`, [ozet(t)]); ek['set-cookie'] = cerezYaz(r, t, OTURUM_GUN * 86400); }
      return json({ google: ayar.google, sihir: sihirAcik, kisi: k && yuz(k), hak: k && sihirAcik ? await kalan(k) : null, kota: k ? { dolu: await dolu(k), tavan: TAVAN } : null }, 200, ek);
    },
    'POST giris': async r => {
      const { credential } = await govde(r, 10_000); if (typeof credential !== 'string' || !ayar.google) throw new Dur('istek', 400);
      const g = await googleDogrula(credential).catch(e => { console.warn('Google girişi reddedildi:', e && e.message); return null; }); if (!g || !g.sub) throw new Dur('google', 401);
      const resim = /^https:\/\/[a-z0-9.-]+\.googleusercontent\.com\//.test(g.picture || '') ? g.picture.slice(0, 600) : '';
      const k = await satir('insert into kisi (id, sub, ad, eposta, resim) values ($1, $2, $3, $4, $5) on conflict (sub) do update set ad = excluded.ad, eposta = excluded.eposta, resim = excluded.resim returning id, ad, eposta, resim', ['k' + randomBytes(12).toString('hex'), String(g.sub), kisa(g.name, 120), kisa(g.email, 200), resim]);
      const t = randomBytes(32).toString('base64url'), eski = cerezOku(r); await q('delete from oturum where bitis < now() or h = $1', [ozet(eski)]); await q(`insert into oturum (h, kisi, bitis) values ($1, $2, now() + interval '${OTURUM_GUN} days')`, [ozet(t), k.id]);
      return json({ kisi: yuz(k) }, 200, { 'set-cookie': cerezYaz(r, t, OTURUM_GUN * 86400) });
    },
    'POST cikis': async r => { const t = cerezOku(r); if (t) await q('delete from oturum where h = $1', [ozet(t)]); return json({ tamam: 1 }, 200, { 'set-cookie': cerezYaz(r, '', 0) }); },
    /* kişi silinince oturumları, tasarımları ve fotoğrafları da silinir (on delete cascade) */
    'DELETE hesap': async r => { const k = await girisli(r); await q('delete from sihir where kisi = $1', [k.id]); await q('delete from kisi where id = $1', [k.id]); return json({ tamam: 1 }, 200, { 'set-cookie': cerezYaz(r, '', 0) }); },

    'GET tasarim': async (r, id) => {
      const k = await girisli(r); if (!id) return json((await q('select id, u from tasarim where kisi = $1', [k.id])).rows.map(s => [s.id, +s.u]));
      const s = await satir('select v from tasarim where kisi = $1 and id = $2', [k.id, id]); if (!s) throw new Dur('yok', 404); return json(s.v);
    },
    'PUT tasarim': async (r, id) => {
      const k = await girisli(r); if (!id) throw new Dur('istek', 400); const b = belge(await govde(r, BELGE_AZAMI)), v = JSON.stringify(b), boy = Buffer.byteLength(v);
      const s = await satir('select (select count(*) from tasarim where kisi = $1) as n, (select boy from tasarim where kisi = $1 and id = $2) as boy', [k.id, id]);
      if (s.boy == null && +s.n >= ayar.tasarim || await dolu(k) - (+s.boy || 0) + boy > TAVAN) throw new Dur('dolu', 507);
      /* iki cihaz aynı anda yazarsa yeni olan kalır */
      await q('insert into tasarim (kisi, id, u, v, boy) values ($1, $2, $3, $4, $5) on conflict (kisi, id) do update set u = excluded.u, v = excluded.v, boy = excluded.boy where tasarim.u <= excluded.u', [k.id, id, b.u, v, boy]); return json({ tamam: 1 });
    },
    'DELETE tasarim': async (r, id) => { const k = await girisli(r); if (!id) throw new Dur('istek', 400); await q('delete from tasarim where kisi = $1 and id = $2', [k.id, id]); return json({ tamam: 1 }); },

    'POST gorsel': async r => {
      const k = await girisli(r), b = await baytlar(r, FOTO_AZAMI), tur = fotoTuru(b); if (!tur) throw new Dur('istek', 415);
      if (await dolu(k) + b.length > TAVAN || +(await satir('select coalesce(sum(boy), 0) as n from gorsel')).n + b.length > ayar.toplamMB * 1048576) throw new Dur('dolu', 507);
      const id = 'g' + randomBytes(16).toString('hex'); await q('insert into gorsel (id, kisi, tur, boy, b) values ($1, $2, $3, $4, $5)', [id, k.id, tur, b.length, b]); return json({ id });
    },
    'GET gorsel': async (r, id) => {
      const k = await girisli(r), s = id && await satir('select tur, b from gorsel where id = $1 and kisi = $2', [id, k.id]); if (!s) throw new Dur('yok', 404);
      return new Response(s.b, { headers: { 'content-type': s.tur, 'cache-control': 'private, max-age=31536000, immutable', 'x-content-type-options': 'nosniff', 'content-security-policy': "default-src 'none'; sandbox", 'content-disposition': 'inline' } });
    },
    'DELETE gorsel': async (r, id) => { const k = await girisli(r); if (!id) throw new Dur('istek', 400); await q('delete from gorsel where id = $1 and kisi = $2', [id, k.id]); return json({ tamam: 1 }); },

    /* istem burada kurulur: tarayıcı yalnızca kısa bir istek gönderir, serbest istem gönderemez */
    'POST sihir': async r => {
      const k = await girisli(r); if (!sihirAcik) throw new Dur('kapali', 503); const { metin, bedel, azami } = sihirIstegi(await govde(r, 24_000));
      const al = (kim, tavan) => satir(`insert into sihir (kisi, gun, n) values ($1, ${GUN}, $2) on conflict (kisi, gun) do update set n = sihir.n + excluded.n where sihir.n + excluded.n <= $3 returning n`, [kim, bedel, tavan]), geri = kim => q(`update sihir set n = greatest(0, n - $2) where kisi = $1 and gun = ${GUN}`, [kim, bedel]).catch(() => { });
      const s = await al(k.id, KISI); if (!s) throw new Dur('limit', 429); if (!await al('*', TOPLAM)) { await geri(k.id); throw new Dur('toplam', 429); }
      const hak = Math.floor((KISI - s.n) / 10), ac = new AbortController(), T = new TextEncoder(); if (r.signal) r.signal.addEventListener('abort', () => ac.abort(), { once: true });
      return new Response(new ReadableStream({
        async start(c) {
          const yaz = o => { try { c.enqueue(T.encode(JSON.stringify(o) + '\n')); } catch { } }; let n = 0, kod = ''; yaz({ hak });
          try { for await (const e of claude({ metin, azami, kisi: ozet('sihir:' + k.id), signal: ac.signal })) { if (e.d) { n += e.d.length; yaz({ d: e.d }); } if (e.ret) kod = 'refused'; } }
          catch (e) { kod = ac.signal.aborted ? 'cancelled' : claudeHatasi(e); if (kod !== 'cancelled') console.error('Sihir:', e && e.status, e && e.message); }
          if (kod && !n && kod !== 'cancelled') { await geri(k.id); await geri('*'); yaz({ hak: hak + (bedel === 10 ? 1 : 0) }); }
          yaz(kod ? { hata: kod } : { son: 1 }); try { c.close(); } catch { }
        }, cancel() { ac.abort(); }
      }), { headers: { 'content-type': 'application/x-ndjson; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } });
    },
    /* kurulumu yapan kişi için: hangi değerler girilmiş (yalnızca var / yok); iletişim adresi gizlilik sayfasında gösterilir */
    'GET kurulum': async () => { let vt = false; if (db) try { await q('select 1'); vt = true; } catch (e) { console.error(e); } return json({ google_girisi: !!ayar.google, veritabani: vt, sihir: !!claude, iletisim: ayar.iletisim }); }
  };

  return async r => {
    try {
      const u = new URL(r.url), [ad, id = '', fazla] = (u.pathname.replace(/^\/api\/?/, '').replace(/^index\/?$/, '') || u.searchParams.get('yol') || '').split('/').filter(Boolean), f = Y[`${r.method} ${ad}`];
      if (!f || fazla || id && !KIMLIK.test(id)) throw new Dur('yok', 404);
      if (r.method !== 'GET' && !ayniSite(r)) throw new Dur('kaynak', 403);
      if (!db && ad !== 'ben' && ad !== 'kurulum') throw new Dur('kurulum', 503);
      return await f(r, id);
    } catch (e) { if (e instanceof Dur) return json({ hata: e.kod }, e.durum); console.error(e); return json({ hata: /disk|storage|size limit/i.test(e && e.message) ? 'dolu' : 'hata' }, 500); }
  };
};
const claudeHatasi = e => e && [429, 529, 503].includes(e.status) ? 'rate_limited' : e && ([401, 403].includes(e.status) || /credit|billing/i.test(e.message || '')) ? 'kapali' : 'hata';
