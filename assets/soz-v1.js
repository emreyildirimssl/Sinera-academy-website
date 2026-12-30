(function () {
  var SB = '/sb/rest/v1/rpc/';
  var KEY = 'sb_publishable_oHrQgz8SfAD3eJuW8q9fRg_VQJK1hcX';
  var SINIR = 80;
  var KISA = 25; // bu sayının altında, göndermeyi engellemeyen bir hatırlatma çıkar
  var ORTAK = 'Son dönemde müşterilerin satın alma davranışında en çok ne değişti?';
  // Kimlikler veritabanındaki soz_gonder() ile aynı olmalı.
  var SECMELI = [
    ['karar', 'Müşterinin ilgilenmesiyle gerçekten karara yaklaşması arasındaki farkı nereden anlarsınız?'],
    ['aliskanlik', 'Satıcıların iyi niyetle yaptığı ama müşteriyi anlamayı zorlaştıran alışkanlık sizce hangisi?'],
    ['fiyat', 'Fiyat, değerin önüne en çok ne zaman geçiyor?'],
    ['donus', 'Görüşmeden dönen bir satıcıya sorulacak en iyi soru sizce hangisi?'],
    ['davranis', 'İyi bir satıcıyı rakamlardan önce hangi davranışından anlarsınız?']
  ];
  // Yaşanmış bir an isteyen ipuçları; yöneticinin kendisini ya da ekibini sorgulamaz.
  var IPUCU = {
    ortak: 'Aklınıza gelen son satışlardan bir örnek yeterli: eskiden nasıldı, şimdi nasıl?',
    karar: 'İlgili görünüp almayan ya da sessiz kalıp alan bir müşteriyi düşünün. Farkı size ne gösterdi?',
    aliskanlik: 'Bir görüşmede tanık olduğunuz bir anı anlatabilirsiniz.',
    fiyat: 'Konunun bir anda fiyata döndüğü bir görüşmeyi hatırlayın. Hemen öncesinde ne konuşuluyordu?',
    donus: 'Sorduğunuzda size beklemediğiniz bir şey öğreten bir soruyu düşünün.',
    davranis: 'Böyle bir satıcıyı ilk fark ettiğiniz anı anlatabilirsiniz.'
  };
  var HATA = {
    baglanti: 'Bu bağlantı artık geçerli değil. iletisim@sinerasaleslab.academy adresine yazarsanız yenisini gönderirim.',
    kilitli: 'Cevaplarınız yayına hazırlandığı için buradan değiştirilemiyor. Düzeltme için iletisim@sinerasaleslab.academy adresine yazabilirsiniz.',
    foto: 'Fotoğraf yüklenemedi. Başka bir fotoğraf deneyebilir ya da fotoğrafsız gönderebilirsiniz.'
  };

  var m = document.getElementById('m');
  var kayit = document.getElementById('kayit');
  var token = new URLSearchParams(location.search).get('k') || '';
  var G; // sunucudan gelen kayıt
  var V; // formdaki veri
  var foto = null; // null: değişmedi, '': kaldırıldı, aksi hâlde data URL
  var zamanlayici = null, bekleyen = Promise.resolve(), surum = 0, kaydedilen = 0;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function rpc(ad, govde, ek) {
    return fetch(SB + ad + '/', Object.assign({
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: KEY },
      body: JSON.stringify(govde)
    }, ek || {})).then(function (r) {
      if (!r.ok) { var e = new Error('HTTP ' + r.status); e.durum = r.status; throw e; }
      return r.json();
    });
  }
  function kelime(s) { s = (s || '').trim(); return s ? s.split(/\s+/).length : 0; }
  function soruAdi(id) { return SECMELI.filter(function (q) { return q[0] === id; })[0][1]; }
  function mesaj(baslik, metin) {
    m.innerHTML = '<div class="card"><h1>' + baslik + '</h1><p>' + metin + '</p></div>';
  }

  /* ---- taslak ---- */
  function durum(t, hata) { kayit.textContent = t; kayit.classList.toggle('hata', !!hata); }
  function taslakVeri() {
    return { ad: V.ad, unvan: V.unvan, firma: V.firma, yil: V.yil, sektor: V.sektor, ortak: V.ortak, secim: V.secim, cevaplar: V.cevaplar };
  }
  function kaydet(ek) {
    clearTimeout(zamanlayici); zamanlayici = null;
    if (surum === kaydedilen) return bekleyen;
    var bu = surum;
    // istekler sırayla gider ki eski taslak yenisinin üzerine yazılmasın
    var istek = function () {
      return rpc('soz_taslak', { t: token, d: taslakVeri() }, ek).then(function (ok) {
        if (!ok) throw new Error('taslak');
        kaydedilen = Math.max(kaydedilen, bu);
        if (surum === bu) durum('Taslağınız kaydedildi');
      }).catch(function () {
        durum('Taslak kaydedilemedi, bağlantınızı kontrol edin', true);
        if (!zamanlayici) zamanlayici = setTimeout(kaydet, 8000);
      });
    };
    bekleyen = ek ? istek() : bekleyen.then(istek);
    return bekleyen;
  }
  function degisti() {
    surum++;
    durum('Kaydediliyor…');
    clearTimeout(zamanlayici);
    zamanlayici = setTimeout(kaydet, 1200);
  }
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden' && zamanlayici) kaydet({ keepalive: true });
  });

  /* ---- form ---- */
  function kutu(id, etiket, deger, ipucu) {
    return '<div class="soru"><label for="' + id + '">' + esc(etiket) + '</label>' + ipucu +
      '<textarea id="' + id + '" maxlength="3000" aria-describedby="' + id + '-s">' + esc(deger) + '</textarea>' +
      '<div class="alt"><span class="kisa" id="' + id + '-n" aria-live="polite"></span><span class="sayac" id="' + id + '-s"></span></div></div>';
  }
  function ipucu(id) { return '<p class="ipucu">' + esc(IPUCU[id]) + '</p>'; }
  function alan(id, etiket, ek, ist) {
    return '<div class="field"><label for="' + id + '">' + etiket + (ist ? ' <span class="ist">(isteğe bağlı)</span>' : '') + '</label>' +
      '<input id="' + id + '" value="' + esc(V[id]) + '" ' + ek + '></div>';
  }
  function say(id) {
    var n = kelime(document.getElementById(id).value), s = document.getElementById(id + '-s');
    var asti = n > SINIR;
    s.classList.toggle('asti', asti && !G.hazir);
    s.textContent = !asti ? (SINIR - n) + ' kelime kaldı'
      : G.hazir ? n + ' kelime (önerilen en fazla ' + SINIR + ')'
      : (n - SINIR) + ' kelime fazla';
    if (n >= KISA || !n) hatirlat(id, false);
  }
  // Yazarken araya girmemek için kutudan çıkınca gösterilir, cevap uzayınca kendiliğinden kalkar.
  function hatirlat(id, goster) {
    document.getElementById(id + '-n').textContent = goster ? 'Bunu yaşadığınız bir an ekler misiniz? Tek cümle yeter.' : '';
  }

  function form() {
    var h = G.hazir;
    var ust = h
      ? '<p class="kicker">Söz Satış Yöneticisinde</p><h1>Merhaba ' + esc(G.hitap) + ', metniniz hazır</h1>' +
        '<p>Cevaplarınızı yayına hazırladım. Dilini toparladım, söylediğinizi değiştirmedim. Okuyup dilediğiniz yeri düzeltin; metin sizin sözünüz olarak yayımlanacak.</p>'
      : '<p class="kicker">Söz Satış Yöneticisinde</p><h1>Merhaba ' + esc(G.hitap) + ', söz sizde</h1>' +
        '<p>Üç soru var: biri bütün konuklara ortak, ikisini siz seçiyorsunuz. Kısa notlar yeterli; dilini ben toparlar, son halini onayınıza gönderirim. Genel bir tespit yerine yaşadığınız bir anı yazmanızı isterim. Firma ya da müşteri adı vermeniz gerekmez.</p>' +
        '<ul class="facts"><li>3 soru</li><li>Cevap başına en fazla ' + SINIR + ' kelime</li><li>Yarım bırakıp aynı bağlantıdan devam edebilirsiniz</li></ul>';

    var sorular = h
      ? '<section class="bolum"><h2>Cevaplarınız</h2>' + kutu('c-ortak', ORTAK, V.ortak, '') +
        V.secim.map(function (id) { return kutu('c-' + id, soruAdi(id), V.cevaplar[id], ''); }).join('') + '</section>'
      : '<section class="bolum"><h2>Ortak soru</h2><p class="hint">Bütün konuklara aynı soruyu soruyoruz.</p>' + kutu('c-ortak', ORTAK, V.ortak, ipucu('ortak')) + '</section>' +
        '<section class="bolum"><h2 id="sec-b">İki soru seçin</h2><p class="hint" id="sec-n" aria-live="polite"></p>' +
        '<div class="opts" role="group" aria-labelledby="sec-b">' + SECMELI.map(function (q) {
          return '<div class="secenek"><label class="opt"><input type="checkbox" name="secim" value="' + q[0] + '"><span class="mk"></span><span><b>' + esc(q[1]) + '</b></span></label>' +
            '<div id="k-' + q[0] + '" hidden><div class="soru">' + ipucu(q[0]) + '<textarea id="c-' + q[0] + '" maxlength="3000" aria-label="' + esc(q[1]) + '" aria-describedby="c-' + q[0] + '-s">' + esc(V.cevaplar[q[0]]) + '</textarea>' +
            '<div class="alt"><span class="kisa" id="c-' + q[0] + '-n" aria-live="polite"></span><span class="sayac" id="c-' + q[0] + '-s"></span></div></div></div></div>';
        }).join('') + '</div></section>';

    m.innerHTML = '<form class="card" id="f" novalidate>' + ust + sorular +
      '<section class="bolum"><h2>Profiliniz</h2><p class="hint">Cevaplarınızın yanında bu bilgiler görünür.</p>' +
      alan('ad', 'Ad soyad', 'autocomplete="name" maxlength="120"') +
      alan('unvan', 'Unvan', 'autocomplete="organization-title" maxlength="160"') +
      alan('firma', 'Firma', 'autocomplete="organization" maxlength="160"', true) +
      '<div class="iki">' + alan('sektor', 'Sektör', 'maxlength="120"') +
      alan('yil', 'Satışta kaçıncı yılınız?', 'inputmode="numeric" maxlength="2"') + '</div>' +
      '<div class="field"><label for="foto">Fotoğraf <span class="ist">(isteğe bağlı)</span></label><div class="foto"><div class="foto-kutu" id="fk"></div><div>' +
      '<input type="file" id="foto" accept="image/jpeg,image/png,image/webp"><label class="ikincil" for="foto" id="fl" style="display:inline-flex;margin:0"></label>' +
      '<button type="button" class="duz" id="fs">Kaldır</button></div></div></div></section>' +
      '<section class="bolum"><h2>İzinleriniz</h2><div class="izin">' +
      '<label class="opt"><input type="checkbox" id="o1"><span class="mk"></span><span><b>Cevaplarımın, yukarıdaki profil bilgilerim ve eklediysem fotoğrafımla birlikte Sinera Sales Lab Academy\'nin sitesinde ve LinkedIn sayfasında yayımlanmasına izin veriyorum.</b><small>Göndermek için gerekli.</small></span></label>' +
      '<label class="opt"><input type="checkbox" id="o2"' + (G.toplu ? ' checked' : '') + '><span class="mk"></span><span><b>Ortak soruya verdiğim cevap, diğer konukların cevaplarıyla birlikte hazırlanacak toplu gönderide adımla yer alabilir.</b><small>İsteğe bağlı.</small></span></label></div>' +
      '<p class="note">' + (h
        ? 'Yalnızca burada onayladığınız metin yayımlanır.'
        : 'Yayından önce metnin son halini size gönderirim. Siz onaylamadan yayımlanmaz.') +
      ' İzninizi istediğiniz zaman geri alabilirsiniz. <a href="/gizlilik/#soz" target="_blank" rel="noopener noreferrer">Gizlilik ve KVKK Aydınlatma Metni</a></p></section>' +
      '<p class="err" id="er" role="alert" tabindex="-1" hidden></p>' +
      '<div class="gonder"><button class="btn" type="submit" id="go">' + (h ? 'Metni onaylayıp gönderin' : 'Cevaplarımı gönder') + '</button></div></form>';

    var f = document.getElementById('f');
    f.addEventListener('input', function (e) {
      var id = e.target.id;
      if (id === 'c-ortak') V.ortak = e.target.value;
      else if (id.indexOf('c-') === 0) V.cevaplar[id.slice(2)] = e.target.value;
      else if (['ad', 'unvan', 'firma', 'sektor', 'yil'].indexOf(id) > -1) V[id] = e.target.value;
      else return;
      if (id.indexOf('c-') === 0) say(id);
      degisti();
    });
    f.addEventListener('change', function (e) {
      if (e.target.name === 'secim') {
        V.secim = V.secim.filter(function (x) { return x !== e.target.value; });
        if (e.target.checked) V.secim.push(e.target.value);
        secimCiz(); degisti();
        if (e.target.checked) document.getElementById('c-' + e.target.value).focus();
      }
      if (e.target.id === 'foto') fotoSec(e.target);
    });
    document.getElementById('fs').addEventListener('click', function () { foto = ''; fotoCiz(); });
    if (!h) f.addEventListener('focusout', function (e) {
      if (e.target.tagName !== 'TEXTAREA') return;
      var n = kelime(e.target.value);
      hatirlat(e.target.id, n > 0 && n < KISA);
    });
    f.addEventListener('submit', gonder);
    f.querySelectorAll('textarea').forEach(function (t) {
      var n = kelime(t.value);
      say(t.id);
      if (!h) hatirlat(t.id, n > 0 && n < KISA);
    });
    if (!h) secimCiz();
    fotoCiz();
  }

  function secimCiz() {
    var n = V.secim.length;
    document.getElementById('sec-n').textContent = n === 2 ? 'İki soruyu seçtiniz. Değiştirmek için birinin işaretini kaldırın.' : n === 1 ? 'Bir soru daha seçin.' : 'En rahat konuşacağınız iki konuyu işaretleyin.';
    m.querySelectorAll('[name=secim]').forEach(function (c) {
      c.checked = V.secim.indexOf(c.value) > -1;
      c.disabled = !c.checked && n >= 2;
      document.getElementById('k-' + c.value).hidden = !c.checked;
    });
  }

  function fotoCiz() {
    var k = document.getElementById('fk'), var_ = foto || (foto === null && G.foto);
    k.innerHTML = foto ? '<img alt="Seçtiğiniz fotoğraf">' : var_ ? 'Fotoğraf<br>kayıtlı' : 'Fotoğraf<br>yok';
    if (foto) k.firstChild.src = foto;
    document.getElementById('fl').textContent = var_ ? 'Değiştir' : 'Fotoğraf seçin';
    document.getElementById('fs').hidden = !var_;
  }
  // Tarayıcıda küçültülür; yeniden çizildiği için konum gibi fotoğraf bilgileri de silinir.
  function fotoSec(girdi) {
    var d = girdi.files[0];
    girdi.value = '';
    if (!d) return;
    var o = new FileReader();
    o.onerror = function () { hata(HATA.foto); };
    o.onload = function () {
      var im = new Image();
      im.onerror = function () { hata(HATA.foto); };
      im.onload = function () {
        var k = Math.min(1, 1200 / Math.max(im.naturalWidth, im.naturalHeight));
        var c = document.createElement('canvas');
        c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
        var x = c.getContext('2d');
        x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
        x.drawImage(im, 0, 0, c.width, c.height);
        foto = c.toDataURL('image/jpeg', 0.88);
        document.getElementById('er').hidden = true;
        fotoCiz();
      };
      im.src = o.result;
    };
    o.readAsDataURL(d);
  }

  function hata(t, id) {
    var e = document.getElementById('er');
    e.textContent = t; e.hidden = false;
    var odak = id && document.getElementById(id);
    if (odak) { odak.focus(); odak.scrollIntoView({ block: 'center' }); } else e.focus();
  }
  function denetle() {
    var c = [['c-ortak', V.ortak]].concat(V.secim.map(function (id) { return ['c-' + id, V.cevaplar[id]]; }));
    if (!kelime(V.ortak)) return ['Ortak soruyu henüz yanıtlamadınız.', 'c-ortak'];
    if (V.secim.length !== 2) return ['Seçmeli sorulardan ikisini işaretleyin.'];
    for (var i = 0; i < c.length; i++) {
      if (!kelime(c[i][1])) return ['Seçtiğiniz sorulardan birinin cevabı boş.', c[i][0]];
      if (!G.hazir && kelime(c[i][1]) > SINIR) return ['Bir cevabınız ' + SINIR + ' kelimeyi aşıyor.', c[i][0]];
    }
    if ((V.ad || '').trim().length < 2) return ['Ad soyad alanı boş.', 'ad'];
    if ((V.unvan || '').trim().length < 2) return ['Unvan alanı boş.', 'unvan'];
    if ((V.sektor || '').trim().length < 2) return ['Sektör alanı boş.', 'sektor'];
    if (!/^\d{1,2}$/.test(String(V.yil || '').trim())) return ['Satıştaki yılınızı rakamla yazın.', 'yil'];
    if (!document.getElementById('o1').checked) return ['Gönderebilmeniz için yayın iznini işaretlemeniz gerekiyor.', 'o1'];
  }
  function gonder(e) {
    e.preventDefault();
    var h = denetle();
    if (h) return hata(h[0], h[1]);
    var b = document.getElementById('go'), yazi = b.textContent;
    document.getElementById('er').hidden = true;
    b.disabled = true; b.textContent = 'Gönderiliyor…';
    clearTimeout(zamanlayici); zamanlayici = null;
    var toplu = document.getElementById('o2').checked;
    var d = Object.assign(taslakVeri(), { yil: String(V.yil).trim(), onay_yayin: true, onay_toplu: toplu });
    bekleyen.then(function () {
      clearTimeout(zamanlayici); zamanlayici = null;
      return rpc('soz_gonder', { t: token, d: d, foto: foto ? foto.split(',')[1] : foto });
    }).then(function (r) {
      if (!r.ok) { var x = new Error('ret'); x.kod = r.hata; throw x; }
      if (foto !== null) G.foto = !!foto;
      foto = null; surum = kaydedilen = 0;
      G.gonderildi = true; G.degisiklik = false; G.toplu = toplu;
      durum(''); tamam(); scrollTo(0, 0);
    }).catch(function (x) {
      b.disabled = false; b.textContent = yazi;
      hata(HATA[x.kod] || 'Cevaplarınız gönderilemedi. Yazdıklarınız bu sayfada duruyor; birazdan yeniden deneyin.');
    });
  }

  /* ---- gönderildi ---- */
  function tamam() {
    m.innerHTML = '<div class="card done"><div class="ok">✓</div><h1>Teşekkürler ' + esc(G.hitap) + '</h1><p>' +
      (G.kilitli ? 'Cevaplarınız yayına hazırlanıyor. Düzeltme için iletisim@sinerasaleslab.academy adresine yazabilirsiniz.'
        : G.hazir ? 'Onayladığınız metin bana ulaştı. Yayın tarihini ayrıca yazacağım.'
        : 'Cevaplarınız bana ulaştı. Dilini toparlayıp son halini aynı bağlantıda onayınıza açacağım; açınca size yazarım.') + '</p>' +
      (G.degisiklik && !G.kilitli ? '<p><b>Henüz göndermediğiniz değişiklikler var.</b></p>' : '') +
      '<dl class="ozet"><dt>' + ORTAK + '</dt><dd>' + esc(V.ortak) + '</dd>' +
      V.secim.map(function (id) { return '<dt>' + esc(soruAdi(id)) + '</dt><dd>' + esc(V.cevaplar[id]) + '</dd>'; }).join('') + '</dl>' +
      (G.kilitli ? '' : '<button type="button" class="ikincil" id="dz">Cevaplarımı düzenle</button>') + '</div>';
    var b = document.getElementById('dz');
    if (b) b.addEventListener('click', function () { form(); scrollTo(0, 0); });
  }

  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(token)) {
    return mesaj('Bu sayfa kişisel bağlantıyla açılır', 'Size gönderilen bağlantının tamamını açtığınızdan emin olun. Sorun sürerse iletisim@sinerasaleslab.academy adresine yazın.');
  }
  rpc('soz_ac', { t: token }).then(function (r) {
    if (!r) return mesaj('Bağlantı bulunamadı', HATA.baglanti);
    G = r;
    var v = r.veri || {};
    V = {
      ad: v.ad || r.ad, unvan: v.unvan || r.unvan || '', firma: v.firma || '', sektor: v.sektor || '', yil: v.yil || '',
      ortak: v.ortak || '', cevaplar: v.cevaplar || {},
      secim: (v.secim || []).filter(function (id) { return SECMELI.some(function (q) { return q[0] === id; }); }).slice(0, 2)
    };
    if (G.gonderildi || G.kilitli) tamam(); else form();
  }).catch(function () {
    mesaj('Sayfa açılamadı', 'Bağlantınızı kontrol edip sayfayı yenileyin. Sorun sürerse iletisim@sinerasaleslab.academy adresine yazın.');
  });
})();
