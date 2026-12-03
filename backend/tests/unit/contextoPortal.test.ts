import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  fichasPorUrl,
  normalizarUrlPortal,
} from "../../src/services/contextoPortal";
import type { FichaTramite } from "../../src/types/ficha";

const ficha = (
  id: string,
  tramite: string,
  enlace_oficial: string
): FichaTramite => ({
  id,
  tramite,
  enlace_oficial,
  requisitos: ["Requisito"],
  pasos: ["Paso"],
  vigencia: "Vigente",
  alias: [tramite],
});

const fichas = [
  ficha(
    "licencia-b-primera",
    "Primera licencia clase B",
    "https://tramites.penalolen.cl/Tramites/ver/solicitud-de-primera-licencia-no-profesional-clase-b-para-mayores-de-18-anos"
  ),
  ficha(
    "permiso-circulacion-primera",
    "Primera vez permiso de circulación",
    "https://tramites.penalolen.cl/Tramites/ver/pago-permiso-de-circulacion"
  ),
  ficha(
    "permiso-circulacion-renovacion",
    "Renovación permiso de circulación",
    "https://tramites.penalolen.cl/Tramites/ver/pago-permiso-de-circulacion"
  ),
];

describe("normalizarUrlPortal", () => {
  it("ignora protocolo, www, query, hash y barra final", () => {
    assert.equal(
      normalizarUrlPortal(
        "https://www.tramites.penalolen.cl/Tramites/ver/licencia-b/?x=1#pasos"
      ),
      "tramites.penalolen.cl/tramites/ver/licencia-b"
    );
  });

  it("devuelve vacío para una URL vacía", () => {
    assert.equal(normalizarUrlPortal("   "), "");
  });
});

describe("fichasPorUrl", () => {
  it("encuentra por enlace oficial exacto", () => {
    const r = fichasPorUrl(fichas[0].enlace_oficial, fichas);
    assert.deepEqual(
      r.map((f) => f.id),
      ["licencia-b-primera"]
    );
  });

  it("encuentra por slug aunque el portal se sirva en localhost", () => {
    const r = fichasPorUrl(
      "http://localhost:5173/Tramites/ver/solicitud-de-primera-licencia-no-profesional-clase-b-para-mayores-de-18-anos",
      fichas
    );
    assert.deepEqual(
      r.map((f) => f.id),
      ["licencia-b-primera"]
    );
  });

  it("devuelve las dos fichas que comparten enlace (primera y renovación)", () => {
    const r = fichasPorUrl(
      "http://localhost:5173/Tramites/ver/pago-permiso-de-circulacion",
      fichas
    );
    assert.deepEqual(
      r.map((f) => f.id),
      ["permiso-circulacion-primera", "permiso-circulacion-renovacion"]
    );
  });

  it("no inventa coincidencias para una URL desconocida", () => {
    assert.deepEqual(
      fichasPorUrl("http://localhost:5173/Tramites/ver/registro-de-mascotas", fichas),
      []
    );
  });
});
