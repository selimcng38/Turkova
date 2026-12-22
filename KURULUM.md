# Türkova'yı kendi adresinde açmak

Yalnızca 1. adımı yaparsan site çalışır, tasarımlar herkesin kendi cihazında durur. Google ile giriş için 2, 3 ve 4 de gerekir. Sihir için 5.

## 1. Siteyi yükle

1. github.com'da yeni bir depo aç (Private olabilir).
2. Depo sayfasında **uploading an existing file** yazısına bas. Bu klasörün **içindekileri** (`api`, `public`, `sunucu`, `package.json` ve ötekiler) oraya sürükle, **Commit changes** de.
3. vercel.com/new adresine git, GitHub ile gir, depoyu **Import** et. Ayarlara dokunmadan **Deploy** de.

Adresin çıkar: `https://senin-adresin.vercel.app`

## 2. Veritabanını ekle

Vercel'de projeni aç, **Storage** sekmesinden yeni bir depo oluştur, listeden **Neon**'u seç. Ücretsiz planı ve **Frankfurt** bölgesini seçip projene bağla. `DATABASE_URL` değeri kendiliğinden eklenir, tabloları da Türkova kurar.

## 3. Google'dan kimlik al

1. console.cloud.google.com adresinde yeni bir proje aç, adı Türkova olsun.
2. **Google Auth Platform**'u aç, **Get started** de: uygulama adı, e-posta adresin, kitle için **External**. Logo yükleme, yoksa Google onay ister.
3. **Clients** bölümünde **Create client** de, tür olarak **Web application** seç.
4. **Authorized JavaScript origins** altına adresini ekle: `https://senin-adresin.vercel.app` (sonunda `/` olmasın).
5. Çıkan **Client ID**'yi kopyala. `.apps.googleusercontent.com` ile biter.
6. **Audience** bölümünde **Publish app** de. Bunu yapmazsan yalnızca eklediğin deneme kullanıcıları girebilir.

## 4. Değeri Vercel'e yaz

Vercel'de **Settings**, **Environment Variables** bölümüne şunu ekle:

| Ad | Değer |
|---|---|
| `GOOGLE_CLIENT_ID` | 3. adımda kopyaladığın Client ID |

Sonra **Deployments** sekmesinde en üsttekinin yanındaki üç noktadan **Redeploy** de. Değerler ancak yeni bir yüklemeden sonra geçerli olur.

## 5. Sihir'i aç (istersen)

platform.claude.com adresinde hesabına kredi yükle, **API keys** sayfasından tek bir çalışma alanı (workspace) için anahtar oluştur. Anahtarı Vercel'e `ANTHROPIC_API_KEY` adıyla ekle, yeniden **Redeploy** de.

Bu anahtarla yapılan her tasarımın parasını sen ödersin. Bu yüzden Sihir'i yalnızca giriş yapanlar kullanır ve iki sınır vardır: kişi başı günde 5, bütün sitede günde 40 tasarım. Anahtarı kimseyle paylaşma, GitHub'a da yazma.

## 6. Kontrol et

`https://senin-adresin.vercel.app/api/kurulum` sayfasını aç. Şunu görmelisin:

    {"google_girisi":true,"veritabani":true,"sihir":true,"iletisim":""}

`false` olan hangisiyse o adım eksik kalmış demektir.

## 7. Tasarımlarını getir

Claude'daki Türkova'da tasarımın üç noktasından **Dosya olarak sakla** de. Yeni sitede giriş yap, **Dosyadan aç** ile o dosyayı seç. Fotoğraflar da birlikte gelir.

## Değiştirebileceğin değerler

Hepsi Vercel'de Environment Variables bölümüne yazılır, hiçbiri zorunlu değil.

| Ad | Ne yapar | Yazmazsan |
|---|---|---|
| `SIHIR_KISI` | Kişi başı günlük tasarım | 5 |
| `SIHIR_TOPLAM` | Bütün site için günlük tasarım | 40 |
| `SIHIR_MODEL` | Kullanılan Claude modeli. Daha ucuzu: `claude-haiku-5-5` | `claude-sonnet-5-6` |
| `KISI_MB` | Kişi başı fotoğraf ve tasarım alanı, MB | 100 |
| `TOPLAM_MB` | Bütün fotoğraflar için alan, MB | 800 |
| `ILETISIM` | Sayfanın altında, gizlilik ve koşullar sayfalarında görünen iletişim adresi | görünmez |

## Sonradan

- Kendi alan adını bağlarsan onu da Google'daki **Authorized JavaScript origins** listesine ekle.
- Alan adın değişirse `public/index.html`, `public/robots.txt` ve `public/sitemap.xml` içindeki `turkovamtal.vercel.app` yazılarını da değiştir. Paylaşım görseli `public/paylas.jpg` dosyasıdır.
- Vercel'in ücretsiz planı ticari olmayan siteler içindir.
- Logoyu değiştirmek için `public/logo.webp`, `favicon.png` ve `simge-180.png` dosyalarını aynı adla değiştir.

## Klasörde ne var

- `public`: sitenin kendisi. Claude'daki Türkova ile aynı dosyalar.
- `api`, `sunucu`: giriş, tasarım kaydı ve Sihir. Tarayıcıya gönderilmez.
- `vercel.json`: güvenlik başlıkları ve adresler.
