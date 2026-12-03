import { praxsuite } from "../config";

type Fila = Record<string, unknown>;
type Condicion = { field: string; op: "eq"; value: string };
type Mutacion =
  | { type: "insert"; values: Fila[] }
  | { type: "update"; set: Fila; where: Condicion[] }
  | { type: "delete"; where: Condicion[] };

/** Escrituras JSON según https://learn.praxsuite.com/docs/core/api-gateway/praxql/mutations/ */
export async function ejecutarMutacion(tabla: string, mutation: Mutacion): Promise<void> {
  if (mutation.type !== "insert" &&
      (!mutation.where.length || mutation.where.some((c) => !c.value.trim()))) {
    throw new Error("La escritura necesita un identificador no vacío.");
  }
  const respuesta = await fetch(`${praxsuite.gatewayUrl}/query`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${praxsuite.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ refs: { t: tabla }, mutation: { ...mutation, table: "t" } }),
  });
  if (!respuesta.ok) {
    throw new Error(`Praxsuite rechazó la escritura (${respuesta.status}).`);
  }
}

const t = praxsuite.tablas;

async function idInternoDe(codigo: string): Promise<string> {
  const respuesta = await fetch(`${praxsuite.gatewayUrl}/query`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${praxsuite.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      refs: { t: t.tramites },
      query: {
        from: "t", select: ["ID"],
        where: [{ field: "Codigo", op: "eq", value: codigo }], limit: 1,
      },
    }),
  });
  if (!respuesta.ok) throw new Error(`No se pudo identificar el trámite (${respuesta.status}).`);
  const cuerpo = await respuesta.json() as { data?: Fila[] };
  const id = cuerpo.data?.[0]?.ID;
  if (typeof id !== "string" || !id.trim()) throw new Error("No se encontró el trámite en Praxsuite.");
  return id;
}

async function reemplazarFilas(tabla: string, id: string, filas: Fila[]): Promise<void> {
  await ejecutarMutacion(tabla, {
    type: "delete", where: [{ field: "Tramite", op: "eq", value: id }],
  });
  // Prax admite como máximo 100 filas por inserción.
  for (let inicio = 0; inicio < filas.length; inicio += 100) {
    await ejecutarMutacion(tabla, { type: "insert", values: filas.slice(inicio, inicio + 100) });
  }
}

export interface FichaAEscribir {
  id: string;
  tramite: string;
  requisitos: string[];
  pasos: string[];
  vigencia: string;
  alias: string[];
  enlace: string;
  soloEnlace: boolean;
}

async function escribirFicha(ficha: FichaAEscribir, modo: "crear" | "actualizar"): Promise<void> {
  const campos = {
    Nombre: ficha.tramite, Vigencia: ficha.vigencia,
    EnlaceOficial: ficha.enlace, Solo_Enlace: ficha.soloEnlace,
  };
  // Resuelve la fila antes de modificarla para detectar códigos inexistentes.
  let id = modo === "actualizar" ? await idInternoDe(ficha.id) : "";
  if (modo === "crear") {
    await ejecutarMutacion(t.tramites, { type: "insert", values: [{ Codigo: ficha.id, ...campos }] });
    id = await idInternoDe(ficha.id);
  } else {
    await ejecutarMutacion(t.tramites, {
      type: "update", set: campos, where: [{ field: "ID", op: "eq", value: id }],
    });
  }
  const requisitos = ficha.soloEnlace ? [] : ficha.requisitos;
  const pasos = ficha.soloEnlace ? [] : ficha.pasos;
  await reemplazarFilas(t.requisitos, id, requisitos.map((Descripcion, i) => ({ Tramite: id, Descripcion, Orden: i + 1 })));
  await reemplazarFilas(t.pasos, id, pasos.map((Descripcion, i) => ({ Tramite: id, Descripcion, Orden: i + 1 })));
  await reemplazarFilas(t.alias, id, ficha.alias.filter((a) => a.trim()).map((a) => ({ Tramite: id, Nombre: a.trim() })));
}

export function crearFichaEnPraxsuite(ficha: FichaAEscribir): Promise<void> {
  return escribirFicha(ficha, "crear");
}

export function actualizarFichaEnPraxsuite(ficha: FichaAEscribir): Promise<void> {
  return escribirFicha(ficha, "actualizar");
}

export async function eliminarFichaEnPraxsuite(codigo: string): Promise<void> {
  const id = await idInternoDe(codigo);
  await reemplazarFilas(t.requisitos, id, []);
  await reemplazarFilas(t.pasos, id, []);
  await reemplazarFilas(t.alias, id, []);
  await ejecutarMutacion(t.tramites, { type: "delete", where: [{ field: "ID", op: "eq", value: id }] });
}
