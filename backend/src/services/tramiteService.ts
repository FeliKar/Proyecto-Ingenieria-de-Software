import fichas from "../data/fichas.json";
import catalogo from "../data/catalogo.json";
import type { FichaTramite } from "../types/ficha";
import {
  matchTramiteDetalle,
  type OpcionTramite,
  type ResultadoMatch,
} from "./tramiteMatcher";
import { cargarCatalogo, cargarFichasValidas } from "./fichaValidator";
import { obtenerFichas } from "./tramitesRepository";
import { resolverContexto, type ContextoPortal } from "./contextoPortal";
import {
  ABSTENCION_MENSAJE,
  CANAL_DERIVACION,
  MENSAJE_AMBIGUO,
  MENSAJE_CONTEXTO_AMBIGUO,
  MENSAJE_EMPATE,
  mensajeAmbiguoClase,
} from "../constants/abstention";

// Respuesta estándar de una ficha, marcando si es de solo enlace.
export function fichaEnRespuesta(ficha: FichaTramite) {
  return {
    id: ficha.id,
    tramite: ficha.tramite,
    requisitos: ficha.requisitos,
    pasos: ficha.pasos,
    vigencia: ficha.vigencia,
    enlace_oficial: ficha.enlace_oficial,
    ...(ficha.solo_enlace ? { solo_enlace: true } : {}),
  };
}

/**
 * Lógica de negocio de "Consultar trámite": decide si hay ficha, si la
 * consulta es ambigua o si el asistente se abstiene. No sabe nada de HTTP;
 * la ruta solo traduce lo que devuelve a una respuesta.
 */
export class TramiteService {
  constructor(private readonly fichasDisponibles: FichaTramite[]) {}

  // Solo las fichas válidas responden: una ficha sin enlace oficial se rechaza
  // y nunca se sustituye por una URL inventada. El catálogo trae solo nombre y
  // enlace; sus duplicados de las fichas completas se descartan en la carga.
  static desdeDatos(): TramiteService {
    const fichasValidas = cargarFichasValidas(fichas as FichaTramite[]);
    const fichasCatalogo = cargarCatalogo(catalogo, fichasValidas);
    return new TramiteService([...fichasValidas, ...fichasCatalogo]);
  }

  /**
   * Fuente configurada: Praxsuite si hay credenciales y responde; si no, el
   * respaldo de los JSON locales. El repositorio cachea el resultado.
   */
  static async desdeFuente(): Promise<TramiteService> {
    return new TramiteService(await obtenerFichas());
  }

  buscarPorId(id: string) {
    const ficha = this.fichasDisponibles.find((f) => f.id === id);
    return ficha ? fichaEnRespuesta(ficha) : null;
  }

  /**
   * Consulta del vecino, con el contexto opcional de la página del portal.
   *
   * El contexto nunca pisa una pregunta que ya identifica un trámite. Se usa
   * cuando la pregunta viene vacía, no encuentra nada o es ambigua y la página
   * permite elegir una de las opciones ofrecidas.
   */
  consultar(pregunta: string, contexto?: ContextoPortal | null) {
    const preguntaLimpia = pregunta.trim();
    const resultadoPregunta = preguntaLimpia
      ? matchTramiteDetalle(preguntaLimpia, this.fichasDisponibles)
      : null;

    if (resultadoPregunta?.ficha) {
      return fichaEncontrada(resultadoPregunta.ficha);
    }

    const contextoResuelto = resolverContexto(contexto, this.fichasDisponibles);
    if (contextoResuelto?.ficha) {
      const opcionesPregunta = resultadoPregunta?.opciones ?? [];
      const elContextoDesambigua =
        preguntaLimpia.length === 0 ||
        resultadoPregunta?.motivo === "sin-match" ||
        opcionesPregunta.some(
          (opcion) => opcion.id === contextoResuelto.ficha?.id
        );

      if (elContextoDesambigua) {
        return fichaEncontrada(contextoResuelto.ficha);
      }
    }

    if (resultadoPregunta) {
      return respuestaSinFicha(resultadoPregunta);
    }

    if (contextoResuelto?.opciones?.length) {
      return respuestaContextoAmbiguo(contextoResuelto.opciones);
    }

    return respuestaSinFicha({
      ficha: null,
      motivo: "sin-match",
      opciones: undefined,
    });
  }
}

function fichaEncontrada(ficha: FichaTramite) {
  return { encontrado: true as const, ficha: fichaEnRespuesta(ficha) };
}

function respuestaSinFicha({ motivo, clase, opciones }: ResultadoMatch) {
  return {
    encontrado: false as const,
    abstencion: true as const,
    motivo,
    mensaje: mensajeSinFicha(motivo, clase),
    canal_derivacion: CANAL_DERIVACION,
    ...(opciones ? { opciones } : {}),
  };
}

function respuestaContextoAmbiguo(opciones: OpcionTramite[]) {
  return {
    encontrado: false as const,
    abstencion: true as const,
    motivo: "ambiguo" as const,
    mensaje: MENSAJE_CONTEXTO_AMBIGUO,
    canal_derivacion: CANAL_DERIVACION,
    opciones,
  };
}

function mensajeSinFicha(motivo: string, clase?: string): string {
  if (motivo === "ambiguo") {
    return clase ? mensajeAmbiguoClase(clase) : MENSAJE_AMBIGUO;
  }
  if (motivo === "empate") return MENSAJE_EMPATE;
  return ABSTENCION_MENSAJE;
}
