// Gizli aracı: API anahtarını Netlify ayarlarından alır, oyuncular göremez.
export default async (req) => {
  if (req.method !== "POST") return new Response("Sadece POST", { status: 405 });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return Response.json({ error: "GEMINI_API_KEY Netlify ayarlarına eklenmemiş." }, { status: 500 });
  const body = await req.text();
  const model = process.env.GEMINI_MODEL || "gemini-flash-latest";
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body
  });
  return new Response(await r.text(), { status: r.status, headers: { "Content-Type": "application/json" } });
};
