// demo-istek-bildir: /demo/ sonundaki forma isim bırakan olunca iletisim@ adresine haber verir.
// Girdi almaz: bildirimi gitmemiş her istek için bir e-posta atar, iki kez çağrılması zararsızdır.
// E-postada kişisel veri yoktur; ad ve adres Supabase'de kalır.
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
  const { data: rows, error } = await db.from("demo_istekleri")
    .select("id, created_at").is("bildirim_at", null).order("created_at").limit(20);
  if (error) return new Response(error.message, { status: 500 });

  let sent = 0;
  for (const r of rows ?? []) {
    // önce satırı sahiplen ki paralel çağrılar iki kez göndermesin
    const { data: claimed } = await db.from("demo_istekleri")
      .update({ bildirim_at: new Date().toISOString() }).eq("id", r.id).is("bildirim_at", null).select("id");
    if (!claimed?.length) continue;
    const when = new Date(r.created_at).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul" });
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: FROM,
        to: [TO],
        subject: "Demo sayfasından yeni istek",
        text: `Demoyu izleyen biri adını ve e-postasını bıraktı.\nZaman: ${when}\n\n` +
          `Ad ve adres: Supabase > SSYE > Table Editor > demo_istekleri.`,
      }),
    });
    if (res.ok) sent++;
    else {
      console.error("resend", res.status, await res.text().catch(() => ""));
      await db.from("demo_istekleri").update({ bildirim_at: null }).eq("id", r.id);
    }
  }
  return new Response(JSON.stringify({ sent }), { headers: { "Content-Type": "application/json" } });
});
