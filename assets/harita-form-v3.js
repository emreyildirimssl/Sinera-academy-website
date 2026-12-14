(function () {
  'use strict';
  // Yazılanlar yalnızca bu tarayıcıda (localStorage) kalır, sunucuya gönderilmez.
  // Firmaya özel linkte (?k=kod) yalnızca kod, olay türü ve zaman kaydedilir; çerez, IP veya form içeriği yok.
  var KEY = 'sb_publishable_oHrQgz8SfAD3eJuW8q9fRg_VQJK1hcX';
  var STORE = 'sinera-harita-v2';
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
  var Y = [
    ['A', 'Portföy ve Hedef Planlama', 'Dönem hedefini hesap bazlı öngörülere çevirir; müşterileri kanıtla önceliklendirir.', 'Satıcılar dönem başında hangi müşteriye ne kadar zaman ayıracaklarına nasıl karar veriyor?'],
    ['A', 'Yeni Müşteri Kazanma ve Randevu Alma', 'Güçlü adayları seçer; müşterinin gündemiyle temas nedeni kurar ve görüşmeye dönüştürür.', 'Yeni bir adayla ilk temasta satıcılar ne söylüyor; bu temasların ne kadarı randevuya dönüyor?'],
    ['A', 'Fırsat Değerlendirme ve Nitelendirme', 'Problem, aciliyet, karar ve finansman kanıtını tartar; kaynağı kanıta göre ayırır.', 'Satıcılar bir fırsatın peşinden gidip gitmeyeceğine neye bakarak karar veriyor?'],
    ['B', 'İhtiyaç Analizi ve Etkin Soru Sorma', 'Mevcut durumu, hedef sonucu ve değişim ihtiyacını sorularla açığa çıkarır; anlayışını doğrulatır.', 'Son görüşmelerde satıcılar müşteriye ne sordu, ne kadar dinledi?'],
    ['B', 'Karar Vericilere Ulaşma ve Paydaş Yönetimi', 'Kararı biçimlendiren kişileri haritalar; farklı beklentileri ortak karar zemininde buluşturur.', 'Satıcılar kararı kimin verdiğini ne zaman ve nasıl öğreniyor?'],
    ['B', 'Pazar, Rakip ve Müşteri İşi Bilgisi', 'Müşterinin ekonomisini ve gerçek alternatiflerini kanıtla yorumlar; yorumunu müşteriyle sınar.', 'Satıcılar müşterinin işi ve rakipler hakkında bildiklerini görüşmede nasıl kullanıyor?'],
    ['C', 'Satış Sunumu ve Değer İletişimi', 'Değeri dinleyicinin karar ölçütüne göre kurgular; iddialarını kanıtla destekler.', 'Satıcılar ürünü anlatırken onu müşterinin hangi önceliğine bağlıyor?'],
    ['C', 'İknanın Psikolojisi ve İtirazları Karşılama', 'Çekincenin kaynağını anlar; baskı veya yapay aciliyet yaratmadan kanıta dayalı yanıt verir.', 'Müşteri bir çekince söylediğinde satıcılar ilk ne yapıyor?'],
    ['C', 'Müzakere ve Taahhüt Alma', 'Her ödünü karşılıklı taahhüde bağlar; anlaşmayı tarihli aksiyonlarla tamamlar.', 'Satıcılar indirim ya da vade verdiklerinde karşılığında ne alıyor?'],
    ['D', 'Fırsat Yönetimi ve Satış Problemi Çözümü', 'İlerlemeyi müşteri kanıtıyla izler; tıkanmanın kaynağını bulur ve tahmini günceller.', 'Bir fırsat tıkandığında satıcılar ne yapıyor, tahmini nasıl güncelliyor?'],
    ['D', 'Satış Matematiği', 'Hedef, dönüşüm, marj, indirim, vade ve müşteri değeri hesaplarını doğru kurar.', 'Satıcılar indirim, vade ve marjın etkisini teklif vermeden önce hesaplıyor mu?'],
    ['D', 'Çalışma Düzeni ve Aksiyon Planlama', 'Kritik zaman bloklarını korur; taahhütleri izler ve çalışma yaklaşımını sonuçlara göre düzeltir.', 'Satıcıların haftası nasıl geçiyor; önemli işlere zaman kalıyor mu?'],
    ['E', 'Yakınlık, Güven ve İlişki Geliştirme', 'Müşteri ve şirket yararını dengeler; satış dışı dönemlerde de değerli temas sürdürür.', 'Satış olmayan dönemlerde satıcılar müşteriyle nasıl temas kuruyor?']
  ];
  var Q = [
    ['q1', 'Satıcılar bunu nasıl yapacaklarını biliyor mu?'],
    ['q2', 'Biliyorlar ama sahada her seferinde yapmıyorlar mı?'],
    ['q3', 'Süreç, hedefler ya da araçlar bunu zorlaştırıyor mu?']
  ];
  var CEV = [['e', 'Evet'], ['h', 'Hayır'], ['b', 'Emin değilim']];

  var S = load();
  function load() {
    try { return JSON.parse(localStorage.getItem(STORE)) || { m: {}, r: {} }; } catch (e) { return { m: {}, r: {} }; }
  }
  function save() { try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) {} }
  function row(i) { return S.r[i] || (S.r[i] = {}); }

  // Cevaplardan olası müdahale
  function sonuc(r) {
    if (r.g) return { c: 'gozlem', t: 'Gözlem açığı', d: 'Eğitim kararından önce davranışı görün: bir görüşmeye katılın, teklifleri ya da kayıtları inceleyin.' };
    var q1 = r.q1, q2 = r.q2, q3 = r.q3;
    if (!q1 && !q3) return null;
    var p = [];
    if (q1 === 'h') p.push({ c: 'egitim', t: 'Eğitim', d: 'nasıl yapılacağını öğretmek gerekiyor' });
    if (q1 === 'e' && q2 === 'e') p.push({ c: 'kocluk', t: 'Koçluk ve takip', d: 'bilineni sahada tutarlı uygulatmak gerekiyor' });
    if (q3 === 'e') p.push({ c: 'sistem', t: 'Süreç / sistem', d: 'önce engeli kaldırmak gerekiyor; aksi hâlde eğitim de koçluk da sahada tutmaz' });
    if (p.length) {
      return { c: p[0].c, t: p.map(function (x) { return x.t; }).join(' + '), d: p.map(function (x) { return x.d; }).join('; ') + '.' };
    }
    var eksik = !q1 || !q3 || (q1 === 'e' && !q2);
    if (q1 === 'b' || q2 === 'b' || q3 === 'b') return { c: 'belirsiz', t: 'Belirsiz', d: 'Bu varsayımı satıcıların gerçekçi bir satış görevindeki davranışıyla sınayın.' };
    if (eksik) return { c: 'eksik', t: 'Cevapları tamamlayın', d: '' };
    return { c: 'yok', t: 'Belirgin ihtiyaç görünmüyor', d: 'Bilgi var, uygulanıyor ve sistem engellemiyor. Bu alanı güç olarak not edin.' };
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
      '<div class="rh"><span class="no">' + n + '</span><div><h3>' + y[1] + '</h3><p class="beh">' + y[2] + '</p></div>' +
      '<label class="pri"><input type="checkbox" data-f="p"><span>Öncelik</span></label></div>' +
      '<label class="obs">' + y[3] + '<textarea rows="3" data-f="gozlem" maxlength="800" placeholder="Son görüşmelerden, tekliflerden ya da toplantılardan aklınızda kalan tekrar eden bir davranış. Satıcı adı gerekmez."></textarea></label>' +
      '<label class="g"><input type="checkbox" data-f="g"><span>Gözlemlemedim</span></label>' +
      '<div class="qs">';
    Q.forEach(function (q) {
      html += '<fieldset class="q" data-q="' + q[0] + '"><legend>' + q[1] + '</legend><div class="yn">';
      CEV.forEach(function (c) {
        html += '<label><input type="radio" name="' + q[0] + '_' + i + '" value="' + c[0] + '" data-f="' + q[0] + '"><span>' + c[1] + '</span></label>';
      });
      html += '</div></fieldset>';
    });
    html += '</div><p class="res" aria-live="polite"></p></article>';
  });
  rowsEl.innerHTML = html + '</section>';

  function render(i) {
    var el = document.getElementById('r' + i), r = row(i);
    el.querySelectorAll('[data-f]').forEach(function (inp) {
      var f = inp.getAttribute('data-f');
      if (inp.type === 'checkbox') inp.checked = !!r[f];
      else if (inp.type === 'radio') inp.checked = r[f] === inp.value;
      else if (document.activeElement !== inp) inp.value = r[f] || '';
    });
    el.classList.toggle('is-g', !!r.g);
    el.classList.toggle('is-p', !!r.p);
    el.querySelector('[data-q="q2"]').classList.toggle('off', r.q1 !== 'e');
    var s = sonuc(r), res = el.querySelector('.res');
    res.className = 'res' + (s ? ' r-' + s.c : '');
    res.innerHTML = s ? '<b>Olası müdahale: ' + s.t + '</b>' + (s.d ? ' <span>' + s.d + '</span>' : '') : '';
  }
  function renderAll() { for (var i = 0; i < Y.length; i++) render(i); ozet(); }

  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ozet() {
    var say = { egitim: 0, kocluk: 0, sistem: 0, gozlem: 0, belirsiz: 0 }, pri = [], dolu = 0;
    Y.forEach(function (y, i) {
      var r = row(i), s = sonuc(r);
      if (s && s.c !== 'eksik') dolu++;
      if (s) {
        if (s.c === 'gozlem') say.gozlem++;
        if (s.c === 'belirsiz') say.belirsiz++;
        if (r.q1 === 'h') say.egitim++;
        if (r.q1 === 'e' && r.q2 === 'e') say.kocluk++;
        if (r.q3 === 'e') say.sistem++;
      }
      if (r.p) pri.push({ i: i, y: y, s: s });
    });
    var h = '';
    if (!dolu && !pri.length) {
      h = '<p class="noprint">Satırları doldurdukça burada hangi alanların eğitim, koçluk ya da süreç gerektirdiğini göreceksiniz. En fazla üç satırı öncelik olarak işaretleyin.</p>' +
        '<div class="onlyprint"><h3>Öncelikleriniz (en fazla üç satır) ve olası müdahale</h3><div class="lines"></div><div class="lines"></div><div class="lines"></div>' +
        '<p><b>Sonraki adım:</b> Öncelikli satırlarda kendi gözleminizi, satıcıların gerçekçi satış görevlerindeki davranışıyla karşılaştırın. Uyum, ayrışma ve gözlem açığı birlikte okunduğunda gelişim kararı güçlenir.</p></div>';
    } else {
      h += '<ul class="cnt"><li><b>' + say.egitim + '</b> eğitim</li><li><b>' + say.kocluk + '</b> koçluk ve takip</li><li><b>' + say.sistem + '</b> süreç / sistem</li><li><b>' + say.gozlem + '</b> gözlem açığı</li><li><b>' + say.belirsiz + '</b> belirsiz</li></ul>';
      if (pri.length) {
        h += '<h3>Öncelikleriniz</h3><ol class="pl">';
        pri.forEach(function (p) {
          h += '<li><b>' + p.y[1] + '</b>: ' + (p.s && p.s.c !== 'eksik' ? p.s.t : 'cevaplar eksik') + (row(p.i).gozlem ? '<br><span>Gözleminiz: ' + esc(row(p.i).gozlem) + '</span>' : '') + '</li>';
        });
        h += '</ol>';
      } else {
        h += '<p>Henüz öncelik işaretlemediniz. En fazla üç satır seçin.</p>';
      }
      if (say.gozlem >= 3) h += '<p class="warn">' + say.gozlem + ' yetkinlikte gözleminiz yok. Bu, eğitim ihtiyacından önce yönetsel bir görünürlük açığına işaret edebilir.</p>';
      if (say.sistem >= 2 && say.sistem >= say.egitim && say.sistem >= say.kocluk) h += '<p class="warn">Süreç ve sistem engelleri öne çıkıyor. Bunlar kalkmadan verilen eğitim sahada tutmayabilir.</p>';
      h += '<p><b>Sonraki adım:</b> Öncelikli satırlarda kendi gözleminizi, satıcıların gerçekçi satış görevlerindeki davranışıyla karşılaştırın. Uyum, ayrışma ve gözlem açığı birlikte okunduğunda gelişim kararı güçlenir.</p>';
    }
    document.getElementById('ozet_icerik').innerHTML = h;
    var c = Object.keys(S.r).filter(function (k) { return sonuc(S.r[k]); }).length;
    document.getElementById('sayac').textContent = c + ' / 13';
  }

  rowsEl.addEventListener('input', onChange);
  rowsEl.addEventListener('change', onChange);
  function onChange(e) {
    var t = e.target, f = t.getAttribute && t.getAttribute('data-f');
    if (!f) return;
    var art = t.closest('.row'), i = +art.getAttribute('data-i'), r = row(i);
    if (t.type === 'checkbox') {
      if (f === 'p' && t.checked && Y.filter(function (y, j) { return row(j).p; }).length >= 3) {
        t.checked = false;
        art.querySelector('.pri span').textContent = 'En fazla 3';
        setTimeout(function () { art.querySelector('.pri span').textContent = 'Öncelik'; }, 1800);
        return;
      }
      r[f] = t.checked;
    } else if (t.type === 'radio') {
      r[f] = t.value;
      if (f === 'q1' && t.value !== 'e') delete r.q2;
    } else {
      r[f] = t.value;
    }
    log('baslama', true);
    save(); render(i); ozet();
  }

  ['ekip', 'sayi', 'tarih'].forEach(function (k) {
    var el = document.getElementById('m_' + k);
    el.value = S.m[k] || '';
    el.addEventListener('input', function () { S.m[k] = el.value; save(); });
  });

  document.getElementById('yazdir').addEventListener('click', function () { log('yazdirma'); window.print(); });
  document.getElementById('temizle').addEventListener('click', function () {
    S = { m: {}, r: {} }; save();
    ['ekip', 'sayi', 'tarih'].forEach(function (k) { document.getElementById('m_' + k).value = ''; });
    renderAll();
  });
  document.querySelectorAll('[data-olay]').forEach(function (a) {
    a.addEventListener('click', function () { log(a.getAttribute('data-olay')); });
  });

  renderAll();
  log('ziyaret');
})();
