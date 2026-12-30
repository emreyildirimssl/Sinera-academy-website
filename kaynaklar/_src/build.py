"""Kaynaklar bölümünü üretir: /kaynaklar/, /kaynaklar/araclar/, /kaynaklar/etkinlikler/, /kaynaklar/blog/
ve her blog yazısı için /kaynaklar/blog/<slug>/.

İçerik eklemek:
- Araç ya da etkinlik: icerik.json'a bir kayıt ekleyin (kilit: true olan araç e-postayla verilir;
  dosyası Supabase kaynak_araclari tablosunda aynı slug ile durmalıdır).
- Blog yazısı: blog/<slug>.md (üstte --- arasında baslik, tarih, ozet, gorsel, arac; taslak: evet ise yayımlanmaz).
Sonra depo kökünden: python3 kaynaklar/_src/build.py   (--taslak: taslakları da üretir, yalnızca önizleme için)
"""
import html, json, os, re, sys, datetime

KOK = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(KOK, "kaynaklar", "_src")
SITE = "https://sinerasaleslab.academy"
JS = "/assets/kaynaklar-v3.js"
AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"]
TURLER = {
    "arac": ("Araçlar", "Araç", "araclar"),
    "etkinlik": ("Etkinlikler", "Etkinlik", "etkinlikler"),
    "yazi": ("Blog", "Blog", "blog"),
}
e = html.escape


def tarih_tr(s):
    d = datetime.date.fromisoformat(s)
    return f"{d.day} {AYLAR[d.month - 1]} {d.year}"


# --- küçük markdown dönüştürücü (başlık, paragraf, liste, tablo, kalın, italik, bağlantı) ---
def satir_ici(t):
    t = e(t, quote=False)
    t = re.sub(r"\[([^\]]+)\]\(([^)\s]+)\)", lambda m: f'<a href="{e(m.group(2))}">{m.group(1)}</a>', t)
    t = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", t)
    t = re.sub(r"(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])", r"<em>\1</em>", t)
    return t


def md(metin):
    out, bloklar = [], re.split(r"\n\s*\n", metin.strip())
    for b in bloklar:
        satirlar = b.strip("\n").split("\n")
        ilk = satirlar[0]
        if re.match(r"^#{1,3} ", ilk):
            n = len(ilk.split(" ")[0])
            out.append(f"<h{n}>{satir_ici(ilk[n + 1:].strip())}</h{n}>")
            rest = "\n".join(satirlar[1:]).strip()
            if rest:
                out.append(md(rest))
        elif ilk.strip() == "---":
            out.append("<hr>")
        elif ilk.startswith("|"):
            rows = [[c.strip() for c in r.strip().strip("|").split("|")] for r in satirlar if not re.match(r"^\|\s*-", r)]
            h = "".join(f"<th>{satir_ici(c)}</th>" for c in rows[0])
            body = "".join("<tr>" + "".join(f"<td>{satir_ici(c)}</td>" for c in r) + "</tr>" for r in rows[1:])
            out.append(f'<div class="tablo"><table><thead><tr>{h}</tr></thead><tbody>{body}</tbody></table></div>')
        elif re.match(r"^(- |\d+\. )", ilk):
            tag = "ol" if re.match(r"^\d+\. ", ilk) else "ul"
            items, cur = [], None
            for s in satirlar:
                m = re.match(r"^(- |\d+\. )(.*)", s)
                if m:
                    cur = [m.group(2)]
                    items.append(cur)
                elif cur is not None:
                    cur.append(s.strip())
            out.append(f"<{tag}>" + "".join(f"<li>{satir_ici(' '.join(i))}</li>" for i in items) + f"</{tag}>")
        else:
            out.append("<p>" + satir_ici(" ".join(s.strip() for s in satirlar)) + "</p>")
    return "\n".join(out)


def yazi_oku(yol):
    s = open(yol, encoding="utf-8").read()
    _, fm, body = s.split("---\n", 2)
    meta = {}
    for line in fm.strip().split("\n"):
        k, v = line.split(":", 1)
        meta[k.strip()] = v.strip()
    meta["slug"] = os.path.splitext(os.path.basename(yol))[0]
    meta["govde"] = body
    return meta


# --- ortak parçalar ---
STIL = open(os.path.join(SRC, "stil.css"), encoding="utf-8").read()


def bas(baslik, aciklama, yol, noindex=False, tracker=True, og="araclar"):
    canon = SITE + yol
    robots = '<meta name="robots" content="noindex">\n' if noindex else f'<link rel="canonical" href="{canon}">\n'
    tr = '<script src="/assets/apollo-tracker-v1.js" defer></script>\n<script src="/assets/olcum-v1.js" defer></script>\n' if tracker else ""
    return f"""<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(baslik)} · Sinera Sales Lab Academy</title>
<meta name="description" content="{e(aciklama)}">
<meta property="og:title" content="{e(baslik)}">
<meta property="og:description" content="{e(aciklama)}">
<meta property="og:type" content="website">
<meta property="og:locale" content="tr_TR">
<meta property="og:image" content="{SITE}/assets/img/og/{og}-v1.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="627">
<meta property="og:image:alt" content="{e(baslik)}">
<meta property="og:url" content="{canon}">
{robots}<link rel="icon" href="/assets/img/favicon.png">
<link rel="preload" href="/assets/fonts/m-latin-700.woff2" as="font" type="font/woff2" crossorigin>
<style>
{STIL}</style>
{tr}</head>
<body>
<header class="top"><div class="in">
<a class="logo" href="/" aria-label="Sinera Sales Lab Academy"><img src="/assets/img/sinera-logo.png" alt="Sinera Sales Lab"><span>Academy</span></a>
<nav aria-label="Ana menü">
<a href="/#sinera-koc">Sinera Koç</a>
<a href="/#nasil">Nasıl çalışır</a>
<a href="/#egitimler">Eğitimler</a>
<a href="/#kohort">Kurucu Firma Programı</a>
<div class="dd"><a href="/kaynaklar/" class="on" aria-haspopup="true">Kaynaklar <span aria-hidden="true">▾</span></a>
<div class="menu"><a href="/kaynaklar/araclar/">Araçlar</a><a href="/kaynaklar/etkinlikler/">Etkinlikler</a><a href="/kaynaklar/blog/">Blog</a></div></div>
<a class="btn" href="/#basvuru">Başvurun</a>
</nav>
</div></header>
<main>
"""


SON = f"""</main>
<footer><div class="in">
<span>Sinera Sales Lab Academy, bir <a href="https://www.sinerasaleslab.com">Sinera Sales Lab</a> markasıdır.</span>
<span><a href="mailto:iletisim@sinerasaleslab.academy">iletisim@sinerasaleslab.academy</a> · <a href="/gizlilik/">Gizlilik</a></span>
</div></footer>
<script src="{JS}"></script>
</body>
</html>
"""


def hero(baslik, alt, kirinti):
    k = " <span>›</span> ".join(f'<a href="{h}">{e(t)}</a>' if h else e(t) for t, h in kirinti)
    return f"""<section class="hero"><div class="in">
<h1>{e(baslik)}</h1>
<p>{e(alt)}</p>
<p class="kirinti">{k}</p>
</div></section>
"""


FORM = """<div class="kutu" id="kayit">
<h3>Araçları e-postanıza gönderelim</h3>
<div data-acik hidden><p>Araçlarınız açık.</p><p><a href="/kaynaklar/araclar/"><b>Araçlarınıza gidin →</b></a></p></div>
<div data-kapali>
<p>Size özel bir bağlantı gönderiyoruz. Bağlantıyı açtığınızda bütün araçlar açılır, sonradan eklenenler de.</p>
<form id="kf" novalidate>
<label for="k-ad">Ad soyad</label><input id="k-ad" autocomplete="name" maxlength="120" required>
<label for="k-ep">İş e-postası</label><input id="k-ep" type="email" autocomplete="email" maxlength="200" required>
<label for="k-sr">Şirket <small>(isteğe bağlı)</small></label><input id="k-sr" autocomplete="organization" maxlength="160">
<div class="hp" aria-hidden="true"><label for="k-web">Web sitesi</label><input id="k-web" tabindex="-1" autocomplete="off"></div>
<label class="chk"><input type="checkbox" id="k-on"><span>Yeni bir araç, etkinlik ya da yazı yayımladığınızda e-postayla haber verin.<small>İsteğe bağlı. Araçları almak için gerekmez, istediğiniz zaman vazgeçebilirsiniz.</small></span></label>
<button class="cta" type="submit" id="k-go">Bağlantıyı gönderin</button>
<p class="err" id="k-er" role="alert" hidden></p>
<p class="kucuk">Bilgilerinizi yalnızca bağlantıyı göndermek ve onay verdiyseniz size haber vermek için kullanırız. <a href="/gizlilik/#kaynaklar">Gizlilik ve KVKK Aydınlatma Metni</a></p>
</form>
<div id="k-ok" hidden><p><b>E-postanızı kontrol edin.</b> Bağlantı birkaç dakika içinde <b id="k-adres"></b> adresine gelir. Gelmezse gereksiz (spam) klasörüne bakın.</p></div>
</div>
</div>
"""


def kart(it):
    tur = TURLER[it["tur"]][1]
    href = it.get("href") or f"/kaynaklar/araclar/#{it['slug']}"
    if it["tur"] == "yazi":
        href = f"/kaynaklar/blog/{it['slug']}/"
        meta = f"{tarih_tr(it['tarih'])} · Emre Yıldırım"
        link = "Yazıyı okuyun"
    else:
        meta = it["etiket"]
        link = it.get("link", "Bağlantıyı isteyin")
    kilit = it.get("kilit")
    a_attr = f' href="#kayit" data-kilit="{e(it["slug"])}"' if kilit else f' href="{e(href)}"'
    img = f'<a class="gorsel"{a_attr} tabindex="-1" aria-hidden="true"><img src="{e(it["gorsel"])}" alt="" loading="lazy" width="720" height="480"></a>' if it.get("gorsel") else ""
    baslik_href = f' href="{e(href)}"' if not kilit else ' href="#kayit"'
    return f"""<article class="oge" id="{e(it['slug'])}">
{img}<div class="metin">
<p class="tur">{e(tur)}</p>
<h2><a{baslik_href}>{e(it['baslik'])}</a></h2>
<p class="meta">{e(meta)}</p>
<p>{e(it['ozet'])}</p>
<a class="git"{a_attr}>{e(link)} →</a>
</div>
</article>
"""


def yan(ogeler, aktif):
    sayi = {t: sum(1 for o in ogeler if o["tur"] == t) for t in TURLER}
    kat = "".join(
        f'<li><a href="/kaynaklar/{TURLER[t][2]}/"{" class=on" if aktif == t else ""}>{TURLER[t][0]}</a> <span>({sayi[t]})</span></li>'
        for t in TURLER)
    son = "".join(
        f'<li><a href="{e(o.get("href") or ("/kaynaklar/blog/" + o["slug"] + "/" if o["tur"] == "yazi" else "/kaynaklar/araclar/#" + o["slug"]))}">{e(o["baslik"])}</a></li>'
        for o in ogeler[:4])
    return f"""<aside class="yan">
{FORM}<div class="kutu"><h3>Kategoriler</h3><ul class="kat"><li><a href="/kaynaklar/"{" class=on" if aktif is None else ""}>Tümü</a> <span>({len(ogeler)})</span></li>{kat}</ul></div>
<div class="kutu"><h3>Son eklenenler</h3><ul class="son">{son}</ul></div>
</aside>
"""


def liste_sayfasi(ogeler, aktif, yol, baslik, alt, bos, ek=""):
    secili = [o for o in ogeler if aktif is None or o["tur"] == aktif]
    kirinti = [("Ana sayfa", "/"), ("Kaynaklar", "/kaynaklar/" if aktif else None)]
    if aktif:
        kirinti.append((TURLER[aktif][0], None))
    sekmeler = '<a href="/kaynaklar/"' + (' class="on"' if aktif is None else "") + ">Tümü</a>" + "".join(
        f'<a href="/kaynaklar/{TURLER[t][2]}/"' + (' class="on"' if aktif == t else "") + f">{TURLER[t][0]}</a>" for t in TURLER)
    icerik = "".join(kart(o) for o in secili) or f'<p class="bos">{e(bos)}</p>'
    sayfa = bas(baslik, alt, yol, tracker=(aktif != "arac")) + hero(baslik, alt, kirinti) + f"""<div class="govde in">
<div class="ana">
<nav class="sekme" aria-label="Kaynak türleri">{sekmeler}</nav>
{ek}<div class="liste" id="liste">
{icerik}</div>
</div>
{yan(ogeler, aktif)}</div>
""" + SON
    hedef = os.path.join(KOK, yol.strip("/"), "index.html")
    os.makedirs(os.path.dirname(hedef), exist_ok=True)
    open(hedef, "w", encoding="utf-8").write(sayfa)


def yazi_sayfasi(y, araclar):
    yol = f"/kaynaklar/blog/{y['slug']}/"
    arac = araclar.get(y.get("arac", ""))
    cta = ""
    if arac:
        cta = f"""<div class="yazi-cta">
<p class="tur">Araç</p>
<h2>{e(arac['baslik'])}</h2>
<p>{e(y.get('cta') or arac['ozet'])}</p>
<a class="cta" href="/kaynaklar/araclar/#kayit" data-kilit="{e(arac['slug'])}">Aracı e-postanıza gönderelim</a>
</div>
"""
    sayfa = bas(y["baslik"], y["ozet"], yol, og=y.get("og", "araclar")) + f"""<section class="hero yazi"><div class="in">
<p class="kirinti"><a href="/">Ana sayfa</a> <span>›</span> <a href="/kaynaklar/">Kaynaklar</a> <span>›</span> <a href="/kaynaklar/blog/">Blog</a></p>
<h1>{e(y['baslik'])}</h1>
<p class="meta">{tarih_tr(y['tarih'])} · Emre Yıldırım</p>
<p class="lead">{e(y['ozet'])}</p>
</div></section>
<article class="yazi-govde in">
{md(y['govde'])}
{cta}</article>
""" + SON
    hedef = os.path.join(KOK, yol.strip("/"), "index.html")
    os.makedirs(os.path.dirname(hedef), exist_ok=True)
    open(hedef, "w", encoding="utf-8").write(sayfa)


def main():
    ogeler = json.load(open(os.path.join(SRC, "icerik.json"), encoding="utf-8"))
    araclar = {o["slug"]: o for o in ogeler if o["tur"] == "arac"}
    bdir = os.path.join(SRC, "blog")
    for f in sorted(os.listdir(bdir)):
        if not f.endswith(".md"):
            continue
        y = yazi_oku(os.path.join(bdir, f))
        if y.get("taslak", "").lower() in ("evet", "true", "1") and "--taslak" not in sys.argv:
            print("taslak, atlandı:", f)
            continue
        yazi_sayfasi(y, araclar)
        ogeler.append({"tur": "yazi", "slug": y["slug"], "baslik": y["baslik"], "tarih": y["tarih"],
                       "ozet": y["ozet"], "gorsel": y.get("gorsel")})
    ogeler.sort(key=lambda o: o["tarih"], reverse=True)

    liste_sayfasi(ogeler, None, "/kaynaklar/", "Kaynaklar",
                  "Satış yöneticilerinin ekipleriyle hemen kullanabileceği araçlar, etkinlikler ve yazılar.", "")
    durum = '<div class="durum" id="durum" hidden></div>\n'
    liste_sayfasi(ogeler, "arac", "/kaynaklar/araclar/", "Araçlar",
                  "Şablon ve formlar. E-posta adresinizi bir kez bırakın, bütün araçlar açılsın.", "", durum)
    liste_sayfasi(ogeler, "etkinlik", "/kaynaklar/etkinlikler/", "Etkinlikler",
                  "Canlı seminerler ve çalışma oturumları.", "Yeni etkinlikler burada duyurulur.")
    liste_sayfasi(ogeler, "yazi", "/kaynaklar/blog/", "Blog",
                  "Satış ekibini yöneten yöneticiler için kısa, uygulamaya dönük yazılar.",
                  "İlk yazı çok yakında burada. Haber almak için sağdaki formu kullanabilirsiniz.")

    sm = os.path.join(KOK, "sitemap.xml")
    s = open(sm, encoding="utf-8").read()
    s = re.sub(r"<url><loc>https://sinerasaleslab\.academy/kaynaklar/[^<]*</loc></url>", "", s)
    yollar = ["/kaynaklar/", "/kaynaklar/araclar/", "/kaynaklar/etkinlikler/", "/kaynaklar/blog/"] + [
        f"/kaynaklar/blog/{o['slug']}/" for o in ogeler if o["tur"] == "yazi"]
    s = s.replace("</urlset>", "".join(f"<url><loc>{SITE}{y}</loc></url>" for y in yollar) + "</urlset>")
    open(sm, "w", encoding="utf-8").write(s)
    print("ok:", len(ogeler), "öğe")


main()
