(function () {
  var SB = '/sb/rest/v1/';
  var KEY = 'sb_publishable_oHrQgz8SfAD3eJuW8q9fRg_VQJK1hcX';
  var LS = 'sa_kaynak';
  var HDR = { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' };
  var UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  function $(id) { return document.getElementById(id); }
  function get() { try { return localStorage.getItem(LS); } catch (e) { return null; } }
  function set(v) { try { v ? localStorage.setItem(LS, v) : localStorage.removeItem(LS); } catch (e) {} }

  // /kaynaklar/ : kayıt formu
  var f = $('kf');
  if (f) {
    if (UUID.test(get() || '')) {
      $('acik').hidden = false; $('kutu').hidden = true;
      Array.prototype.forEach.call(document.querySelectorAll('[data-gate]'), function (a) {
        a.href = '/kaynaklar/araclar/'; a.textContent = 'İndirin →';
      });
    }
    var k = (new URLSearchParams(location.search).get('k') || '').replace(/[^a-z0-9_-]/gi, '').slice(0, 40) || null;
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

  // /kaynaklar/araclar/ : kişiye özel bağlantı
  var liste = $('a-liste');
  if (liste) {
    var q = new URLSearchParams(location.search);
    var t = q.get('t');
    if (t) { history.replaceState(null, '', location.pathname + (q.get('h') ? '?h=' + encodeURIComponent(q.get('h')) : '')); }
    else t = get();
    var bas = $('a-bas'), alt = $('a-alt');
    var yok = function (baslik, metin) {
      bas.textContent = baslik; alt.textContent = metin || ''; $('a-yok').hidden = false;
    };
    if (!UUID.test(t || '')) {
      yok(q.get('h') ? 'Bu bağlantı artık geçerli değil' : 'Araçlarınıza ulaşın');
    } else {
      fetch(SB + 'rpc/kaynak_onayla/', { method: 'POST', headers: HDR, body: JSON.stringify({ t: t }) })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (d) {
          if (!d) { set(null); return yok('Bu bağlantı artık geçerli değil'); }
          set(t);
          bas.textContent = 'Merhaba ' + d.ad + ', araçlarınız hazır';
          alt.textContent = q.get('h') === 'arac' ? 'Seçtiğiniz araç şu anda indirilemiyor. Birazdan tekrar deneyin.' : 'E-posta adresiniz doğrulandı. Aşağıdan indirebilirsiniz.';
          (d.araclar || []).forEach(function (a) {
            var c = document.createElement('div'); c.className = 'tool gate';
            var h3 = document.createElement('h3'); h3.textContent = a.baslik; c.appendChild(h3);
            if (a.aciklama) { var p = document.createElement('p'); p.textContent = a.aciklama; c.appendChild(p); }
            var l = document.createElement('a'); l.className = 'go';
            l.href = '/sb/functions/v1/kaynak-indir/?t=' + encodeURIComponent(t) + '&a=' + encodeURIComponent(a.slug);
            l.textContent = 'İndirin →'; c.appendChild(l);
            liste.appendChild(c);
          });
          $('a-not').hidden = false;
        })
        .catch(function () { bas.textContent = 'Şu anda açılamadı'; alt.textContent = 'Lütfen sayfayı birazdan yenileyin.'; });
    }
  }
})();
