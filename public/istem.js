/* Türkova — Claude'a giden istemler. Tarayıcı ve sunucu aynı dosyayı kullanır; sunucu serbest istem kabul etmez. */
(() => {
const TK = globalThis.TK = globalThis.TK || {};
/* yazı tipi → em cinsinden ortalama harf genişliği */
const AIF = { 'Anton': .46, 'Bebas Neue': .41, 'Archivo Black': .66, 'Archivo': .74, 'Dela Gothic One': .76, 'Unbounded': .74, 'Rammetto One': .7, 'Shrikhand': .58, 'Modak': .53, 'Righteous': .57, 'Luckiest Guy': .6, 'Gabarito': .55, 'Baloo 2': .54, 'Poppins': .6, 'Montserrat': .62, 'Figtree': .55, 'Playfair Display': .52, 'DM Serif Display': .52, 'Fraunces': .55, 'Abril Fatface': .55, 'Yeseva One': .58, 'Pacifico': .5, 'Caveat': .42, 'Lobster': .45, 'Monoton': .82 };
const STIL = ['', 'canlı ve eğlenceli', 'sade ve modern', 'retro poster', 'resmî ve kurumsal'];
/* p: { q, stil, w, h, f }, v: { pat, scn, sh, stk, bicim } */
const tasarim = (p, v) => { const W = p.w, H = p.h, r = Math.round; return `You are the lead designer inside Türkova, a Turkish graphic design app. Make ONE finished, striking layout for the brief and output it as JSON Lines: one JSON object per line. No prose, no code fence, no blank lines.

BRIEF (written by the user): """${String(p.q).slice(0, 1500)}"""${p.stil && STIL.includes(p.stil) ? `\nMOOD: ${p.stil}` : ''}
CANVAS: ${W} x ${H} px, origin top-left. Format: ${v.bicim}.
LANGUAGE: that of the brief, normally Turkish, with correct spelling (ğ ş ı İ ç ö ü). Sentence case, short lines.
FACTS: use only names, dates, places, prices and numbers found in the brief. Where the reader needs one that is missing, write a short neutral slot such as "Tarih ve yer".

${p.f === 'sunum' ? 'PAGES: a slide deck. Make 5 slides unless the brief gives a number: a title slide, content slides with one idea each (headline that states the point, 2 to 4 short lines or a few large facts), and a closing slide. Keep one palette and one pair of fonts, but vary the layouts.' : 'PAGES: one, unless the brief clearly asks for several pages or a carousel.'}

LINE 1: {"name":"short title","bg":BG}
Every further page starts with its own line {"bg":BG}, followed by that page's objects.
BG is "#RRGGBB", or {"grad":["#RRGGBB","#RRGGBB"],"angle":160}, or {"pattern":"${v.pat.join('|')}","colors":["#RRGGBB",...]}, or {"scene":"${v.scn.join('|')}"}. Scenes are illustrated pictures (Istanbul sunset, Cappadocia, mountains, starry night, Aegean coast, snowy night, planet, paint swirls).
OTHER LINES, back to front, 5 to 14 per page:
{"k":"shape","p":"${v.sh.join('|')}","x":0,"y":0,"w":0,"h":0,"c":"#RRGGBB","rad":0,"r":0}
{"k":"stk","n":"${v.stk.join('|')}","x":0,"y":0,"w":0,"r":0}  (colour illustration, square, drawn at w x w)
{"k":"text","s":"...","x":0,"y":0,"w":0,"z":FONT_PX,"f":"FONT","b":400,"c":"#RRGGBB","al":"left|center|right","lh":1.05,"fx":"|golge|kontur|uc|fon|akan|neon|yanki","fc":"#RRGGBB","fa":30}  (fx: hard shadow, outline, 3D block, highlight behind, dripping paint, neon, echo; use at most one, on the headline)
{"k":"line","x":0,"y":0,"w":0,"sw":6,"c":"#RRGGBB"}
{"k":"photo","x":0,"y":0,"w":0,"h":0,"m":"rect|circle|arch|blob1|scal"}  (empty frame the user fills; only if the brief wants a photo)
FONT with average glyph width in em: ${Object.entries(AIF).map(([n, k]) => n + ' ' + k).join(', ')}. Weights 400-900 exist for Unbounded, Archivo, Gabarito, Baloo 2, Poppins, Montserrat, Figtree, Playfair Display, Fraunces.

LAYOUT:
- Break lines yourself with \\n. Line width = characters x average x z, and must stay under w. Text height = lines x z x lh.
- One dominant headline, z about ${r(Math.min(W, H * 1.2) * .12)} to ${r(Math.min(W, H * 1.2) * .22)}. Supporting text at least ${r(Math.min(W, H * 1.4) * .034)}. Two font families at most.
- Side margins at least ${r(W * .06)}. No text box may touch another text box; keep ${r(H * .02)} between them. Fill the whole height: headline, one large focal illustration or shape that may bleed off an edge, then the practical details.
- Three or four colours with a clear dominant one, chosen from the subject. Text contrast at least 4.5 with what is directly behind it. Over a scene or pattern put text on calm areas or on a solid shape.
- Do not scatter small decorations. A pill button is a rect with rad = h/2 and a centred text on top of it.`; };
/* p: { s: şimdiki yazı, q: ne yapılacağı } */
const yazi = p => `You edit the text of one element in a graphic design. Text:\n"""${String(p.s).slice(0, 4000)}"""\n\nInstruction: ${String(p.q).slice(0, 400)}\n\nKeep the language unless told to translate. Keep facts, names and numbers. Keep it about as long as the original unless told otherwise. Reply with only the new text, no quotes, no comments.`;
TK.ISTEM = { AIF, STIL, tasarim, yazi };
})();
