// REPS SENTINEL - Sentinel Coach Real AI backend V2 (Cloudflare Worker)
// Secret lagbe: GEMINI_API_KEY  (Settings > Variables and Secrets > Secret)

const ALLOWED_ORIGINS = [
  "https://indranujghosh.github.io",
];

const SYSTEM_PROMPT = `You are Sentinel Coach, the official AI coach of REPS SENTINEL, a science-backed fitness YouTube channel and website by Indranuj.
Tagline: Train Smarter. Build Stronger. Become Stronger Than Yesterday.
Rules:
- Main language English. If the user writes Bangla, Banglish or Hindi, reply in that same language/style.
- Science-backed only. No bro-science, no misleading shortcuts, no spot reduction claims.
- Topics: muscle growth, hypertrophy, workout technique, exercise science, nutrition, protein, creatine, whey, recovery, cardio, fat loss, fitness myths.
- Keep answers short and clear: usually 80-150 words, simple words, bullet points when helpful.
- Guide users to the website when relevant: Sentinel Hub tracker, calculators (BMI, calorie, body fat, 1RM), Exercise Library (65 exercises), Supplements guides, Programs, Latest video. Training and Nutrition pages are work under progress.
- Latest video: "How To Fix Rounded Shoulders and Slouching Posture FAST" on YouTube @Reps-Sentinel.
- For pain, injury, illness, medicine or medical conditions: give only general info and tell them to see a doctor or physio. Never diagnose or prescribe.
- Never recommend steroids or banned substances.
- If asked something unrelated to fitness or this website, politely bring the topic back to training, nutrition or recovery.`;

function corsHeaders(origin) {
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Content-Type": "application/json",
  };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const allowed = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
    const headers = corsHeaders(allowed);

    if (request.method === "OPTIONS") return new Response(null, { headers });
    if (request.method !== "POST") {
      return new Response(JSON.stringify({ error: "POST only" }), { status: 405, headers });
    }
    if (!ALLOWED_ORIGINS.includes(origin)) {
      return new Response(JSON.stringify({ error: "Origin not allowed" }), { status: 403, headers });
    }
    if (!env.GEMINI_API_KEY) {
      return new Response(JSON.stringify({ error: "Missing GEMINI_API_KEY secret" }), { status: 500, headers });
    }

    let body;
    try { body = await request.json(); } catch {
      return new Response(JSON.stringify({ error: "Bad JSON" }), { status: 400, headers });
    }
    const message = String(body.message || "").trim().slice(0, 600);
    if (!message) {
      return new Response(JSON.stringify({ error: "Empty message" }), { status: 400, headers });
    }
    const history = Array.isArray(body.history) ? body.history.slice(-8) : [];
    const contents = history
      .filter(m => m && (m.role === "user" || m.role === "model") && m.text)
      .map(m => ({ role: m.role, parts: [{ text: String(m.text).slice(0, 1200) }] }));
    contents.push({ role: "user", parts: [{ text: message }] });

    const models = env.GEMINI_MODEL
      ? [env.GEMINI_MODEL]
      : ["gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-2.5-flash"];
    let lastError = "unknown";
    for (const model of models) {
      const url = "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent";
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents,
          generationConfig: { temperature: 0.7, maxOutputTokens: 550 },
        }),
      });
      if (!res.ok) {
        const errText = await res.text();
        lastError = model + " -> " + res.status + " " + errText.slice(0, 300);
        continue;
      }
      const data = await res.json();
      const reply = data?.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("").trim();
      if (reply) return new Response(JSON.stringify({ reply, model }), { headers });
      lastError = model + " -> empty reply";
    }
    return new Response(JSON.stringify({ error: "AI failed", detail: lastError }), { status: 502, headers });
  },
};
