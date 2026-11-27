// Vercel serverless function: POST /api/transcribe
// Receives a short audio clip (base64), sends it to OpenAI, returns { text }.
// Nothing is stored: the audio only lives in memory while this request runs.
module.exports = async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Use POST." });
  const key = process.env.OPENAI_API_KEY;
  if (!key) return res.status(500).json({ error: "The server is missing OPENAI_API_KEY." });
  try {
    const { audio, mime, translate, consent } = req.body || {};
    if (!consent) return res.status(400).json({ error: "Consent is required." });
    if (!audio || typeof audio !== "string") return res.status(400).json({ error: "No audio received." });
    const buf = Buffer.from(audio, "base64");
    if (buf.length > 3 * 1024 * 1024) return res.status(413).json({ error: "Audio is over the 3 MB limit." });
    const m = String(mime || "audio/webm").toLowerCase();
    const ext = m.includes("mpeg") || m.includes("mp3") ? "mp3" : m.includes("wav") ? "wav" : m.includes("mp4") || m.includes("m4a") ? "m4a" : "webm";
    const fd = new FormData();
    fd.append("file", new Blob([buf], { type: m.split(";")[0] }), "audio." + ext);
    // Translation to English uses whisper-1; plain transcription keeps the original language.
    fd.append("model", translate ? "whisper-1" : (process.env.OPENAI_TRANSCRIBE_MODEL || "gpt-4o-mini-transcribe"));
    const url = translate ? "https://api.openai.com/v1/audio/translations" : "https://api.openai.com/v1/audio/transcriptions";
    const r = await fetch(url, { method: "POST", headers: { Authorization: "Bearer " + key }, body: fd });
    const j = await r.json();
    if (!r.ok) return res.status(502).json({ error: (j.error && j.error.message) || "Transcription failed." });
    return res.status(200).json({ text: j.text || "" });
  } catch (e) {
    return res.status(500).json({ error: "Transcription failed." });
  }
};
module.exports.config = { api: { bodyParser: { sizeLimit: "4mb" } } };
