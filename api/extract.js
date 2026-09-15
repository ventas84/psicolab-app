export const config = { api: { bodyParser: { sizeLimit: "10mb" } } };
export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  try {
    const { file, filename } = req.body;
    if (!file || !filename) return res.status(400).json({ error: "Faltan campos" });
    const ext = filename.toLowerCase().split(".").pop();
    const buffer = Buffer.from(file, "base64");
    let text = "";
    if (ext === "txt") { text = buffer.toString("utf-8"); }
    else if (ext === "pdf") { const p = (await import("pdf-parse/lib/pdf-parse.js")).default; text = (await p(buffer)).text; }
    else if (ext === "docx") { const m = await import("mammoth"); text = (await m.extractRawText({ buffer })).value; }
    else if (ext === "doc") { text = buffer.toString("latin1").replace(/[\x00-\x1F\x80-\xFF]/g, " ").replace(/\s{2,}/g, " ").trim(); if (text.length < 50) return res.status(400).json({ error: "No se pudo leer .doc. Conviértelo a .docx o .pdf." }); }
    else return res.status(400).json({ error: "Formato no soportado. Usa PDF, DOCX o TXT." });
    return res.status(200).json({ success: true, text: text.trim(), chars: text.trim().length });
  } catch (e) { return res.status(500).json({ error: "Error al procesar", details: e.message }); }
}
