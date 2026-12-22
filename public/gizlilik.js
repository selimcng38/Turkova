/* ILETISIM değeri girilmişse sayfanın sonunda gösterilir */
fetch('/api/kurulum').then(r => r.json()).then(j => { if (!j.iletisim) return; const p = document.getElementById('iletisim'); p.textContent = 'Soruların için: ' + j.iletisim; p.hidden = false; }).catch(() => { });
