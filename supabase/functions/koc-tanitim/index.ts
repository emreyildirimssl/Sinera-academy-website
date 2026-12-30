// koc-tanitim: Sinera Koç on the public home page. Separate from hipostar-chat:
// it reads no seller table and stores no conversation text. The browser sends the
// whole chat each time. Limits live in koc_tanitim_* (migration 20261230).
import { TALIMAT } from "./talimat.ts";

export const SINIR = { mesaj: 600, cevap: 1500, gecmis: 24 };
const MAX_TOKENS = 1500;
// USD per token, Claude Sonnet 5.5 and 5.6. Cache writes cost 1.25x input.
const FIYAT = { girdi: 2e-6, yazma: 2.5e-6, okuma: 0.1e-6, cikti: 10e-6 };

export type Mesaj = { rol: "ziyaretci" | "koc"; metin: string };

// Returns null unless the chat alternates and starts and ends with the visitor.
export function sohbetOku(v: unknown): Mesaj[] | null {
  if (!Array.isArray(v) || v.length < 1 || v.length > SINIR.gecmis || v.length % 2 === 0) return null;
  const out: Mesaj[] = [];
  for (const [i, m] of v.entries()) {
    const rol = i % 2 === 0 ? "ziyaretci" : "koc";
    const metin = typeof m?.metin === "string" ? m.metin.trim() : "";
    if (m?.rol !== rol || !metin) return null;
    if (metin.length > (rol === "koc" ? SINIR.cevap : SINIR.mesaj)) return null;
    out.push({ rol, metin });
  }
  return out;
}

type Kullanim = Partial<Record<
  "input_tokens" | "cache_creation_input_tokens" | "cache_read_input_tokens" | "output_tokens", number>>;
export const maliyet = (u: Kullanim) =>
  (u.input_tokens ?? 0) * FIYAT.girdi + (u.cache_creation_input_tokens ?? 0) * FIYAT.yazma +
  (u.cache_read_input_tokens ?? 0) * FIYAT.okuma + (u.output_tokens ?? 0) * FIYAT.cikti;
// Upper bound: Turkish text stays under one token per character.
export const tahmin = (s: Mesaj[]) =>
  (TALIMAT.length + s.reduce((n, m) => n + m.metin.length, 0)) * FIYAT.yazma + MAX_TOKENS * FIYAT.cikti;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
const YOGUN = "Şu anda cevap veremiyorum. Lütfen biraz sonra tekrar deneyin.";

async function izOf(req: Request, tuz: string) {
  // Through the site's rewrite, x-forwarded-for is Vercel's own server; the visitor is in Vercel's header.
  const ip = req.headers.get("x-vercel-forwarded-for") ?? req.headers.get("cf-connecting-ip") ?? "bilinmiyor";
  const gun = new Date().toISOString().slice(0, 10);
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${gun}|${tuz}|${ip}`));
  return [...new Uint8Array(buf)].slice(0, 12).map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function isle(req: Request, env: (k: string) => string | undefined): Promise<Response> {
  if (req.method !== "POST") return json({ hata: "POST" }, 405);
  const key = env("SUPABASE_SERVICE_ROLE_KEY")!;
  const db = async (yol: string, body?: unknown) => {
    const r = await fetch(`${env("SUPABASE_URL")}/rest/v1/${yol}`, {
      method: body ? "POST" : "GET",
      headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!r.ok) throw new Error(`db ${yol} ${r.status}`);
    const t = await r.text();
    return t ? JSON.parse(t) : null;
  };
  try {
    const ham = await req.text();
    if (ham.length > 60_000) return json({ hata: "Sohbet çok uzadı." }, 413);
    let b: { islem?: string; kod?: string; sohbet?: unknown };
    try {
      b = JSON.parse(ham) ?? {};
    } catch {
      return json({ hata: "Mesaj okunamadı." }, 400);
    }
    const ayar = (await db("koc_tanitim_ayar?select=acik,deneme_kodu,model"))[0];
    const acik = ayar.acik || (typeof b.kod === "string" && b.kod === ayar.deneme_kodu);
    if (b.islem === "durum") return json({ acik }); // the page shows the chat only if open
    if (!acik) return json({ hata: "Sohbet şu anda kapalı.", kapali: true }, 403);

    const sohbet = sohbetOku(b.sohbet);
    if (!sohbet) return json({ hata: `Mesaj en fazla ${SINIR.mesaj} karakter olabilir.` }, 422);
    const api = env("ANTHROPIC_API_KEY_NERA");
    if (!api) return json({ hata: YOGUN }, 503);

    const ayrilan = tahmin(sohbet);
    const izin = await db("rpc/koc_tanitim_ayir", { p_iz: await izOf(req, key), p_tahmin: ayrilan });
    if (izin !== "tamam")
      return json({
        bitti: true,
        hata: izin === "ziyaretci"
          ? "Bugünlük tanıtım sohbetimizin sonuna geldik. Devamını Emre Yildirim ile konuşabilirsiniz."
          : "Bugün çok konuştum, yarın yine buradayım. Sorunuzu iletisim@sinerasaleslab.academy adresine de yazabilirsiniz.",
      }, 429);

    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": api, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      signal: AbortSignal.timeout(40_000),
      body: JSON.stringify({
        model: ayar.model,
        max_tokens: MAX_TOKENS,
        output_config: { effort: "low" },
        system: [{ type: "text", text: TALIMAT, cache_control: { type: "ephemeral" } }],
        messages: sohbet.map((m) => ({ role: m.rol === "koc" ? "assistant" : "user", content: m.metin })),
      }),
    });
    if (!r.ok) {
      console.error("anthropic", r.status, (await r.text()).slice(0, 300));
      await db("rpc/koc_tanitim_kapat", { p_fark: -ayrilan }); // failed calls are not billed
      return json({ hata: YOGUN }, 502);
    }
    const c = await r.json();
    await db("rpc/koc_tanitim_kapat", { p_fark: maliyet(c.usage ?? {}) - ayrilan });
    const metin = (c.content ?? []).filter((x: { type: string }) => x.type === "text")
      .map((x: { text: string }) => x.text).join("").trim().slice(0, SINIR.cevap);
    if (!metin || c.stop_reason === "refusal") return json({ hata: "Buna cevap veremiyorum. Başka bir şey sorabilirsiniz." }, 422);
    return json({ metin });
  } catch (e) {
    console.error("koc-tanitim", e instanceof Error ? e.message : e); // never the chat text
    return json({ hata: YOGUN }, 502);
  }
}

if (typeof Deno !== "undefined") Deno.serve((req) => isle(req, (k) => Deno.env.get(k)));
