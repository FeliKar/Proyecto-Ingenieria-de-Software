import type { Request, Response, NextFunction } from "express";
import { integracion } from "../config";

// Largo máximo de una pregunta. Una consulta real cabe de sobra en 300
// caracteres; la prueba de estrés mostró que preguntas de ~20.000 caracteres
// dejan al servidor casi sin servicio para el resto (riesgo R7, ADR-02).
export const LARGO_MAXIMO_PREGUNTA = 300;

interface ContextoRecibido {
  url?: string;
  titulo?: string;
}

function leerContexto(valor: unknown): ContextoRecibido | null {
  if (typeof valor !== "object" || valor === null || Array.isArray(valor)) {
    return null;
  }
  const { url, titulo } = valor as Record<string, unknown>;
  if (url !== undefined && typeof url !== "string") return null;
  if (titulo !== undefined && typeof titulo !== "string") return null;
  return {
    url: url?.trim() ?? "",
    titulo: titulo?.trim() ?? "",
  };
}

/**
 * Valida la entrada de POST /api/tramites/consultar antes de que llegue a la
 * lógica de negocio. Si la petición no es válida, responde y corta la cadena;
 * si lo es, deja pasar a la ruta.
 *
 * Se acepta una consulta sin `pregunta` cuando el widget envía el contexto de
 * la página (`contexto.url` o `contexto.titulo`), o cuando se elige una opción
 * con `tramiteId`.
 */
export function validarConsulta(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const { pregunta, tramiteId, contexto: contextoRecibido } = req.body ?? {};
  const contexto = leerContexto(contextoRecibido);

  if (pregunta !== undefined && typeof pregunta !== "string") {
    return res.status(400).json({
      error: "Solicitud inválida: 'pregunta' debe ser texto.",
    });
  }

  if (contextoRecibido != null && !contexto) {
    return res.status(400).json({
      error: "Solicitud inválida: 'contexto' debe contener textos.",
    });
  }

  if (contexto) {
    if (contexto.url.length > integracion.largoUrlContexto) {
      return res.status(413).json({
        error: `La URL de contexto es demasiado larga: máximo ${integracion.largoUrlContexto} caracteres.`,
      });
    }
    if (contexto.titulo.length > integracion.largoTituloContexto) {
      return res.status(413).json({
        error: `El título de contexto es demasiado largo: máximo ${integracion.largoTituloContexto} caracteres.`,
      });
    }
  }

  // Elección explícita desde una consulta ambigua: no trae pregunta.
  if (typeof tramiteId === "string" && tramiteId.trim().length > 0) {
    return next();
  }

  if (typeof pregunta === "string" && pregunta.length > LARGO_MAXIMO_PREGUNTA) {
    return res.status(413).json({
      error: `La pregunta es demasiado larga: escribe como máximo ${LARGO_MAXIMO_PREGUNTA} caracteres.`,
    });
  }

  const hayContexto =
    contexto !== null &&
    (contexto.url.length > 0 || contexto.titulo.length > 0);

  if (hayContexto) return next();

  if (typeof pregunta !== "string" || pregunta.trim().length === 0) {
    return res.status(400).json({
      error: "Solicitud inválida: 'pregunta' debe ser un texto no vacío.",
    });
  }

  return next();
}
