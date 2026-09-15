import { useState, useRef } from "react";
import { COMPANIES, COMPANY_LIST } from "./companies.js";
import { generateTemplateDOCX } from "./docxGenerator.js";

const font = "'DM Sans',-apple-system,sans-serif";
const Card = ({ children, s }) => <div style={{ background: "white", borderRadius: 14, border: "1px solid rgba(0,0,0,0.06)", padding: 24, boxShadow: "0 1px 3px rgba(0,0,0,0.03)", ...s }}>{children}</div>;
const Sec = ({ children }) => <h3 style={{ fontSize: 14, fontWeight: 700, color: "#0f172a", margin: "0 0 16px", textTransform: "uppercase", letterSpacing: 0.5, borderBottom: "2px solid #2563eb", paddingBottom: 8, display: "inline-block" }}>{children}</h3>;
const Btn = ({ children, onClick, disabled, primary, s }) => <button onClick={onClick} disabled={disabled} style={{ padding: "12px 24px", borderRadius: 10, border: primary ? "none" : "1px solid #d1d5db", background: disabled ? "#e2e8f0" : primary ? "linear-gradient(135deg,#1e40af,#7c3aed)" : "white", color: disabled ? "#94a3b8" : primary ? "white" : "#334155", fontSize: 14, fontWeight: 700, cursor: disabled ? "default" : "pointer", fontFamily: font, ...s }}>{children}</button>;
function GapBadge({ gap }) { const cl = gap === 0 ? "#059669" : gap >= -1 ? "#d97706" : "#dc2626"; return <span style={{ padding: "2px 8px", borderRadius: 6, background: gap === 0 ? "#dcfce7" : gap >= -1 ? "#fef3c7" : "#fee2e2", color: cl, fontSize: 11, fontWeight: 700 }}>{gap === 0 ? "Sin brecha" : gap}</span>; }
function AjBadge({ a }) { const m = { se_ajusta: ["Se Ajusta","#dcfce7","#166534"], con_observaciones: ["Con Obs.","#fef3c7","#92400e"], no_se_ajusta: ["No se Ajusta","#fee2e2","#991b1b"] }; const [l,bg,cl] = m[a]||m.se_ajusta; return <span style={{ padding: "3px 10px", borderRadius: 6, background: bg, color: cl, fontSize: 11, fontWeight: 600 }}>{l}</span>; }
function ResBadge({ r }) { const m = { recomendable:["RECOMENDABLE","#dcfce7","#166534"], se_ajusta:["SE AJUSTA","#dcfce7","#166534"], recomendable_con_observaciones:["RECOMENDABLE CON OBS.","#fef3c7","#92400e"], se_ajusta_con_observaciones:["SE AJUSTA CON OBS.","#fef3c7","#92400e"], no_recomendable:["NO RECOMENDABLE","#fee2e2","#991b1b"], no_se_ajusta:["NO SE AJUSTA","#fee2e2","#991b1b"] }; const [l,bg,cl] = m[r]||["—","#f3f4f6","#374151"]; return <span style={{ padding: "10px 24px", borderRadius: 10, background: bg, color: cl, fontSize: 16, fontWeight: 800 }}>{l}</span>; }
function StarBadge({ q }) { const m = { completa:["Completa","#dcfce7","#166534"], parcial:["Parcial","#fef3c7","#92400e"], insuficiente:["Insuficiente","#fee2e2","#991b1b"] }; const [l,bg,cl] = m[q]||m.parcial; return <span style={{ padding: "2px 8px", borderRadius: 6, background: bg, color: cl, fontSize: 10, fontWeight: 700 }}>{l}</span>; }

function FileUp({ label, hint, value, onChange, fileName, onFileName }) {
  const ref = useRef(null); const [up, setUp] = useState(false); const [err, setErr] = useState("");
  async function handle(e) {
    const file = e.target.files?.[0]; if (!file) return; setUp(true); setErr("");
    const ext = file.name.split(".").pop().toLowerCase();
    if (ext === "txt") { onChange(await file.text()); onFileName(file.name); setUp(false); return; }
    try {
      const b64 = await new Promise((r,j) => { const rd = new FileReader(); rd.onload = () => r(rd.result.split(",")[1]); rd.onerror = () => j(new Error("Error")); rd.readAsDataURL(file); });
      const res = await fetch("/api/extract", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ file: b64, filename: file.name }) });
      const data = await res.json(); if (!res.ok) { setErr(data.error); setUp(false); return; }
      onChange(data.text); onFileName(file.name);
    } catch (er) { setErr(er.message); } setUp(false);
  }
  return (<div>
    {label && <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#475569", marginBottom: 6 }}>{label}</label>}
    <div onClick={() => !up && ref.current?.click()} style={{ border: `2px dashed ${value ? "#059669" : "#d1d5db"}`, borderRadius: 10, padding: value ? "10px 14px" : "18px 14px", textAlign: "center", cursor: up ? "wait" : "pointer", background: value ? "#f0fdf4" : "#fafafa" }}
      onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); const f = e.dataTransfer.files?.[0]; if (f) handle({ target: { files: [f] } }); }}>
      <input ref={ref} type="file" accept=".pdf,.docx,.doc,.txt" onChange={handle} style={{ display: "none" }} />
      {up ? <div style={{ fontSize: 13, color: "#2563eb", fontWeight: 600 }}>Procesando...</div> : value ? (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}><span style={{ fontSize: 16 }}>&#128196;</span><div style={{ textAlign: "left" }}><div style={{ fontSize: 12, fontWeight: 600, color: "#166534" }}>{fileName}</div><div style={{ fontSize: 10, color: "#64748b" }}>{value.length} car.</div></div></div>
          <button onClick={e => { e.stopPropagation(); onChange(""); onFileName(""); }} style={{ padding: "3px 8px", borderRadius: 5, border: "1px solid #d1d5db", background: "white", fontSize: 10, color: "#64748b", cursor: "pointer", fontFamily: font }}>Cambiar</button>
        </div>) : <div><div style={{ fontSize: 20, marginBottom: 3, opacity: 0.3 }}>&#128193;</div><div style={{ fontSize: 12, color: "#334155", fontWeight: 600 }}>Arrastra o haz clic</div><div style={{ fontSize: 10, color: "#94a3b8", marginTop: 2 }}>{hint || "PDF, DOCX o TXT"}</div></div>}
    </div>
    {err && <div style={{ fontSize: 10, color: "#dc2626", marginTop: 3 }}>{err}</div>}
  </div>);
}

function StarEv({ star }) {
  if (!star) return null;
  return (<div style={{ margin: "6px 0", padding: 8, background: "#f8fafc", borderRadius: 6, border: "1px solid rgba(0,0,0,0.04)" }}>
    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}><span style={{ fontSize: 10, fontWeight: 700, color: "#64748b" }}>EVIDENCIA STAR</span><StarBadge q={star.calidad} /></div>
    {[["S","Situación",star.situacion,"#2563eb"],["T","Tarea",star.tarea,"#7c3aed"],["A","Acción",star.accion,"#059669"],["R","Resultado",star.resultado,"#d97706"]].map(([l,lb,t,cl]) => (
      <div key={l} style={{ display: "flex", gap: 6, marginBottom: 3 }}><span style={{ width: 18, height: 18, borderRadius: 3, background: cl, color: "white", fontSize: 9, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{l}</span><div style={{ fontSize: 10, color: "#475569" }}><span style={{ fontWeight: 600, color: cl }}>{lb}: </span>{t || "No evidenciado"}</div></div>))}
  </div>);
}

function CompTable({ title, data }) {
  const [exp, setExp] = useState({});
  if (!data?.length) return null;
  return (<Card s={{ marginBottom: 14 }}><Sec>{title}</Sec>
    <div style={{ overflowX: "auto" }}><table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
      <thead><tr style={{ background: "#f1f5f9" }}>{["Competencia","Definición","Esp.","Obs.","Brecha"].map(h => <th key={h} style={{ padding: 8, textAlign: "left", fontWeight: 700, color: "#334155", fontSize: 11, borderBottom: "2px solid #e2e8f0" }}>{h}</th>)}</tr></thead>
      <tbody>{data.map((comp, i) => (<tr key={i} style={{ borderBottom: "1px solid rgba(0,0,0,0.04)", cursor: comp.evidencia_star ? "pointer" : "default" }} onClick={() => comp.evidencia_star && setExp(p => ({ ...p, [i]: !p[i] }))}>
        <td style={{ padding: 8, fontWeight: 600, color: "#1e293b", width: "18%", verticalAlign: "top" }}>{comp.nombre}{comp.evidencia_star && <div style={{ fontSize: 9, color: "#2563eb", marginTop: 3 }}>{exp[i] ? "▼ Ocultar" : "▶ Ver STAR"}</div>}{exp[i] && <StarEv star={comp.evidencia_star} />}</td>
        <td style={{ padding: 8, color: "#475569", fontSize: 11, lineHeight: 1.5, verticalAlign: "top" }}>{comp.definicion}{comp.analisis && <div style={{ marginTop: 4, fontSize: 10, color: "#334155", fontStyle: "italic", borderTop: "1px solid rgba(0,0,0,0.04)", paddingTop: 4 }}>{comp.analisis}</div>}</td>
        <td style={{ padding: 8, textAlign: "center", fontWeight: 700, color: "#2563eb", verticalAlign: "top" }}>{comp.nivel_esperado}</td>
        <td style={{ padding: 8, textAlign: "center", fontWeight: 700, color: comp.nivel_observado < comp.nivel_esperado ? "#d97706" : "#059669", verticalAlign: "top" }}>{comp.nivel_observado}</td>
        <td style={{ padding: 8, textAlign: "center", verticalAlign: "top" }}><GapBadge gap={comp.brecha} /></td>
      </tr>))}</tbody>
    </table></div>
  </Card>);
}

function Strengths({ data }) {
  return (<Card s={{ marginBottom: 14 }}><Sec>Observaciones del evaluador</Sec>
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
      <div><h4 style={{ fontSize: 12, fontWeight: 700, color: "#059669", margin: "0 0 10px" }}>Fortalezas</h4>
        {(data.fortalezas || []).map((f, i) => <div key={i} style={{ fontSize: 11, color: "#334155", lineHeight: 1.7, marginBottom: 12, paddingLeft: 12, borderLeft: "3px solid #dcfce7" }}>{f}</div>)}</div>
      <div><h4 style={{ fontSize: 12, fontWeight: 700, color: "#d97706", margin: "0 0 10px" }}>Aspectos a trabajar</h4>
        {(data.aspectos_mejora || []).map((a, i) => <div key={i} style={{ fontSize: 11, color: "#334155", lineHeight: 1.7, marginBottom: 12, paddingLeft: 12, borderLeft: "3px solid #fef3c7" }}>{typeof a === "string" ? a : `${a.area}: ${a.descripcion}`}</div>)}</div>
    </div></Card>);
}

export default function App() {
  const [page, setPage] = useState("evaluate");
  const [step, setStep] = useState("form");
  const [form, setForm] = useState({ name: "", rut: "", age: "", education: "", position: "", company: "", subType: "", lastJob: "", lastCompany: "", lastDates: "", phone: "", email: "", pretensiones: "", especialidad: "" });
  const [transcript, setTranscript] = useState(""); const [tFile, setTFile] = useState("");
  const [jobDesc, setJobDesc] = useState(""); const [jFile, setJFile] = useState("");
  const [cvText, setCvText] = useState(""); const [cFile, setCFile] = useState("");
  const [result, setResult] = useState(null); const [error, setError] = useState(""); const [progress, setProgress] = useState(0);
  const [cvLoading, setCvLoading] = useState(false);

  const co = COMPANIES[form.company];
  const canSubmit = form.name && form.position && form.company && (!co?.subTypes || form.subType) && transcript.length > 100;
  const is = { width: "100%", padding: "10px 14px", borderRadius: 8, border: "1px solid #d1d5db", fontSize: 13, fontFamily: font, boxSizing: "border-box" };
  const ls = { display: "block", fontSize: 12, fontWeight: 600, color: "#475569", marginBottom: 4 };

  async function extractCV(text) {
    if (text.length < 50) return;
    setCvLoading(true);
    try {
      const res = await fetch("/api/extract-cv", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ cvText: text }) });
      if (res.ok) { const d = await res.json(); const c = d.candidate; setForm(f => ({ ...f, name: c.name||f.name, rut: c.rut||f.rut, age: c.age||f.age, education: c.education||f.education, lastJob: c.lastJob||f.lastJob, lastCompany: c.lastCompany||f.lastCompany, lastDates: c.lastDates||f.lastDates, phone: c.phone||f.phone, email: c.email||f.email })); }
    } catch (e) { console.error(e); }
    setCvLoading(false);
  }

  async function handleAnalyze() {
    setStep("loading"); setProgress(0);
    const timer = setInterval(() => setProgress(p => Math.min(p + 1.5, 90)), 300);
    try {
      const res = await fetch("/api/analyze", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ transcript, company: form.company, subType: form.subType, position: form.position, candidate: form, jobDescription: jobDesc, cvContext: cvText }) });
      clearInterval(timer); setProgress(100);
      if (!res.ok) { const e = await res.json(); throw new Error(e.details || e.error); }
      const data = await res.json(); setResult(data.analysis);
      setTimeout(() => setStep("report"), 400);
    } catch (e) { clearInterval(timer); setError(e.message); setStep("error"); }
  }

  function handleReset() { setStep("form"); setResult(null); setError(""); setProgress(0); }

  async function handleDownload() {
    try {
      const sub = co?.subTypes?.find(s => s.id === form.subType);
      await generateTemplateDOCX({ company: form.company, subType: form.subType, analysis: result, candidate: form, position: form.position });
    } catch (e) {
      alert("Error generando DOCX: " + e.message);
      console.error(e);
    }
  }

  return (<div style={{ minHeight: "100vh", fontFamily: font, background: "#f1f5f9" }}>
    <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
    <style>{`*{box-sizing:border-box;margin:0}body{margin:0}textarea:focus,input:focus{outline:none;border-color:#2563eb!important}::-webkit-scrollbar{width:5px}::-webkit-scrollbar-thumb{background:rgba(0,0,0,.12);border-radius:3px}`}</style>

    <div style={{ background: "#0f172a", padding: "12px 28px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ width: 32, height: 32, borderRadius: 8, background: "linear-gradient(135deg,#2563eb,#7c3aed)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, color: "white" }}>&#968;</span>
        <div><div style={{ fontSize: 16, fontWeight: 800, color: "white" }}>PsicoLab</div><div style={{ fontSize: 9, color: "#64748b", letterSpacing: 0.5, textTransform: "uppercase" }}>Evaluación por Competencias STAR</div></div>
      </div>
      <div style={{ display: "flex", gap: 4 }}>
        {[["evaluate","&#128202; Evaluar"],["questions","&#127908; Preguntas STAR"]].map(([id,lb]) => (
          <button key={id} onClick={() => { setPage(id); if (id==="evaluate") handleReset(); }} style={{ padding: "7px 14px", borderRadius: 7, border: "none", background: page===id ? "rgba(37,99,235,0.2)" : "transparent", color: page===id ? "#60a5fa" : "#94a3b8", fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: font }} dangerouslySetInnerHTML={{ __html: lb }} />))}
      </div>
    </div>

    <div style={{ maxWidth: 920, margin: "0 auto", padding: "28px 18px" }}>

      {page === "evaluate" && step === "form" && <>
        <h1 style={{ fontSize: 24, fontWeight: 800, color: "#0f172a", marginBottom: 4 }}>Nueva Evaluación Psicolaboral</h1>
        <p style={{ color: "#64748b", fontSize: 13, marginBottom: 6 }}>Metodología STAR (Situación - Tarea - Acción - Resultado)</p>
        <div style={{ display: "flex", gap: 5, marginBottom: 24 }}>{["S","T","A","R"].map((l,i) => { const cl = ["#2563eb","#7c3aed","#059669","#d97706"]; const lb = ["Situación","Tarea","Acción","Resultado"]; return <span key={l} style={{ padding: "3px 10px", borderRadius: 14, background: cl[i]+"12", color: cl[i], fontSize: 11, fontWeight: 600 }}>{l}—{lb[i]}</span>; })}</div>

        {/* 1. CV */}
        <Card s={{ marginBottom: 16, borderLeft: "4px solid #2563eb" }}><Sec>1. Sube el CV del candidato</Sec>
          <p style={{ fontSize: 11, color: "#64748b", marginBottom: 10 }}>Los datos del postulante se rellenan automáticamente</p>
          <FileUp hint="Sube CV (PDF, DOCX, TXT)" value={cvText} onChange={t => { setCvText(t); extractCV(t); }} fileName={cFile} onFileName={setCFile} />
          {cvLoading && <div style={{ fontSize: 12, color: "#2563eb", marginTop: 8, fontWeight: 600 }}>Extrayendo datos del CV...</div>}
        </Card>

        {/* 2. Datos */}
        <Card s={{ marginBottom: 16 }}><Sec>2. Datos del postulante</Sec>
          <p style={{ fontSize: 11, color: "#64748b", marginBottom: 10 }}>Verifica y completa los datos</p>
          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr", gap: 10, marginBottom: 10 }}>
            <div><label style={ls}>Nombre *</label><input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} style={is} /></div>
            <div><label style={ls}>RUT</label><input value={form.rut} onChange={e => setForm(f => ({ ...f, rut: e.target.value }))} style={is} /></div>
            <div><label style={ls}>Edad</label><input value={form.age} onChange={e => setForm(f => ({ ...f, age: e.target.value }))} style={is} /></div>
          </div>
          <div style={{ marginBottom: 10 }}><label style={ls}>Formación</label><input value={form.education} onChange={e => setForm(f => ({ ...f, education: e.target.value }))} style={is} /></div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
            <div><label style={ls}>Último cargo</label><input value={form.lastJob} onChange={e => setForm(f => ({ ...f, lastJob: e.target.value }))} style={is} /></div>
            <div><label style={ls}>Empresa</label><input value={form.lastCompany} onChange={e => setForm(f => ({ ...f, lastCompany: e.target.value }))} style={is} /></div>
            <div><label style={ls}>Fechas</label><input value={form.lastDates} onChange={e => setForm(f => ({ ...f, lastDates: e.target.value }))} style={is} /></div>
          </div>
        </Card>

        {/* 3. Empresa */}
        <Card s={{ marginBottom: 16 }}><Sec>3. Empresa</Sec>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 8 }}>
            {COMPANY_LIST.map(emp => (
              <div key={emp.id} onClick={() => setForm(f => ({ ...f, company: emp.id, subType: "" }))} style={{ padding: 12, borderRadius: 8, border: `2px solid ${form.company === emp.id ? emp.color : "rgba(0,0,0,0.06)"}`, background: form.company === emp.id ? emp.color+"0A" : "white", cursor: "pointer", textAlign: "center" }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: form.company === emp.id ? emp.color : "#1e293b" }}>{emp.name}</div>
              </div>))}
          </div>
          {co?.subTypes && <>
            <label style={{ ...ls, marginTop: 12 }}>Tipo de cargo *</label>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 6 }}>
              {co.subTypes.map(st => (
                <div key={st.id} onClick={() => setForm(f => ({ ...f, subType: st.id }))} style={{ padding: 10, borderRadius: 7, border: `2px solid ${form.subType === st.id ? co.color : "rgba(0,0,0,0.06)"}`, background: form.subType === st.id ? co.color+"0A" : "white", cursor: "pointer" }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: form.subType === st.id ? co.color : "#1e293b" }}>{st.name}</div>
                  <div style={{ fontSize: 10, color: "#94a3b8", marginTop: 2 }}>{st.desc}</div>
                </div>))}
            </div>
          </>}
        </Card>

        {/* 4. Cargo */}
        <Card s={{ marginBottom: 16 }}><Sec>4. Cargo al que postula</Sec>
          <input value={form.position} onChange={e => setForm(f => ({ ...f, position: e.target.value }))} placeholder="Ej: Médico Director, Operador, Ejecutivo Comercial..." style={is} />
        </Card>

        {/* 5. DCV */}
        <Card s={{ marginBottom: 16 }}><Sec>5. Descriptor de cargo (opcional)</Sec>
          <FileUp hint="PDF, DOCX o TXT" value={jobDesc} onChange={setJobDesc} fileName={jFile} onFileName={setJFile} />
        </Card>

        {/* 6. Transcripción */}
        <Card s={{ marginBottom: 20 }}><Sec>6. Transcripción de la entrevista *</Sec>
          <FileUp hint="TXT, PDF o DOCX" value={transcript} onChange={setTranscript} fileName={tFile} onFileName={setTFile} />
          <div style={{ marginTop: 10 }}><label style={ls}>O pega directamente:</label>
            <textarea value={transcript} onChange={e => { setTranscript(e.target.value); setTFile(""); }} placeholder="[00:00:15] Entrevistador: Buenos días..." style={{ width: "100%", minHeight: 120, padding: 12, borderRadius: 8, border: "1px solid #d1d5db", fontSize: 11, fontFamily: "'SF Mono',monospace", lineHeight: 1.7, resize: "vertical", boxSizing: "border-box" }} />
            <span style={{ fontSize: 10, color: "#94a3b8" }}>{transcript.length} car.</span>
          </div>
        </Card>

        <div style={{ display: "flex", justifyContent: "flex-end" }}><Btn onClick={handleAnalyze} disabled={!canSubmit} primary>&#129504; Evaluar con STAR</Btn></div>
      </>}

      {page === "evaluate" && step === "loading" && (
        <div style={{ maxWidth: 440, margin: "50px auto", textAlign: "center" }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 6 }}>Analizando con STAR...</h2>
          <p style={{ fontSize: 13, color: "#64748b", marginBottom: 24 }}>{form.name} &middot; {form.position} &middot; {co?.name}</p>
          <div style={{ height: 5, borderRadius: 3, background: "#e2e8f0", marginBottom: 28, overflow: "hidden" }}><div style={{ height: "100%", width: `${progress}%`, borderRadius: 3, background: "linear-gradient(90deg,#2563eb,#7c3aed)", transition: "width 0.3s" }} /></div>
          {["Procesando documentos...","Identificando evidencia STAR...","Evaluando competencias...","Calculando brechas...","Generando informe..."].map((s,i) => {
            const cur = Math.min(Math.floor(progress/20),4);
            return <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10, opacity: i<=cur?1:0.25 }}><span style={{ width: 22, height: 22, borderRadius: "50%", background: i<cur?"#22c55e":i===cur?"#2563eb":"#e2e8f0", color: "white", fontSize: 10, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, flexShrink: 0 }}>{i<cur?"\u2713":i+1}</span><span style={{ fontSize: 13, fontWeight: i===cur?600:400 }}>{s}</span></div>;
          })}
          <p style={{ fontSize: 11, color: "#94a3b8", marginTop: 16 }}>30-90 segundos</p>
        </div>)}

      {page === "evaluate" && step === "error" && (
        <div style={{ maxWidth: 440, margin: "50px auto", textAlign: "center" }}>
          <div style={{ width: 56, height: 56, borderRadius: "50%", background: "#fee2e2", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 14px", fontSize: 24 }}>&#10005;</div>
          <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 6 }}>Error</h2>
          <p style={{ fontSize: 13, color: "#dc2626", marginBottom: 20 }}>{error}</p>
          <Btn onClick={handleReset} primary>&#8592; Volver</Btn>
        </div>)}

      {page === "evaluate" && step === "report" && result && <>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
          <div><h1 style={{ fontSize: 22, fontWeight: 800, margin: 0 }}>Informe Psicolaboral</h1><p style={{ color: "#64748b", marginTop: 3, fontSize: 12 }}>{co?.name}{form.subType ? ` — ${co?.subTypes?.find(s=>s.id===form.subType)?.name}` : ""} &middot; STAR</p></div>
          <div style={{ display: "flex", gap: 6 }}>
            <Btn onClick={handleDownload} primary s={{ fontSize: 11, padding: "7px 14px" }}>&#128196; Descargar DOCX</Btn>
            <Btn onClick={handleReset} s={{ fontSize: 11, padding: "7px 14px" }}>&#8592; Nueva</Btn>
          </div>
        </div>

        <Card s={{ marginBottom: 14 }}><Sec>Identificación</Sec>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
            {[["Nombre",form.name],["RUT",form.rut],["Edad",form.age],["Formación",form.education],["Último cargo",form.lastJob],["Empresa",form.lastCompany],["Fechas",form.lastDates],["Cargo postulado",form.position]].map(([k,v],i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "5px 0", borderBottom: "1px solid rgba(0,0,0,0.03)" }}><span style={{ fontSize: 12, color: "#64748b" }}>{k}</span><span style={{ fontSize: 12, fontWeight: 600, color: "#1e293b", textAlign: "right", maxWidth: "60%" }}>{v||"—"}</span></div>))}
          </div>
          {result.datos_postulante?.adecuacion_entrevista && <div style={{ marginTop: 10, padding: 10, background: "#f8fafc", borderRadius: 6, fontSize: 11, color: "#475569", lineHeight: 1.6 }}><strong>Adecuación:</strong> {result.datos_postulante.adecuacion_entrevista}</div>}
        </Card>

        {/* Motivation */}
        {result.motivacion_cargo && (typeof result.motivacion_cargo === "string"
          ? <Card s={{ marginBottom: 14 }}><Sec>Motivación por el cargo</Sec><p style={{ fontSize: 12, color: "#475569", lineHeight: 1.7, margin: 0 }}>{result.motivacion_cargo}</p></Card>
          : <Card s={{ marginBottom: 14 }}><Sec>Motivación por el cargo</Sec><div style={{ display: "flex", justifyContent: "space-between", gap: 14 }}><p style={{ fontSize: 12, color: "#475569", lineHeight: 1.7, margin: 0, flex: 1 }}>{result.motivacion_cargo.texto||result.motivacion_cargo.analisis}</p>{result.motivacion_cargo.ajuste && <AjBadge a={result.motivacion_cargo.ajuste} />}</div></Card>)}

        {/* Experience */}
        {result.experiencia_relevante && (typeof result.experiencia_relevante === "string"
          ? <Card s={{ marginBottom: 14 }}><Sec>Experiencia relevante</Sec><p style={{ fontSize: 12, color: "#475569", lineHeight: 1.7, margin: 0 }}>{result.experiencia_relevante}</p></Card>
          : <Card s={{ marginBottom: 14 }}><Sec>Experiencia relevante</Sec><div style={{ display: "flex", justifyContent: "space-between", gap: 14 }}><p style={{ fontSize: 12, color: "#475569", lineHeight: 1.7, margin: 0, flex: 1 }}>{result.experiencia_relevante.texto||result.experiencia_relevante.analisis}</p>{result.experiencia_relevante.ajuste && <AjBadge a={result.experiencia_relevante.ajuste} />}</div></Card>)}

        {/* Numeric competencies */}
        <CompTable title="Competencias transversales" data={result.competencias_transversales} />
        <CompTable title="Competencias distintivas" data={result.competencias_distintivas} />
        <CompTable title="Competencias específicas" data={result.competencias_especificas} />

        {/* Ajuste competencies */}
        {result.competencias && !result.competencias_transversales && <Card s={{ marginBottom: 14 }}><Sec>Competencias</Sec>
          {result.competencias.map((comp,ci) => (<div key={ci} style={{ marginBottom: 14 }}>
            <div style={{ fontSize: 12, fontWeight: 700, padding: "6px 10px", background: "#f1f5f9", borderRadius: "6px 6px 0 0" }}>{comp.nombre}</div>
            {comp.indicadores?.map((ind,ii) => <div key={ii} style={{ display: "flex", justifyContent: "space-between", padding: "6px 10px", borderBottom: "1px solid rgba(0,0,0,0.04)", fontSize: 11 }}><span style={{ flex: 1, paddingRight: 10 }}>{ind.texto}</span><AjBadge a={ind.ajuste} /></div>)}
            {comp.analisis && <p style={{ fontSize: 11, color: "#475569", lineHeight: 1.5, margin: 0, padding: "8px 10px", background: "#fafafa" }}>{comp.analisis}</p>}
            {comp.evidencia_star && <StarEv star={comp.evidencia_star} />}
          </div>))}
        </Card>}

        <Strengths data={result} />

        <Card><Sec>Resultado</Sec><div style={{ textAlign: "center", padding: "16px 0" }}><ResBadge r={result.resultado} />{result.justificacion && <p style={{ fontSize: 12, color: "#475569", lineHeight: 1.7, maxWidth: 600, margin: "14px auto 0" }}>{result.justificacion}</p>}</div></Card>
      </>}

      {page === "questions" && <QuestionsPage />}
    </div>
  </div>);
}

function QuestionsPage() {
  const [pos, setPos] = useState(""); const [comp, setComp] = useState(""); const [jd, setJd] = useState(""); const [jf, setJf] = useState("");
  const [qs, setQs] = useState(null); const [ld, setLd] = useState(false); const [err, setErr] = useState("");
  const is = { width: "100%", padding: "10px 14px", borderRadius: 8, border: "1px solid #d1d5db", fontSize: 13, fontFamily: "'DM Sans',sans-serif", boxSizing: "border-box" };
  async function gen() { setLd(true); setErr(""); try { const r = await fetch("/api/questions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ position: pos, competencies: comp, jobDescription: jd }) }); if (!r.ok) throw new Error((await r.json()).details); setQs((await r.json()).questions); } catch (e) { setErr(e.message); } setLd(false); }
  return (<div>
    <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 4 }}>Preguntas STAR</h1>
    <p style={{ color: "#64748b", fontSize: 13, marginBottom: 24 }}>Genera preguntas por competencia</p>
    {!qs ? (<>
      <Card s={{ marginBottom: 16 }}><Sec>Configurar</Sec>
        <div style={{ marginBottom: 10 }}><label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#475569", marginBottom: 4 }}>Cargo *</label><input value={pos} onChange={e => setPos(e.target.value)} placeholder="Médico Director" style={is} /></div>
        <div style={{ marginBottom: 10 }}><label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#475569", marginBottom: 4 }}>Competencias</label><input value={comp} onChange={e => setComp(e.target.value)} placeholder="Liderazgo, Trabajo en equipo..." style={is} /></div>
        <FileUp label="Descriptor (opcional)" value={jd} onChange={setJd} fileName={jf} onFileName={setJf} />
      </Card>
      <div style={{ display: "flex", justifyContent: "flex-end" }}><Btn onClick={gen} disabled={!pos||ld} primary>{ld ? "Generando..." : "&#127908; Generar"}</Btn></div>
      {err && <p style={{ color: "#dc2626", marginTop: 10, fontSize: 13 }}>{err}</p>}
    </>) : (<>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}><h2 style={{ fontSize: 16, fontWeight: 700 }}>{pos}</h2><Btn onClick={() => setQs(null)} s={{ fontSize: 11, padding: "6px 12px" }}>&#8592; Nuevo</Btn></div>
      {qs.motivacion && <Card s={{ marginBottom: 12, borderLeft: "4px solid #7c3aed" }}><h4 style={{ fontSize: 13, fontWeight: 700, color: "#7c3aed", margin: "0 0 6px" }}>Motivación</h4><p style={{ fontSize: 13, fontWeight: 500, margin: 0 }}>{qs.motivacion.pregunta_principal}</p>{qs.motivacion.seguimiento?.map((s,i) => <p key={i} style={{ fontSize: 11, color: "#64748b", margin: "3px 0 3px 14px" }}>&#8594; {s}</p>)}</Card>}
      {qs.competencias?.map((c,ci) => (<Card key={ci} s={{ marginBottom: 12 }}>
        <h4 style={{ fontSize: 13, fontWeight: 700, margin: "0 0 10px" }}><span style={{ background: "#2563eb", color: "white", padding: "2px 7px", borderRadius: 5, fontSize: 10, marginRight: 6 }}>C{ci+1}</span>{c.nombre}</h4>
        {c.preguntas?.map((p,pi) => (<div key={pi} style={{ marginBottom: 12, paddingBottom: 12, borderBottom: pi<c.preguntas.length-1 ? "1px solid rgba(0,0,0,0.05)" : "none" }}>
          <p style={{ fontSize: 13, fontWeight: 500, margin: "0 0 8px" }}>{p.pregunta_star}</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 5 }}>
            {[["S","Situación",p.probes?.situacion,"#2563eb"],["T","Tarea",p.probes?.tarea,"#7c3aed"],["A","Acción",p.probes?.accion,"#059669"],["R","Resultado",p.probes?.resultado,"#d97706"]].map(([l,lb,t,cl]) => (
              <div key={l} style={{ display: "flex", gap: 5, padding: 6, borderRadius: 5, background: cl+"08" }}>
                <span style={{ width: 16, height: 16, borderRadius: 3, background: cl, color: "white", fontSize: 8, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{l}</span>
                <div style={{ fontSize: 10, color: "#475569" }}><span style={{ fontWeight: 600, color: cl }}>{lb}: </span>{t}</div>
              </div>))}
          </div></div>))}
      </Card>))}
    </>)}
  </div>);
}
