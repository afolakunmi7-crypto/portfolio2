// Vercel serverless function: POST /api/generate
// Receives { text }, asks OpenAI for an article + carousel + video headline as JSON.
module.exports = async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Use POST." });
  const key = process.env.OPENAI_API_KEY;
  if (!key) return res.status(500).json({ error: "The server is missing OPENAI_API_KEY." });
  try {
    const text = String((req.body && req.body.text) || "").trim();
    if (text.length < 20) return res.status(400).json({ error: "The transcript is too short." });
    if (text.length > 12000) return res.status(413).json({ error: "The transcript is too long (12,000 characters max)." });
    const system = `You are a careful content editor for YOLU, a sustainability and communications studio.
Turn the speaker's transcript into content. Use ONLY what the speaker said: never invent facts, numbers, names or quotes.
Write in the same language as the transcript. Keep the speaker's meaning and voice.
Return ONLY JSON with this shape:
{"headline":string,"intro":string,
"sections":[{"h":string,"b":string}] (3 to 4 items),
"takeaways":[string] (3 to 5 items),
"caption":string (social media caption, under 280 characters),
"slides":[{"t":string (max 8 words),"b":string (max 25 words)}] (4 to 6 items: opening hook, main points, supporting info, key takeaway; do NOT include a call to action),
"videoHeadline":string (max 8 words)}`;
    const r = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        response_format: { type: "json_object" },
        temperature: 0.4,
        messages: [{ role: "system", content: system }, { role: "user", content: text }],
      }),
    });
    const j = await r.json();
    if (!r.ok) return res.status(502).json({ error: (j.error && j.error.message) || "Content generation failed." });
    const g = JSON.parse(j.choices[0].message.content);
    const ok = g && g.headline && g.intro && Array.isArray(g.sections) && Array.isArray(g.takeaways) && Array.isArray(g.slides) && g.slides.length >= 3;
    if (!ok) return res.status(502).json({ error: "The AI returned an unexpected format. Please try again." });
    g.slides = g.slides.slice(0, 6);
    return res.status(200).json(g);
  } catch (e) {
    return res.status(500).json({ error: "Content generation failed." });
  }
};
