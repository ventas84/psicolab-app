import Anthropic from "@anthropic-ai/sdk";
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  try {
    const { position, competencies, jobDescription } = req.body;
    if (!position) return res.status(400).json({ error: "Falta position" });
    const response = await anthropic.messages.create({
      model: "claude-sonnet-4-6", max_tokens: 4000,
      system: 'Genera preguntas STAR por competencia. 2-3 preguntas por competencia con probes S-T-A-R. Responde SOLO JSON: {"motivacion":{"pregunta_principal":"","seguimiento":[""]},"competencias":[{"nombre":"","preguntas":[{"pregunta_star":"","probes":{"situacion":"","tarea":"","accion":"","resultado":""}}]}]}',
      messages: [{ role: "user", content: `Cargo: ${position}\n${competencies ? `Competencias: ${competencies}` : ""}\n${jobDescription ? `Descriptor:\n${jobDescription}` : ""}` }],
    });
    const text = response.content.filter(b => b.type === "text").map(b => b.text).join("");
    return res.status(200).json({ success: true, questions: JSON.parse(text.replace(/```json|```/g, "").trim()) });
  } catch (e) { return res.status(500).json({ error: "Error", details: e.message }); }
}
