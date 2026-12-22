/* Türkova — dış bağlantılar: Postgres, Google girişi, Claude. Son ikisi yalnızca gerekince yüklenir, site çabuk açılsın. */
import pg from 'pg';
import { attachDatabasePool } from '@vercel/functions';

/* ---------- veritabanı ---------- */
const SEMA = `
create table if not exists kisi (id text primary key, sub text not null unique, ad text not null default '', eposta text not null default '', resim text not null default '', t timestamptz not null default now());
create table if not exists oturum (h text primary key, kisi text not null references kisi(id) on delete cascade, bitis timestamptz not null);
create index if not exists oturum_kisi on oturum (kisi);
create table if not exists tasarim (kisi text not null references kisi(id) on delete cascade, id text not null, u bigint not null, v text not null, boy int not null, primary key (kisi, id));
create table if not exists gorsel (id text primary key, kisi text not null references kisi(id) on delete cascade, tur text not null, boy int not null, b bytea not null, t timestamptz not null default now());
create index if not exists gorsel_kisi on gorsel (kisi);
create table if not exists sihir (kisi text not null, gun date not null, n int not null, primary key (kisi, gun));
delete from sihir where gun < current_date - 40;`;

export const dbKur = adres => {
  if (!adres) return null;
  const havuz = new pg.Pool({ connectionString: adres, max: 5, idleTimeoutMillis: 5000, connectionTimeoutMillis: 15000 }); havuz.on('error', e => console.warn('boştaki bağlantı kapandı:', e.message)); attachDatabasePool(havuz);
  let hazir = null; // tablolar ilk istekte kendiliğinden kurulur
  const kurulum = async () => { const c = await havuz.connect(); try { await c.query('begin'); await c.query('select pg_advisory_xact_lock(727274)'); await c.query(SEMA); await c.query('commit'); } catch (e) { await c.query('rollback').catch(() => { }); throw e; } finally { c.release(); } };
  const KOPUK = /terminated|ECONNRESET|EPIPE|Connection ended|connection is closed/i;
  return {
    async sorgu(s, p) {
      hazir ||= kurulum().catch(e => { hazir = null; throw e; }); await hazir;
      try { return await havuz.query(s, p); } catch (e) { if (!KOPUK.test(e.message || '') && e.code !== '57P01') throw e; return havuz.query(s, p); } // uykudan dönen bağlantı bir kez yeniden denenir
    }, kapat: () => havuz.end()
  };
};

/* ---------- Google: kimlik belgesinin imzası, süresi, yayıncısı ve kime verildiği denetlenir ---------- */
export const googleKur = kimlik => { let c; return async belge => { c ||= new (await import('google-auth-library')).OAuth2Client(); return (await c.verifyIdToken({ idToken: belge, audience: kimlik })).getPayload(); }; };

/* ---------- Claude ---------- */
export const claudeKur = (anahtar, { model, alan } = {}) => {
  if (!anahtar) return null; let c;
  return async function* ({ metin, azami, kisi, signal }) {
    c ||= new (await import('@anthropic-ai/sdk')).default({ apiKey: anahtar, maxRetries: 1, timeout: 200_000 });
    const a = await c.messages.create({ model, max_tokens: azami, stream: true, output_config: { effort: 'low' }, metadata: { user_id: kisi }, messages: [{ role: 'user', content: metin }], ...(alan ? { workspace_id: alan } : {}) }, { signal });
    for await (const e of a) { if (e.type === 'content_block_delta' && e.delta.type === 'text_delta') yield { d: e.delta.text }; else if (e.type === 'message_delta' && e.delta.stop_reason === 'refusal') yield { ret: 1 }; }
  };
};
