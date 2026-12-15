(function () {
  var SB = '/sb/rest/v1/';
  var KEY = 'sb_publishable_oHrQgz8SfAD3eJuW8q9fRg_VQJK1hcX';

  var COMP = [
    ['portfoy', 'Portföy ve hedef planlama', 'Zamanını müşterinin önemine ve beklenen sonuca göre planlamak'],
    ['yeni_musteri', 'Yeni müşteri kazanma ve randevu alma', 'Yeni bir adayla tarihi belli bir görüşme ayarlamak'],
    ['firsat_degerlendirme', 'Fırsat değerlendirme', 'Hangi işin peşinden gidileceğine, hangisinin bırakılacağına karar vermek'],
    ['ihtiyac_analizi', 'İhtiyaç analizi ve soru sorma', 'İstenen ürünün arkasındaki iş sorununu ortaya çıkarmak'],
    ['karar_vericiler', 'Karar vericilere ulaşma', 'Kararı gerçekte kimin verdiğini ve etkilediğini bulup ona ulaşmak'],
    ['pazar_rakip', 'Pazar, rakip ve müşteri bilgisi', 'Rakibi ve müşterinin işini bilip görüşmede kullanmak'],
    ['sunum_deger', 'Sunum ve değer anlatımı', 'Faydayı müşterinin kendi verisiyle göstermek'],
    ['itiraz', 'İtiraz karşılama', 'İtirazın arkasındaki asıl kaygıyı bulup karşılamak'],
    ['muzakere', 'Müzakere', 'Verilen her ödün için bir karşılık almak'],
    ['firsat_yonetimi', 'Fırsat yönetimi ve satış tahmini', 'Tıkanan işi ilerletmek, gerçekçi tahmin vermek'],
    ['satis_matematigi', 'Satış matematiği', 'İskontonun ve vadenin kâra etkisini hesaplamak'],
    ['calisma_duzeni', 'Çalışma düzeni ve takip', 'Verilen sözleri kaydetmek ve zamanında yerine getirmek'],
    ['iliski', 'İlişki geliştirme', 'Ortada satış yokken de müşteriyle teması sürdürmek']
  ];
  // Fisher-Yates: each respondent sees the competencies in a different order
  for (var i = COMP.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = COMP[i]; COMP[i] = COMP[j]; COMP[j] = t; }
  var compName = {}; COMP.forEach(function (c) { compName[c[0]] = c[1]; });

  var BARRIERS = [
    ['bilmiyor', 'Ne yapması gerektiğini bilmiyor'],
    ['uygulayamiyor', 'Biliyor ama uygulayamıyor'],
    ['surekli_degil', 'Uyguluyor ama sürekli değil'],
    ['sistem', 'Sistemimiz (süreç, hedef, prim, CRM) bu davranışı ölçmüyor, yönlendirmiyor ya da desteklemiyor']
  ];
  var COUNTS = [['hicbiri', 'Hiçbiri'], ['birkaci', 'Birkaçı'], ['yariya_yakini', 'Yarıya yakını'], ['cogu', 'Çoğu']];

  var A = { q3: {}, q5: {}, q3b: { yetkinlik: '', kocluk: '', sistem: '' } };
  var started = Date.now(), sentResponse = false;
  var f = document.getElementById('f');

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function radio(name, val, label, small, type) {
    var cur = A[name];
    var on = type === 'checkbox' ? (cur || []).indexOf(val) > -1 : cur === val;
    return '<label class="opt"><input type="' + (type || 'radio') + '" name="' + name + '" value="' + val + '"' + (on ? ' checked' : '') + '><span class="mk"></span><span><b>' + esc(label) + '</b>' + (small ? '<small>' + esc(small) + '</small>' : '') + '</span></label>';
  }
  function seg(name, key, opts, cur, cls) {
    return '<div class="seg' + (cls ? ' ' + cls : '') + '" role="radiogroup">' + opts.map(function (o) {
      return '<label><input type="radio" name="' + name + '" data-key="' + key + '" value="' + o[0] + '"' + (cur === o[0] ? ' checked' : '') + '><span>' + esc(o[1]) + '</span></label>';
    }).join('') + '</div>';
  }

  var STEPS = [
    { id: 'intro', render: function () {
      return '<p class="kicker">Türkiye B2B Satış Yöneticileri Araştırması 2027</p>' +
        '<h1>Satış Ekiplerinde Gelişim Öncelikleri</h1>' +
        '<p>Satış ekibinizi yakından tanıyan biri olarak görüşünüze başvuruyoruz.</p>' +
        '<p>Araştırmanın amacı, Türkiye\'deki B2B satış ekiplerinde performansı en çok neyin düşürdüğünü sahanın görüşüyle sıralamak, iyi satıcıyı ortalamadan ayıran yetkinlikleri belirlemek ve çözümün yetkinlik gelişiminde mi, koçluk ve takipte mi olduğunu ortaya koymak.</p>' +
        '<ul class="facts"><li>9 soru</li><li>Yaklaşık 5 dakika</li><li>Rapor ocak sonunda önce katılımcılara</li></ul>' +
        '<p>Cevaplar toplu olarak raporlanır; adınızla ya da firmanızla yayımlanmaz. Araştırmayı, B2B satış ekiplerinin yetkinliklerini ölçen ve gelişimlerini planlayan Sinera Sales Lab Academy adına Emre Yildirim yürütüyor.</p>';
    }, next: 'Başla', ok: function () { return true; } },

    { id: 'q1', render: function () {
      return '<h2>Satış ekibinizin performansında sizi en çok zorlayan konu hangisi?</h2><p class="hint">Tek seçim.</p><div class="opts">' +
        [['yeni_musteri', 'Yeni müşteri kazanamamak'], ['teklif_siparis', 'Tekliflerin siparişe dönmemesi'], ['fiyat_kar', 'Fiyat baskısı ve kâr kaybı'], ['tahsilat', 'Tahsilatın gecikmesi ve vade riski'],
         ['mevcut_buyume', 'Mevcut müşterilerde büyüyememek'], ['tahmin', 'Satış tahminlerinin tutmaması'], ['performans_farki', 'Satıcılar arasındaki büyük performans farkı'],
         ['yeni_satici', 'Yeni satıcıdan geç verim alınması']].map(function (o) { return radio('q1', o[0], o[1]); }).join('') + '</div>';
    }, ok: function () { return !!A.q1; } },

    { id: 'q2', render: function () {
      var n = (A.q2 || []).length;
      return '<h2>Ekibinizde en çok gelişmesi gereken üç yetkinlik hangisi?</h2><p class="hint">Üç seçim.</p><p class="count" id="q2c" aria-live="polite">' + n + ' / 3 seçildi</p><div class="opts">' +
        COMP.map(function (c) { return radio('q2', c[0], c[1], c[2], 'checkbox'); }).join('') + '</div>';
    }, after: lockQ2, ok: function () { return (A.q2 || []).length === 3; } },

    { id: 'q3', render: function () {
      var groups = (A.q2 || []).map(function (k, i) {
        return '<div class="group"><h3>' + esc(compName[k]) + '</h3><div class="opts">' + BARRIERS.map(function (b) {
          var on = A.q3[k] === b[0];
          return '<label class="opt"><input type="radio" name="q3_' + i + '" data-comp="' + k + '" value="' + b[0] + '"' + (on ? ' checked' : '') + '><span class="mk"></span><span><b>' + esc(b[1]) + '</b></span></label>';
        }).join('') + '</div></div>';
      }).join('');
      return '<h2>Seçtiğiniz her yetkinlikte asıl sorun hangisi?</h2><p class="hint">Her yetkinlik için tek seçim.</p>' + groups;
    }, ok: function () { return (A.q2 || []).every(function (k) { return A.q3[k]; }); } },

    { id: 'q3b', render: function () {
      var rows = [['yetkinlik', 'Satıcıların bilgi ve becerisi', 'Eğitim ve pratikle çözülür'], ['kocluk', 'Yöneticilerin koçluk ve takibi', ''], ['sistem', 'Sistem', 'Süreç, hedef, prim, CRM']];
      return '<h2>Performans açığının kaynağı</h2><p class="hint">Satış performansınızda gelmesi gereken yerde olmayan kısmı 100 puan sayın. Bu 100 puanı nedenlerine dağıtın.</p><div class="pts">' +
        rows.map(function (r) {
          return '<div class="pt"><label for="p_' + r[0] + '">' + esc(r[1]) + (r[2] ? '<small>' + esc(r[2]) + '</small>' : '') + '</label><input id="p_' + r[0] + '" data-pt="' + r[0] + '" inputmode="numeric" autocomplete="off" maxlength="3" value="' + A.q3b[r[0]] + '" placeholder="0"></div>';
        }).join('') + '<div class="total" id="tot"><span>Toplam</span><output id="totv" aria-live="polite">0 / 100</output></div></div>';
    }, after: sumPts, ok: function () { return ptsTotal() === 100; } },

    { id: 'q4', render: function () {
      return '<h2>İyi satıcıyı ortalama satıcıdan en çok hangi yetkinlik ayırıyor?</h2><p class="hint">Tek seçim.</p><div class="opts">' +
        COMP.map(function (c) { return radio('q4', c[0], c[1], c[2]); }).join('') + '</div>';
    }, ok: function () { return !!A.q4; } },

    { id: 'q5', render: function () {
      var L = [['kavramsal', 'Kavramsal farkındalık', 'Satış kavramlarını bilir ama canlı görüşmede hangi yöntemi ne zaman kullanacağına karar veremez; hazır senaryoya dayanır.'],
        ['yonlendirilmis', 'Yönlendirilmiş uygulama', 'Tanıdık durumlarda öğrendiğini uygular; müşteri beklenmedik bir cevap verince kalıba döner ya da destek ister.'],
        ['bagimsiz', 'Bağımsız muhakeme', 'Neden o yolu seçtiğini açıklar; müşterinin söylediğiyle yaptığını ayırır, standart dışı durumda da çözümleyerek ilerler.'],
        ['stratejik', 'Stratejik satış tasarımı', 'Fırsatı bir müşteri karar sistemi olarak ele alır; paydaşları ve hareketsizlik riskini birlikte yönetir.'],
        ['uretme', 'Yetkinlik üretme', 'Deneyiminden başkalarının kullanabileceği yöntemler çıkarır ve diğer satıcıların muhakemesini geliştirir.']];
      return '<h2>Satıcılarınız hangi düzeyde?</h2><p class="hint">Her düzey için ekibinizden kabaca kaç kişinin ona uyduğunu seçin.</p>' +
        L.map(function (l) { return '<div class="group"><h3>' + esc(l[1]) + '</h3><p>' + esc(l[2]) + '</p>' + seg('q5_' + l[0], l[0], COUNTS, A.q5[l[0]]) + '</div>'; }).join('');
    }, ok: function () { return ['kavramsal', 'yonlendirilmis', 'bagimsiz', 'stratejik', 'uretme'].every(function (k) { return A.q5[k]; }); } },

    { id: 'q6', render: function () {
      return '<h2>Ekibinizin aldığı son satış eğitiminden sonra sahada ne değişti?</h2><p class="hint">Tek seçim.</p><div class="opts">' +
        [['kalici', 'Kalıcı bir değişim oldu'], ['geri_dondu', 'İlk haftalarda değişti, sonra eskiye döndü'], ['degisim_yok', 'Belirgin bir değişim görmedim'],
         ['takip_yok', 'Değişimi takip etmedik'], ['egitim_yok', 'Son iki yılda satış eğitimi almadık']].map(function (o) { return radio('q6', o[0], o[1]); }).join('') + '</div>';
    }, ok: function () { return !!A.q6; } },

    { id: 'q7', render: function () {
      return '<h2>Satış ekibini yeni devralan bir yöneticiye tek bir tavsiye verseniz ne derdiniz?</h2><p class="hint">İsteğe bağlı. En iyi tavsiyeler raporun "Sahadan tavsiyeler" bölümüne girer; adınızla yayımlanması için sonda ayrıca izin istenir.</p>' +
        '<label for="q7" class="hint" hidden>Tavsiyeniz</label><textarea id="q7" maxlength="1500" placeholder="Tavsiyeniz">' + esc(A.q7 || '') + '</textarea>';
    }, ok: function () { return true; } },

    { id: 'q8', render: function () {
      return '<h2>Satış ekibinizi bugün en iyi hangi tanım anlatıyor?</h2><p class="hint">Tek seçim.</p><div class="opts">' +
        [['kisiye_bagimli', 'Kişiye bağımlı', 'Sonuçlar satıcının kişisel bilgisine, ilişkilerine ve çabasına dayanır; aynı durumda satıcılar çok farklı kararlar verir.'],
         ['yonlendirilmis', 'Yönlendirilmiş', 'Süreç ve şablonlar tanımlıdır, ama doğru davranış hâlâ yöneticinin kontrolüyle uygulanır.'],
         ['sistemsel', 'Sistemsel tutarlılık', 'Satıcılar fırsatları ortak kanıtlarla değerlendirir ve yönetici yönlendirmesi olmadan tutarlı kararlar verir.'],
         ['ongorucu', 'Öngörücü yönetim', 'Performans sapmaları erken sinyallerden fark edilir; koçluk tekrarlayan örüntülere göre planlanır.'],
         ['stratejik', 'Stratejik kaldıraç', 'Ekip sahadan ürettiği kanıtla stratejiye katkı sağlar; sistem baskı altında da doğru davranışı korur.']]
          .map(function (o) { return radio('q8', o[0], o[1], o[2]); }).join('') + '</div>';
    }, ok: function () { return !!A.q8; } },

    { id: 'q9', render: function () {
      function sel(id, label, opts) {
        return '<div class="field"><label for="' + id + '">' + label + '</label><select id="' + id + '" data-sel="' + id + '"><option value="">Seçin</option>' +
          opts.map(function (o) { return '<option value="' + o[0] + '"' + (A[id] === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select></div>';
      }
      return '<h2>Sizi ve ekibinizi kısaca tanıyalım</h2><p class="hint">Bu bilgiler yalnızca sonuçları gruplamak için kullanılır.</p>' +
        sel('rol', 'Göreviniz', [['gm', 'Genel müdür ya da firma sahibi'], ['gmy', 'Satıştan sorumlu genel müdür yardımcısı'], ['direktor', 'Satış direktörü'], ['mudur', 'Satış müdürü'], ['bolge', 'Bölge ya da takım yöneticisi'], ['diger', 'Diğer']]) +
        sel('sektor', 'Sektör', [['uretim', 'Sanayi üretimi (makine, metal, kimya, plastik, yapı malzemesi)'], ['gida', 'Gıda, içecek ve tüketim ürünleri üretimi'], ['saglik', 'İlaç, medikal ve laboratuvar'], ['insaat', 'İnşaat, proje ve taahhüt'], ['enerji', 'Enerji'], ['dagitim', 'Endüstriyel dağıtım ve ithalat'], ['lojistik', 'Lojistik ve taşımacılık'], ['hizmet', 'B2B hizmet'], ['teknoloji', 'Yazılım ve BT'], ['diger', 'Diğer']]) +
        sel('ekip', 'Satıcı sayısı', [['1-4', '1–4'], ['5-9', '5–9'], ['10-24', '10–24'], ['25-49', '25–49'], ['50+', '50 ve üzeri']]);
    }, next: 'Cevaplarımı gönder', ok: function () { return A.rol && A.sektor && A.ekip; }, submit: sendResponse },

    { id: 'close', render: function () {
      var advice = (A.q7 || '').trim();
      return '<h2>Teşekkür ederiz</h2><p>Cevaplarınız kaydedildi. Aşağıdakiler isteğe bağlıdır ve cevaplarınızdan ayrı saklanır.</p>' +
        '<div class="opts">' +
        '<label class="opt"><input type="checkbox" id="c_report"' + (A.c_report ? ' checked' : '') + '><span class="mk"></span><span><b>Raporu bana gönderin</b></span></label>' +
        '<label class="opt"><input type="checkbox" id="c_credit"' + (A.c_credit ? ' checked' : '') + '><span class="mk"></span><span><b>Adım ve görevim raporda katkı verenler arasında yer alsın</b></span></label>' +
        (advice ? '<label class="opt"><input type="checkbox" id="c_quote"' + (A.c_quote ? ' checked' : '') + '><span class="mk"></span><span><b>Satış ekibini yeni devralan bir yöneticiye verdiğim tavsiye adımla birlikte raporda yayımlanabilir</b></span></label>' : '') +
        '</div><div id="cf" hidden><p class="sub">İletişim bilgileriniz</p>' +
        '<div class="field" id="f_email"><label for="c_email">E-posta</label><input id="c_email" type="email" autocomplete="email" maxlength="254" value="' + esc(A.c_email || '') + '"></div>' +
        '<div id="f_name"><div class="field"><label for="c_name">Ad soyad</label><input id="c_name" autocomplete="name" maxlength="120" value="' + esc(A.c_name || '') + '"></div>' +
        '<div class="field"><label for="c_title">Görev</label><input id="c_title" autocomplete="organization-title" maxlength="120" value="' + esc(A.c_title || '') + '"></div>' +
        '<div class="field"><label for="c_company">Firma</label><input id="c_company" autocomplete="organization" maxlength="160" value="' + esc(A.c_company || '') + '"></div></div></div>' +
        '<p class="note">Bu bilgiler yalnızca raporu göndermek ve izin verdiyseniz adınızı raporda anmak için kullanılır; ayrıntılar <a href="/gizlilik/">Gizlilik ve KVKK Aydınlatma Metni</a>\'nde.</p>';
    }, after: contactFields, next: 'Bitir', back: false, ok: contactOk, submit: sendContact },

    { id: 'done', render: function () {
      return '<div class="done"><div class="ok" aria-hidden="true">✓</div><h2>Katkınız için teşekkür ederiz</h2><p>Rapor hazır olduğunda katılımcılarla paylaşılacak.</p><p><a href="/">Sinera Sales Lab Academy</a></p></div>';
    }, next: false, back: false }
  ];

  var cur = 0;
  var QN = { q1: 1, q2: 2, q3: 3, q3b: 3, q4: 4, q5: 5, q6: 6, q7: 7, q8: 8, q9: 9 };

  function show(i, focus) {
    cur = i;
    var s = STEPS[i], n = QN[s.id];
    var pct = n ? Math.round(n / 9 * 100) : 100;
    var bar = n ? '<div class="pbar"><div class="pbar-top"><span>Soru ' + n + ' / 9</span><span>%' + pct + '</span></div>' +
      '<div class="pbar-track" role="progressbar" aria-label="İlerleme" aria-valuemin="0" aria-valuemax="9" aria-valuenow="' + n + '"><i style="width:' + pct + '%"></i></div></div>' : '';
    var nav = s.next === false ? '' : '<div class="nav">' + (i > 0 && s.back !== false ? '<button type="button" class="back" id="back">← Geri</button>' : '<span></span>') +
      '<button type="submit" class="btn" id="next">' + (s.next || 'Devam') + '</button></div>';
    f.innerHTML = bar + s.render() + '<p class="err" id="err" role="alert" hidden></p>' + nav;
    if (s.after) s.after();
    update();
    var b = document.getElementById('back');
    if (b) b.onclick = function () { show(cur - 1, true); };
    window.scrollTo(0, 0);
    if (focus) { var h = f.querySelector('h1,h2'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } }
  }
  function update() {
    var s = STEPS[cur], btn = document.getElementById('next');
    if (btn && s.ok) btn.disabled = !s.ok();
  }
  function err(t) { var e = document.getElementById('err'); e.hidden = !t; e.textContent = t || ''; }

  function lockQ2() {
    var picked = A.q2 || [];
    f.querySelectorAll('input[name=q2]').forEach(function (x) { x.disabled = picked.length >= 3 && !x.checked; });
    var c = document.getElementById('q2c'); if (c) c.textContent = picked.length + ' / 3 seçildi';
  }
  function ptsTotal() { return ['yetkinlik', 'kocluk', 'sistem'].reduce(function (a, k) { return a + (parseInt(A.q3b[k], 10) || 0); }, 0); }
  function sumPts() {
    var t = ptsTotal(), o = document.getElementById('totv'); if (!o) return;
    o.textContent = t + ' / 100';
    document.getElementById('tot').className = 'total' + (t === 100 ? ' ok' : '');
  }
  function contactFields() {
    var r = A.c_report, c = A.c_credit || A.c_quote;
    document.getElementById('cf').hidden = !(r || c);
    document.getElementById('f_email').hidden = !r;
    document.getElementById('f_name').hidden = !c;
    var b = document.getElementById('next'); if (b) b.textContent = (r || c) ? 'Gönder ve bitir' : 'Bitir';
  }
  function validEmail(e) { return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e); }
  function contactOk() {
    if (A.c_report && !validEmail((A.c_email || '').trim())) return false;
    if ((A.c_credit || A.c_quote) && !(A.c_name || '').trim()) return false;
    return true;
  }

  f.addEventListener('change', onInput);
  f.addEventListener('input', onInput);
  function onInput(e) {
    var x = e.target;
    if (x.name === 'q2') {
      var set = A.q2 || [];
      if (x.checked && set.indexOf(x.value) < 0) set.push(x.value);
      if (!x.checked) set = set.filter(function (v) { return v !== x.value; });
      A.q2 = set;
      Object.keys(A.q3).forEach(function (k) { if (set.indexOf(k) < 0) delete A.q3[k]; });
      lockQ2();
    } else if (x.dataset.comp) A.q3[x.dataset.comp] = x.value;
    else if (x.dataset.pt) { x.value = x.value.replace(/\D/g, '').slice(0, 3); A.q3b[x.dataset.pt] = x.value; sumPts(); }
    else if (x.dataset.key) A.q5[x.dataset.key] = x.value;
    else if (x.dataset.sel) A[x.dataset.sel] = x.value;
    else if (x.id === 'q7') A.q7 = x.value;
    else if (x.id && x.id.indexOf('c_') === 0) { A[x.id] = x.type === 'checkbox' ? x.checked : x.value; if (x.type === 'checkbox') contactFields(); }
    else if (x.type === 'radio') A[x.name] = x.value;
    err('');
    update();
  }

  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var s = STEPS[cur];
    if (s.ok && !s.ok()) return;
    if (!s.submit) return show(cur + 1, true);
    var btn = document.getElementById('next'), label = btn.textContent;
    btn.disabled = true; btn.textContent = 'Gönderiliyor…';
    s.submit().then(function () { show(cur + 1, true); }, function () {
      btn.disabled = false; btn.textContent = label;
      err('Gönderilemedi. Bağlantınızı kontrol edip tekrar deneyin; sorun sürerse iletisim@sinerasaleslab.academy adresine yazabilirsiniz.');
    });
  });

  function post(table, body) {
    return fetch(SB + table + '/', {
      method: 'POST',
      headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify(body)
    }).then(function (r) { if (!r.ok) throw new Error(r.status); });
  }
  function sendResponse() {
    if (sentResponse) return Promise.resolve();
    var answers = {
      q1_sorun: A.q1, q2_yetkinlikler: A.q2, q3_engel: A.q3,
      q3_puan: { yetkinlik: +A.q3b.yetkinlik || 0, kocluk: +A.q3b.kocluk || 0, sistem: +A.q3b.sistem || 0 },
      q4_ayirt_eden: A.q4, q5_duzeyler: A.q5, q6_egitim_etkisi: A.q6,
      q7_tavsiye: (A.q7 || '').trim().slice(0, 1500) || null, q8_olgunluk: A.q8,
      q9: { rol: A.rol, sektor: A.sektor, satici_sayisi: A.ekip }, v: 1
    };
    return post('survey_responses', { answers: answers, duration_s: Math.round((Date.now() - started) / 1000) })
      .then(function () { sentResponse = true; });
  }
  function sendContact() {
    var r = !!A.c_report, c = !!A.c_credit, q = !!(A.c_quote && (A.q7 || '').trim());
    if (!r && !c && !q) return Promise.resolve();
    var named = c || q;
    return post('survey_contacts', {
      email: r ? A.c_email.trim() : null, wants_report: r, credit: c, quote_ok: q,
      full_name: named ? A.c_name.trim() : null,
      job_title: named ? (A.c_title || '').trim() || null : null,
      company: named ? (A.c_company || '').trim() || null : null,
      advice: q ? A.q7.trim().slice(0, 2000) : null
    });
  }

  window.addEventListener('beforeunload', function (e) { if (cur > 0 && !sentResponse) { e.preventDefault(); e.returnValue = ''; } });
  show(0);
})();
