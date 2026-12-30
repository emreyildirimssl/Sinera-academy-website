/* Sinera Koç örnek yazışması: tamamı önceden yazılmış metindir, sunucuya bir şey göndermez. */
(function () {
  'use strict';
  var HAZIR = 'Bugün hazır', YOLDA = 'İlk firmalarla tamamlanıyor';

  // s: koç, g: Gizem, alinti: koçun önerdiği mesaj, saat: gün içi ayraç,
  // görev ekranı: durum (görev metni), m: yapay zekâ müşterisi, t: Gizem'in müşteriye yazdığı, olay, ozet
  // Bir mesaja eklenen alanlar: anlat (yazışmanın üstündeki anlatım), d (dosyaya yazılan kayıt [tür, metin]),
  // seri / ekip / tas / kilavuz (yalnız dosyada görünür), eureka (koçun gözleri)
  var DURAKLAR = [
    { gun: 1, ad: 'Tanışma', adim: [
      { s: 'Merhaba Gizem, ben Sinera, yapay zekâ koçunum. Görüşmeye hazırlanırken, görüşmeden çıkınca ya da bir mesaj yazarken bana yazabilirsin. İki hafta içinde üç kısa görevle nerede olduğuna da bakacağız.' },
      { s: 'Baştan bil: görev sonuçlarını ve eğitimleri bitirip bitirmediğini Tolga Bey de görür. Benimle yazıştıklarını görmez.' },
      { s: 'Bu hafta seni en çok uğraştıran müşteri işi hangisi?' },
      { g: 'Bir makarna fabrikasına altı paketleme hattı için yıllık parça ve servis teklifi verdim. İki haftadır ses yok.', d: ['Takip edilen iş', 'Makarna fabrikası, altı paketleme hattının yıllık parça ve servis teklifi. İki haftadır ses yok.'] }
    ] },
    { gun: 2, ad: 'Gerçek iş', hazir: 1, adim: [
      { s: 'Fabrikaya bugün yazacaksan mesajı birlikte çıkaralım. Son konuşmada bakım müdürü sana ne demişti?' },
      { g: '“Geçen ay hatlardan biri iki kez durdu ama hallettik, siz fiyatı gönderin” dedi. Ben de gönderdim.' },
      { s: '“Teklifimizi inceleyebildiniz mi?” diye sorma, ona cevap vermek kolay değil. Şunu gönderebilirsin:', alinti: '[Ad] [Bey/Hanım], merhaba. Geçen ay hatlardan birinin iki kez durduğunu söylemiştiniz. Gönderdiğim teklifin buna yetip yetmediğinden emin değilim. Yanınıza uğrayıp yirmi dakika konuşabilir miyiz?' },
      { g: 'Gönderdim. Yarım saat sonra döndü, iki hafta sonra salı 10.00’a randevu verdi.', d: ['Sonuç', 'Müdür yarım saatte döndü. Randevu iki hafta sonra salı 10.00.'] }
    ] },
    { gun: 3, ad: 'İlk görev', hazir: 1, adim: [
      { durum: 'Barkod yazıcısı kiralayan bir firmada satıcısınız. Bir kargo deposunun müdürü Volkan Bey sizi aradı, fiyat istiyor. Kira, yazıcı başına ayda 1.500 lira, bakım dahil. Depo hakkında başka bir şey bilmiyorsunuz.', kim: 'Volkan Bey’i yapay zekâ canlandırıyor. Sorulmayan bilgiyi kendiliğinden vermiyor. Süre 25 dakika.', anlat: 'Gizem ilk görevini çözüyor. Bu bir ölçüm, karşısındaki müşteri gerçek değil.' },
      { m: 'Merhaba. Dört barkod yazıcısı için kira fiyatı istiyorum.', ad: 'Volkan Bey' },
      { t: 'Merhaba Volkan Bey. Şu anki yazıcılarınız kaç yıllık?' },
      { m: 'Beş yıllık. Geçen perşembe ikisi sabahtan öğlene kadar durdu ama hallettik. Siz fiyatı söyleyin.', ad: 'Volkan Bey' },
      { g: 'Müşteri fiyat soruyor, bir ipucu versene.', anlat: 'Gizem görevin ortasında koçtan yardım istiyor.' },
      { s: 'Görev bitene kadar yardım etmiyorum, yoksa sonuç senin olmaz. Bitince buradayım.' },
      { t: 'Geçmiş olsun. Dört yazıcının kirası ayda 6.000 lira, bakım dahil.', anlat: 'Gizem göreve dönüyor.' },
      { olay: 'Volkan Bey’i sevkiyattan arıyorlar. Beş dakikası kaldı.' },
      { m: 'Beş dakikam var. Bilmem gereken başka bir şey var mı?', ad: 'Volkan Bey' },
      { t: 'Bir haftada teslim ederiz. Teklifi bugün e-postayla gönderiyorum.' },
      { m: 'Tamam, bakarım.', ad: 'Volkan Bey' },
      { ozet: 'Volkan Bey yazıcılarını neden değiştiriyor?', yanit: 'Yazıcılar eskimiş, fiyat karşılaştırıyor.', anlat: 'Görev bitti. Gizem sonucu, üç görevi de tamamlayınca koçla konuşacak.' }
    ] },
    { gun: 11, ad: 'Sonuç konuşması', adim: [
      { s: 'Üç görevi de bitirdin. Bakmadan önce sorayım: sence hangisi iyi gitti, hangisinde zorlandın?' },
      { g: 'İhtiyaç analizi iyiydi. Müzakerede zorlandım.' },
      { s: 'Tersi çıktı. Müzakerede bir şey vermeden önce hep karşılığını istedin. İhtiyaç analizinde ise müşteri sana bir aksama söyledi, sen “geçmiş olsun” deyip fiyata geçtin.', d: ['Güçlü yanı', 'Müzakerede bir şey vermeden önce karşılığını istiyor.'] },
      { tablo: [['Müşteri bir aksama anlattı', '“Geçmiş olsun” dedi, fiyatı söyledi.'], ['Müşterinin beş dakikası kaldı', 'Soru sormadı, teslim süresini anlattı.'], ['Müşterinin ihtiyacını yazdı', 'Nedeni sormamıştı, tahmin etti.']], bas: ['İlk görevde bakılan anlar', 'Gizem ne yaptı?'], alt: 'Sonuç, Gizem’in her cümlesinden değil, bu anlardaki kararlarından çıkar.' },
      { g: 'Çözmüşler diye uzatmadım.' },
      { s: 'Fabrikanın bakım müdürü de “hallettik” demişti. Hat durduğunda orada ne olduğunu biliyor musun?' },
      { g: 'Hayır. Sormadım.' },
      { s: 'İlk konumuz bu olsun.', d: ['Üzerinde çalıştığı konu', 'İhtiyaç analizi: aksamayı duyunca sonucunu sormak.'] }
    ] },
    { gun: 12, ad: '15 dakikalık ders', adim: [
      { s: 'İş ayakkabısı sattığını düşün. Müşteri “geçen sefer numaralar karıştı ama hallettik” dedi. Ne sorarsın?' },
      { g: 'Hangi güvenlik sınıfını istediklerini.' },
      { s: 'Onu rakibin de soracak. Başka bir satıcı “O gün ne yaptınız?” demiş. Müşteri anlatmış: kırk kişi ilk hafta eski ayakkabısıyla çalışmış. O satıcı artık yalnızca fiyat konuşmuyor. Sen bakım müdürüne ne sorardın?' },
      { g: '“Duruş sizi nasıl etkiledi?”' },
      { s: 'Ona “biraz üretim kaybettik” der geçer. Yaşadığı günü sor.' },
      { g: '“Hat iki kez durdu demiştiniz. O gün ne yaptınız?”' },
      { s: 'Tamam, salı günü fiyattan önce bunu sor.', d: ['Verdiği söz', 'Salı günü fiyattan önce “O gün ne yaptınız?” diye soracak.'] }
    ] },
    { gun: 15, ad: 'Tolga Bey’e pazartesi notu', adim: [
      { mektup: ['Tolga Bey, günaydın. 25 satıcınızın 22’si üç görevini bitirdi, kalan üçü bu hafta tamamlıyor. Ekibin en çok gelişebileceği konu Fırsat Değerlendirme: 22 satıcının 14’ü bu konuda Gelişen düzeyinde.', 'Bu hafta sizden bir ricam var: fırsat toplantısında konuştuğunuz her fırsat için “Son iki haftada müşteri ne yaptı?” diye sorun. “İki kez aradım” diyen satıcı kendi yaptığını anlatıyordur, müşterinin attığı adımı değil. Bu soruyu sizden duyarlarsa daha çabuk alışırlar.', 'Sinera'], anlat: 'Bu notu satış müdürü Tolga Bey alıyor. Gizem’in koçla yazıştıkları notta yok.' }
    ] },
    { gun: 16, ad: 'Sahada', hazir: 1, adim: [
      { saat: '08.30' },
      { s: '10.00’da fabrikadasın. Müdür hemen fiyatı açabilir. Önce hazırladığın soruyu sor: “O gün ne yaptınız?”' },
      { saat: '17.30' },
      { s: 'Nasıl geçti? Ne sordun, ne cevap aldın?' },
      { g: 'Sordum. Bir valf bozulmuş, yedeği yokmuş. Parça altı saatte gelmiş, hat o kadar durmuş. Bir market zincirinin siparişi geç çıkmış, market fabrikaya uyarı yazısı göndermiş.', d: ['Denedi', 'Müdüre o günü sordu. Hat altı saat durmuş, market zinciri uyarı yazısı göndermiş.'] },
      { s: 'Müdür fiyattan çok, bir daha olursa markete ne diyeceğini düşünüyor olabilir. Teklifinde parçayı kaç saatte getirdiğiniz yazıyor mu?' },
      { g: 'Yazmıyor.' },
      { s: 'O zaman teklifi değiştirelim. İlk sayfada müdürün anlattığı gün dursun, altında sizin parçayı kaç saatte getirdiğiniz. Tutamayacağınız bir süre yazmayalım, servis ekibine bugün sorabilir misin?' },
      { g: 'Sorarım.', d: ['Verdiği söz', 'Parçanın kaç saatte gittiğini servis ekibine soracak.'] },
      { s: 'Bu hafta sahada bir adım attın, üzerine de konuştuk.', seri: '1 hafta' }
    ] },
    { gun: 26, ad: 'İlk konu kapanıyor', adim: [
      { s: 'İlk derste ayakkabı müşterisine güvenlik sınıfını sormuştun. Dün süt fabrikasının müdürüne “Dolum hattı durduğu gece vardiya ne yaptı?” diye sorduğunu yazdın. Ne değişti?', d: ['Denedi', 'Süt fabrikasının müdürüne o geceyi, hatırlatma olmadan sordu.'] },
      { g: '“Hallettik” deyince konu kapandı sanıyordum. Şimdi orada duruyorum.' },
      { s: 'Bu kez ben hatırlatmadan sordun. Artık görüşme sabahları bunu yazmayacağım.', seri: '2 hafta', tas: 'İlk kez kendiliğinden aksamanın sonucunu sordun.', eureka: 1, kilavuz: '“Hallettik” diyen müşteriye ne sorulur', anlat: 'Gizem ilk konusunu kapattı. Kendi satış taktikleri kılavuzuna yeni bir sayfa eklendi.' }
    ] },
    { gun: 43, ad: 'Bekleyen teklif', adim: [
      { s: 'Makarna fabrikasının yeni teklifi üç haftadır bekliyor. Bu üç haftada müşteri ne yaptı?' },
      { g: 'İki kez aradım, bir de referans listesi gönderdim.' },
      { s: 'Bunları sen yaptın. Müdür ne yaptı?' },
      { g: '“Yönetim kuruluna soracağım” dedi. Başka bir şey yok.' },
      { s: 'İki yolun var. Kurulun tarihini isteyebilirsin, bu kolay ama müdür kurulda yalnız kalır. Ya da kurula girecek tek sayfayı onunla birlikte hazırlarsın. Ben ikincisine yakınım. Sen?' },
      { g: 'İkincisi. Marketin yazısını da koyarım.', d: ['Verdiği söz', 'Kurula girecek tek sayfayı müdürle birlikte hazırlayacak.'] },
      { s: 'Önce müdüre sor. Kurulun o yazıyı görmesini istemeyebilir.', seri: '4 hafta', ekip: 'Ekipten 21 satıcı bu hafta sahada denedi, hedef 20’ydi.' }
    ] },
    { gun: 57, ad: 'Yoğun hafta', adim: [
      { saat: '08.30', anlat: 'Gizem yoğun bir hafta geçirdi, koçla hiç konuşmadı. Bu sabah koç ona yazıyor.' },
      { s: 'Geçen hafta hiç konuşmadık. Makarna fabrikasının kurul sayfası yarım kalmıştı. Ne oldu?', seri: 'Yeniden başlayacak' },
      { g: 'Üç teklif, bir fuar derken koptum. Ama sayfayı müdürle bitirdik, kurul perşembe toplanıyor.', d: ['Sonuç', 'Kurul sayfası müdürle bitti. Kurul perşembe toplanıyor.'] },
      { s: 'Zor kısmını yapmışsın. Marketin yazısı için ne dedi?' },
      { g: '“Onu koymayalım” dedi. İyi ki sormuşum.' },
      { s: 'Perşembeye kadar tek işin kalsın: müdür kurulda en çok hangi sorudan çekiniyor, onu öğren.' },
      { g: 'Bugün ararım.', d: ['Verdiği söz', 'Müdürün kurulda en çok hangi sorudan çekindiğini öğrenecek.'] }
    ] },
    { gun: 61, ad: 'Son pazarlık', adim: [
      { g: 'Kurul onayladı ama yüzde 10 indirim istiyorlar. Yarın cevap vereceğim.', seri: '1 hafta' },
      { s: 'İndirimin rakamına Tolga Bey’le siz karar verirsiniz. Pazarlıkta iyisin, karşılığında ne isteyeceksin?' },
      { g: 'İki yıllık sözleşme.' },
      { s: 'İyi bir karşılık, ama fiyat iki yıl sabit kalırsa parça zammı size kalır. Süreyi isterken yıllık fiyat güncellemesini de sözleşmeye yazdır.' },
      { saat: 'Ertesi gün' },
      { g: 'İki yılı kabul etmediler. Bir yıl, yüzde 4 indirimle imzaladık.', d: ['Sonuç', 'Makarna fabrikasıyla bir yıllık sözleşme imzalandı, yüzde 4 indirimle.'] }
    ] },
    { gun: 90, ad: 'Yeniden ölçüm', adim: [
      { durum: 'Mağazalara yedek internet hattı kuran bir firmada satıcısınız. Üç marketi olan Aylin Hanım sizi aradı, fiyat istiyor. Marketler hakkında başka bir şey bilmiyorsunuz.', kim: 'Aylin Hanım’ı yapay zekâ canlandırıyor.', anlat: 'Gizem, ilk görevine benzeyen yeni bir görev çözüyor.' },
      { m: 'Geçen cumartesi internet kesildi ama hallettik. Üç market için yedek hat kaça olur?', ad: 'Aylin Hanım' },
      { t: 'Fiyatı söyleyeceğim. Önce şunu sorayım: cumartesi internet kesilince kasalarda ne yaptınız?' },
      { m: 'Kart geçmedi, akşama kadar nakit çalıştık. Sepetini bırakıp giden çok oldu.', ad: 'Aylin Hanım' },
      { t: 'Yani sizin için asıl konu, cumartesi günü kasaların durmaması. Doğru mu anladım?' },
      { m: 'Doğru. Ortağımla konuşup size döneceğim.', ad: 'Aylin Hanım' },
      { t: 'Tamam, haberinizi bekliyorum.' },
      { anlat: 'Görev bitti. Koç, ilk ölçümle bugünü karşılaştırıyor.', s: 'İlk görevinle bugünküleri yan yana koydum. İhtiyaç analizinde ilk seferinde aksamayı duyup fiyata geçmiştin. Bugün o günü sordun, cevabı da müşteriye özetledin.' },
      { tablo: [['İhtiyaç Analizi', 'Gelişen', 'Yetkin'], ['Fırsat Değerlendirme', 'Gelişen', 'Gelişen'], ['Müzakere', 'Yetkin', 'Yetkin']], bas: ['Konu', 'İlk ölçüm', '90. gün'], duzey: 1 },
      { s: 'Fırsat değerlendirmede yerin aynı. Müşterinin adımını soruyorsun, ama hangi tarihe kadar atacağını sormuyorsun. Sonraki dönemin ilk konusu bu olsun mu?' },
      { g: 'Olsun. İki teklifim tam bu yüzden bekliyor.', d: ['Üzerinde çalıştığı konu', 'Fırsat değerlendirme: müşterinin adımını hangi tarihe kadar atacağını sormak.'], seri: '5 hafta', tas: 'İhtiyaç Analizi’nde Yetkin düzeye çıktın.', anlat: 'Gizem’in 90 günü burada bitiyor. İhtiyaç analizinde Yetkin düzeye çıktı, sıradaki konusu fırsat değerlendirme.' }
    ] }
  ];

  var $ = function (id) { return document.getElementById(id); };
  function el(ad, sinif, metin) {
    var e = document.createElement(ad);
    if (sinif) e.className = sinif;
    if (metin != null) e.textContent = metin;
    return e;
  }
  function etiket(hazir) { return el('span', 'etiket' + (hazir ? ' hazir' : ''), hazir ? HAZIR : YOLDA); }

  var akis = $('akis'), simge = $('simge'), duraklar = $('duraklar'), cizelge = $('cizelge');
  var durak = 0, adim = 0, oynuyor = false, bitti = false, hiz = 1, sayac = null, bekleyen = null;

  // Sabit çizim, kullanıcı verisi içermez.
  simge.innerHTML = '<svg aria-hidden="true" viewBox="208 258 618 618" width="34" height="34"><path d="M 717 336 L 380 336 A 122 122 0 0 0 380 580 L 655 580 A 113 113 0 0 1 655 806 L 272 806" fill="none" stroke="#3E3836" stroke-width="96"/><g class="goz"><rect x="520" y="420" width="34" height="70" rx="8" fill="#3E3836"/><rect x="600" y="420" width="34" height="70" rx="8" fill="#3E3836"/><rect x="534" y="430" width="16" height="22" rx="4" fill="#fff"/><rect x="614" y="430" width="16" height="22" rx="4" fill="#fff"/></g><g class="dolar" fill="#E3000E" font-family="Manrope,sans-serif" font-size="150" font-weight="700" text-anchor="middle"><text x="520" y="508">$</text><text x="632" y="508">$</text></g><rect class="agiz" x="582" y="648" width="88" height="88" fill="#E3000E"/></svg>';

  DURAKLAR.forEach(function (d, i) {
    var li = el('li'), b = el('button');
    b.type = 'button';
    b.append(el('b', '', d.gun), el('span', '', d.ad));
    b.setAttribute('aria-label', d.gun + '. gün: ' + d.ad);
    b.addEventListener('click', function () { git(i); oynat(true); });
    li.append(b);
    duraklar.append(li);
  });

  function gorevde(a) { return !!(a.durum || a.m || a.t || a.olay || a.ozet); }
  function ciz(a) {
    var e;
    if (a.durum) {
      e = el('div', 'durum');
      e.append(el('p', '', a.durum), el('p', 'kim', a.kim));
    } else if (a.m || a.t) {
      e = el('div', 'balon ' + (a.m ? 'musteri' : 'satici'));
      e.append(el('small', '', a.m ? a.ad + ' · yapay zekâ' : 'Gizem'), a.m || a.t);
    } else if (a.olay) {
      e = el('p', 'surpriz');
      e.append(el('b', '', 'Beklenmedik gelişme: '), a.olay);
    } else if (a.ozet) {
      e = el('div', 'durum');
      e.append(el('p', 'kim', 'Görevin son sorusu'), el('p', '', a.ozet), el('p', 'yanit', 'Gizem: ' + a.yanit));
    } else if (a.s || a.g) {
      e = el('div', 'balon ' + (a.s ? 'koc' : 'satici'));
      e.append(el('span', 'sr', a.s ? 'Sinera Koç: ' : 'Gizem: '), el('span', '', a.s || a.g));
      if (a.alinti) e.append(el('blockquote', '', a.alinti));
    } else if (a.saat) e = el('p', 'saat', a.saat);
    else if (a.mektup) {
      e = el('div', 'mektup');
      a.mektup.forEach(function (p) { e.append(el('p', '', p)); });
    } else if (a.tablo) {
      e = el('div', 'tablo-k');
      var tb = el('table', 'tablo' + (a.duzey ? ' duzey' : ''));
      var bas = el('thead'), sat = el('tr'), govde = el('tbody');
      a.bas.forEach(function (t) { var h = el('th', '', t); h.scope = 'col'; sat.append(h); });
      bas.append(sat);
      a.tablo.forEach(function (r) {
        var tr = el('tr', a.duzey && r[1] !== r[2] ? 'artti' : '');
        r.forEach(function (h) { tr.append(el('td', '', h)); });
        govde.append(tr);
      });
      tb.append(bas, govde);
      e.append(tb);
      if (a.alt) e.append(el('p', '', a.alt));
    }
    return e;
  }

  function dosyaCiz(yeni) {
    var seri = 'Henüz başlamadı', ekip = '', is = '', guclu = '', konu = '', kayit = [], taslar = [], sayfalar = [];
    for (var i = 0; i <= durak; i++) {
      DURAKLAR[i].adim.slice(0, i < durak ? undefined : adim).forEach(function (a) {
        if (a.seri) seri = a.seri;
        if (a.ekip) ekip = a.ekip;
        else if (a.seri) ekip = '';
        if (a.tas) taslar.push([DURAKLAR[i].gun, a.tas]);
        if (a.kilavuz) sayfalar.push(a.kilavuz);
        if (!a.d) return;
        if (a.d[0] === 'Takip edilen iş') is = a.d[1];
        else if (a.d[0] === 'Güçlü yanı') guclu = a.d[1];
        else if (a.d[0] === 'Üzerinde çalıştığı konu') konu = a.d[1];
        else kayit.unshift([DURAKLAR[i].gun, a.d[0], a.d[1]]);
      });
    }
    var k = $('dosya'), s = el('div', 'seri');
    k.textContent = '';
    s.append(el('h3', '', 'Haftalık seri'), el('strong', '', seri));
    if (ekip) s.append(el('p', '', ekip));
    s.append(etiket(false));
    if (yeni && yeni.seri) s.classList.add('yeni');
    k.append(s);
    function bolum(ad, metin) {
      if (!metin) return;
      var p = el('p', yeni && yeni.d && yeni.d[1] === metin ? 'yeni' : '', metin);
      k.append(el('h3', '', ad), p);
    }
    function liste(ad, satirlar) {
      if (!satirlar.length) return;
      var ul = el('ul');
      satirlar.forEach(function (r) {
        var li = el('li', yeni && (r[1] === yeni.tas || r[1] === yeni.kilavuz || (yeni.d && r[1] === yeni.d[1])) ? 'yeni' : '');
        if (r[0]) li.append(el('small', '', r[0]));
        li.append(r[1]);
        ul.append(li);
      });
      k.append(el('h3', '', ad), ul);
    }
    bolum('Üzerinde çalıştığı konu', konu);
    liste('Kilometre taşları', taslar.map(function (t) { return [t[0] + '. gün', t[1]]; }));
    liste('Kendi satış taktikleri kılavuzu', sayfalar.map(function (t) { return ['', t]; }));
    liste('Kayıtlar', kayit.map(function (r) { return [r[0] + '. gün · ' + r[1], r[2]]; }));
    bolum('Güçlü yanı', guclu);
    bolum('Takip edilen iş', is);
    if (!is && !kayit.length && !konu) k.append(el('p', 'dosya-alt', 'Yazışma ilerledikçe dolacak.'));
  }

  function baslikCiz() {
    var d = DURAKLAR[durak];
    $('baslik').textContent = d.ad;
    $('gun').textContent = d.gun + '. gün';
    var e = $('etiket');
    e.className = 'etiket' + (d.hazir ? ' hazir' : '');
    e.textContent = d.hazir ? HAZIR : YOLDA;
    [].forEach.call(duraklar.querySelectorAll('button'), function (b, i) {
      b.classList.toggle('gecti', i < durak);
      if (i === durak) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    var li = duraklar.children[durak];
    cizelge.scrollLeft = li.offsetLeft - (cizelge.clientWidth - li.offsetWidth) / 2;
    yolCiz();
  }
  function yolCiz() {
    var oran = adim / DURAKLAR[durak].adim.length;
    duraklar.style.setProperty('--yol', Math.min(1, (durak + (durak < DURAKLAR.length - 1 ? oran * 0.7 : 0)) / (DURAKLAR.length - 1)));
  }

  function yaziyorSil() { if (bekleyen) { bekleyen.remove(); bekleyen = null; } simge.classList.remove('konusuyor'); }
  function ekle(e, gorev) {
    var altta = akis.scrollHeight - akis.scrollTop - akis.clientHeight < 60;
    // Görev mesajları ayrı bir ekranda, koçla yazışma onun dışında durur.
    var hedef = akis;
    if (gorev) {
      hedef = akis.lastElementChild;
      if (!hedef || !hedef.classList.contains('gorev')) {
        hedef = el('div', 'gorev');
        hedef.append(el('p', 'gorev-b', 'Görev ekranı'));
        akis.append(hedef);
      }
    }
    hedef.append(e);
    if (altta) akis.scrollTop = akis.scrollHeight;
  }

  // Yazışmanın dışında, olanı anlatan kısa satır. Gerekmeyen durakta hiç görünmez.
  function anlat(metin) {
    var e = $('anlatim');
    e.textContent = metin;
    e.hidden = !metin;
    akis.scrollTop = akis.scrollHeight;
  }

  function git(i) {
    clearTimeout(sayac);
    yaziyorSil();
    durak = i; adim = 0; bitti = false;
    akis.textContent = '';
    anlat('');
    simge.classList.remove('eureka');
    baslikCiz();
    dosyaCiz();
    goster();
  }

  // Sıradaki mesajı yazar; durak bittiyse sonrakine geçer. Yazacak bir şey kalmadıysa false döner.
  function goster() {
    yaziyorSil();
    var d = DURAKLAR[durak];
    if (adim >= d.adim.length) {
      if (durak === DURAKLAR.length - 1) return false;
      git(durak + 1);
      return true;
    }
    var a = d.adim[adim++];
    ekle(ciz(a), gorevde(a));
    simge.classList.toggle('eureka', !!a.eureka || (simge.classList.contains('eureka') && !a.s));
    if (a.d) ekle(el('p', 'dosyaya', 'Dosyaya yazıldı: ' + a.d[1]));
    if (a.d || a.seri || a.tas || a.kilavuz) dosyaCiz(a);
    if (a.anlat) anlat(a.anlat);
    yolCiz();
    if (durak === DURAKLAR.length - 1 && adim === d.adim.length) { bitti = true; oynat(false); }
    return true;
  }

  function uzunluk(a) {
    return (a.s || a.g || a.durum || a.m || a.t || a.olay || a.ozet || a.saat || '').length + (a.alinti || a.alt || a.kim || a.yanit || '').length + (a.mektup || []).join('').length + (a.tablo ? 110 : 0) + (a.anlat || '').length;
  }
  // Son gösterilen mesajın okunma süresi kadar bekler, sonra sıradakini yazar.
  function sirala() {
    clearTimeout(sayac);
    if (!oynuyor) return;
    var d = DURAKLAR[durak], son = d.adim[adim - 1], oku = 700 + uzunluk(son) * 38, sira = d.adim[adim];
    if (!sira) { sayac = setTimeout(ilerle, (oku + 1200) / hiz); return; }
    var yaz = sira.s || sira.g || sira.m || sira.t ? 900 : 0;
    sayac = setTimeout(function () {
      if (!yaz) { ilerle(); return; }
      bekleyen = el('div', 'yaziyor' + (sira.g || sira.t ? ' satici' : ''));
      bekleyen.setAttribute('aria-hidden', 'true');
      bekleyen.append(el('i'), el('i'), el('i'));
      ekle(bekleyen, gorevde(sira));
      simge.classList.toggle('konusuyor', !!sira.s);
      sayac = setTimeout(ilerle, yaz / hiz);
    }, oku / hiz);
  }
  function ilerle() { if (goster()) sirala(); }

  // Oynatıcı ekrana sığmıyorsa üst kenarına kaydırır.
  function gorunur() {
    var k = $('oynatici').getBoundingClientRect(), g = akis.getBoundingClientRect();
    if (k.top < 0 || g.bottom > innerHeight) $('oynatici').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  }

  function oynat(ac) {
    oynuyor = ac;
    clearTimeout(sayac);
    if (!ac) yaziyorSil();
    $('oynat-yazi').textContent = ac ? 'Duraklat' : bitti ? 'Baştan oynat' : 'Oynat';
    $('oynat-im').setAttribute('d', ac ? 'M6 4h4v16H6zM14 4h4v16h-4z' : 'M7 4l13 8-13 8z');
    $('ileri').disabled = bitti;
    if (ac) sirala();
  }

  $('oynat').addEventListener('click', function () {
    if (bitti) git(0);
    oynat(!oynuyor);
    if (oynuyor) gorunur();
  });
  $('ileri').addEventListener('click', function () { goster(); if (!bitti) oynat(oynuyor); });
  [].forEach.call(document.querySelectorAll('input[name=hiz]'), function (r) {
    if (r.checked) hiz = +r.value;
    r.addEventListener('change', function () { hiz = +r.value; if (oynuyor) { yaziyorSil(); sirala(); } });
  });
  document.addEventListener('visibilitychange', function () { if (document.hidden && oynuyor) oynat(false); });

  $('oynatici').hidden = false;
  git(0);
})();
