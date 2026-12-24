// soz-bildir: "Söz Satış Yöneticisinde" konuğu cevabını gönderince iletisim@ adresine haber verir.
// Girdi almaz: bildirimi gitmemiş her gönderim için bir e-posta atar, iki kez çağrılması zararsızdır.
// E-postada kişisel veri yoktur; ad ve cevaplar Supabase'de kalır.
import { createClient } from "jsr:@supabase/supabase-js@2";

const TO = Deno.env.get("NOTIFY_TO") ?? "iletisim@sinerasaleslab.academy";
const FROM = Deno.env.get("NOTIFY_FROM") ?? "Sinera Academy <bildirim@bildirim.sinerasaleslab.academy>";

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("POST only", { status: 405 });
  const key = Deno.env.get("RESEND_API_KEY");
  if (!key) return new Response("no RESEND_API_KEY", { status: 503 });
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false },
  });
  const { data: rows, error } = await db
    .from("soz_konuklari")
    .select("id, gonderildi_at")
    .not("gonderildi_at", "is", null)
    .is("bildirim_at", null)
    .order("gonderildi_at")
    .limit(20);
  if (error) return new Response(error.message, { status: 500 });

  let sent = 0;
  for (const r of rows ?? []) {
    // önce satırı sahiplen ki paralel çağrılar iki kez göndermesin
    const { data: claimed } = await db
      .from("soz_konuklari")
      .update({ bildirim_at: new Date().toISOString() })
      .eq("id", r.id)
      .is("bildirim_at", null)
      .select("id");
    if (!claimed?.length) continue;
    const when = new Date(r.gonderildi_at).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul" });
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: FROM,
        to: [TO],
        subject: "Söz Satış Yöneticisinde: yeni konuk cevabı",
        text:
          `Bir konuk cevaplarını gönderdi (${when}).\n\n` +
          `Ad ve cevaplar bu e-postada yer almaz. Ayrıntılar: Supabase > SSYE > Table Editor > soz_konuklari.`,
      }),
    });
    if (res.ok) sent++;
    else {
      console.error("resend", res.status, await res.text().catch(() => ""));
      await db.from("soz_konuklari").update({ bildirim_at: null }).eq("id", r.id);
    }
  }
  return new Response(JSON.stringify({ sent }), { headers: { "Content-Type": "application/json" } });
});
