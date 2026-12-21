"""Kaynaklar sayfasındaki bir aracın dosyasını yükler ya da günceller.

Kullanım: KAYNAK_ANAHTAR=... python3 kaynak_yukle.py <slug> <dosya> "<başlık>" "<açıklama>" [sıra]
Anahtarın SHA-256 özeti supabase/functions/kaynak-yukle/index.ts içindeki HASH ile eşleşmelidir.
"""
import base64, json, mimetypes, os, sys, urllib.request

URL = "https://lznuccgxjjonbjbhdzup.supabase.co/functions/v1/kaynak-yukle"
slug, path, baslik, aciklama = sys.argv[1:5]
sira = int(sys.argv[5]) if len(sys.argv) > 5 else 100
mime = mimetypes.guess_type(path)[0] or "application/octet-stream"
if path.endswith(".xlsx"):
    mime = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
body = {
    "anahtar": os.environ["KAYNAK_ANAHTAR"], "slug": slug, "baslik": baslik, "aciklama": aciklama,
    "dosya_adi": os.path.basename(path), "mime": mime, "sira": sira,
    "b64": base64.b64encode(open(path, "rb").read()).decode(),
}
req = urllib.request.Request(URL, data=json.dumps(body).encode(), headers={"Content-Type": "application/json"})
print(urllib.request.urlopen(req).read().decode())
