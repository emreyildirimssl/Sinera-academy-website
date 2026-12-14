(function () {
  'use strict';
  // Yazılanlar yalnızca bu tarayıcıda (localStorage) kalır, sunucuya gönderilmez.
  // Firmaya özel linkte (?k=kod) yalnızca kod, olay türü ve zaman kaydedilir; çerez, IP veya form içeriği yok.
  var KEY = 'sb_publishable_oHrQgz8SfAD3eJuW8q9fRg_VQJK1hcX';
  var STORE = 'sinera-harita-v4';
  var m = /[?&]k=([a-z0-9-]{1,40})(?:&|$)/i.exec(location.search);
  var kod = m ? m[1].toLowerCase() : null;
  var logged = {};
  function log(olay, once) {
    if (once && logged[olay]) return;
    logged[olay] = true;
    try {
      fetch('/sb/rest/v1/harita_olaylari/', {
        method: 'POST', keepalive: true,
        headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify({ kod: kod, olay: olay })
      }).catch(function () {});
    } catch (e) {}
  }

  var GRUP = {
    A: 'Portföy ve fırsat yaratma', B: 'Keşif, paydaş ve iş bilgisi', C: 'Değer, ikna ve müzakere',
    D: 'Fırsat ve çalışma yönetimi', E: 'İlişki ve güven'
  };
  // [grup, yetkinlik, gözlenecek davranış]
  var Y = [
    ['A', 'Portföy ve Hedef Planlama', 'Satıcılar dönem hedefini müşteri bazında beklentilere bölüyor ve zamanlarını buna göre ayırıyor.'],
    ['A', 'Yeni Müşteri Kazanma ve Randevu Alma', 'Satıcılar yeni bir adaya, müşterinin kendi gündemine dayanan bir nedenle ulaşıp randevu alıyor.'],
    ['A', 'Fırsat Değerlendirme ve Nitelendirme', 'Satıcılar bir fırsatın peşine düşmeden önce ihtiyacı, aciliyeti, karar vereni ve bütçeyi netleştiriyor.'],
    ['B', 'İhtiyaç Analizi ve Etkin Soru Sorma', 'Satıcılar ürünü anlatmadan önce müşterinin mevcut durumunu ve ulaşmak istediği sonucu soruyor.'],
    ['B', 'Karar Vericilere Ulaşma ve Paydaş Yönetimi', 'Satıcılar kararı kimin verdiğini ve kimlerin etkilediğini teklif vermeden önce öğreniyor.'],
    ['B', 'Pazar, Rakip ve Müşteri İşi Bilgisi', 'Satıcılar müşterinin işini ve rakipleri tanıyor, bu bilgiyi görüşmede kullanıyor.'],
    ['C', 'Satış Sunumu ve Değer İletişimi', 'Satıcılar fiyat sorulduğunda önce müşterinin karar ölçütlerini soruyor ve değeri bu ölçütlere bağlıyor.'],
    ['C', 'İknanın Psikolojisi ve İtirazları Karşılama', 'Müşteri bir çekince söylediğinde satıcılar hemen cevap vermek yerine önce nedenini soruyor.'],
    ['C', 'Müzakere ve Taahhüt Alma', 'Satıcılar indirim ya da vade verdiklerinde karşılığında müşteriden bir taahhüt alıyor.'],
    ['D', 'Fırsat Yönetimi ve Satış Problemi Çözümü', 'Bir fırsat tıkandığında satıcılar nedenini müşteriyle netleştiriyor ve tahminlerini güncelliyor.'],
    ['D', 'Satış Matematiği', 'Satıcılar indirim ve vadenin kâra etkisini teklif vermeden önce hesaplıyor.'],
    ['D', 'Çalışma Düzeni ve Aksiyon Planlama', 'Satıcılar haftalarını planlıyor ve önemli işlere ayırdıkları zamanı koruyor.'],
    ['E', 'Yakınlık, Güven ve İlişki Geliştirme', 'Satıcılar satış olmayan dönemlerde de müşteriye değer katan temaslar kuruyor.']
  ];
  var F = [['1', 'Hiç'], ['2', 'Nadiren'], ['3', 'Bazen'], ['4', 'Çoğunlukla'], ['5', 'Her zaman'], ['g', 'Gözlemlemedim']];
  var FAD = { '1': 'Hiç', '2': 'Nadiren', '3': 'Bazen', '4': 'Çoğunlukla', '5': 'Her zaman' };
  var Q = [
    ['q1', 'Satıcılar bunu nasıl yapacaklarını biliyor mu?'],
    ['q2', 'Biliyorlar ama sahada yapmıyorlar mı?'],
    ['q3', 'Süreç, hedefler ya da araçlar bunu zorlaştırıyor mu?']
  ];
  var CEV = [['e', 'Evet'], ['h', 'Hayır'], ['b', 'Emin değilim']];

  var S = load();
  function load() {
    try { return JSON.parse(localStorage.getItem(STORE)) || { m: {}, r: {} }; } catch (e) { return { m: {}, r: {} }; }
  }
  function save() { try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) {} }
  function row(i) { return S.r[i] || (S.r[i] = {}); }
  function zayif(r) { return r.f === '1' || r.f === '2' || r.f === '3'; }

  // Sıklık ve cevaplardan olası müdahale
  function sonuc(r) {
    if (!r.f) return null;
    if (r.f === 'g') return { c: 'gozlem', t: 'Gözlem açığı', d: 'Eğitim kararından önce davranışı görün: bir görüşmeye katılın, teklifleri ya da kayıtları inceleyin.' };
    if (!zayif(r)) return { c: 'yok', t: 'Güçlü alan', d: 'Bu davranış ekipte yerleşik görünüyor.' };
    var q1 = r.q1, q2 = r.q2, q3 = r.q3, p = [];
    if (q1 === 'h') p.push({ c: 'egitim', t: 'Eğitim', d: 'nasıl yapılacağını öğretmek gerekiyor' });
    if (q1 === 'e' && q2 === 'e') p.push({ c: 'kocluk', t: 'Koçluk ve takip', d: 'bilineni sahada tutarlı uygulatmak gerekiyor' });
    if (q3 === 'e') p.push({ c: 'sistem', t: 'Süreç / sistem', d: 'önce engeli kaldırmak gerekiyor; aksi hâlde eğitim de koçluk da sahada tutmaz' });
    if (p.length) return { c: p[0].c, t: p.map(function (x) { return x.t; }).join(' + '), d: p.map(function (x) { return x.d; }).join('; ') + '.' };
    if (q1 === 'b' || q2 === 'b' || q3 === 'b') return { c: 'belirsiz', t: 'Belirsiz', d: 'Bu varsayımı satıcıların gerçekçi bir satış görevindeki davranışıyla sınayın.' };
    if (!q1 || !q3 || (q1 === 'e' && !q2)) return { c: 'eksik', t: 'Neden az görülüyor?', d: 'Aşağıdaki soruları cevaplayın.' };
    return { c: 'belirsiz', t: 'Belirsiz', d: 'Bilgi var, isteniyor ve sistem engellemiyor görünüyor; yine de az görülüyorsa davranışı yakından izleyin.' };
  }

  var rowsEl = document.getElementById('rows');
  var html = '', last = '';
  Y.forEach(function (y, i) {
    if (y[0] !== last) {
      if (last) html += '</section>';
      html += '<section class="grp"><h2 class="gh"><span>' + y[0] + '</span>' + GRUP[y[0]] + '</h2>';
      last = y[0];
    }
    var n = ('0' + (i + 1)).slice(-2);
    html += '<article class="card row" id="r' + i + '" data-i="' + i + '">' +
      '<div class="rh"><span class="no">' + n + '</span><div><p class="yt">' + y[1] + '</p><h3>' + y[2] + '</h3></div></div>' +
      '<fieldset class="fq"><legend>Ekibinizde bunu ne sıklıkla görüyorsunuz?</legend><div class="yn yn-f">';
    F.forEach(function (f) {
      html += '<label' + (f[0] === 'g' ? ' class="gl"' : '') + '><input type="radio" name="f_' + i + '" value="' + f[0] + '" data-f="f"><span>' + f[1] + '</span></label>';
    });
    html += '</div></fieldset><p class="ipq">Seyrek görüyorsanız üç kısa soru açılacak.</p><div class="qs"><p class="qh">Neden az görülüyor?</p>';
    Q.forEach(function (q) {
      html += '<fieldset class="q" data-q="' + q[0] + '"><legend>' + q[1] + '</legend><div class="yn">';
      CEV.forEach(function (c) {
        html += '<label><input type="radio" name="' + q[0] + '_' + i + '" value="' + c[0] + '" data-f="' + q[0] + '"><span>' + c[1] + '</span></label>';
      });
      html += '</div></fieldset>';
    });
    html += '</div><p class="res" aria-live="polite"></p>' +
      '<details class="nt"><summary>Not ekleyin (isteğe bağlı)</summary><textarea rows="2" data-f="not" maxlength="600" placeholder="Aklınızda kalan bir örnek. Satıcı adı gerekmez."></textarea></details></article>';
  });
  rowsEl.innerHTML = html + '</section>';

  function render(i) {
    var el = document.getElementById('r' + i), r = row(i);
    el.querySelectorAll('[data-f]').forEach(function (inp) {
      var f = inp.getAttribute('data-f');
      if (inp.type === 'radio') inp.checked = r[f] === inp.value;
      else if (document.activeElement !== inp) inp.value = r[f] || '';
    });
    if (r.not) el.querySelector('.nt').open = true;
    el.classList.toggle('show-q', zayif(r));
    el.classList.toggle('secildi', !!r.f);
    el.querySelector('[data-q="q2"]').classList.toggle('off', r.q1 !== 'e');
    var s = sonuc(r), res = el.querySelector('.res');
    res.className = 'res' + (s ? ' r-' + s.c : '');
    res.innerHTML = s && s.c !== 'eksik' ? '<b>Olası müdahale: ' + s.t + '</b>' + (s.d ? ' <span>' + s.d + '</span>' : '') : '';
  }
  function renderAll() { for (var i = 0; i < Y.length; i++) render(i); ozet(); }

  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function etiket(r) {
    var e = [];
    if (r.q1 === 'h') e.push('<span class="tg tg-e">Eğitim</span>');
    if (r.q1 === 'e' && r.q2 === 'e') e.push('<span class="tg tg-k">Koçluk</span>');
    if (r.q3 === 'e') e.push('<span class="tg tg-s">Sistem</span>');
    if (!e.length) {
      var s = sonuc(r);
      e.push(s && s.c === 'eksik' ? '<span class="tg tg-x">Soruları cevaplayın</span>' : '<span class="tg tg-b">Belirsiz</span>');
    }
    return e.join('');
  }
  function ozet() {
    var say = { egitim: 0, kocluk: 0, sistem: 0 }, aday = [], guc = [], gor = [], dolu = 0;
    Y.forEach(function (y, i) {
      var r = row(i);
      if (!r.f) return;
      dolu++;
      if (r.f === 'g') gor.push({ i: i, y: y, r: r });
      else if (!zayif(r)) guc.push({ i: i, y: y, r: r });
      else {
        if (r.q1 === 'h') say.egitim++;
        if (r.q1 === 'e' && r.q2 === 'e') say.kocluk++;
        if (r.q3 === 'e') say.sistem++;
        aday.push({ i: i, y: y, r: r });
      }
    });
    aday.sort(function (a, b) { return (+a.r.f - +b.r.f) || (a.i - b.i); });
    guc.sort(function (a, b) { return (+b.r.f - +a.r.f) || (a.i - b.i); });
    var pri = aday.slice(0, 3), dig = aday.slice(3);

    function kart(cls, no, baslik, n, aciklama, ic, bosMetin) {
      return '<section class="oz-k ' + cls + '"><header class="oz-h"><span class="oz-no">' + no + '</span><h3>' + baslik + '</h3><span class="oz-n">' + n + '</span></header>' +
        '<p class="oz-d">' + aciklama + '</p>' + (n ? ic : '<p class="oz-bos">' + bosMetin + '</p>') + '</section>';
    }
    function cizgi(k) { var s = ''; for (var x = 0; x < k; x++) s += '<div class="lines"></div>'; return s; }
    var h = '';
    if (!dolu) {
      h = '<p class="noprint oz-bas">Satırları doldurdukça burada 13 yetkinliğin tamamı dört grupta toplanacak: öncelikli gelişim, diğer gelişim alanları, güçlü yanlar ve görünürlük açığı.</p>' +
        '<div class="onlyprint">' +
        kart('k-pri', 1, 'Öncelikli gelişim', '', 'En az görülen üç davranış ve olası müdahale (Eğitim, Koçluk, Sistem).', '', cizgi(3)) +
        kart('k-dig', 2, 'Diğer gelişim alanları', '', 'Hiç, Nadiren ya da Bazen işaretlenen diğer davranışlar.', '', cizgi(2)) +
        '<div class="oz-iki">' +
        kart('k-guc', 3, 'Güçlü yanlar', '', 'Çoğunlukla ya da Her zaman. Ekip içinde örnek ve akran öğrenmesi için kullanın.', '', cizgi(2)) +
        kart('k-gor', 4, 'Görünürlük açığı', '', 'Gözlemlemedim. Önümüzdeki birkaç görüşmede bunları gözlemleyin.', '', cizgi(2)) +
        '</div></div>';
    } else {
      h += '<div class="oz-ust"><p class="oz-say"><b>' + dolu + '</b> / 13 yetkinlik işaretlendi' + (dolu < 13 ? ' <span>· ' + (13 - dolu) + ' yetkinlik boş</span>' : '') + '</p>' +
        '<div class="oz-bar" aria-hidden="true"><i style="width:' + Math.round(dolu / 13 * 100) + '%"></i></div>' +
        '<ul class="oz-cnt"><li><span class="tg tg-e">Eğitim</span><b>' + say.egitim + '</b></li><li><span class="tg tg-k">Koçluk</span><b>' + say.kocluk + '</b></li><li><span class="tg tg-s">Sistem</span><b>' + say.sistem + '</b></li></ul></div>';
      if (gor.length >= 3) h += '<p class="warn">' + gor.length + ' yetkinlikte gözleminiz yok. Bu, eğitim ihtiyacından önce yönetsel bir görünürlük açığına işaret edebilir.</p>';
      if (say.sistem >= 2 && say.sistem >= say.egitim && say.sistem >= say.kocluk) h += '<p class="warn">Süreç ve sistem engelleri öne çıkıyor. Bunlar kalkmadan verilen eğitim sahada tutmayabilir.</p>';

      var ic1 = '<ol class="oz-pri">';
      pri.forEach(function (a, k) {
        ic1 += '<li><span class="oz-sira">' + (k + 1) + '</span><div><p class="oz-ad">' + a.y[1] + '</p>' +
          '<p class="oz-tg"><span class="fq-c">' + FAD[a.r.f] + '</span>' + etiket(a.r) + '</p>' +
          (a.r.not ? '<p class="oz-not">' + esc(a.r.not) + '</p>' : '') + '</div></li>';
      });
      ic1 += '</ol>';
      h += kart('k-pri', 1, 'Öncelikli gelişim', pri.length, 'Ekipte en az görülen davranışlar. Buradan başlayın.', ic1, 'Seyrek görülen davranış işaretlenmedi.');

      var ic2 = '<ul class="oz-lst">';
      dig.forEach(function (a) { ic2 += '<li><span class="oz-ad">' + a.y[1] + '</span><span class="oz-tg"><span class="fq-c">' + FAD[a.r.f] + '</span>' + etiket(a.r) + '</span></li>'; });
      ic2 += '</ul>';
      h += kart('k-dig', 2, 'Diğer gelişim alanları', dig.length, 'Bunlar da seyrek görülüyor; öncelikli üçünden sonra ele alın.', ic2, 'Öncelikli üçün dışında seyrek görülen davranış yok.');

      var ic3 = '<ul class="oz-chip">';
      guc.forEach(function (a) { ic3 += '<li>' + a.y[1] + ' <span>' + FAD[a.r.f] + '</span></li>'; });
      ic3 += '</ul>';
      var ic4 = '<ul class="oz-chip">';
      gor.forEach(function (a) { ic4 += '<li>' + a.y[1] + '</li>'; });
      ic4 += '</ul>';
      h += '<div class="oz-iki">' +
        kart('k-guc', 3, 'Güçlü yanlar', guc.length, 'Bunları iyi yapan satıcıları ekip içinde örnek olarak kullanın; akran öğrenmesi diğer alanları da hızlandırır.', ic3, 'Henüz Çoğunlukla ya da Her zaman işaretlenmedi.') +
        kart('k-gor', 4, 'Görünürlük açığı', gor.length, 'Önümüzdeki birkaç görüşmede ya da teklif incelemesinde özellikle bunlara bakın.', ic4, 'Gözlemlemedim işaretlenmedi.') +
        '</div>';
    }
    h += '<p class="oz-sonraki"><b>Sonraki adım:</b> Öncelikli gelişim alanlarında kendi gözleminizi, satıcıların gerçekçi satış görevlerindeki davranışıyla karşılaştırın. Uyum, ayrışma ve gözlem açığı birlikte okunduğunda gelişim kararı güçlenir.</p>';
    document.getElementById('ozet_icerik').innerHTML = h;
    document.getElementById('sayac').textContent = dolu + ' / 13';
  }

  rowsEl.addEventListener('input', onChange);
  rowsEl.addEventListener('change', onChange);
  function onChange(e) {
    var t = e.target, f = t.getAttribute && t.getAttribute('data-f');
    if (!f) return;
    var art = t.closest('.row'), i = +art.getAttribute('data-i'), r = row(i);
    if (t.type === 'radio') {
      r[f] = t.value;
      if (f === 'q1' && t.value !== 'e') delete r.q2;
    } else {
      r[f] = t.value;
    }
    log('baslama', true);
    save(); render(i); ozet();
  }

  if (window.BOS_FORM) document.getElementById('m_ekip').removeAttribute('placeholder');
  function bugun() { return new Date().toLocaleDateString('tr-TR'); }
  ['ekip', 'sayi', 'tarih'].forEach(function (k) {
    var el = document.getElementById('m_' + k);
    el.value = S.m[k] || (k === 'tarih' && !window.BOS_FORM ? bugun() : '');
    el.addEventListener('input', function () { S.m[k] = el.value; save(); });
  });

  document.getElementById('yazdir').addEventListener('click', function () { log('yazdirma'); window.print(); });
  document.getElementById('temizle').addEventListener('click', function () {
    S = { m: {}, r: {} }; save();
    ['ekip', 'sayi', 'tarih'].forEach(function (k) { document.getElementById('m_' + k).value = k === 'tarih' ? bugun() : ''; });
    document.querySelectorAll('.nt').forEach(function (d) { d.open = false; });
    renderAll();
  });
  document.querySelectorAll('[data-olay]').forEach(function (a) {
    a.addEventListener('click', function () { log(a.getAttribute('data-olay')); });
  });

  renderAll();
  log('ziyaret');
})();
