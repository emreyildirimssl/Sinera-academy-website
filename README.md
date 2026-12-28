# sinerasaleslab.academy

Static site for Sinera Sales Lab Academy (Kurucu Firma Programı, v1).

- `index.html`, `gizlilik/index.html`: generated from the Claude Design canvas by `build.py` (change the design, then rebuild; do not hand-edit).
- `assets/app.js`: runtime for the report carousel, sample case and application form.
- `assets/logic-v2.js`: generated component logic and region templates (renamed per version because assets are cached 7 days). Since v3 (15 Dec 2026) copy edits are made directly in `index.html`; the design canvas is out of date.
- The form posts to Supabase (project SSYE, eu-west-2) table `public.site_applications` with the publishable key; anon can only insert.
- Hosted on Vercel; pushes to `main` deploy to production.

## Kaynaklar (/kaynaklar/)

- Menüde "Kaynaklar" altında Araçlar, Etkinlikler, Blog. Sayfalar üretilir: içerik `kaynaklar/_src/icerik.json` (araç, etkinlik) ve `kaynaklar/_src/blog/<slug>.md` (yazı; `taslak: evet` yayımlanmaz). Değiştirdikten sonra `python3 kaynaklar/_src/build.py` (önizleme için `--taslak`). Stil `kaynaklar/_src/stil.css`, çalışma kodu `assets/kaynaklar-v2.js`.
- E-posta akışı: form `kaynak_aboneleri`'ne ekler → tetikleyici `kaynak-eposta` (Resend) kişiye `/kaynaklar/araclar/?t=<token>` gönderir → `rpc/kaynak_onayla` doğrular → kilitli araç bağlantıları `kaynak-indir` fonksiyonuna döner (dosyalar `kaynak_araclari` tablosunda). Token tarayıcıda saklanır, diğer sayfalarda da kilidi açar.
- Yeni dosya yükleme: `supabase/scripts/kaynak_yukle.py` (anahtarın özeti `kaynak-yukle` fonksiyonunda).
- Silme: pg_cron `kaynak-aboneleri-temizlik` her gece `silinecek` tarihi geçenleri siler.

## Örnek ekranlar (/egitimler/ihtiyac-analizi/ornek/)

- Hazırlık sayfasının altı ekranlık tıklanabilir örneği. Durağan HTML, ölçüm dışında betik yok, `noindex`. İsimler ve sonuçlar kurgu; hiçbir şey kaydetmez.
- Eğitim sayfasındaki iki görsel (`assets/img/egitimler/ornek-*.jpg`) bu ekranların görüntüsüdür. Ekran değişirse görseli de yenileyin; `assets` 7 gün önbellekte kaldığı için dosya adını değiştirin.

## Ölçüm (Search Console, Google Analytics)

- Search Console doğrulaması `index.html` içindeki `google-site-verification` etiketidir; silinirse doğrulama düşer.
- Google Analytics 4 (G-KBGQ9XGMX1) `assets/olcum-v1.js` ile, yalnızca ziyaretçi kabul ederse yüklenir. Yeni sayfalara `apollo-tracker-v1.js` satırının yanına eklenir. Anket, harita ve `/kaynaklar/araclar/` sayfalarına eklenmez (gizlilik metni).
- Olaylar: `basvuru_gonderildi`, `prizma5_kayit`, `arac_istegi`.

## Söz Satış Yöneticisinde konuk sayfası (/soz/?k=<token>)

- Menüde, site haritasında ve aramada yok. Her konuk için `soz_konuklari` tablosuna bir satır eklenir (`ad`, `unvan`, `hitap`; `hitap` her konukta davetteki gibi "Ayşe Hanım" / "Ahmet Bey" yazılır, boş kalırsa sayfa yalnızca ilk adı kullanır); bağlantı `https://sinerasaleslab.academy/soz/?k=<token>`.
- İki adım, aynı bağlantı: konuk soruları yanıtlar (cevap başına 80 kelime) → `select soz_hazirla('<id>', 'ortak cevap', '{"karar": "...", "fiyat": "..."}')` düzenlenmiş metni yükler → konuk bağlantıyı yeniden açınca son hali okuyup onaylar (80 kelime burada yalnızca öneri). `hazir` dolu ve `gonderildi_at` dolu ise metin onaylıdır. Konuğa kendiliğinden haber gitmez, bağlantıyı yeniden göndermek gerekir.
- Anon tabloya erişemez; yalnızca `soz_ac`, `soz_taslak`, `soz_gonder` fonksiyonları, bağlantıdaki kodla. Fotoğraf `soz_foto(yonetim_token)` ile base64 alınır; bu kod konuğa verilmez.
- Yayına hazırlarken `kilit_at` doldurulur (konuk artık değiştiremez); yayımlanınca `yayin_at` doldurulur ve `silinecek` boşaltılır, yoksa kayıt gece silinir.
- Gönderimde `soz-bildir` iletisim@ adresine kişisel veri içermeyen bir e-posta atar.

## Bağlantı önizleme görselleri (og:image)

- LinkedIn ve WhatsApp önizlemesindeki görseller `assets/img/og/*-v1.jpg` (1200x627), `node assets/img/og/_src/build.js` ile üretilir (Playwright gerekir).
- Yeni sayfaya `og:image` etiketini tam adresle ekleyin. Görsel değişirse dosya adındaki sürümü artırın; LinkedIn önizlemeyi önbellekte tutar.
- Blog yazısında görsel adı `og:` alanıyla verilir; verilmezse `araclar` kullanılır.
