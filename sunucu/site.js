/* Türkova — ortam değişkenlerini okuyup sunucuyu kurar */
import { kur } from './cekirdek.js';
import { dbKur, googleKur, claudeKur } from './baglanti.js';

const E = process.env, sayi = (v, d) => v !== undefined && v !== '' && isFinite(+v) ? +v : d;
const google = (E.GOOGLE_CLIENT_ID || '').trim();

export default kur({
  db: dbKur(E.DATABASE_URL || E.POSTGRES_URL),
  googleDogrula: googleKur(google),
  claude: claudeKur((E.ANTHROPIC_API_KEY || '').trim(), { model: E.SIHIR_MODEL || 'claude-sonnet-5-6', alan: E.ANTHROPIC_WORKSPACE_ID }),
  ayar: { google, iletisim: (E.ILETISIM || '').trim().slice(0, 200), kisiMB: sayi(E.KISI_MB, 100), toplamMB: sayi(E.TOPLAM_MB, 800), tasarim: sayi(E.TASARIM_SINIRI, 300), sihirKisi: sayi(E.SIHIR_KISI, 5), sihirToplam: sayi(E.SIHIR_TOPLAM, 40) }
});
