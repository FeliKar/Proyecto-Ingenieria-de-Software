import type { ContextoPagina } from "../types/tramite";

export interface DocumentoConContexto {
  title: string;
  location?: { href: string };
}

/** Lee la URL y el título actuales para enviarlos junto con la consulta. */
export function leerContexto(
  doc: DocumentoConContexto = document
): ContextoPagina {
  return {
    url: doc.location?.href ?? "",
    titulo: doc.title ?? "",
  };
}

/** ¿Estamos en la ficha de un trámite del portal? */
export function esPaginaDeTramite(url: string | undefined): boolean {
  if (!url) return false;
  try {
    return /\/Tramites\/ver\/[^/]+/i.test(new URL(url).pathname);
  } catch {
    return /\/Tramites\/ver\/[^/]+/i.test(url);
  }
}

/**
 * Título corto para mostrar en el widget: quita el sufijo del sitio
 * ("| Municipalidad de Peñalolén", " - Portal de trámites", etc.).
 */
export function tituloCorto(titulo: string, maximo = 70): string {
  const corto = titulo.split(/\s+[|–—]\s+|\s+-\s+/)[0].trim() || titulo.trim();
  return corto.length > maximo ? `${corto.slice(0, maximo - 1).trimEnd()}…` : corto;
}
