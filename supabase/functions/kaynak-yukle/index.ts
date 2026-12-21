// kaynak-yukle: kaynak_araclari tablosuna araç dosyası yükler ya da günceller (yalnızca yönetici).
// POST JSON {anahtar, slug, baslik, aciklama, dosya_adi, mime, b64, sira, aktif}
// Anahtar kodda tutulmaz; yalnızca SHA-256 özeti vardır. Yeni anahtar için özeti değiştirip yeniden yayınlayın.
import { createClient } from "jsr:@supabase/supabase-js@2";

const HASH = "9cec6b5025f776b1aef129f45a768c487f6d391f05f726127945159e611a98d0";

async function sha256(s: string) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("POST only", { status: 405 });
  const b = await req.json().catch(() => null);
  if (!b || typeof b.anahtar !== "string" || (await sha256(b.anahtar)) !== HASH) return new Response("yetkisiz", { status: 401 });
  if (!/^[a-z0-9-]{2,60}$/.test(b.slug ?? "")) return new Response("slug", { status: 400 });
  const bin = atob(b.b64 ?? "");
  let hex = "";
  for (let i = 0; i < bin.length; i++) hex += bin.charCodeAt(i).toString(16).padStart(2, "0");
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false },
  });
  const { error } = await db.from("kaynak_araclari").upsert({
    slug: b.slug, baslik: b.baslik, aciklama: b.aciklama ?? null, dosya_adi: b.dosya_adi, mime: b.mime,
    icerik: "\\x" + hex, sira: b.sira ?? 100, aktif: b.aktif ?? true, updated_at: new Date().toISOString(),
  });
  if (error) return new Response(error.message, { status: 500 });
  return new Response(JSON.stringify({ ok: true, bytes: bin.length }), { headers: { "Content-Type": "application/json" } });
});
