/* Türkova — yazı tipleri, boyutlar, renk takımları ve şablonlar */
'use strict';
(() => {
/* Buradaki her yazı tipinde ğ, ş, ı ve İ harfleri var (glif tablolarından denetlendi). */
const F = {}, add = (g, list) => list.split('|').forEach(r => { const [n, w, it] = r.split(':'); const W = w ? (w.includes('-') ? (([a, b]) => Array.from({ length: (b - a) / 100 + 1 }, (_, i) => a + i * 100))(w.split('-').map(Number)) : w.split(',').map(Number)) : [400]; const vr = w && w.includes('-'), ax = vr ? w.replace('-', '..') : W.join(';'); F[n] = { g, w: W, it: +!!it, q: it ? 'ital,wght@' + (vr ? `0,${ax};1,${ax}` : W.map(x => '0,' + x).join(';') + ';' + W.map(x => '1,' + x).join(';')) : w ? 'wght@' + ax : '' }; });
add('kalin', 'Anton|Bebas Neue|Archivo Black|League Spartan:100-900|Oswald:200-700|Dela Gothic One|Unbounded:200-900|Archivo:100-900|Syne:400-800|Russo One|Black Ops One|Alfa Slab One|Climate Crisis');
add('sade', 'Figtree:300-900:i|Poppins:300,400,500,600,700,800,900:i|Montserrat:100-900:i|Gabarito:400-900|Outfit:100-900|Rubik:300-900:i|Arimo:400-700:i|Raleway:100-900:i|Space Grotesk:300-700|Josefin Sans:100-700:i|Quicksand:300-700|Comfortaa:300-700|Baloo 2:400-800');
add('serif', 'Playfair Display:400-900:i|DM Serif Display:400:i|Fraunces:100-900:i|Lora:400-700:i|Abril Fatface|Yeseva One|Cormorant Garamond:300-700:i|Bodoni Moda:400-900:i|Cinzel:400-900');
add('el', 'Pacifico|Caveat:400-700|Lobster|Dancing Script:400-700|Great Vibes|Sacramento|Kalam:300,400,700|Amatic SC:400,700|Marck Script|Parisienne|Allura|Courgette');
add('oyun', 'Rammetto One|Shrikhand|Modak|Bangers|Bungee|Righteous|Luckiest Guy|Monoton|Press Start 2P');
add('mono', 'JetBrains Mono:100-800:i|Space Mono:400,700:i');
['Bebas Neue', 'Cinzel', 'Amatic SC', 'Bangers', 'Bungee', 'Luckiest Guy', 'Monoton'].forEach(n => F[n].cap = 1); // yalnız büyük harfli
F.Archivo.q = 'wdth,wght@125,100..900'; // geniş kesim
TK.FONT = F;
TK.FGRP = [['kalin', 'Kalın başlık'], ['sade', 'Sade'], ['serif', 'Serifli'], ['el', 'El yazısı'], ['oyun', 'Eğlenceli'], ['mono', 'Daktilo']];

TK.FMT = [
  { k: 'gonderi', n: 'Instagram gönderisi', w: 1080, h: 1350 }, { k: 'kare', n: 'Kare gönderi', w: 1080, h: 1080 }, { k: 'hikaye', n: 'Hikâye, Reels', w: 1080, h: 1920 }, { k: 'sunum', n: 'Sunum', w: 1920, h: 1080 },
  { k: 'afis', n: 'A4 afiş', w: 1654, h: 2339, mm: [210, 297] }, { k: 'belge', n: 'A4 yatay, belge', w: 2339, h: 1654, mm: [297, 210] }, { k: 'youtube', n: 'YouTube kapağı', w: 1280, h: 720 }, { k: 'davet', n: 'Davetiye', w: 1240, h: 1748, mm: [105, 148] },
  { k: 'kart', n: 'Kartvizit', w: 1004, h: 591, mm: [85, 50] }, { k: 'logo', n: 'Logo', w: 1000, h: 1000 }, { k: 'x', n: 'X gönderisi', w: 1600, h: 900 }
];
TK.PALS = [
  ['İznik', '#153B8C', '#17A9B0', '#D6342C', '#1E8A5B', '#FFFFFF'], ['Türkova', '#7A0D22', '#E30A17', '#D4AF37', '#0A0A0A', '#FBF5E9'], ['Boğaz akşamı', '#2B1B52', '#8C2F6B', '#F0603F', '#FFC46B', '#FFF1DC'], ['Kapadokya', '#4E7FC4', '#E2673C', '#F3B9A5', '#7E4636', '#FFE9C7'],
  ['Ege', '#0B4F6C', '#1284B0', '#6FDCD2', '#F7DFB2', '#FFFFFF'], ['Nar', '#7A0F22', '#C9203B', '#F25C54', '#FFE3DD', '#2F5D3A'], ['Antep fıstığı', '#3C4F23', '#6E8B3D', '#B7C77A', '#C98A5B', '#F3F4DF'], ['Isparta lavantası', '#3E2A73', '#7C5CBF', '#B9A2E3', '#F6C9D8', '#F6F1FD'],
  ['Çay bahçesi', '#7E2411', '#B93A1D', '#F0A35B', '#2F6B4F', '#FBE7C6'], ['Lokum', '#9C1D4E', '#E84C78', '#FF9FB5', '#FFE6EC', '#FFF8EE'], ['Safran', '#5B1A1A', '#C4512D', '#F2A71B', '#FFE08A', '#2A2A2A'], ['Gece vapuru', '#0A1033', '#1B2560', '#3D3A8A', '#F2A71B', '#F4F6FF'],
  ['Şeker', '#FF5D8F', '#FFC43A', '#4CC9F0', '#7B5CF5', '#FFFFFF'], ['Orman', '#12372A', '#436850', '#ADBC9F', '#E8A33D', '#FBFADA'], ['Mürekkep', '#101014', '#3A3A42', '#8A8A94', '#E4E4E8', '#FFFFFF']
];
TK.GRADS = [['#E0312B', '#FFC43A'], ['#17B3AC', '#153B8C'], ['#8C2F6B', '#F0603F', '#FFC46B'], ['#FF5D8F', '#7B5CF5'], ['#0A1033', '#3D3A8A', '#8C5BA0'], ['#4CC9F0', '#D8F6FF'], ['#1F7A4D', '#B7C77A'], ['#FFE6EC', '#FF9FB5'], ['#2A1230', '#E0312B'], ['#FFD873', '#FF8A3D'], ['#101014', '#5A5A66'], ['#FFFFFF', '#E4E4E8']];
TK.MESH = [['#FF8A3D', '#E0312B', '#7A1FA2', '#FFC43A', '#F2657A'], ['#17A9B0', '#153B8C', '#8FE4DD', '#0F6E8C', '#FFFFFF'], ['#FFE6EC', '#FF9FB5', '#B9A2E3', '#FFF8EE', '#FFD0B5'], ['#12372A', '#1E8A5B', '#ADBC9F', '#0B2A20', '#E8A33D'], ['#0A1033', '#3D3A8A', '#C2348C', '#1FA7C4', '#120A2C'], ['#FFF1DC', '#FFC46B', '#F3B9A5', '#6FDCD2', '#FFFFFF']];

/* ---------- şablon kısayolları ---------- */
const T = (s, x, y, w, z, f, c, o) => ({ k: 'text', s, x, y, w, h: z * 1.1, z, f, c, b: 400, al: 'left', lh: 1.1, ...o });
const B = (p, x, y, w, h, c, o) => ({ k: 'shape', p, x, y, w, h, c, ...o });
const I = (src, x, y, w, h, o) => ({ k: 'img', src, x, y, w, h, ...o });
const K = (n, x, y, w, o) => { const v = TK.STK[n].vb || [200, 200]; return { k: 'stk', n, x, y, w, h: w * v[1] / v[0], ...o }; };
const L = (x, y, w, sw, c, o) => { const h = Math.max(24, sw * 4); return { k: 'line', x, y: y - h / 2, w, h, sw, c, ...o }; };
const scn = (n, o) => ({ t: 'i', src: 'scn:' + n, ...o });
const C = { al: 'center' }, Fg = 'Figtree', ink = '#2A1230';
const list = [];
const tpl = (f, n, q, ...pages) => list.push({ f, n, q, pages: pages.map(([bg, ...els]) => ({ bg, els })) });

tpl('kare', 'Damlaya damlaya', 'atasözü söz boya', ['#E0312B',
  B('wave', -40, 800, 1160, 320, '#0E7F7C', { fv: true }), B('wave', -120, 860, 1320, 300, '#17B3AC', { fv: true, fh: true }),
  T('Damlaya\ndamlaya\ngöl olur', 40, 66, 1000, 236, 'Modak', '#FFF6EA', { ...C, lh: .92, fx: 'akan', fa: 46 })]);

tpl('gonderi', 'Akustik gece', 'konser müzik istanbul etkinlik', [scn('bogaz', { ox: .45 }),
  T('Akustik\ngece', 66, 62, 940, 214, 'DM Serif Display', '#FFF6E4', { lh: .88 }), T('Kadıköy İskelesi’nde\nüç sahne, altı grup', 76, 470, 720, 46, Fg, '#FFE9CF', { b: 600, lh: 1.25 }),
  T('27 Haziran', 76, 1134, 560, 78, Fg, '#FFFFFF', { b: 800 }), T('20.30’da başlıyor', 78, 1226, 560, 44, Fg, '#FFD9B0', { b: 500 }), B('ticket', 664, 1126, 344, 152, '#FFC46B'), T('Giriş\nücretsiz', 664, 1156, 344, 42, Fg, '#2A1238', { ...C, b: 800, lh: 1.08 })]);

tpl('gonderi', 'Mutlu yıllar', 'yılbaşı yeni yıl kar 2027 kutlama', [scn('kar', { zm: 1.34, ox: 1, oy: .62 }),
  T('Mutlu yıllar', 40, 86, 1000, 172, 'Pacifico', '#FFFFFF', { ...C, lh: 1.3 }), T('2027', 30, 296, 1020, 410, 'Abril Fatface', { t: 'g', c: ['#FFE39A', '#FFB52E'], a: 180 }, { ...C, lh: 1 }),
  T('Yeni yılda\nbol kahkaha,\naz bildirim.', 70, 1084, 460, 58, Fg, '#1D3F6E', { b: 800, lh: 1.16 })]);

tpl('hikaye', 'Kedi sahiplendirme', 'kedi hayvan pati etkinlik', ['#FFC43A',
  B('circle', -160, 760, 1400, 1400, '#FFB01F'), T('Bu surata\nhayır\ndiyebilir\nmisin?', 72, 150, 960, 152, 'Rammetto One', ink, { lh: 1.04 }), K('kedi', 130, 860, 820),
  B('rect', 72, 1640, 936, 196, '#E0312B', { rad: 40 }), T('Cumartesi 13.00, Maçka Parkı\nSahiplendirme günü', 72, 1680, 936, 48, Fg, '#FFFFFF', { ...C, b: 700, lh: 1.25 })]);

tpl('gonderi', 'Kış indirimi', 'indirim kampanya satış mağaza', [{ t: 'p', p: 'isin', c: ['#FFC43A', '#FFD468'], s: .8 },
  T('Kış indirimi', 40, 92, 1000, 132, 'Shrikhand', ink, { ...C, lh: 1.2 }), T('%40', 20, 318, 1000, 476, 'Anton', '#E0312B', { ...C, lh: 1.08, fx: 'uc', fc: '#8E1518', fa: 16 }),
  B('ribbon', 90, 962, 900, 170, ink), T('Montlarda ve botlarda', 90, 1008, 900, 66, Fg, '#FFFFFF', { ...C, b: 800 }), T('31 Ocak’a kadar tüm mağazalarda', 40, 1206, 1000, 42, Fg, ink, { ...C, b: 700 })]);

tpl('gonderi', 'Merak eden gelsin', 'bilim kulüp okul uzay toplantı', [scn('uzay', { zm: 1.24, ox: .62, oy: 0 }),
  T('Merak\neden\ngelsin', 66, 74, 950, 176, 'Unbounded', '#FFFFFF', { b: 800, lh: .98 }), K('roket', 826, 60, 204, { r: 24 }),
  T('Bilim kulübü tanışma toplantısı', 72, 1130, 940, 54, Fg, '#FFFFFF', { b: 800 }), T('Salı 15.30, fizik laboratuvarı', 72, 1206, 940, 44, Fg, '#D5CCFF', { b: 500 })]);

tpl('afis', 'Kapadokya', 'gezi seyahat balon tatil', [scn('kapadokya', { ox: .6 }),
  T('Kapadokya', 40, 116, 1574, 280, 'Yeseva One', '#FFFFFF', { ...C, lh: 1.1 }), T('Gün doğmadan uyan', 20, 430, 1614, 112, 'Pacifico', '#FFF3D0', { ...C, lh: 1.4 }),
  B('rect', 427, 2110, 800, 128, '#FFFFFF', { rad: 64 }), T('Kalkış 05.30, Göreme', 427, 2144, 800, 56, Fg, '#7E4636', { ...C, b: 800 })]);

tpl('kare', 'Demli mi, açık mı?', 'çay kahvaltı soru anket', ['#17A9B0', B('circle', 170, 330, 740, 740, '#0F7F86'), K('cay', 250, 372, 580),
  T('Demli mi,\naçık mı?', 40, 56, 1000, 158, 'Shrikhand', '#FFF6E4', { ...C, lh: .98 }), T('Tarafını yorumlara yaz', 40, 984, 1000, 48, Fg, '#FFFFFF', { ...C, b: 800 })]);

tpl('gonderi', 'Konferans duyurusu', 'konferans kulüp delege başvuru okul', ['#E6F0FB', K('dunya', 420, 640, 860), B('rect', 0, 0, 1080, 26, '#1D5BB8'),
  T('Delege\nbaşvuruları\naçıldı', 70, 96, 970, 160, 'Fraunces', '#12306B', { b: 800, lh: .98, ls: -20 }), T('Genel Kurul\nGüvenlik Konseyi\nKriz Komitesi', 76, 690, 520, 48, Fg, '#12306B', { b: 600, lh: 1.42 }),
  B('rect', 70, 1150, 520, 128, '#E0312B', { rad: 64 }), T('Son gün 15 Ocak', 70, 1185, 520, 50, Fg, '#FFFFFF', { ...C, b: 800 })]);

tpl('youtube', '1 günde İstanbul', 'youtube video kapak gezi vlog', ['#E0312B', B('burst', 610, -120, 960, 960, '#C8231F'), I('scn:bogaz', 692, 78, 556, 556, { m: 'circle', sc: '#FFFFFF', sw: 16, ox: .3 }), K('simit', 596, 428, 224, { r: -14 }), K('cay', 1026, 446, 246, { r: 8 }),
  T('1 GÜNDE\nİSTANBUL', 52, 70, 680, 176, 'Anton', '#FFFFFF', { lh: 1.1, fx: 'kontur', fc: ink, fa: 34 }), T('500 lira yeter mi?', 62, 566, 600, 62, Fg, ink, { b: 900, fx: 'fon', fc: '#FFC43A', fa: 45 })]);

tpl('hikaye', 'Geri sayım', 'son gün kayıt duyuru', [{ t: 'm', c: ['#FF8A3D', '#E0312B', '#7A1FA2', '#FFC43A', '#F2657A'] },
  T('Kayıtlara son', 40, 190, 1000, 104, Fg, '#FFFFFF', { ...C, b: 800 }), T('3', 40, 250, 1000, 1000, 'Anton', '#FFFFFF', { ...C, lh: 1.18 }), T('gün kaldı', 40, 1360, 1000, 190, 'Anton', '#FFFFFF', { ...C, lh: 1.1 }),
  B('rect', 190, 1650, 700, 132, '#FFFFFF', { rad: 66 }), T('Bağlantı profilde', 190, 1686, 700, 54, Fg, '#7A1FA2', { ...C, b: 800 })]);

tpl('kare', 'Kar tatili', 'kar okul tatil kış duyuru', ['#2C8FD6', K('kar', -90, 640, 420, { cs: ['#5FB2EA'] }), K('kar', 760, -80, 380, { cs: ['#5FB2EA'] }), K('kar', 820, 700, 190, { cs: ['#8CCBF3'] }), K('kar', 90, 90, 150, { cs: ['#8CCBF3'] }),
  T('Kar\ntatili!', 40, 176, 1000, 262, 'Rammetto One', '#FFFFFF', { ...C, lh: 1.06, fx: 'golge', fc: '#14578F', fa: 30 }), T('Yarın okul yok.\nKartopu var.', 40, 836, 1000, 58, Fg, '#FFFFFF', { ...C, b: 800, lh: 1.2 })]);

tpl('davet', 'Doğum günü', 'doğum günü davetiye parti çocuk', [{ t: 'p', p: 'konfeti', c: ['#FFE9EE', '#E0312B', '#17A9B0', '#FFB52E', '#7C5CBF'], s: 1.7 },
  B('scal', 120, 130, 1000, 1000, '#F2657A'), B('scal', 170, 180, 900, 900, '', { sc: '#FFFFFF', sw: 6 }), T('Elif', 120, 330, 1000, 330, 'Baloo 2', '#FFFFFF', { ...C, b: 800, lh: .95 }), T('10 yaşında!', 120, 650, 1000, 132, 'Baloo 2', '#FFE9A8', { ...C, b: 800 }), K('hediye', 450, 930, 340),
  B('rect', 100, 1306, 1040, 366, '#FFE9EE', { rad: 50 }), T('14 Mart, saat 15.00', 60, 1352, 1120, 92, Fg, '#8E1D3F', { ...C, b: 800 }), T('Moda Çay Bahçesi’nde pasta,\noyun ve sürpriz var', 60, 1474, 1120, 58, Fg, '#8E1D3F', { ...C, b: 500, lh: 1.3 })]);

tpl('belge', 'Katılım belgesi', 'sertifika belge atölye okul', [{ t: 'p', p: 'cini', s: 1.12 }, B('rect', 150, 150, 2039, 1354, '#FFFFFF'), B('rect', 186, 186, 1967, 1282, '', { sc: '#12469B', sw: 5 }),
  T('Katılım belgesi', 240, 282, 1859, 148, 'Cinzel', '#12469B', { ...C, b: 700 }), T('Bu belge', 240, 500, 1859, 52, 'Lora', '#3A4A66', { ...C, i: true }), T('Zeynep Kaya', 240, 560, 1859, 236, 'Great Vibes', '#D6342C', { ...C, lh: 1.25 }), L(720, 866, 900, 4, '#17A9B0'),
  T('Robotik Atölyesi’ni başarıyla tamamladığı için verilmiştir.', 340, 910, 1659, 56, 'Lora', '#3A4A66', { ...C, lh: 1.4 }), L(330, 1286, 480, 3, '#3A4A66'), L(1530, 1286, 480, 3, '#3A4A66'), T('Atölye eğitmeni', 330, 1306, 480, 42, 'Lora', '#3A4A66', C), T('Okul müdürü', 1530, 1306, 480, 42, 'Lora', '#3A4A66', C),
  B('burst', 1040, 1120, 260, 260, '#D6342C'), B('circle', 1078, 1158, 184, 184, '', { sc: '#FFFFFF', sw: 5 }), B('star5', 1118, 1194, 104, 100, '#FFFFFF')]);

tpl('sunum', 'Sıfır atık sunumu', 'sunum okul çevre proje ödev', ['#14563F', B('leaf', 1080, -160, 1100, 1100, '#1F7A4D'), B('leaf', 1360, 260, 900, 900, '#6E8B3D'), B('leaf', 1010, 620, 620, 620, '#B7C77A', { fh: true }),
  T('Okulumuzda\nsıfır atık', 120, 320, 1100, 176, 'Gabarito', '#FBFADA', { b: 800, lh: .98 }), T('7-B sınıfı çevre projesi', 128, 712, 900, 54, Fg, '#D6E3B4', { b: 600 })],
['#FBFADA', B('rect', 0, 0, 760, 1080, '#1F7A4D'), T('Çöpümüzün yarısı geri dönüşebiliyor', 90, 130, 610, 92, 'Gabarito', '#FBFADA', { b: 800, lh: 1.04 }), T('Kâğıt, plastik ve cam için ayrı kutu koyarsak haftada iki torba çöp azalır.', 92, 640, 580, 44, Fg, '#E3EDC8', { b: 500, lh: 1.35 }),
  { k: 'chart', ct: 'halka', x: 850, y: 170, w: 980, h: 700, d: [['Organik', 36], ['Kâğıt', 28], ['Plastik', 17], ['Cam', 5], ['Diğer', 14]], cs: ['#6E8B3D', '#1F7A4D', '#E8A33D', '#17A9B0', '#C9CFB0'], c: '#12372A', z: 46, f: Fg }, T('Örnek veri. Kendi tartımınla değiştir.', 850, 958, 980, 32, Fg, '#5E7355', { b: 500 })],
['#B7C77A', T('Üç adımda başlıyoruz', 120, 110, 1680, 130, 'Gabarito', '#12372A', { b: 800 }), ...[['1', 'Kutuları ayır', 'Her sınıfa üç renkli kutu'], ['2', 'Her cuma tart', 'Sonucu deftere yaz'], ['3', 'Panoya as', 'En az çöp çıkaran sınıf kazansın']].flatMap(([n, a, b], i) => [B('rect', 120 + i * 580, 380, 520, 520, '#FBFADA', { rad: 48 }), T(n, 170 + i * 580, 400, 420, 200, 'Gabarito', '#1F7A4D', { b: 900 }), T(a, 170 + i * 580, 640, 430, 62, 'Gabarito', '#12372A', { b: 700 }), T(b, 170 + i * 580, 730, 430, 40, Fg, '#436850', { b: 500, lh: 1.3 })])]);

tpl('afis', 'Film gecesi', 'film sinema etkinlik okul gece', [{ t: 'g', c: ['#1B1033', '#4A1560'], a: 180 }, ...[[150, 190, 90], [1430, 330, 120], [250, 830, 60], [1330, 900, 80], [130, 1900, 110], [1450, 1980, 80]].map(([x, y, w]) => B('star4', x, y, w, w, '#FFC43A')),
  T('Film\ngecesi', 20, 210, 1614, 330, 'Monoton', '#FF4FA3', { ...C, lh: 1.02, fx: 'neon', fa: 40 }), B('ticket', 177, 1090, 1300, 620, '#FFC43A', { r: -5 }), L(560, 1400, 540, 8, '#4A1560', { r: 85, sd: 1 }), T('Cuma\n19.00', 260, 1212, 560, 178, 'Bebas Neue', '#1B1033', { r: -5, lh: .98 }), T('Konferans\nsalonu\ngiriş serbest', 850, 1236, 520, 80, Fg, '#1B1033', { r: -5, b: 800, lh: 1.12 }),
  T('Patlamış mısır bizden', 20, 1940, 1614, 124, 'Pacifico', '#FFE3A0', { ...C, lh: 1.4 })]);

tpl('gonderi', 'Kitap kulübü', 'kitap kulüp okuma öneri', ['#F2657A', B('blob3', 40, 560, 1010, 760, '#E84C68'), K('kitap', 190, 590, 700), T('Bu ay ne\nokuyalım?', 66, 70, 960, 196, 'DM Serif Display', '#FFF6EE', { lh: .94 }), B('rect', 70, 470, 560, 100, '#FFFFFF', { rad: 50 }), T('Önerini yoruma yaz', 70, 496, 560, 44, Fg, '#9C1D4E', { ...C, b: 800 })]);

tpl('gonderi', 'Turnuva', 'turnuva satranç spor yarışma okul', [{ t: 'p', p: 'dama', c: ['#2A1230', '#37183F'], s: 1.5 }, B('circle', 190, 400, 700, 700, '#E0312B'), K('kupa', 280, 470, 520),
  T('Satranç\nturnuvası', 30, 76, 1020, 148, 'Dela Gothic One', '#FFC43A', { ...C, lh: 1.02 }), T('9. ve 10. sınıflar yarışıyor', 40, 1136, 1000, 54, Fg, '#FFFFFF', { ...C, b: 800 }), T('Kayıt için kütüphaneye uğra', 40, 1212, 1000, 44, Fg, '#E9C9E6', { ...C, b: 500 })]);

tpl('kare', 'İyi bayramlar', 'bayram kutlama çini kart', [{ t: 'p', p: 'cini', c: ['#153B8C', '#0E2A66', '#17A9B0', '#D6342C'], s: 1.2 }, B('star8', 110, 110, 860, 860, '#FFFFFF'), B('star8', 146, 146, 788, 788, '', { sc: '#17A9B0', sw: 9 }), K('lale', 445, 266, 190),
  T('İyi\nbayramlar', 230, 492, 620, 98, 'Yeseva One', '#153B8C', { ...C, lh: 1.02 })]);

tpl('gonderi', 'Sınav haftası, kaydırmalı', 'öneri ders çalışma okul kaydırmalı', ['#2A3F8F', K('kalem', 560, 690, 560, { r: -8 }), T('Sınav haftasını atlatmanın 3 yolu', 70, 96, 930, 150, 'Archivo Black', '#FFFFFF', { lh: 1.02 }), T('Kaydır', 76, 1210, 400, 50, Fg, '#FFC43A', { b: 800 }), L(250, 1240, 190, 8, '#FFC43A', { h1: 'ok' })],
...[['#FFC43A', '1', '25 dakika çalış, 5 dakika kalk', 'Telefonu başka odaya bırak. Mola bitince geri dön.', ink, '#E0312B'], ['#17B3AC', '2', 'Bir arkadaşına anlat', 'Anlatamadığın yer, çalışman gereken yerdir.', '#FFFFFF', '#0B4F4D'], ['#F2657A', '3', 'Son gece uyu', 'Uykusuz beyin, bildiğini de unutur.', '#FFFFFF', '#7A1238']].map(([bg, n, a, b, c, d]) => [bg, T(n, 50, 20, 700, 620, 'Archivo Black', d, { lh: 1.1 }), T(a, 70, 690, 930, 112, 'Archivo Black', c, { lh: 1.04 }), T(b, 74, 1080, 900, 52, Fg, c, { b: 600, lh: 1.3 })]));

tpl('afis', 'Kahvaltı menüsü', 'menü kafe kahvaltı restoran fiyat', ['#7E2411', B('circle', 980, -240, 1000, 1000, '#94301A'), K('simit', 1070, 90, 470, { r: 12 }), T('Serpme\nkahvaltı', 110, 130, 1100, 236, 'Shrikhand', '#FBE7C6', { lh: .98 }), T('Hafta sonu 09.00 ile 14.00 arası', 122, 640, 1200, 54, Fg, '#F0A35B', { b: 700 }),
  ...[['Menemen', '180'], ['Sahanda sucuklu yumurta', '210'], ['Kaymak ve bal', '160'], ['Sigara böreği', '140'], ['Simit, zeytin, peynir', '190'], ['Semaver çay', '120']].flatMap(([a, b], i) => [T(a, 120, 830 + i * 176, 1060, 72, 'Lora', '#FBE7C6', { b: 600 }), T(b + ' ₺', 1180, 830 + i * 176, 354, 72, 'Lora', '#FFFFFF', { b: 700, al: 'right' }), L(120, 956 + i * 176, 1414, 3, '#B4583D')]),
  T('Fiyatlar örnektir', 120, 2010, 700, 44, Fg, '#D79A7E', { b: 500 }), K('cay', 1130, 1860, 420)]);

tpl('afis', 'Haftalık plan', 'plan program ders ajanda', [{ t: 'p', p: 'kareli', c: ['#FFFFFF', '#D5E6F0', '#FFFFFF'], s: 1.3 }, T('Haftalık plan', 110, 60, 1434, 250, 'Caveat', '#E0312B', { b: 700, lh: 1.1 }), ...[['Pazartesi', '#FFE08A'], ['Salı', '#BFEAE6'], ['Çarşamba', '#FFC9D2'], ['Perşembe', '#D9CCF5'], ['Cuma', '#C9E7B8'], ['Cumartesi', '#FFD3AE'], ['Pazar', '#CFE3FA'], ['Notlar', '#EFEFF2']].flatMap(([n, c], i) => { const x = 110 + (i % 2) * 732, y = 370 + (i >> 1) * 476; return [B('rect', x, y, 702, 446, c, { rad: 36 }), T(n, x + 40, y + 32, 600, 58, 'Gabarito', ink, { b: 700 }), ...[0, 1, 2, 3].map(j => L(x + 40, y + 172 + j * 72, 622, 3, '#2A123033'.slice(0, 7), { o: .28 }))]; })]);

tpl('kart', 'Kartvizit', 'kartvizit iş çiçekçi', ['#FFFFFF', B('rect', 0, 0, 356, 591, '#17A9B0'), K('lale', 46, 160, 264, { cs: ['#FFFFFF', '#D3F1EE', '#0E7F7C', '#0B5F5C', '#17A9B0'] }), T('Deniz Arslan', 414, 128, 560, 72, 'Gabarito', '#12363A', { b: 800 }), T('Çiçek tasarımcısı', 416, 214, 540, 34, Fg, '#17878C', { b: 600 }), L(416, 296, 90, 6, '#E0312B'), T('0555 555 55 55\nmerhaba@laleatolyesi.example\nCihangir, İstanbul', 416, 346, 560, 30, Fg, '#3C5558', { b: 500, lh: 1.55 })]);

tpl('logo', 'Fırın logosu', 'logo fırın rozet yuvarlak', ['#FFF1DB', B('circle', 60, 60, 880, 880, '#7E2411'), B('circle', 90, 90, 820, 820, '', { sc: '#F0A35B', sw: 6 }), B('circle', 270, 270, 460, 460, '#FBE7C6'), K('simit', 300, 300, 400), T('Köşe Fırını', 180, 214, 640, 108, 'Rammetto One', '#FBE7C6', { cv: 43, al: 'center', lh: 2.4 }), T('her sabah taze', 180, 716, 640, 70, 'Rammetto One', '#F0A35B', { cv: -31, al: 'center' })]);

tpl('afis', 'Özgeçmiş', 'cv özgeçmiş iş başvuru staj', ['#FFFFFF', B('rect', 0, 0, 580, 2339, '#12363A'), I('', 130, 130, 320, 320, { m: 'circle', sc: '#17B3AC', sw: 12 }), ...[['İletişim', '0555 555 55 55\nece@ornek.example\nİzmir', 560], ['Diller', 'Türkçe, ana dil\nİngilizce, B2\nAlmanca, A2', 900], ['Beceriler', 'Python\nGrafik tasarım\nTopluluk önünde konuşma\nVideo kurgu', 1240]].flatMap(([a, b, y]) => [T(a, 70, y, 460, 50, 'Gabarito', '#17B3AC', { b: 700 }), T(b, 70, y + 74, 460, 36, Fg, '#E8F3F2', { b: 400, lh: 1.5 })]),
  T('Ece Yıldız', 660, 130, 920, 150, 'Gabarito', '#12363A', { b: 800 }), T('Lise öğrencisi, gönüllü ve kodcu', 666, 300, 900, 48, Fg, '#17878C', { b: 600 }),
  ...[['Hakkımda', 'Bilim kulübünde proje yürütüyorum. Karmaşık konuları basit görsellerle anlatmayı seviyorum.', 460], ['Deneyim', 'Bilim kulübü başkanı, 2025’ten beri\nHaftalık atölye planı ve 30 kişilik ekip\n\nKütüphane gönüllüsü, yaz 2025\nÇocuklar için okuma saati', 830], ['Eğitim', 'Fen lisesi, 11. sınıf\nMatematik ve fizik ağırlıklı program', 1370], ['Projeler', 'Okul bahçesi hava istasyonu\nSıfır atık kampanyası posterleri', 1690]].flatMap(([a, b, y]) => [T(a, 666, y, 900, 64, 'Gabarito', '#E0312B', { b: 700 }), L(666, y + 92, 900, 4, '#D9E4E4'), T(b, 666, y + 122, 900, 40, Fg, '#2E474A', { b: 400, lh: 1.45 })])]);

TK.TPL = list;
TK.EX = 'Şablonlardaki isim, tarih ve fiyatlar örnektir.';

/* ---------- hazır yazı takımları (yaklaşık 900 px genişlik) ---------- */
TK.COMBO = [
  [900, 380, T('Akan boya', 0, 60, 900, 184, 'Modak', '#E0312B', { ...C, lh: 1, fx: 'akan', fa: 60 })],
  [900, 430, T('hafta sonu', 0, 0, 900, 120, 'Pacifico', '#17A9B0', { ...C, lh: 1.3 }), T('ATÖLYE', 0, 150, 900, 220, 'Anton', ink, { ...C, lh: 1.1 })],
  [900, 300, T('Yeni çıktı!', 0, 50, 880, 150, 'Shrikhand', '#FFC43A', { ...C, fx: 'uc', fc: '#E0312B', fa: 22 })],
  [900, 360, T('AÇIĞIZ', 20, 70, 860, 180, 'Monoton', '#FF4FA3', { ...C, lh: 1, fx: 'neon', fa: 40 })],
  [900, 420, T('Seninle', 0, 0, 900, 170, 'Great Vibes', '#9C1D4E', { ...C, lh: 1.2 }), T('SONSUZA DEK', 0, 220, 900, 72, 'Cinzel', '#9C1D4E', { ...C, b: 600, ls: 120 })],
  [900, 400, T('el yapımı ve taze', 100, 130, 700, 88, 'Rammetto One', '#1E8A5B', { ...C, cv: 40 })],
  [900, 400, T('Bunu\noku', 0, 20, 900, 160, 'Gabarito', '#FFFFFF', { ...C, b: 900, lh: 1.06, fx: 'fon', fc: '#E0312B', fa: 40 })],
  [900, 320, T('GLITCH', 20, 60, 860, 190, 'Archivo Black', ink, { ...C, fx: 'glitch', fa: 45 })],
  [900, 390, T('Dalga\nboyu', 0, 20, 900, 160, 'Righteous', '#153B8C', { ...C, lh: 1, fx: 'yanki', fa: 45 })],
  [900, 320, T('Not: sütü unutma', 0, 60, 900, 130, 'Caveat', '#2A3F8F', { ...C, b: 700 }), L(170, 230, 560, 8, '#E0312B', { ln: 'dalga' })]
];
})();
