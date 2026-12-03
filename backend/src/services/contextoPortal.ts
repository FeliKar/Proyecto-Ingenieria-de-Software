import type { FichaTramite } from "../types/ficha";
import {
  matchTramiteDetalle,
  type OpcionTramite,
} from "./tramiteMatcher";

/**
 * Contexto que envía el widget: la página del portal donde está el vecino.
 *
 * Solo sirve para desambiguar. Nunca reemplaza una pregunta clara: si la
 * consulta identifica un trámite por sí sola, esa respuesta gana.
 */
export interface ContextoPortal {
  url?: string;
  titulo?: string;
}

export interface ResolucionContexto {
  ficha?: FichaTramite;
  opciones?: OpcionTramite[];
}

/**
 * Deja la URL en una forma comparable: sin protocolo, sin `www.`, sin query,
 * sin hash y sin barras finales. El host no importa porque la demo sirve el
 * portal en localhost y las fichas guardan el dominio oficial.
 */
export function normalizarUrlPortal(url: string): string {
  return url
    .trim()
    .toLowerCase()
    .replace(/[?#].*$/, "")
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/\/+$/, "");
}

function slugDeUrl(url: string): string | null {
  const coincidencia = normalizarUrlPortal(url).match(/\/tramites\/ver\/([^/]+)/);
  return coincidencia ? coincidencia[1] : null;
}

function slugDeEnlace(enlace: string): string | null {
  return slugDeUrl(enlace);
}

/** Fichas cuyo enlace oficial o cuyo slug coincide con la página actual. */
export function fichasPorUrl(
  url: string | undefined,
  fichas: ReadonlyArray<FichaTramite>
): FichaTramite[] {
  if (!url?.trim()) return [];

  const urlNormalizada = normalizarUrlPortal(url);
  const slug = slugDeUrl(url);
  const vistas = new Set<string>();

  return fichas.filter((ficha) => {
    const enlace = normalizarUrlPortal(ficha.enlace_oficial);
    const coincideUrl = enlace === urlNormalizada;
    const coincideSlug =
      slug !== null &&
      (slugDeEnlace(ficha.enlace_oficial) === slug || ficha.id === slug);

    if (!coincideUrl && !coincideSlug) return false;
    if (vistas.has(ficha.id)) return false;
    vistas.add(ficha.id);
    return true;
  });
}

function opcionesDe(fichas: ReadonlyArray<FichaTramite>): OpcionTramite[] {
  return fichas.map((ficha) => ({ id: ficha.id, tramite: ficha.tramite }));
}

/**
 * Resuelve el trámite de la página actual.
 *
 * - Primero por URL/slug, que es la señal más confiable.
 * - Si la URL apunta a varios trámites (p. ej. permiso de circulación primera
 *   vez y renovación), usa el título solo para intentar elegir uno.
 * - Si no hay URL reconocible, prueba el título con el mismo matcher de las
 *   consultas.
 * - Si no hay coincidencia, devuelve `null`: el asistente se abstiene.
 */
export function resolverContexto(
  contexto: ContextoPortal | null | undefined,
  fichas: ReadonlyArray<FichaTramite>
): ResolucionContexto | null {
  if (!contexto) return null;

  const candidatas = fichasPorUrl(contexto.url, fichas);
  const titulo = contexto.titulo?.trim() ?? "";

  if (candidatas.length === 1) return { ficha: candidatas[0] };

  if (candidatas.length > 1) {
    if (titulo) {
      const porTitulo = matchTramiteDetalle(titulo, [...candidatas]);
      if (porTitulo.ficha) return { ficha: porTitulo.ficha };
      if (porTitulo.opciones?.length) {
        return { opciones: porTitulo.opciones };
      }
    }
    return { opciones: opcionesDe(candidatas) };
  }

  if (titulo) {
    const porTitulo = matchTramiteDetalle(titulo, [...fichas]);
    if (porTitulo.ficha) return { ficha: porTitulo.ficha };
  }

  return null;
}
