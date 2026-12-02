import type {
  ConsultaResponse,
  ContextoPagina,
} from "../types/tramite";

// Misma dirección que sirve la página (proxy de Vite hacia el backend en dev).
// En producción el servidor estático debe configurar el mismo proxy de /api.
const RUTA_CONSULTA = "/api/tramites/consultar";
const TIMEOUT_MS = 15000;

export interface ConsultaOpciones {
  /** Origen de la API cuando el widget vive en otro dominio. */
  apiBase?: string;
  /** Página del portal que se está viendo, para desambiguar la consulta. */
  contexto?: ContextoPagina;
  timeoutMs?: number;
  signal?: AbortSignal;
}

function urlConsulta(apiBase?: string): string {
  const base = (apiBase ?? "").trim().replace(/\/+$/, "");
  return base ? `${base}${RUTA_CONSULTA}` : RUTA_CONSULTA;
}

async function mensajeDeError(response: Response): Promise<string> {
  try {
    const cuerpo = (await response.json()) as { error?: unknown };
    if (typeof cuerpo.error === "string" && cuerpo.error.trim()) {
      return `: ${cuerpo.error.trim()}`;
    }
  } catch {
    // El cuerpo no era JSON o estaba vacío: se usa solo el código.
  }
  return "";
}

export async function consultarTramite(
  pregunta: string,
  tramiteId?: string,
  opciones: ConsultaOpciones = {}
): Promise<ConsultaResponse> {
  const cuerpo: Record<string, unknown> = tramiteId
    ? { tramiteId }
    : { pregunta };

  const contexto = opciones.contexto;
  if (contexto?.url?.trim() || contexto?.titulo?.trim()) {
    cuerpo.contexto = {
      ...(contexto.url?.trim() ? { url: contexto.url.trim() } : {}),
      ...(contexto.titulo?.trim() ? { titulo: contexto.titulo.trim() } : {}),
    };
  }

  const response = await fetch(urlConsulta(opciones.apiBase), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(cuerpo),
    signal:
      opciones.signal ??
      AbortSignal.timeout(opciones.timeoutMs ?? TIMEOUT_MS),
  });

  if (!response.ok) {
    throw new Error(
      `Error del servidor: ${response.status}${await mensajeDeError(response)}`
    );
  }

  return response.json();
}
