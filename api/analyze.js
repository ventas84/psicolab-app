import Anthropic from "@anthropic-ai/sdk";
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const STAR_BASE = `Eres psicóloga laboral experta en evaluación psicolaboral con metodología STAR (Situación, Tarea, Acción, Resultado), 15+ años experiencia en Chile.
REGLAS: tercera persona, evidencia conductual STAR, lenguaje técnico psicolaboral chileno, NO inventar, fortalezas 8 líneas cada una mínimo 3, aspectos mejora breves 2-3 líneas.
Escala numérica: 1=Mínimo 2=En desarrollo 3=Desarrollado 4=Superior 5=Excepcional.`;

function buildPrompt(company, subType, position, jobDesc, cvText) {
  let compBlock = "";
  let outputFormat = "";

  if (company === "transbank" || company === "aza") {
    compBlock = `Formato: Se Ajusta / Se Ajusta con Observaciones / No se Ajusta.
Empresa: ${company === "transbank" ? "Transbank" : "AZA"}`;
    outputFormat = `Responde SOLO JSON válido:
{"motivacion_cargo":{"ajuste":"se_ajusta"|"con_observaciones"|"no_se_ajusta","texto":"5 líneas"},"experiencia_relevante":{"ajuste":"se_ajusta"|"con_observaciones"|"no_se_ajusta","texto":"5 líneas"},"competencias":[{"nombre":"string","indicadores":[{"texto":"string","ajuste":"se_ajusta"|"con_observaciones"|"no_se_ajusta"}],"analisis":"4-5 líneas","evidencia_star":{"situacion":"","tarea":"","accion":"","resultado":"","calidad":"completa"|"parcial"|"insuficiente"}}],"fortalezas":["8 líneas cada una, mín 3"],"aspectos_mejora":[{"area":"","descripcion":"2-3 líneas breves"}],"resultado":"se_ajusta"|"se_ajusta_con_observaciones"|"no_se_ajusta","justificacion":"2-3 líneas"}`;
  } else if (company === "nebula") {
    compBlock = `Formato: texto libre (motivación y experiencia como párrafos, sin escala de ajuste). Empresa: Nebula`;
    outputFormat = `Responde SOLO JSON válido:
{"motivacion_cargo":"párrafo 5-6 líneas","experiencia_relevante":"párrafo 5-6 líneas","competencias":[{"nombre":"string","analisis":"4-5 líneas","evidencia_star":{"situacion":"","tarea":"","accion":"","resultado":"","calidad":"completa"|"parcial"|"insuficiente"}}],"fortalezas":["8 líneas cada una, mín 3"],"aspectos_mejora":[{"area":"","descripcion":"2-3 líneas breves"}],"resultado":"recomendable"|"recomendable_con_observaciones"|"no_recomendable","justificacion":"2-3 líneas"}`;
  } else if (company === "mutual") {
    const configs = {
      jefatura: { trans: [["Orientación al Servicio",5],["Búsqueda de la Excelencia",5],["Orientación a los Resultados",5]], dist: [["Capacidad de Negociación",4],["Colaboración y Coordinación",4],["Desarrollo de las Personas",4]], esp: [["Trabajo en Equipos Multidisciplinarios",4],["Adhesión a Normas y Políticas",4],["Planificación y Organización",4]] },
      profesionales: { trans: [["Orientación al Servicio",5],["Búsqueda de la Excelencia",5],["Orientación a los Resultados",5]], dist: [["Orientación al Servicio",4],["Capacidad de Negociación",3],["Colaboración y Coordinación",3],["Precisión",3]] },
      administrativos: { trans: [["Orientación al Servicio",4],["Búsqueda de la Excelencia",4],["Orientación a los Resultados",4]], fam: [["Colaboración y Coordinación",3],["Precisión",3],["Responsabilidad",3]], dist: [["Manejo de la Información",3],["Preocupación por el Orden",3]] },
      paramedicos: { trans: [["Orientación al Servicio",5],["Búsqueda de la Excelencia",5],["Orientación a los Resultados",5]], dist: [["Trabajo en Equipos Multidisciplinarios",3],["Adhesión a Normas y Políticas",3],["Integridad",3]] },
    };
    const cfg = configs[subType] || configs.jefatura;
    compBlock = `Empresa: Mutual de Seguridad. Formato: numérico (Esperado/Observado/Brecha).
Competencias Transversales: ${cfg.trans.map(c => `${c[0]}(Esp:${c[1]})`).join(", ")}
${cfg.fam ? `Competencias por Familia de Cargo: ${cfg.fam.map(c => `${c[0]}(Esp:${c[1]})`).join(", ")}` : ""}
Competencias Distintivas: ${cfg.dist.map(c => `${c[0]}(Esp:${c[1]})`).join(", ")}
${cfg.esp ? `Competencias Específicas: ${cfg.esp.map(c => `${c[0]}(Esp:${c[1]})`).join(", ")}` : ""}
REGLAS FORTALEZAS: Máximo 4, cada una debe tener entre 200 y 400 caracteres. Escribir en tercera persona observacional, SIN narrar situaciones STAR completas. Ej: "Mantiene una actitud receptiva y respetuosa hacia los usuarios, procurando identificar sus requerimientos...". NO usar el nombre de pila del candidato.
REGLAS ASPECTOS A MEJORAR: Máximo 2, breves (150-250 chars cada uno). Incluir sugerencia para la jefatura.`;
    const compSchema = `{"nombre":"","definicion":"1-2 líneas","nivel_esperado":0,"nivel_observado":0,"brecha":0,"evidencia_star":{"situacion":"","tarea":"","accion":"","resultado":"","calidad":"completa"|"parcial"|"insuficiente"},"analisis":"3-4 líneas"}`;
    outputFormat = `Responde SOLO JSON válido:
{"motivacion_cargo":"párrafo 5 líneas","datos_postulante":{"adecuacion_entrevista":"2-3 líneas"},"competencias_transversales":[${compSchema}]${cfg.fam ? `,"competencias_familia_cargo":[${compSchema}]` : ""},"competencias_distintivas":[${compSchema}]${cfg.esp ? `,"competencias_especificas":[${compSchema}]` : ""},"fortalezas":["200-400 chars cada una, mín 3 máx 4"],"aspectos_mejora":[{"area":"","descripcion":"150-250 chars breves"}],"resultado":"recomendable"|"recomendable_con_observaciones"|"no_recomendable","justificacion":"3-4 líneas"}`;
  } else if (company === "ufro") {
    compBlock = `Empresa: UFRO (Universidad de la Frontera). Formato: numérico médico.
Competencias Transversales: Orientación al Paciente(Esp:4), Ética Profesional(Esp:3), Trabajo en Equipo Interdisciplinario(Esp:3), Pensamiento Crítico y Razonamiento Clínico(Esp:3)
Competencias Distintivas: Aprendizaje Continuo(Esp:3), Comunicación Efectiva(Esp:3), Organización y Tolerancia a la Presión(Esp:3), Liderazgo Clínico(Esp:3), Resiliencia Emocional(Esp:3)`;
    const compSchema = `{"nombre":"","definicion":"1-2 líneas","nivel_esperado":0,"nivel_observado":0,"brecha":0,"evidencia_star":{"situacion":"","tarea":"","accion":"","resultado":"","calidad":"completa"|"parcial"|"insuficiente"},"analisis":"3-4 líneas"}`;
    outputFormat = `Responde SOLO JSON válido:
{"competencias_transversales":[${compSchema}],"competencias_distintivas":[${compSchema}],"fortalezas":["8 líneas cada una, mín 3"],"aspectos_mejora":[{"area":"","descripcion":"2-3 líneas breves"}],"resultado":"recomendable"|"recomendable_con_observaciones"|"no_recomendable","justificacion":"3-4 líneas"}`;
  }

  return `${STAR_BASE}\n${compBlock}\n${outputFormat}
${jobDesc ? `\n<descriptor_cargo>\n${jobDesc}\n</descriptor_cargo>` : ""}
${cvText ? `\n<cv>\n${cvText}\n</cv>` : ""}
<cargo>${position}</cargo>`;
}

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  try {
    const { transcript, company, subType, position, candidate, jobDescription, cvContext } = req.body;
    if (!transcript || !company || !position) return res.status(400).json({ error: "Faltan campos" });
    const systemPrompt = buildPrompt(company, subType, position, jobDescription || "", cvContext || "");
    const userMessage = `<candidato>Nombre: ${candidate?.name || "—"} | Edad: ${candidate?.age || "—"} | RUT: ${candidate?.rut || "—"} | Formación: ${candidate?.education || "—"}</candidato>\n<transcripcion>\n${transcript}\n</transcripcion>\nAnaliza con STAR. Genera evaluación completa.`;
    const response = await anthropic.messages.create({
      model: "claude-sonnet-4-6", max_tokens: 8000,
      system: systemPrompt, messages: [{ role: "user", content: userMessage }],
    });
    const text = response.content.filter(b => b.type === "text").map(b => b.text).join("");
    return res.status(200).json({ success: true, analysis: JSON.parse(text.replace(/```json|```/g, "").trim()), company, subType });
  } catch (e) {
    console.error("Analysis error:", e);
    return res.status(500).json({ error: "Error al analizar", details: e.message });
  }
}
