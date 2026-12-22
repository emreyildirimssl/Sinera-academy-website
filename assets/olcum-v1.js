// Google Analytics 4, yalnızca ziyaretçi kabul ederse yüklenir (kabulden önce Google'a hiçbir istek gitmez).
// Bu dosya şu sayfalara EKLENMEZ: /arastirma/, /arastirma/gm/, /harita/, /kaynaklar/araclar/ (gizlilik metnindeki sözler).
(function () {
  var ID = 'G-KBGQ9XGMX1';
  var KEY = 'olcum-tercihi';
  var SURE = 180 * 24 * 3600; // saniye; tercih ve çerezler 6 ay geçerli

  function oku() {
    try {
      var d = JSON.parse(localStorage.getItem(KEY));
      return d && Date.now() - d.z < SURE * 1000 ? d.k : null;
    } catch (e) { return null; }
  }
  function yaz(k) { try { localStorage.setItem(KEY, JSON.stringify({ k: k, z: Date.now() })); } catch (e) {} }

  // Adresten yalnızca utm_* alanları geçer; ?k= firma kodu ve ?t= kişisel anahtar Google'a gitmez.
  function temiz(adres, utm) {
    try {
      var u = new URL(adres), p = new URLSearchParams();
      if (utm) u.searchParams.forEach(function (v, a) { if (/^utm_/.test(a)) p.set(a, v); });
      var s = p.toString();
      return u.origin + u.pathname + (s ? '?' + s : '');
    } catch (e) { return ''; }
  }

  var yuklu = false;
  function gtag() { window.dataLayer.push(arguments); }
  function yukle() {
    if (yuklu) return;
    yuklu = true;
    window['ga-disable-' + ID] = false;
    window.dataLayer = window.dataLayer || [];
    gtag('consent', 'default', {
      analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'
    });
    gtag('js', new Date());
    gtag('config', ID, {
      page_location: temiz(location.href, true),
      page_referrer: temiz(document.referrer, false),
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_expires: SURE,
      cookie_update: false
    });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.appendChild(s);
  }
  function durdur() {
    window['ga-disable-' + ID] = true;
    yuklu = false;
    var alan = location.hostname.split('.').slice(-2).join('.');
    document.cookie.split(';').forEach(function (c) {
      var ad = c.split('=')[0].trim();
      if (!/^_ga/.test(ad)) return;
      document.cookie = ad + '=; Max-Age=0; path=/';
      document.cookie = ad + '=; Max-Age=0; path=/; domain=.' + alan;
    });
  }

  // Form gönderildiğinde "teşekkürler" kutusu görünür olur; olay adı dışında form içeriği gönderilmez.
  function formlar() {
    [['[data-form-ok]', 'basvuru_gonderildi'], ['#ok', 'prizma5_kayit'], ['#k-ok', 'arac_istegi']].forEach(function (f) {
      var el = document.querySelector(f[0]);
      if (!el || !el.hidden) return;
      var g = new MutationObserver(function () {
        if (el.hidden) return;
        g.disconnect();
        if (yuklu) gtag('event', f[1]);
      });
      g.observe(el, { attributes: true, attributeFilter: ['hidden'] });
    });
  }

  var kutu;
  function kapat() { if (kutu) { kutu.remove(); kutu = null; } }
  function sor() {
    if (kutu) return;
    var st = document.createElement('style');
    st.textContent = '.olcum{position:fixed;left:16px;bottom:16px;z-index:50;width:min(400px,calc(100vw - 32px));box-sizing:border-box;padding:20px;background:#FFFFFF;color:#1A1A1A;border:1px solid #DADADA;border-top:3px solid #E3000E;border-radius:10px;box-shadow:0 8px 28px rgba(0,0,0,.14);font:400 14px/1.55 Manrope,system-ui,sans-serif}' +
      '.olcum p{margin:0 0 14px}.olcum div{display:flex;gap:10px}' +
      '.olcum button{flex:1;min-height:44px;border:1px solid #1A1A1A;border-radius:8px;background:#FFFFFF;color:#1A1A1A;font:600 14px Manrope,system-ui,sans-serif;cursor:pointer}' +
      '.olcum button:hover{background:#F4F4F4}.olcum :focus-visible{outline:2px solid #E3000E;outline-offset:2px}';
    document.head.appendChild(st);
    kutu = document.createElement('section');
    kutu.className = 'olcum';
    kutu.setAttribute('aria-label', 'Çerez tercihi');
    kutu.innerHTML = '<p>Sitemizin nasıl kullanıldığını anlamak için Google Analytics çerezlerini kullanmak istiyoruz. Reddederseniz site aynı şekilde çalışır. <a href="/gizlilik/#analytics">Ayrıntılar</a></p>' +
      '<div><button type="button" data-k="hayir">Reddet</button><button type="button" data-k="evet">Kabul et</button></div>';
    kutu.addEventListener('click', function (e) {
      var k = e.target.getAttribute && e.target.getAttribute('data-k');
      if (!k) return;
      yaz(k);
      kapat();
      if (k === 'evet') yukle(); else durdur();
    });
    document.body.appendChild(kutu);
  }

  function basla() {
    formlar();
    var b = document.getElementById('cerez-tercihi');
    if (b) b.addEventListener('click', sor);
    var k = oku();
    if (k === 'evet') yukle(); else if (k !== 'hayir') sor();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', basla); else basla();
})();
