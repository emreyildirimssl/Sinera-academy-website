// kaynak-indir: kayıtlı kişiye aracı indirir. GET ?t=<token>&a=<slug>
// Token, kaynak_aboneleri'ndeki kişiye özel bağlantıdır; ilk indirme adresi de doğrulanmış sayar.
// Hediye bağlantısı: GET ?d=<kod> (kaynak_davetleri; kod tek bir araca bağlı, e-posta istemez).
import { createClient } from "jsr:@supabase/supabase-js@2";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Supabase HTML yanıtlarını düz metin sunar; hatada sitedeki araçlar sayfasına yönlendiririz.
function page(kod: string, status: number) {
  return new Response(null, {
    status: 302,
    headers: { Location: `https://sinerasaleslab.academy/kaynaklar/araclar/?h=${kod}&s=${status}`, "Cache-Control": "no-store" },
  });
}

function hexToBytes(h: string) {
  const s = h.startsWith("\\x") ? h.slice(2) : h;
  const out = new Uint8Array(s.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(s.substr(i * 2, 2), 16);
  return out;
}

function istemci() {
  return createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false },
  });
}

function dosya(arac: { dosya_adi: string; mime: string; icerik: unknown }) {
  const ascii = arac.dosya_adi.normalize("NFD").replace(/[^\x20-\x7E]/g, "").replace(/"/g, "");
  return new Response(hexToBytes(arac.icerik as string), {
    headers: {
      "Content-Type": arac.mime,
      "Content-Disposition": `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(arac.dosya_adi)}`,
      "Cache-Control": "private, no-store",
    },
  });
}

async function davet(kod: string) {
  if (!/^[a-z0-9-]{6,40}$/.test(kod)) return page("davet", 400);
  const db = istemci();
  const { data: dv } = await db
    .from("kaynak_davetleri")
    .select("kod, arac, bitis")
    .eq("kod", kod)
    .eq("aktif", true)
    .maybeSingle();
  if (!dv || (dv.bitis && dv.bitis < new Date().toISOString().slice(0, 10))) return page("davet", 404);
  const { data: arac } = await db
    .from("kaynak_araclari")
    .select("dosya_adi, mime, icerik")
    .eq("slug", dv.arac)
    .eq("aktif", true)
    .maybeSingle();
  if (!arac) return page("arac", 404);
  await db.from("kaynak_indirmeler").insert({ davet: dv.kod, arac: dv.arac });
  return dosya(arac);
}

Deno.serve(async (req) => {
  if (req.method !== "GET") return new Response("GET only", { status: 405 });
  const u = new URL(req.url);
  const d = (u.searchParams.get("d") ?? "").toLowerCase();
  if (d) return davet(d);
  const t = u.searchParams.get("t") ?? "";
  const a = (u.searchParams.get("a") ?? "").replace(/[^a-z0-9-]/g, "").slice(0, 60);
  if (!UUID.test(t) || !a) return page("bozuk", 400);

  const db = istemci();
  const { data: abone } = await db
    .from("kaynak_aboneleri")
    .select("id, dogrulandi_at")
    .eq("token", t)
    .is("geri_cekildi_at", null)
    .maybeSingle();
  if (!abone) return page("gecersiz", 404);

  const { data: arac } = await db
    .from("kaynak_araclari")
    .select("dosya_adi, mime, icerik")
    .eq("slug", a)
    .eq("aktif", true)
    .eq("abonelere", true)
    .maybeSingle();
  if (!arac) return page("arac", 404);

  if (!abone.dogrulandi_at) {
    await db.from("kaynak_aboneleri").update({ dogrulandi_at: new Date().toISOString() }).eq("id", abone.id);
  }
  await db.from("kaynak_indirmeler").insert({ abone_id: abone.id, arac: a });

  return dosya(arac);
});
