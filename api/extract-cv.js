import Anthropic from "@anthropic-ai/sdk";
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  try {
    const { cvText } = req.body;
    if (!cvText) return res.status(400).json({ error: "Falta cvText" });
    const response = await anthropic.messages.create({
      model: "claude-sonnet-4-6", max_tokens: 1000,
      system: 'Extrae datos del CV. Responde SOLO JSON: {"name":"","rut":"","age":"","education":"título, institución, año","lastJob":"","lastCompany":"","lastDates":"","phone":"","email":"","relevantExp":"resumen 1-2 líneas"}. Si un dato no aparece, deja "".',
      messages: [{ role: "user", content: cvText.substring(0, 5000) }],
    });
    const text = response.content.filter(b => b.type === "text").map(b => b.text).join("");
    return res.status(200).json({ success: true, candidate: JSON.parse(text.replace(/```json|```/g, "").trim()) });
  } catch (e) { return res.status(500).json({ error: "Error extrayendo CV", details: e.message }); }
}
