export interface FichaTramite {
  id: string;
  tramite: string;
  requisitos: string[];
  pasos: string[];
  vigencia: string;
  enlace_oficial: string;
  clase?: string;
  // Trámite del catálogo oficial: solo nombre y enlace, sin requisitos
  // inventados (la información vive en el sitio del municipio).
  solo_enlace?: boolean;
}

export interface CanalDerivacion {
  nombre: string;
  descripcion: string;
  url: string;
  // Teléfono del call center municipal (opcional para respuestas antiguas).
  telefono?: string;
}

export interface ContextoPagina {
  url?: string;
  titulo?: string;
}

export interface ConsultaSuccess {
  encontrado: true;
  ficha: FichaTramite;
}

export interface ConsultaNoMatch {
  encontrado: false;
  abstencion: true;
  mensaje: string;
  motivo?: "ok" | "ambiguo" | "empate" | "sin-match";
  canal_derivacion: CanalDerivacion;
  opciones?: { id: string; tramite: string }[];
}

export type ConsultaResponse = ConsultaSuccess | ConsultaNoMatch;
