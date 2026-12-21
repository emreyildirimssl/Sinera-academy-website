# sinerasaleslab.academy

Static site for Sinera Sales Lab Academy (Kurucu Firma Programı, v1).

- `index.html`, `gizlilik/index.html`: generated from the Claude Design canvas by `build.py` (change the design, then rebuild; do not hand-edit).
- `assets/app.js`: runtime for the report carousel, sample case and application form.
- `assets/logic-v2.js`: generated component logic and region templates (renamed per version because assets are cached 7 days). Since v3 (15 Dec 2026) copy edits are made directly in `index.html`; the design canvas is out of date.
- The form posts to Supabase (project SSYE, eu-west-2) table `public.site_applications` with the publishable key; anon can only insert.
- Hosted on Vercel; pushes to `main` deploy to production.

## Kaynaklar (/kaynaklar/)

- `kaynaklar/index.html`: araç kartları + kayıt formu; `kaynaklar/araclar/`: kişiye özel bağlantının açıldığı sayfa (noindex, Apollo izleyicisi yok). Çalışma kodu `assets/kaynaklar-v1.js`.
- Akış: form `kaynak_aboneleri`'ne ekler → tetikleyici `kaynak-eposta` fonksiyonunu çağırır (Resend) → bağlantı `/kaynaklar/araclar/?t=<token>` → `rpc/kaynak_onayla` adresi doğrular ve aktif araçları döner → indirme `kaynak-indir` fonksiyonundan (dosyalar `kaynak_araclari` tablosunda, bytea).
- Yeni araç ya da dosya güncelleme: `supabase/scripts/kaynak_yukle.py` (anahtarın özeti `kaynak-yukle` fonksiyonunda). Kartı `kaynaklar/index.html`'e de ekleyin.
- Silme: pg_cron `kaynak-aboneleri-temizlik` her gece `silinecek` tarihi geçenleri siler.
- Yazılar bölümü ilk yazı onaylanana kadar `hidden`.
