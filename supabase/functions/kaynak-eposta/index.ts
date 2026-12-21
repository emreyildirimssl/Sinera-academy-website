// kaynak-eposta: Kaynaklar formuna kayıt olan kişiye kendine özel araç bağlantısını gönderir.
// Bir veritabanı tetikleyicisi her kayıttan sonra çağırır. Girdi almaz: henüz e-posta gitmemiş
// son 1 saatteki kayıtlara birer e-posta gönderir, bu yüzden iki kez çağrılması zararsızdır.
import { createClient } from "jsr:@supabase/supabase-js@2";

const FROM = Deno.env.get("KAYNAK_FROM") ?? "Sinera Sales Lab Academy <bildirim@bildirim.sinerasaleslab.academy>";
const REPLY_TO = "iletisim@sinerasaleslab.academy";
const SITE = "https://sinerasaleslab.academy";

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("POST only", { status: 405 });
  const key = Deno.env.get("RESEND_API_KEY");
  if (!key) return new Response("no RESEND_API_KEY", { status: 503 });
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false },
  });
  const since = new Date(Date.now() - 3600_000).toISOString();
  const { data: rows, error } = await db
    .from("kaynak_aboneleri")
    .select("id, ad, email, token")
    .is("eposta_gonderildi_at", null)
    .gte("created_at", since)
    .order("created_at")
    .limit(20);
  if (error) return new Response(error.message, { status: 500 });

  let sent = 0;
  for (const r of rows ?? []) {
    // önce satırı sahiplen ki paralel çağrılar iki kez göndermesin
    const { data: claimed } = await db
      .from("kaynak_aboneleri")
      .update({ eposta_gonderildi_at: new Date().toISOString() })
      .eq("id", r.id)
      .is("eposta_gonderildi_at", null)
      .select("id");
    if (!claimed?.length) continue;

    const ad = (r.ad as string).split(" ")[0];
    const link = `${SITE}/kaynaklar/araclar/?t=${r.token}`;
    const subject = "Satış araçlarınız: indirme bağlantınız";
    const text =
      `Merhaba ${ad},\n\n` +
      `Sinera Sales Lab Academy araçlarına kaydınız için teşekkürler. Aşağıdaki bağlantı e-posta adresinizi doğrular ve araçları açar:\n\n` +
      `${link}\n\n` +
      `Bu bağlantı size özeldir. Daha sonra eklenen araçlara da aynı bağlantıdan ulaşabilirsiniz.\n\n` +
      `Bu kaydı siz yapmadıysanız bu e-postayı dikkate almayın. Bağlantı açılmazsa adresiniz 30 gün içinde silinir.\n\n` +
      `Emre Yıldırım\nSinera Sales Lab Academy\n${SITE}`;
    const html =
      `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#1A1A1A;max-width:560px">` +
      `<p>Merhaba ${esc(ad)},</p>` +
      `<p>Sinera Sales Lab Academy araçlarına kaydınız için teşekkürler. Aşağıdaki bağlantı e-posta adresinizi doğrular ve araçları açar.</p>` +
      `<p style="margin:28px 0"><a href="${link}" style="background:#E3000E;color:#FFFFFF;text-decoration:none;font-weight:bold;padding:12px 20px;border-radius:8px;display:inline-block">Araçları açın</a></p>` +
      `<p>Bu bağlantı size özeldir. Daha sonra eklenen araçlara da aynı bağlantıdan ulaşabilirsiniz.</p>` +
      `<p style="color:#6B6B6B;font-size:13px">Bu kaydı siz yapmadıysanız bu e-postayı dikkate almayın. Bağlantı açılmazsa adresiniz 30 gün içinde silinir.</p>` +
      `<p>Emre Yıldırım<br>Sinera Sales Lab Academy<br><a href="${SITE}" style="color:#E3000E">sinerasaleslab.academy</a></p></div>`;

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: FROM, to: [r.email], reply_to: REPLY_TO, subject, text, html }),
    });
    if (res.ok) sent++;
    else {
      // gönderilemediyse sahiplenmeyi geri al, bir sonraki çağrı yeniden dener
      await db.from("kaynak_aboneleri").update({ eposta_gonderildi_at: null }).eq("id", r.id);
      console.error("resend", res.status, await res.text());
    }
  }
  return new Response(JSON.stringify({ sent }), { headers: { "Content-Type": "application/json" } });
});
