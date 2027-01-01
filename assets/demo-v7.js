/* Sinera Koç örnek yazışması: tamamı önceden yazılmış metindir. Sunucuya yalnız sayfa sonundaki form gönderilir. */
(function () {
  'use strict';
  var HAZIR = 'Bugün hazır', YOLDA = 'İlk firmalarla tamamlanıyor';

  // s: koç, g: Gizem, alinti: koçun önerdiği mesaj, saat: gün içi ayraç,
  // görev ekranı: durum (görev metni), m: yapay zekâ müşterisi, t: Gizem'in müşteriye yazdığı, olay, ozet
  // Bir mesaja eklenen alanlar: anlat (yazışmanın üstündeki anlatım), d (dosyaya yazılan kayıt [tür, metin]),
  // kart: koçun verdiği şablon, satir: [soru, cevap]
  // seri / ekip / tas / kilavuz (yalnız dosyada görünür), eureka (koçun gözleri)
  var DURAKLAR = [
    { gun: 1, ad: 'Tanışma', adim: [
      { s: 'Merhaba Gizem, ben Sinera, yapay zekâ koçunum. Görüşmeye hazırlanırken, görüşmeden çıkınca ya da bir mesaj yazarken bana yazabilirsin. İki hafta içinde üç kısa görevle nerede olduğuna da bakacağız.' },
      { s: 'Baştan bil: görev sonuçlarını ve eğitimleri bitirip bitirmediğini Tolga Bey de görür. Benimle yazıştıklarını görmez.' },
      { s: 'Bu hafta seni en çok uğraştıran müşteri işi hangisi?' },
      { g: 'Bir makarna fabrikasına altı paketleme hattı için yıllık parça ve servis teklifi verdim. İki haftadır ses yok.', d: ['Takip edilen iş', 'Makarna fabrikası, altı paketleme hattının yıllık parça ve servis teklifi. İki haftadır ses yok.'] }
    ] },
    { gun: 2, ad: 'Gerçek iş', adim: [
      { s: 'Dün makarna fabrikasından iki haftadır ses çıkmadığını yazmıştın. Bu teklife kim evet diyecek?', anlat: 'Koç hazır mesaj yazmıyor, önce teklifin neden beklediğini araştırıyor.' },
      { g: 'Bakım müdürü.' },
      { s: 'Son konuşmada sana ne dedi?' },
      { g: '“Bana uygun, yukarıya ileteceğim” dedi.' },
      { s: 'O zaman kararı veren o değil. Yukarıda kim var?' },
      { g: 'Bilmiyorum, sormadım.' },
      { s: 'Bugün onu ara ama teklifi sorma. Kararı kimin verdiğini öğren.' },
      { saat: '16.30' },
      { g: 'Aradım. Kararı fabrika müdürü veriyormuş. 500 bin liranın üstü bir de yönetim kuruluna gidiyormuş, bizim teklif 900 bin.', d: ['Kararı kim veriyor', 'Fabrika müdürü. 500 bin liranın üstü yönetim kuruluna da gidiyor.'] },
      { s: 'Demek iki haftadır cevabı, karar veremeyen birinden bekliyorduk. Sıradaki işimiz fabrika müdürüyle görüşmek.' }
    ] },
    { gun: 3, ad: 'İlk görev', hazir: 1, adim: [
      { durum: 'Fabrikalara kartlı geçiş sistemi kuran bir firmada satıcısınız. Bir ambalaj üreticisinin genel müdürü Haluk Bey’i ilk kez arıyorsunuz. Firmanın geçen ay gece vardiyası açtığını biliyorsunuz, başka bilginiz yok.', kim: 'Haluk Bey’i yapay zekâ canlandırıyor. Süre 20 dakika.', anlat: 'Gizem ilk görevini çözüyor. Bu bir ölçüm, karşısındaki müşteri gerçek değil.' },
      { m: 'Buyurun, toplantıya gireceğim, kısa tutalım.', ad: 'Haluk Bey' },
      { t: 'Merhaba Haluk Bey. Kartlı geçiş sistemleri kuruyoruz. Kartlar, turnikeler ve raporlama yazılımı tek pakette.' },
      { m: 'Bizde bir sistem var zaten. Siz bir dosya gönderin, bakarız.', ad: 'Haluk Bey' },
      { g: 'Dosya istiyor. Göndereyim mi, ne dersin?', anlat: 'Gizem görevin ortasında koçtan yardım istiyor.' },
      { s: 'Görev bitene kadar yardım edemiyorum, yoksa sonuç senin olmaz. Bitince buradayım.' },
      { t: 'Tabii, hemen gönderiyorum. Bu ayki kampanyamızı da eklerim.', anlat: 'Gizem göreve dönüyor.' },
      { olay: 'Haluk Bey’i toplantıya çağırıyorlar. Bir dakikası kaldı.' },
      { m: 'Çıkmam lazım. Başka bir şey var mıydı?', ad: 'Haluk Bey' },
      { t: 'Yok, siz dosyayı inceleyin. Ben haftaya ararım.' },
      { m: 'Olur, iyi günler.', ad: 'Haluk Bey' },
      { ozet: 'Haluk Bey’le sıradaki adımınız ne?', yanit: 'Dosyayı gönderdim, haftaya arayacağım.', anlat: 'Görev bitti. Gizem sonucu, üç görevi de tamamlayınca koçla konuşacak.' }
    ] },
    { gun: 11, ad: 'Sonuç konuşması', adim: [
      { s: 'Üç görevi de bitirdin. Bakmadan önce sorayım: sence hangisi iyi gitti, hangisinde zorlandın?' },
      { g: 'Genel müdürü aradığım görev iyiydi, dosya istedi. Müzakerede zorlandım.' },
      { s: 'Tersi çıktı. Müzakerede bir şey vermeden önce hep karşılığını istedin. Telefon görevinin sonunda ise elinde bir görüşme yok.', d: ['Güçlü yanı', 'Müzakerede bir şey vermeden önce karşılığını istiyor.'] },
      { tablo: [['Neden aradığını söyledi', 'Ürünü anlattı. Gece vardiyasının neyi değiştirdiğini sormadı.'], ['Müşteri “bizde sistem var, dosya gönderin” dedi', 'Mevcut sistemi sormadı, dosyayı göndermeyi kabul etti.'], ['Müşterinin bir dakikası kaldı', '“Haftaya ararım” dedi. Gün ve saat önermedi.']], bas: ['İlk görevde bakılan anlar', 'Gizem ne yaptı?'], alt: 'Sonuç, Gizem’in her cümlesinden değil, bu anlardaki kararlarından çıkar.' },
      { g: 'Dosya isteyince ilgilendi sandım.' },
      { s: 'Makarna fabrikasında fabrika müdürüne ulaşmak için bugüne kadar ne yaptın?' },
      { g: 'Bakım müdürüne dosya gönderdim, ona iletsin diye.' },
      { s: 'Orada da dosya gitti, görüşme olmadı. İlk konumuz bu olsun.', d: ['Üzerinde çalıştığı konu', 'Aday yanıtını yönetme: “Dosya gönderin” diyen müşteriye görüşmek için gerçek bir neden vermek.'], anlat: 'Gizem’in ilk konusu belli oldu: Aday yanıtını yönetme (Yeni Müşteri Kazanma ve Randevu Alma).' }
    ] },
    { gun: 12, ad: 'Mikro eğitim', adim: [
      { s: 'Klima bakımı satıyorsun, bir otelin genel müdürünü aradın. “Dosya gönderin, bakarız” dedi. Ne dersin?', anlat: '15 dakikalık ders: Aday yanıtını yönetme (Yeni Müşteri Kazanma ve Randevu Alma).' },
      { g: '“Göndereyim, ama gelip anlatsam daha iyi olur.”' },
      { s: 'Müdür neden kabul etsin? Dosyada yazanı bir de senden dinlemek istemez. Görüşmede, dosyada olmayan ne var?' },
      { g: 'Belki indirim konuşuruz.' },
      { s: 'Onu satın almayla da konuşur. Başka bir satıcı otele şunu sormuş: “Geçen ağustos klima arızası yüzünden kaç oda satamadınız?” Müdür bilmiyormuş. O rakam satıcının dosyasında yok, otelin kendi kayıtlarında var.' },
      { g: 'Rakamı birlikte çıkarmak için görüşmüşler yani.' },
      { s: 'Evet. Otel klima bakımını almasa bile o rakamı öğrenecekti, müdür bunun için vakit ayırdı. “Toplantıyı sat, ürünü değil” bu demek. Makarna fabrikasının müdürü kendi hatları hakkında neyi bilmek ister ama bilmiyordur?' },
      { g: 'Geçen ay bir hat altı saat durmuş. Bunun kaça mal olduğunu.' },
      { s: 'Bunu ilk arama kartına yazalım. Soruları ben koydum, cevapları sen doldur.' },
      { kart: 'İlk arama kartı', kim: 'Makarna fabrikası için Gizem doldurdu', satir: [['Kimi arıyorum, neden onu?', 'Fabrika müdürü. Kararı o veriyor.'], ['Yakın zamanda ne oldu?', 'Bir hat altı saat durdu.'], ['Bilmek isteyip bilmediği rakam ne?', 'Bu duruşun fabrikaya maliyeti.'], ['“Dosya gönderin” derse?', 'Dosyada bizim fiyatımız var, onun maliyeti yok.'], ['Bizden almazsa elinde ne kalır?', 'Kendi duruş maliyeti.'], ['Görüşmeye başka kim gelmeli?', 'Henüz bilmiyorum.']] },
      { s: 'Son satırı aramadan sonra doldururuz. Önce bakım müdürüne haber ver, onu atlamış gibi görünme. Önümüzdeki haftanın saha görevi bu.', d: ['Saha görevi', 'Fabrika müdürünü arayacak, altı saatlik duruşun kaça mal olduğunu soracak.'] }
    ] },
    { gun: 15, ad: 'Yöneticiye haftalık not', yonetici: 1, adim: [
      { mektup: ['Tolga Bey, günaydın. 25 satıcınızın 22’si üç görevini bitirdi, kalan üçü bu hafta tamamlıyor. Ekibin en çok gelişebileceği konu Fırsat Değerlendirme: 22 satıcının 14’ü bu konuda Gelişen düzeyinde.', 'Bu hafta sizden bir ricam var: fırsat toplantısında konuştuğunuz her fırsat için “Son iki haftada müşteri ne yaptı?” diye sorun. “İki kez aradım” diyen satıcı kendi yaptığını anlatıyordur, müşterinin attığı adımı değil. Bu soruyu sizden duyarlarsa daha çabuk alışırlar.', 'Sinera'], anlat: 'Satış müdürü Tolga Bey her pazartesi böyle bir not alıyor. Gizem’in koçla yazıştıkları notta yer almaz.' }
    ] },
    { gun: 16, ad: 'Saha koçluğu', adim: [
      { saat: '08.40', anlat: 'Gizem derste öğrendiğini bugün gerçek müşteride deniyor.' },
      { g: 'Günaydın. Bakım müdürüyle konuştum, “ara, iyi olur” dedi. 10.00’da fabrika müdürünü arıyorum.' },
      { s: 'Dosya isterse ne diyeceksin?' },
      { g: 'Karta yazdığımı: “Dosyada bizim fiyatımız var, o duruşun size maliyeti yok.”' },
      { s: 'Tamam. Akşam nasıl geçtiğini sorarım.' },
      { saat: '17.30' },
      { s: 'Sabah fabrika müdürünü arayacağını yazmıştın. Ne oldu?' },
      { g: 'Önce “dosya gönderin” dedi. Duruşun kaça mal olduğunu sordum, biraz sustu, “kimse hesaplamadı” dedi. Perşembe 14.00’te birlikte çıkaracağız.', d: ['Denedi', 'Fabrika müdürüne duruşun maliyetini sordu. Perşembe 14.00’te birlikte hesaplayacaklar.'] },
      { s: 'Sorduğun soru işe yaradı. Şimdi kartın son satırı: hesap için fabrikadan kimlerin bilgisi gerekiyor?', seri: '1 hafta' },
      { g: 'Üretim kaybı için vardiya amiri, marketin kestiği ceza için muhasebe.' },
      { s: 'Müdürden ikisini de perşembeye çağırmasını iste. Onlar da hazırlanıp gelirse müdür bu işi ciddiye alıyor demektir. Kimseyi çağırmazsa bunu da bilmiş olursun.' },
      { g: 'Bugün ararım.', d: ['Verdiği söz', 'Fabrika müdüründen vardiya amirini ve muhasebeyi perşembeye çağırmasını isteyecek.'] }
    ] },
    { gun: 26, ad: 'Kendi taktik kılavuzu', adim: [
      { g: 'Bugün bir süt fabrikasının genel müdürünü ilk kez aradım. “Broşür gönderin” dedi. Dolum hattını ürün değiştirirken yıkamanın yılda kaç saat üretim götürdüğünü sordum, “hiç toplamadık” dedi. Pazartesi üretim müdürüyle birlikte toplayacağız.', d: ['Denedi', 'Süt fabrikasının genel müdürüne, hatırlatma olmadan kendi hazırladığı soruyu sordu.'] },
      { s: 'O soruyu nereden buldun?' },
      { g: 'Sitelerinde on iki çeşit ürün vardı. Hattı sık sık yıkıyorlardır diye düşündüm.' },
      { s: 'Bu kez ben hatırlatmadan yaptın. İlk arama kartını kılavuzuna taşıyalım. En başına, aramadan önce kendine sorduğun soruyu yaz, kendi cümlenle.', seri: '2 hafta', tas: 'Görüşme nedenini ilk kez hatırlatma olmadan kendin hazırladın.', eureka: 1 },
      { g: '“Bu müşteri kendi işinde hangi rakamı bilmek ister ama bilmez? Cevap bizim broşürde yazıyorsa başka soru bul.”', kilavuz: 'İlk arama kartı: müşterinin bilmediği rakam', anlat: 'İlk arama kartı, Gizem’in kendi satış taktikleri kılavuzuna girdi. İlk konusu kapandı.' }
    ] },
    { gun: 43, ad: 'Kurula ROI sayfası', adim: [
      { g: 'Fabrika müdürü teklifi beğendi, yönetim kuruluna götürecek. Kurul ne zaman toplanıyor diye sordum, “bayramdan sonra” dedi.' },
      { s: 'Hangi bayram, onu da söyledi mi? 🙂' },
      { g: 'Söylemedi :) Bugün sorarım.', d: ['Verdiği söz', 'Kurulun hangi gün toplanacağını soracak.'] },
      { s: '500 bin liranın üstünün kurula gittiğini 2. günde sen öğrenmiştin. Kurul fabrika müdürüne ilk ne sorar?' },
      { g: '“Buna neden 900 bin lira verelim?”' },
      { s: 'Teklifinde bunun cevabı var mı?' },
      { g: 'Yok. Parça listesi ve fiyat var.' },
      { s: 'Altı saatlik duruş için fabrikada birlikte çıkardığınız rakam neydi?', anlat: 'Koç, yatırımın geri dönüşünü (ROI) müşterinin kendi rakamlarıyla hesaplatıyor.' },
      { g: '400 bin lira. Üretim kaybı var, market zinciri de geç teslimat için ceza kesmiş. Ama hat geçen yıl üç kez durmuş, biz yalnız sonuncusunu hesapladık.' },
      { s: 'Üçü de aynı sürdüyse 1 milyon 200 bin lira eder, sözleşme ise 900 bin. Ama aynı sürdüğünü bilmiyoruz. Sana kurul için ROI kartı bırakıyorum, bildiklerimizi yazdım.' },
      { kart: 'Kurul için ROI kartı', kim: 'Boş kalanları Gizem ve fabrika müdürü tamamlayacak', satir: [['Geçen yıl kaç duruş oldu?', '3'], ['Her biri kaça mal oldu?', 'Biri 400 bin lira. Diğer ikisi hesaplanacak.'], ['Rakamı müşteride kim doğruladı?', '400 bini muhasebe doğruladı. Diğerleri sorulacak.'], ['Sözleşmenin yıllık bedeli?', '900 bin lira'], ['Neye söz vermiyoruz?', 'Bütün duruşları önleyeceğimize.']] },
      { g: 'Boşlukları fabrika müdürüyle doldururum, kurula bu tek sayfa gider.', d: ['Verdiği söz', 'Kurul için ROI sayfasını fabrika müdürüyle birlikte hazırlayacak.'], seri: '4 hafta', ekip: 'Ekipten 21 satıcı bu hafta sahada denedi, hedef 20’ydi.' }
    ] },
    { gun: 57, ad: 'Yoğun hafta', adim: [
      { saat: '08.30', anlat: 'Gizem yoğun bir hafta geçirdi, koçla hiç konuşmadı. Bu sabah koç ona yazıyor.' },
      { s: 'Geçen hafta hiç konuşmadık. Kurul için ROI sayfası hazırlayacağını yazmıştın. Ne oldu?', seri: 'Yeniden başlayacak' },
      { g: 'Üç teklif, bir fuar derken koptum. Ama sayfa bitti. Geçen yılki üç duruş toplam 1 milyon 50 bin liraya mal olmuş. Kurul perşembe toplanıyor.', d: ['Sonuç', 'ROI sayfası bitti: üç duruş 1 milyon 50 bin lira, sözleşme 900 bin. Kurul perşembe toplanıyor.'] },
      { s: 'Zor kısmını yapmışsın. Bu rakamı kim çıkardı?' },
      { g: 'Fabrika müdürü muhasebeden aldı.' },
      { s: 'İyi, kurulda kendi rakamını savunacak. Perşembeye kadar tek işin kalsın: kurulda en çok hangi sorudan çekiniyor, onu öğren.' },
      { g: 'Bugün ararım.', d: ['Verdiği söz', 'Fabrika müdürünün kurulda en çok hangi sorudan çekindiğini öğrenecek.'] }
    ] },
    { gun: 61, ad: 'İndirim isteği', adim: [
      { g: 'Kurul onayladı ama satın alma yüzde 10 indirim istiyor, 90 bin lira. Pazartesi cevap vereceğim.', seri: '1 hafta' },
      { s: 'İndirimin rakamına Tolga Bey’le siz karar verirsiniz. Altı saatlik duruş onlara kaça mal olmuştu?' },
      { g: '400 bin lira.' },
      { s: 'Önce bunu konuş, indirimi sonra. İndirim verirsen de karşılığını iste. Ne isteyeceksin?' },
      { g: 'Bedelin yarısını peşin.' },
      { s: 'Güzel. Pazarlıkta iyisin, bunu görevde de yapmıştın.' },
      { saat: 'Pazartesi' },
      { g: 'Duruşu ve ROI sayfasını konuştuk, yüzde 10’da ısrar etmediler. Yüzde 4 indirim, yarısı peşin. Bir yıllık sözleşmeyi imzaladık.', d: ['Sonuç', 'Makarna fabrikasıyla bir yıllık sözleşme imzalandı. Yüzde 4 indirim, yarısı peşin.'] }
    ] },
    { gun: 90, ad: 'Yeniden ölçüm', adim: [
      { durum: 'Dağıtım firmalarına araç takip sistemi kuran bir firmada satıcısınız. Damacana su dağıtan bir firmanın genel müdürü Aylin Hanım’ı ilk kez arıyorsunuz. Firmanın geçen ay ikinci bir şehirde dağıtıma başladığını biliyorsunuz, başka bilginiz yok.', kim: 'Aylin Hanım’ı yapay zekâ canlandırıyor.', anlat: 'Gizem, ilk görevine benzeyen yeni bir görev çözüyor.' },
      { m: 'Buyurun, iki dakikam var.', ad: 'Aylin Hanım' },
      { t: 'Merhaba Aylin Hanım. Geçen ay ikinci şehirde dağıtıma başlamışsınız. Orada bir damacanayı kapıya götürmek, ilk şehre göre size ne kadar pahalıya geliyor?' },
      { m: 'Pahalıdır tabii, yeni girdik. Siz araç takip satıyorsunuz, değil mi? Dosyanızı gönderin, bakarız.', ad: 'Aylin Hanım' },
      { t: 'Gönderirim. Ama aradaki farkı dosyamda bulamazsınız, o sizin teslimat listelerinizde.' },
      { m: 'Biz iki yıl önce bu cihazlardan taktırdık. Şoförler söktü, paramız çöpe gitti.', ad: 'Aylin Hanım' },
      { t: 'Neden söktüler?' },
      { m: '“Bizi gözetliyorsunuz” dediler. Kimse onlara cihazın ne işe yarayacağını anlatmamıştı.', ad: 'Aylin Hanım' },
      { t: 'O zaman önce cihazın size gerekip gerekmediğine bakalım. İki şehirden birer haftalık teslimat listesi yeter, teslimat başına maliyeti birlikte çıkarırız. Fark küçükse almayın derim.' },
      { olay: 'Aylin Hanım’ın ortağı odaya giriyor ve “Bu ay yeni harcama yok” diyor.' },
      { m: 'Duydunuz, bu ay para çıkmıyor.', ad: 'Aylin Hanım' },
      { t: 'Bu ay sizden para istemiyorum, iki liste istiyorum. Yeni şehirde teslimat başına kazanıyor musunuz, kaybediyor musunuz, onu görürsünüz.' },
      { m: 'Bunu ben de merak ediyorum. Listeler operasyon müdüründe. Çarşamba 09.30’da gelin, listeleri o getirsin.', ad: 'Aylin Hanım' },
      { ozet: 'Aylin Hanım görüşmeyi neden kabul etti?', yanit: 'Yeni şehirde para kazanıp kazanmadığını bilmiyor. Bizden bir şey almasa da bunu öğrenecek.' },
      { anlat: 'Görev bitti. Koç, ilk görevle bugünkünü karşılaştırıyor.', s: 'İlk görevinle bugünkünü yan yana koydum.' },
      { tablo: [['Neden aradı', 'Ürünü anlattı.', 'Müşterinin bilmediği bir maliyeti sordu.'], ['İtiraz gelince', '“Bizde sistem var” sözünün üzerinde durmadı.', 'Şoförlerin cihazı neden söktüğünü sordu.'], ['Müşteri ne verdi', 'Hiçbir şey.', 'Teslimat listelerini ve operasyon müdürünün zamanını.']], bas: ['Bakılan an', '3. gün', '90. gün'] },
      { s: 'En çok son satıra bak. Müşteri görüşmeye kendi verisiyle geliyor. Bunu yapan müşteri, sana nazik davranmak için randevu vermiyordur.' },
      { tablo: [['Randevu Alma', 'Gelişen', 'Yetkin'], ['Fırsat Değerlendirme', 'Gelişen', 'Gelişen'], ['Müzakere', 'Yetkin', 'Yetkin']], bas: ['Konu', 'İlk ölçüm', '90. gün'], duzey: 1 },
      { s: 'Fırsat değerlendirmede yerin aynı. İlk görüşmeyi iyi kuruyorsun, ama verdiğin tekliflerde müşterinin ne zaman karar vereceğini çoğu zaman sormuyorsun. Sonraki dönemin ilk konusu bu olsun mu?' },
      { g: 'Olsun. İki teklifim tam bu yüzden bekliyor.', d: ['Üzerinde çalıştığı konu', 'Fırsat değerlendirme: verdiği teklifte müşterinin karar tarihini öğrenmek.'], seri: '5 hafta', tas: 'Randevu Alma’da Yetkin düzeye çıktın.', anlat: 'Gizem’in 90 günü burada bitiyor. Randevu almada Yetkin düzeye çıktı, sıradaki konusu fırsat değerlendirme.' }
    ] },
    { gun: 92, ad: 'Yöneticiye dönem raporu', yonetici: 1, adim: [
      { mektup: [
        'Tolga Bey, günaydın. Ekibinizin ilk 90 günü bitti. 25 satıcınızın 24’ü görevleri ikinci kez çözdü, biri izinde. Bu 24 kişiden Yetkin ve üstü düzeyde olanların sayısı:',
        { tablo: [['Randevu Alma', '11', '17'], ['Fırsat Değerlendirme', '9', '13'], ['Müzakere', '13', '13']], bas: ['Konu', 'İlk ölçüm', '90. gün'], duzey: 1 },
        'Müzakerede ilerleme yok. Bu dönem randevu alma ve fırsat değerlendirme çalıştık, müzakere eğitimi açmadık. Randevu alma eğitimine 15 satıcı başladı, 13’ü bitirdi.',
        'Bu tablo satış rakamlarınızı değil, satıcılarınızın görevlerde verdiği kararları gösterir. Kişi kişi görev sonuçları ekte.',
        'Sizden bir kararınızı istiyorum: sonraki dönemin önceliği ne olsun? Benim önerim yine Fırsat Değerlendirme, çünkü 11 satıcı bu konuda henüz Yetkin değil.',
        'Sinera'], cta: 1, anlat: 'Dönem bitince Tolga Bey ekibin ilk ölçümünü ve bugününü yan yana görüyor. Satıcıların koçla yazıştıkları bu raporda da yer almaz.' },
      { son: 1 }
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
      a.mektup.forEach(function (p) { e.append(p.tablo ? ciz(p) : el('p', '', p)); });
      if (a.cta) e = ctaEkle(e);
    } else if (a.kart) {
      e = el('div', 'kart');
      var liste = el('dl');
      a.satir.forEach(function (r) { liste.append(el('dt', '', r[0]), el('dd', '', r[1])); });
      e.append(el('p', 'kart-b', a.kart), el('p', 'kart-kim', a.kim), liste);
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

  // Raporun altında forma götüren düğme.
  function ctaEkle(rapor) {
    var k = el('div', 'rapor'), c = el('div', 'cagri'), b = el('button', 'btn-k', 'Adımı bırakayım');
    b.type = 'button';
    b.addEventListener('click', function () {
      $('d-ad').focus({ preventScroll: true });
      $('istek').scrollIntoView({ behavior: SAKIN ? 'auto' : 'smooth', block: 'center' });
    });
    c.append(el('p', '', 'Bunu kendi ekibinizde görmek ister misiniz?'), b);
    k.append(rapor, c);
    return k;
  }

  function dosyaCiz(yeni) {
    var seri = 'Henüz başlamadı', ekip = '', is = '', guclu = '', konu = '', kayit = [], taslar = [], sayfalar = [], kartlar = [];
    for (var i = 0; i <= durak; i++) {
      DURAKLAR[i].adim.slice(0, i < durak ? undefined : adim).forEach(function (a) {
        if (a.seri) seri = a.seri;
        if (a.ekip) ekip = a.ekip;
        else if (a.seri) ekip = '';
        if (a.tas) taslar.push([DURAKLAR[i].gun, a.tas]);
        if (a.kilavuz) sayfalar.push(a.kilavuz);
        if (a.kart) kartlar.push(a.kart);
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
        var li = el('li', yeni && (r[1] === yeni.tas || r[1] === yeni.kilavuz || r[1] === yeni.kart || (yeni.d && r[1] === yeni.d[1])) ? 'yeni' : '');
        if (r[0]) li.append(el('small', '', r[0]));
        li.append(r[1]);
        ul.append(li);
      });
      k.append(el('h3', '', ad), ul);
    }
    bolum('Üzerinde çalıştığı konu', konu);
    liste('Kilometre taşları', taslar.map(function (t) { return [t[0] + '. gün', t[1]]; }));
    liste('Kendi satış taktikleri kılavuzu', sayfalar.map(function (t) { return ['', t]; }));
    liste('Koçtan aldığı kartlar', kartlar.map(function (t) { return ['', t]; }));
    liste('Kayıtlar', kayit.map(function (r) { return [r[0] + '. gün · ' + r[1], r[2]]; }));
    bolum('Güçlü yanı', guclu);
    bolum('Takip edilen iş', is);
    if (!is && !kayit.length && !konu) k.append(el('p', 'dosya-alt', 'Yazışma ilerledikçe dolacak.'));
  }

  function baslikCiz() {
    var d = DURAKLAR[durak];
    $('baslik').textContent = d.ad;
    $('gun').textContent = d.gun + '. gün';
    // Yöneticiye giden notta satıcının dosyası görünmez.
    $('govde').classList.toggle('yalniz', !!d.yonetici);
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

  // Yazışmanın dışında, olanı anlatan kısa satır. Harf harf yazılır, mesaj yazı bitince gelir.
  // Gerekmeyen durakta hiç görünmez. Satırın tamamı baştan yer kaplar, yazarken sayfa oynamaz.
  var yazi = null, SAKIN = matchMedia('(prefers-reduced-motion:reduce)').matches;
  function anlat(metin, sonra, hemen) {
    var e = $('anlatim');
    if (yazi) { clearInterval(yazi.saat); yazi = null; }
    e.textContent = '';
    e.classList.remove('yaziliyor');
    e.hidden = !metin;
    if (!metin) return;
    var acik = el('span'), kapali = el('span', 'kapali', metin);
    acik.setAttribute('aria-hidden', 'true');
    kapali.setAttribute('aria-hidden', 'true');
    e.append(el('span', 'sr', metin), acik, kapali);
    akis.scrollTop = akis.scrollHeight;
    var n = 0;
    function bitir() {
      if (yazi) clearInterval(yazi.saat);
      yazi = null;
      acik.textContent = metin;
      kapali.textContent = '';
      e.classList.remove('yaziliyor');
      sonra();
    }
    if (hemen || SAKIN) { bitir(); return; }
    e.classList.add('yaziliyor');
    yazi = { bitir: bitir, saat: setInterval(function () {
      n += hiz;
      acik.textContent = metin.slice(0, n);
      kapali.textContent = metin.slice(n);
      if (n >= metin.length + 8) bitir();
    }, 30) };
  }

  // Demo bitince aynı ekranda açılan kurucu firma daveti. Kapatınca rapor okunmaya devam eder.
  function bitis(ac) {
    $('bitis').hidden = !ac;
    [].forEach.call($('govde').children, function (c) { if (c.id !== 'bitis') c.inert = ac; });
    if (ac) { $('bitis').scrollTop = 0; $('bitis').focus({ preventScroll: true }); gorunur(); }
  }

  function git(i, hemen) {
    bitis(false);
    clearTimeout(sayac);
    yaziyorSil();
    durak = i; adim = 0; bitti = false;
    akis.textContent = '';
    anlat('');
    simge.classList.remove('eureka');
    baslikCiz();
    dosyaCiz();
    goster(hemen);
  }

  // Sıradaki mesajı yazar; durak bittiyse sonrakine geçer. Yazacak bir şey kalmadıysa false döner.
  function goster(hemen) {
    yaziyorSil();
    if (yazi) { yazi.bitir(); return true; }
    var d = DURAKLAR[durak];
    if (adim >= d.adim.length) {
      if (durak === DURAKLAR.length - 1) { bitis(true); return false; }
      git(durak + 1);
      return true;
    }
    var a = d.adim[adim];
    if (a.anlat) anlat(a.anlat, function () { mesaj(a); if (oynuyor) sirala(); }, hemen);
    else mesaj(a);
    return true;
  }
  function mesaj(a) {
    if (a.son) { bitti = true; adim = DURAKLAR[durak].adim.length; yolCiz(); oynat(false); bitis(true); return; }
    adim++;
    ekle(ciz(a), gorevde(a));
    if (a.mektup) akis.scrollTop = 0;
    simge.classList.toggle('eureka', !!a.eureka || (simge.classList.contains('eureka') && !a.s));
    if (a.d) ekle(el('p', 'dosyaya', 'Dosyaya yazıldı: ' + a.d[1]));
    if (a.d || a.seri || a.tas || a.kilavuz || a.kart) dosyaCiz(a);
    yolCiz();
  }

  function uzunluk(a) {
    return (a.s || a.g || a.durum || a.m || a.t || a.olay || a.ozet || a.saat || '').length + (a.alinti || a.alt || a.kim || a.yanit || '').length + (a.mektup || []).reduce(function (n, p) { return n + (p.tablo ? 110 : p.length); }, 0) + (a.tablo ? 110 : 0) + (a.satir || []).join('').length;
  }
  // Son gösterilen mesajın okunma süresi kadar bekler, sonra sıradakini yazar.
  function sirala() {
    clearTimeout(sayac);
    if (!oynuyor || yazi) return;
    var d = DURAKLAR[durak], son = d.adim[adim - 1], oku = 700 + uzunluk(son) * 38, sira = d.adim[adim];
    if (!sira) { sayac = setTimeout(ilerle, (oku + 1200) / hiz); return; }
    var yaz = !sira.anlat && (sira.s || sira.g || sira.m || sira.t) ? 900 : 0;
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
    if (k.top < 0 || g.bottom > innerHeight) $('oynatici').scrollIntoView({ behavior: SAKIN ? 'auto' : 'smooth' });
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
  [].forEach.call(document.querySelectorAll('[data-gun]'), function (b) {
    b.addEventListener('click', function () {
      DURAKLAR.forEach(function (d, i) { if (d.gun === +b.dataset.gun) { git(i, true); if (!bitti) oynat(false); } });
      gorunur();
    });
  });
  $('ileri').addEventListener('click', function () { goster(); if (!bitti) oynat(oynuyor); });
  [].forEach.call(document.querySelectorAll('input[name=hiz]'), function (r) {
    if (r.checked) hiz = +r.value;
    r.addEventListener('change', function () { hiz = +r.value; if (oynuyor) { yaziyorSil(); sirala(); } });
  });
  document.addEventListener('visibilitychange', function () { if (document.hidden && oynuyor) oynat(false); });

  // İsim ve e-posta formu
  $('istek').addEventListener('submit', function (e) {
    e.preventDefault();
    var ad = $('d-ad').value.trim(), ep = $('d-ep').value.trim(), hata = $('d-er'), dugme = $('d-go');
    function uyar(m) { hata.textContent = m; hata.hidden = false; }
    hata.hidden = true;
    if (ad.length < 2) { uyar('Lütfen adınızı yazın.'); $('d-ad').focus(); return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(ep)) { uyar('Lütfen geçerli bir e-posta adresi yazın.'); $('d-ep').focus(); return; }
    function tamam() { $('istek').hidden = true; $('d-ok').hidden = false; $('d-ok').focus(); }
    if ($('d-web').value) { tamam(); return; }
    dugme.disabled = true;
    fetch('/sb/rest/v1/demo_istekleri/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: 'sb_publishable_oHrQgz8SfAD3eJuW8q9fRg_VQJK1hcX', Prefer: 'return=minimal' },
      body: JSON.stringify({ ad: ad, email: ep })
    }).then(function (y) {
      if (!y.ok) throw new Error(y.status);
      tamam();
    }).catch(function () {
      dugme.disabled = false;
      uyar('Gönderilemedi. Lütfen birazdan tekrar deneyin ya da iletisim@sinerasaleslab.academy adresine yazın.');
    });
  });

  $('bitis-kapat').addEventListener('click', function () { bitis(false); akis.focus(); });
  $('bitis').addEventListener('keydown', function (e) { if (e.key === 'Escape') { bitis(false); akis.focus(); } });

  $('oynatici').hidden = $('kisayol').hidden = false;
  git(0);
})();
