(function () {
  var SB = '/sb/rest/v1/';
  var KEY = 'sb_publishable_oHrQgz8SfAD3eJuW8q9fRg_VQJK1hcX';
  var f = document.getElementById('f'), er = document.getElementById('er'), go = document.getElementById('go');
  var k = (new URLSearchParams(location.search).get('k') || '').replace(/[^a-z0-9_-]/gi, '').slice(0, 40) || null;
  function v(id) { return document.getElementById(id).value.trim(); }
  function fail(m) { er.textContent = m; er.hidden = false; }
  f.addEventListener('submit', function (e) {
    e.preventDefault(); er.hidden = true;
    var ad = v('ad'), ep = v('ep');
    if (ad.length < 2) return fail('Lütfen adınızı ve soyadınızı yazın.');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(ep)) return fail('Lütfen geçerli bir e-posta adresi yazın.');
    if (!document.getElementById('on1').checked) return fail('Karneyi gönderebilmem için ilk kutuyu işaretlemeniz gerekiyor.');
    go.disabled = true;
    fetch(SB + 'seminer_kayitlari/', {
      method: 'POST',
      headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify({
        etkinlik: 'prizma5-2027-01-20', full_name: ad, email: ep,
        company: v('sr') || null, job_title: v('un') || null, ekip_buyuklugu: v('ek') || null,
        onay_iletisim: document.getElementById('on2').checked, kaynak: k
      })
    }).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      f.hidden = true; document.getElementById('ok').hidden = false; window.scrollTo(0, 0);
    }).catch(function () {
      go.disabled = false;
      fail('Gönderilemedi. Lütfen birazdan tekrar deneyin ya da iletisim@sinerasaleslab.academy adresine yazın.');
    });
  });
})();
