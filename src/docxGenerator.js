import JSZip from "jszip";

// Template file mapping per company
const TEMPLATE_MAP = {
  aza: "/templates/aza.docx",
  transbank: "/templates/transbank.docx",
  mutual_jefatura: "/templates/mutual_jefatura.docx",
  mutual_profesionales: "/templates/mutual_profesionales.docx",
  mutual_administrativos: "/templates/mutual_administrativos.docx",
  mutual_paramedicos: "/templates/mutual_paramedicos.docx",
  nebula: "/templates/nebula.docx",
  ufro: "/templates/ufro.docx",
};

// Nivel labels for Mutual sub-types
const MUTUAL_NIVEL = {
  jefatura: "Jefaturas",
  profesionales: "Profesionales y Especialistas",
  administrativos: "Administrativos y Técnicos",
  paramedicos: "Paramédicos Conductores",
};

// X marking helper — sets X on the matching result, clears others
function buildXMarking(resultado) {
  const res = resultado || "";
  const isRec = res === "recomendable" || res === "se_ajusta";
  const isObs = res === "recomendable_con_observaciones" || res === "se_ajusta_con_observaciones";
  const isNo  = res === "no_recomendable" || res === "no_se_ajusta";
  return {
    "{{X_REC}}": isRec ? "X" : "",
    "{{X_OBS}}": isObs ? "X" : "",
    "{{X_NO}}":  isNo  ? "X" : "",
  };
}

// Fortalezas helper — maps array to FORT_0..FORT_N
function buildFortalezas(fortalezas) {
  const r = {};
  (fortalezas || []).forEach((f, i) => {
    r[`{{FORT_${i}}}`] = f;
    r[`{{FORT_${i + 1}}}`] = f; // templates use both 0-indexed and 1-indexed
    r[`{{FORTALEZA_${i + 1}}}`] = f;
  });
  return r;
}

// Aspectos helper
function buildAspectos(aspectos) {
  const r = {};
  const asps = aspectos || [];
  asps.forEach((a, i) => {
    r[`{{ASP_${i + 1}}}`] = typeof a === "string" ? a : `${a.area}: ${a.descripcion}`;
  });
  // Also set combined text for templates that use single field
  const aspText = asps.map(a => typeof a === "string" ? a : `${a.area}: ${a.descripcion}`).join("\n\n");
  r["{{ASPECTO_MEJORA}}"] = aspText;
  if (!r["{{ASP_1}}"]) r["{{ASP_1}}"] = aspText;
  return r;
}

// Motivation text helper
function getMotivacion(analysis) {
  const mot = analysis.motivacion_cargo;
  return typeof mot === "string" ? mot : (mot?.texto || mot?.analisis || "");
}

function buildReplacements(company, analysis, candidate, position) {
  const r = {};
  const today = new Date().toLocaleDateString("es-CL", { day: "numeric", month: "long", year: "numeric" });

  // Common fields
  r["{{NOMBRE}}"] = candidate.name || "";
  r["{{RUT}}"] = candidate.rut || "";
  r["{{EDAD}}"] = candidate.age || "";
  r["{{FORMACION}}"] = candidate.education || "";
  r["{{FECHA}}"] = today;
  r["{{CARGO}}"] = position;

  // ── AZA / TRANSBANK / NEBULA ──
  if (company === "aza" || company === "transbank" || company === "nebula") {
    r["{{TELEFONO}}"] = candidate.phone || "";
    r["{{MAIL}}"] = candidate.email || "";
    r["{{PRETENSIONES}}"] = candidate.pretensiones || "No refiere";
    r["{{CARGO_SHORT}}"] = position;
    r["{{NOMBRE_CORTO}}"] = (candidate.name || "").split(" ").slice(0, 2).join(" ");

    if (company === "transbank") {
      r["{{RENTA_ACTUAL}}"] = candidate.rentaActual || "No refiere";
    }

    r["{{MOTIVACION_TEXTO}}"] = getMotivacion(analysis);
    const exp = analysis.experiencia_relevante;
    r["{{EXPERIENCIA_TEXTO}}"] = typeof exp === "string" ? exp : (exp?.texto || exp?.analisis || "");

    if (analysis.competencias) {
      analysis.competencias.forEach((c, i) => {
        r[`{{ANALISIS_C${i + 1}}}`] = c.analisis || c.analisis_cualitativo || "";
      });
    }

    Object.assign(r, buildFortalezas(analysis.fortalezas));
    Object.assign(r, buildAspectos(analysis.aspectos_mejora));

    const resMap = { se_ajusta: "Se ajusta", se_ajusta_con_observaciones: "Se ajusta con observaciones", no_se_ajusta: "No se ajusta", recomendable: "Se ajusta", recomendable_con_observaciones: "Se ajusta con observaciones", no_recomendable: "No se ajusta" };
    r["{{RESULTADO_TEXTO}}"] = resMap[analysis.resultado] || "Se ajusta con observaciones";
    r["{{CONCLUSION_CIERRE}}"] = ", dado que reúne las competencias para el óptimo desempeño del puesto.";
    Object.assign(r, buildXMarking(analysis.resultado));
  }

  // ── MUTUAL JEFATURA ──
  if (company === "mutual_jefatura") {
    r["{{ULTIMO_CARGO}}"] = candidate.lastJob || "";
    r["{{EMPRESA}}"] = candidate.lastCompany || "";
    r["{{FECHAS_CARGO}}"] = candidate.lastDates || "";
    r["{{NIVEL_CARGO}}"] = MUTUAL_NIVEL.jefatura;
    r["{{EXPERIENCIA_RELEVANTE}}"] = candidate.relevantExp || "";
    r["{{ADECUACION}}"] = analysis.datos_postulante?.adecuacion_entrevista || "";
    r["{{MOTIVACION}}"] = getMotivacion(analysis);

    // Transversales (T1-T3)
    (analysis.competencias_transversales || []).forEach((c, i) => {
      const code = `T${i + 1}`;
      r[`{{OBS_${code}}}`] = String(c.nivel_observado || "");
      r[`{{BR_${code}}}`] = String(c.brecha || "0");
    });
    // Familia de cargo (F1-F3)
    const fam = analysis.competencias_familia_cargo || analysis.competencias_distintivas || [];
    fam.forEach((c, i) => {
      const code = `F${i + 1}`;
      r[`{{OBS_${code}}}`] = String(c.nivel_observado || "");
      r[`{{BR_${code}}}`] = String(c.brecha || "0");
    });
    // Específicas (D1-D3)
    (analysis.competencias_especificas || []).forEach((c, i) => {
      const code = `D${i + 1}`;
      r[`{{OBS_${code}}}`] = String(c.nivel_observado || "");
      r[`{{BR_${code}}}`] = String(c.brecha || "0");
    });

    Object.assign(r, buildFortalezas(analysis.fortalezas));
    Object.assign(r, buildAspectos(analysis.aspectos_mejora));
    Object.assign(r, buildXMarking(analysis.resultado));
  }

  // ── MUTUAL PROFESIONALES ──
  if (company === "mutual_profesionales") {
    r["{{NIVEL_CARGO}}"] = MUTUAL_NIVEL.profesionales;
    r["{{MOTIVACION}}"] = getMotivacion(analysis);

    // Profesionales uses only Distintivas (D1-D4), no Transversales in template
    const dist = analysis.competencias_distintivas || [];
    dist.forEach((c, i) => {
      const code = `D${i + 1}`;
      r[`{{OBS_${code}}}`] = String(c.nivel_observado || "");
      r[`{{BR_${code}}}`] = String(c.brecha || "0");
    });

    Object.assign(r, buildFortalezas(analysis.fortalezas));
    Object.assign(r, buildAspectos(analysis.aspectos_mejora));
    Object.assign(r, buildXMarking(analysis.resultado));
    r["{{CONCLUSION}}"] = analysis.justificacion || "";
  }

  // ── MUTUAL ADMINISTRATIVOS ── (full Jefatura-style: 3 competency groups)
  if (company === "mutual_administrativos") {
    r["{{ULTIMO_CARGO}}"] = candidate.lastJob || "";
    r["{{EMPRESA}}"] = candidate.lastCompany || "";
    r["{{FECHAS_CARGO}}"] = candidate.lastDates || "";
    r["{{EXPERIENCIA_RELEVANTE}}"] = candidate.relevantExp || "";
    r["{{ADECUACION}}"] = analysis.datos_postulante?.adecuacion_entrevista || "";
    r["{{MOTIVACION}}"] = getMotivacion(analysis);

    // Transversales (T1-T3)
    (analysis.competencias_transversales || []).forEach((c, i) => {
      const code = `T${i + 1}`;
      r[`{{OBS_${code}}}`] = String(c.nivel_observado || "");
      r[`{{BR_${code}}}`] = String(c.brecha || "0");
    });
    // Familia de cargo (F1-F3)
    const fam = analysis.competencias_familia_cargo || [];
    fam.forEach((c, i) => {
      const code = `F${i + 1}`;
      r[`{{OBS_${code}}}`] = String(c.nivel_observado || "");
      r[`{{BR_${code}}}`] = String(c.brecha || "0");
    });
    // Distintivas (D1-D2)
    (analysis.competencias_distintivas || []).forEach((c, i) => {
      const code = `D${i + 1}`;
      r[`{{OBS_${code}}}`] = String(c.nivel_observado || "");
      r[`{{BR_${code}}}`] = String(c.brecha || "0");
    });

    Object.assign(r, buildFortalezas(analysis.fortalezas));
    Object.assign(r, buildAspectos(analysis.aspectos_mejora));
    Object.assign(r, buildXMarking(analysis.resultado));
    r["{{CONCLUSION}}"] = analysis.justificacion || "";
  }

  // ── MUTUAL PARAMÉDICOS ──
  if (company === "mutual_paramedicos") {
    r["{{NIVEL_CARGO}}"] = MUTUAL_NIVEL.paramedicos;
    r["{{MOTIVACION}}"] = getMotivacion(analysis);

    // Paramédicos uses only Distintivas (D1-D3)
    const dist = analysis.competencias_distintivas || [];
    dist.forEach((c, i) => {
      const code = `D${i + 1}`;
      r[`{{OBS_${code}}}`] = String(c.nivel_observado || "");
      r[`{{BR_${code}}}`] = String(c.brecha || "0");
    });

    Object.assign(r, buildFortalezas(analysis.fortalezas));
    Object.assign(r, buildAspectos(analysis.aspectos_mejora));
    Object.assign(r, buildXMarking(analysis.resultado));
    r["{{CONCLUSION}}"] = analysis.justificacion || "";
  }

  // ── UFRO ──
  if (company === "ufro") {
    r["{{ESPECIALIDAD}}"] = candidate.especialidad || position;

    (analysis.competencias_transversales || []).forEach((c, i) => {
      const code = `T${i + 1}`;
      r[`{{OBS_${code}}}`] = String(c.nivel_observado || "");
      r[`{{BR_${code}}}`] = String(c.brecha || "0");
    });
    (analysis.competencias_distintivas || []).forEach((c, i) => {
      const code = `D${i + 1}`;
      r[`{{OBS_${code}}}`] = String(c.nivel_observado || "");
      r[`{{BR_${code}}}`] = String(c.brecha || "0");
    });

    Object.assign(r, buildFortalezas(analysis.fortalezas));
    Object.assign(r, buildAspectos(analysis.aspectos_mejora));
    Object.assign(r, buildXMarking(analysis.resultado));
  }

  return r;
}

export async function generateTemplateDOCX({ company, subType, analysis, candidate, position }) {
  // Determine template key
  let templateKey = company;
  if (company === "mutual" && subType) {
    templateKey = `mutual_${subType}`;
  }

  const templatePath = TEMPLATE_MAP[templateKey];
  if (!templatePath) {
    alert(`Template no disponible para: ${templateKey}. Usando generación genérica.`);
    return;
  }

  // Fetch template
  const response = await fetch(templatePath);
  if (!response.ok) {
    alert(`Error cargando template: ${templatePath}`);
    return;
  }
  const templateBlob = await response.arrayBuffer();

  // Unzip
  const zip = await JSZip.loadAsync(templateBlob);
  
  // Get document.xml
  const docXml = await zip.file("word/document.xml").async("string");

  // Build replacements
  const replacements = buildReplacements(templateKey, analysis, candidate, position);

  // Apply replacements
  let newXml = docXml;
  for (const [placeholder, value] of Object.entries(replacements)) {
    // Escape XML special chars in value
    const escaped = (value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
    newXml = newXml.split(placeholder).join(escaped);
  }

  // Clear any remaining unfilled placeholders
  newXml = newXml.replace(/\{\{[A-Z_0-9]+\}\}/g, "");

  // Update zip
  zip.file("word/document.xml", newXml);

  // Generate blob
  const blob = await zip.generateAsync({ type: "blob", mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });

  // Download
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `IP_${(candidate.name || "candidato").replace(/\s+/g, "_")}.docx`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
