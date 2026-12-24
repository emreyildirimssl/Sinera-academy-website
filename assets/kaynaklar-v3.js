(function () {
  var SB = '/sb/rest/v1/';
  var KEY = 'sb_publishable_oHrQgz8SfAD3eJuW8q9fRg_VQJK1hcX';
  var LS = 'sa_kaynak';
  var HDR = { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' };
  var UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  function $(id) { return document.getElementById(id); }
  function get() { try { return localStorage.getItem(LS); } catch (e) { return null; } }
  function set(v) { try { v ? localStorage.setItem(LS, v) : localStorage.removeItem(LS); } catch (e) {} }
  function each(sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), fn); }

  // Kilitli araçları aç: bağlantılar doğrudan indirmeye gider.
  function ac(t) {
    each('[data-acik]', function (el) { el.hidden = false; });
    each('[data-kapali]', function (el) { el.hidden = true; });
    each('a[data-kilit]', function (a) {
      a.href = '/sb/functions/v1/kaynak-indir/?t=' + encodeURIComponent(t) + '&a=' + encodeURIComponent(a.getAttribute('data-kilit'));
      if (a.classList.contains('git')) a.textContent = 'İndirin →';
      if (a.classList.contains('cta')) a.textContent = 'İndirin';
    });
  }
  function kapat() {
    set(null);
    each('[data-acik]', function (el) { el.hidden = true; });
    each('[data-kapali]', function (el) { el.hidden = false; });
  }
  function durum(html, uyari) {
    var d = $('durum'); if (!d) return;
    d.innerHTML = html; d.className = 'durum' + (uyari ? ' uyari' : ''); d.hidden = false;
  }
  function izleyici() {
    var s = document.createElement('script'); s.src = '/assets/apollo-tracker-v1.js'; s.defer = true;
    document.head.appendChild(s);
  }

  var q = new URLSearchParams(location.search);
  var t = q.get('t'), h = q.get('h');
  if (t || h) history.replaceState(null, '', location.pathname + location.hash);
  if ($('durum')) izleyici(); // araçlar sayfasında izleyici, kişisel bağlantı adresten silindikten sonra yüklenir

  if (h === 'gecersiz' || h === 'bozuk') {
    kapat();
    durum('<p><b>Bu bağlantı artık geçerli değil.</b> Sağdaki formdan yeni bir bağlantı isteyebilirsiniz.</p>', true);
  } else if (h === 'davet') {
    durum('<p><b>Bu hediye bağlantısı artık açık değil.</b> Aracı sağdaki formdan isteyebilirsiniz; bağlantı e-postanıza gelir.</p>', true);
  } else if (h === 'arac') {
    durum('<p>Seçtiğiniz araç şu anda indirilemiyor. Birazdan tekrar deneyin.</p>', true);
  }

  if (UUID.test(t || '')) {
    fetch(SB + 'rpc/kaynak_onayla/', { method: 'POST', headers: HDR, body: JSON.stringify({ t: t }) })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) {
        if (!d) { kapat(); return durum('<p><b>Bu bağlantı artık geçerli değil.</b> Sağdaki formdan yeni bir bağlantı isteyebilirsiniz.</p>', true); }
        set(t); ac(t);
        var p = document.createElement('p'); var b = document.createElement('b');
        b.textContent = 'Merhaba ' + d.ad + ', araçlarınız açık.';
        p.appendChild(b); p.appendChild(document.createTextNode(' E-posta adresiniz doğrulandı. Aşağıdaki araçları indirebilirsiniz. Bu tarayıcıda açık kalır; başka bir cihazda e-postanızdaki bağlantıyı kullanın.'));
        var d2 = $('durum'); if (d2) { d2.innerHTML = ''; d2.appendChild(p); d2.className = 'durum'; d2.hidden = false; }
      })
      .catch(function () { durum('<p>Bağlantınız şu anda kontrol edilemedi. Lütfen sayfayı birazdan yenileyin.</p>', true); });
  } else if (UUID.test(get() || '') && h !== 'gecersiz' && h !== 'bozuk') {
    ac(get());
  }

  var f = $('kf');
  if (f) {
    var k = (q.get('k') || '').replace(/[^a-z0-9_-]/gi, '').slice(0, 40) || null;
    var er = $('k-er'), go = $('k-go');
    var v = function (id) { return $(id).value.trim(); };
    var fail = function (m) { er.textContent = m; er.hidden = false; };
    f.addEventListener('submit', function (e) {
      e.preventDefault(); er.hidden = true;
      var ad = v('k-ad'), ep = v('k-ep');
      if (ad.length < 2) return fail('Lütfen adınızı ve soyadınızı yazın.');
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(ep)) return fail('Lütfen geçerli bir e-posta adresi yazın.');
      if (v('k-web')) { f.hidden = true; $('k-ok').hidden = false; return; }
      go.disabled = true;
      fetch(SB + 'kaynak_aboneleri/', {
        method: 'POST',
        headers: Object.assign({ Prefer: 'return=minimal' }, HDR),
        body: JSON.stringify({ ad: ad, email: ep, sirket: v('k-sr') || null, onay_iletisim: $('k-on').checked, kaynak: k })
      }).then(function (r) {
        if (!r.ok) throw new Error(r.status);
        $('k-adres').textContent = ep; f.hidden = true; $('k-ok').hidden = false;
      }).catch(function () {
        go.disabled = false;
        fail('Gönderilemedi. Lütfen birazdan tekrar deneyin ya da iletisim@sinerasaleslab.academy adresine yazın.');
      });
    });
  }
})();
