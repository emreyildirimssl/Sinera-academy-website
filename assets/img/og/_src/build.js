// Bağlantı önizleme görselleri (og:image), 1200x627. Çalıştırma: node assets/img/og/_src/build.js
// Başlık ortadaki kare alanda durur; LinkedIn yorumdaki küçük önizlemede kenarları kırpabilir.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const KOK = path.resolve(__dirname, '../../../..');
const b64 = f => fs.readFileSync(path.join(KOK, f)).toString('base64');

const KARTLAR = {
  'ana': ['Satıcınızı <i>ölçen,</i>', '<i>geliştiren</i> ve <i>sahada</i>', '<i>destekleyen</i> koç.', 'Sinera Koç · B2B satış ekipleri için', 'v2'],
  'firsat-degerlendirme': ['Fırsat', 'Değerlendirme ve', '<i>Nitelendirme</i>', 'B2B satış ekipleri için eğitim'],
  'ihtiyac-analizi': ['İhtiyaç Analizi', 've Etkin', '<i>Soru Sorma</i>', 'B2B satış ekipleri için eğitim'],
  'muzakere': ['Müzakere', 've <i>Taahhüt</i>', '<i>Alma</i>', 'B2B satış ekipleri için eğitim'],
  'araclar': ['Satış yöneticileri', 'için <i>araçlar</i>', '<i>ve şablonlar</i>', 'sinerasaleslab.academy/kaynaklar'],
  'prizma5': ['<i>PRİZMA 5</i>', 'satıcı karnesi', '', 'Canlı seminer · 20 Ocak 2027 · 12:30 (TR)'],
  'soz': ['Söz', '<i>Satış</i>', '<i>Yöneticisinde</i>', 'Üç soru, kendi sözlerinizle'],
  'hedef-darbogaz': ['2027 hedefi belli.', '<i>Peki sahada</i>', '<i>tutar mı?</i>', 'Blog · Emre Yıldırım'],
};

const yuz = (dosya, w, aralik) => `@font-face{font-family:M;font-weight:${w};src:url(data:font/woff2;base64,${b64('assets/fonts/' + dosya)});unicode-range:${aralik}}`;
const FONT = [600, 700].map(w => yuz(`m-latin-${w}.woff2`, w, 'U+0000-00FF,U+0131,U+2000-206F') + yuz(`m-latin-ext-${w}.woff2`, w, 'U+0100-0130,U+0132-02BA')).join('');

(async () => {
  const tarayici = await chromium.launch();
  const s = await tarayici.newPage({ viewport: { width: 1200, height: 627 } });
  for (const [ad, [a, b, c, alt, surum = 'v1']] of Object.entries(KARTLAR)) {
    await s.setContent(`<html lang="tr"><style>${FONT}
*{box-sizing:border-box;margin:0}body{width:1200px;height:627px;background:#fff;font-family:M;color:#1A1A1A;text-align:center;border-top:14px solid #E3000E;display:flex;flex-direction:column;align-items:center}
img{height:130px;margin-top:32px}h1{flex:1;display:flex;flex-direction:column;justify-content:center;font-size:74px;line-height:1.12;font-weight:700;letter-spacing:-.025em;white-space:nowrap}
i{font-style:normal;color:#E3000E}p{width:100%;background:#252A34;color:#F8F8F8;font-size:28px;font-weight:600;padding:24px 0}</style>
<img src="data:image/png;base64,${b64('assets/img/og/_src/logo.png')}"><h1>${[a, b, c].filter(Boolean).map(x => `<span>${x}</span>`).join('')}</h1><p>${alt}</p></html>`);
    await s.evaluate(() => document.fonts.ready);
    await s.evaluate(() => { // en uzun satır 600 pikseli geçmesin
      const en = Math.max(...[...document.querySelectorAll('h1 span')].map(x => { x.style.alignSelf = 'center'; return x.offsetWidth; }));
      if (en > 600) document.querySelector('h1').style.fontSize = Math.floor(74 * 600 / en) + 'px';
    });
    await s.screenshot({ path: path.join(KOK, `assets/img/og/${ad}-${surum}.jpg`), type: 'jpeg', quality: 90 });
  }
  await tarayici.close();
})();
