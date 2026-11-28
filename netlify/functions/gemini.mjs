// Gizli aracı: API anahtarını Netlify ayarlarından alır, oyuncular göremez.
// Bir model yoğunsa sıradaki modeli dener.
const MODELS = ["gemini-flash-latest", "gemini-flash-lite-latest", "gemini-2.5-flash", "gemini-2.5-flash-lite"];

export default async (req) => {
  if (req.method !== "POST") return new Response("Sadece POST", { status: 405 });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return Response.json({ error: "GEMINI_API_KEY Netlify ayarlarına eklenmemiş." }, { status: 500 });
  const body = await req.text();
  const models = process.env.GEMINI_MODEL ? [process.env.GEMINI_MODEL, ...MODELS] : MODELS;

  let last = null;
  for (const model of models) {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body
    });
    const text = await r.text();
    last = { status: r.status, text };
    // Yoğunluk (503), kota (429) veya model bulunamadı (404) ise sıradaki modele geç
    if (r.status === 503 || r.status === 429 || r.status === 404) continue;
    return new Response(text, { status: r.status, headers: { "Content-Type": "application/json" } });
  }
  return new Response(last.text, { status: last.status, headers: { "Content-Type": "application/json" } });
};
