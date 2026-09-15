// ═══════════════════════════════════════════════════════════
// COMPANIES CONFIG — Agregar nueva empresa = agregar objeto aquí
// ═══════════════════════════════════════════════════════════

export const COMPANIES = {
  transbank: {
    id: "transbank",
    name: "Transbank",
    color: "#0052CC",
    format: "ajuste", // Se Ajusta / Con Obs / No se Ajusta
    fields: { renta: true, pretensiones: true, telefono: true, mail: true },
    subTypes: null, // sin sub-tipos
    competencies: [
      "Trabajo en Equipo", "Comunicación Efectiva", "Orientación al Cliente",
      "Orientación a Resultados", "Adaptabilidad al Cambio", "Iniciativa y Proactividad"
    ],
    reportTitle: "INFORME DE EVALUACIÓN PSICOLABORAL",
    sections: ["motivacion", "experiencia", "competencias", "fortalezas", "resultado"],
  },

  aza: {
    id: "aza",
    name: "AZA",
    color: "#E63946",
    format: "ajuste",
    fields: { renta: false, pretensiones: true, telefono: true, mail: true },
    subTypes: null,
    competencies: [
      "Trabajo en Equipo", "Conducta Segura y Autocuidado", "Tolerancia a la Presión",
      "Manejo de la Adversidad", "Orientación al Cliente", "Iniciativa y Proactividad"
    ],
    reportTitle: "INFORME DE EVALUACIÓN PSICOLABORAL",
    sections: ["motivacion", "experiencia", "competencias", "fortalezas", "resultado"],
  },

  nebula: {
    id: "nebula",
    name: "Nebula",
    color: "#6C5CE7",
    format: "texto_libre", // Motivación y experiencia como texto, sin escala
    fields: { telefono: true, mail: true },
    subTypes: null,
    competencies: [
      "Trabajo en Equipo", "Comunicación Efectiva", "Orientación a Resultados",
      "Adaptabilidad al Cambio", "Pensamiento Analítico", "Iniciativa y Proactividad"
    ],
    reportTitle: "INFORME DE EVALUACIÓN PSICOLABORAL",
    sections: ["motivacion", "experiencia", "competencias", "fortalezas", "resultado"],
  },

  mutual: {
    id: "mutual",
    name: "Mutual de Seguridad",
    color: "#8BB337",
    format: "numerico", // Esperado / Observado / Brecha
    fields: { lastJob: true, lastCompany: true, lastDates: true, relevantExp: true },
    subTypes: [
      {
        id: "jefatura", name: "Jefatura",
        desc: "Médico Director, Enfermera Jefe, Coordinador",
        reportTitle: "INFORME DE EVALUACIÓN PSICOLABORAL JEFATURA",
        competencias_transversales: [
          { nombre: "Orientación al Servicio", esperado: 5, def: "Capacidad de mantener actitud de respeto y preocupación por las necesidades de los clientes." },
          { nombre: "Búsqueda de la Excelencia", esperado: 5, def: "Capacidad de fijarse metas y dirigir actos al logro de objetivos con eficacia y eficiencia." },
          { nombre: "Orientación a los Resultados", esperado: 5, def: "Capacidad de orientar comportamiento al cumplimiento de objetivos." },
        ],
        competencias_distintivas: [
          { nombre: "Capacidad de Negociación", esperado: 4, def: "Habilidad para crear ambiente propicio para colaboración y compromisos duraderos." },
          { nombre: "Colaboración y Coordinación", esperado: 4, def: "Capacidad de colaborar con equipos y otras áreas hacia objetivos comunes." },
          { nombre: "Desarrollo de las Personas", esperado: 4, def: "Capacidad de formar y desarrollar habilidades en las personas." },
        ],
        competencias_especificas: [
          { nombre: "Trabajo en Equipos Multidisciplinarios", esperado: 4, def: "Colaboración con profesionales de distintas especializaciones." },
          { nombre: "Adhesión a Normas y Políticas", esperado: 4, def: "Disposición para entender, acatar y actuar dentro de directrices organizacionales." },
          { nombre: "Planificación y Organización", esperado: 4, def: "Determinar eficazmente metas y prioridades de tareas." },
        ],
      },
      {
        id: "profesionales", name: "Profesionales y Especialistas",
        desc: "Médicos, Enfermera, Kinesiólogos, Psicólogos",
        reportTitle: "INFORME DE EVALUACIÓN PSICOLABORAL PROFESIONALES Y ESPECIALISTAS",
        competencias_transversales: [
          { nombre: "Orientación al Servicio", esperado: 5, def: "Capacidad de mantener actitud de respeto y preocupación por las necesidades de los clientes." },
          { nombre: "Búsqueda de la Excelencia", esperado: 5, def: "Capacidad de fijarse metas y dirigir actos al logro de objetivos." },
          { nombre: "Orientación a los Resultados", esperado: 5, def: "Capacidad de orientar comportamiento al cumplimiento de objetivos." },
        ],
        competencias_distintivas: [
          { nombre: "Orientación al Servicio", esperado: 4, def: "Actitud de respeto y preocupación por necesidades de clientes." },
          { nombre: "Capacidad de Negociación", esperado: 3, def: "Habilidad para crear ambiente propicio para colaboración." },
          { nombre: "Colaboración y Coordinación", esperado: 3, def: "Colaborar con equipos y otras áreas." },
          { nombre: "Precisión", esperado: 3, def: "Habilidad para realizar tareas con alto grado de fidelidad." },
        ],
      },
      {
        id: "administrativos", name: "Administrativos y Técnicos",
        desc: "Recepcionistas, Administrativos, Técnicos",
        reportTitle: "INFORME DE EVALUACIÓN PSICOLABORAL ADMINISTRATIVOS Y TÉCNICOS",
        competencias_transversales: [
          { nombre: "Orientación al Servicio", esperado: 4, def: "Capacidad de mantener actitud de respeto y preocupación por las necesidades de los clientes." },
          { nombre: "Búsqueda de la Excelencia", esperado: 4, def: "Capacidad de fijarse metas y dirigir actos al logro de objetivos." },
          { nombre: "Orientación a los Resultados", esperado: 4, def: "Capacidad de orientar comportamiento al cumplimiento de objetivos." },
        ],
        competencias_familia_cargo: [
          { nombre: "Colaboración y Coordinación", esperado: 3, def: "Capacidad de colaborar con el resto del equipo y otras áreas hacia objetivos comunes." },
          { nombre: "Precisión", esperado: 3, def: "Habilidad para realizar tareas asignadas con alto grado de fidelidad." },
          { nombre: "Responsabilidad", esperado: 3, def: "Capacidad de dar cumplimiento a las tareas y turnos de trabajo asignados." },
        ],
        competencias_distintivas: [
          { nombre: "Manejo de la Información", esperado: 3, def: "Capacidad para manejar altos volúmenes de información, manteniendo confidencialidad." },
          { nombre: "Preocupación por el Orden", esperado: 3, def: "Preocupación continua por controlar el orden del trabajo y la información." },
        ],
      },
      {
        id: "paramedicos", name: "Paramédicos Conductores",
        desc: "Paramédicos Conductores",
        reportTitle: "INFORME DE EVALUACIÓN PSICOLABORAL PARAMÉDICOS CONDUCTORES",
        competencias_transversales: [
          { nombre: "Orientación al Servicio", esperado: 5, def: "Capacidad de mantener actitud de respeto y preocupación por las necesidades de los clientes." },
          { nombre: "Búsqueda de la Excelencia", esperado: 5, def: "Capacidad de fijarse metas y dirigir actos al logro de objetivos." },
          { nombre: "Orientación a los Resultados", esperado: 5, def: "Capacidad de orientar comportamiento al cumplimiento de objetivos." },
        ],
        competencias_distintivas: [
          { nombre: "Trabajo en Equipos Multidisciplinarios", esperado: 3, def: "Colaboración con profesionales de distintas especializaciones." },
          { nombre: "Adhesión a Normas y Políticas", esperado: 3, def: "Disposición para actuar dentro de directrices organizacionales." },
          { nombre: "Integridad", esperado: 3, def: "Capacidad para actuar dentro de normas sociales, organizacionales y éticas." },
        ],
      },
    ],
  },

  ufro: {
    id: "ufro",
    name: "UFRO",
    color: "#1B4332",
    format: "numerico_medico", // Esperado / Observado / Brecha - especialidades médicas
    fields: { especialidad: true },
    subTypes: null,
    reportTitle: "INFORME DE EVALUACIÓN PSICOLABORAL PROFESIONALES Y ESPECIALISTAS",
    competencias_transversales: [
      { nombre: "Orientación al Paciente y Trato Humanizado", esperado: 4, def: "Capacidad para establecer una relación empática, respetuosa y contenedora con pacientes y familias." },
      { nombre: "Ética Profesional y Responsabilidad Social", esperado: 3, def: "Compromiso con los principios bioéticos de la medicina." },
      { nombre: "Trabajo en Equipo Interdisciplinario", esperado: 3, def: "Disposición para colaborar con distintos profesionales de la salud." },
      { nombre: "Pensamiento Crítico y Razonamiento Clínico", esperado: 3, def: "Capacidad de analizar síntomas y antecedentes clínicos." },
    ],
    competencias_distintivas: [
      { nombre: "Aprendizaje Continuo e Investigación", esperado: 3, def: "Motivación por la actualización permanente y participación en investigación." },
      { nombre: "Comunicación Efectiva y Educación al Paciente", esperado: 3, def: "Habilidad de transmitir información compleja en lenguaje comprensible." },
      { nombre: "Organización, Gestión del Tiempo y Tolerancia a la Presión", esperado: 3, def: "Aptitud para mantener calidad del desempeño frente a altas exigencias." },
      { nombre: "Liderazgo Clínico y Gestión de Recursos", esperado: 3, def: "Capacidad de coordinar y supervisar procesos clínicos." },
      { nombre: "Resiliencia Emocional y Manejo del Sufrimiento", esperado: 3, def: "Aptitud para sostener emocionalmente situaciones clínicas complejas." },
    ],
    sections: ["competencias_transversales", "competencias_distintivas", "fortalezas", "resultado"],
  },
};

export const COMPANY_LIST = Object.values(COMPANIES);
