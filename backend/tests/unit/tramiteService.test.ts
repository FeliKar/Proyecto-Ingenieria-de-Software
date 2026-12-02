import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { TramiteService } from "../../src/services/tramiteService";
import {
  ABSTENCION_MENSAJE,
  CANAL_DERIVACION,
} from "../../src/constants/abstention";

const servicio = TramiteService.desdeDatos();

describe("TramiteService.consultar", () => {
  it("entrega la ficha cuando la consulta es clara", () => {
    const r = servicio.consultar("quiero sacar mi primera licencia clase B");
    assert.equal(r.encontrado, true);
    if (r.encontrado) assert.equal(r.ficha.tramite, "Primera licencia clase B");
  });

  it("se abstiene y deriva al canal oficial si no hay trámite", () => {
    const r = servicio.consultar("lisencia de perro");
    assert.equal(r.encontrado, false);
    if (!r.encontrado) {
      assert.equal(r.abstencion, true);
      assert.equal(r.mensaje, ABSTENCION_MENSAJE);
      assert.deepEqual(r.canal_derivacion, CANAL_DERIVACION);
      assert.equal("ficha" in r, false);
    }
  });

  it("pide elegir cuando la consulta es ambigua", () => {
    const r = servicio.consultar("licencia B");
    assert.equal(r.encontrado, false);
    if (!r.encontrado) {
      assert.equal(r.motivo, "ambiguo");
      assert.ok(Array.isArray(r.opciones) && r.opciones.length > 1);
    }
  });
});

describe("TramiteService.consultar con contexto de la página", () => {
  const paginaLicencia =
    "http://localhost:5173/Tramites/ver/solicitud-de-primera-licencia-no-profesional-clase-b-para-mayores-de-18-anos";
  const paginaPermiso =
    "http://localhost:5173/Tramites/ver/pago-permiso-de-circulacion";
  const paginaVeterinaria =
    "http://localhost:5173/Tramites/ver/solicitud-de-atencion-veterinaria";

  it("responde la ficha de la página aunque no haya pregunta", () => {
    const r = servicio.consultar("", { url: paginaLicencia });
    assert.equal(r.encontrado, true);
    if (r.encontrado) assert.equal(r.ficha.id, "licencia-b-primera");
  });

  it("entrega un trámite de solo enlace sin inventar requisitos", () => {
    const r = servicio.consultar("", { url: paginaVeterinaria });
    assert.equal(r.encontrado, true);
    if (r.encontrado) {
      assert.equal(r.ficha.solo_enlace, true);
      assert.equal(r.ficha.id, "solicitud-de-atencion-veterinaria");
      assert.deepEqual(r.ficha.requisitos, []);
    }
  });

  it("ofrece las dos versiones cuando la página es ambigua", () => {
    const r = servicio.consultar("", {
      url: paginaPermiso,
      titulo: "Pago permiso de circulación | Municipalidad de Peñalolén",
    });
    assert.equal(r.encontrado, false);
    if (!r.encontrado) {
      const ids = (r.opciones ?? []).map((o) => o.id);
      assert.deepEqual(ids, [
        "permiso-circulacion-primera",
        "permiso-circulacion-renovacion",
      ]);
    }
  });

  it("no reemplaza una pregunta que identifica otro trámite", () => {
    const r = servicio.consultar("solicitud de atención veterinaria", {
      url: paginaLicencia,
    });
    assert.equal(r.encontrado, true);
    if (r.encontrado) {
      assert.equal(r.ficha.id, "solicitud-de-atencion-veterinaria");
    }
  });

  it("usa el contexto para resolver una pregunta ambigua", () => {
    const ambigua = servicio.consultar("licencia B");
    assert.equal(ambigua.encontrado, false);
    const opciones = ambigua.encontrado ? [] : ambigua.opciones ?? [];
    assert.ok(opciones.some((o) => o.id === "licencia-b-primera"));

    const r = servicio.consultar("licencia B", { url: paginaLicencia });
    assert.equal(r.encontrado, true);
    if (r.encontrado) assert.equal(r.ficha.id, "licencia-b-primera");
  });

  it("resuelve por título cuando la URL no es reconocible", () => {
    const r = servicio.consultar("", {
      url: "http://localhost:5173/Tramites/ver/pagina-desconocida",
      titulo: "Primera licencia clase B | Municipalidad de Peñalolén",
    });
    assert.equal(r.encontrado, true);
    if (r.encontrado) assert.equal(r.ficha.id, "licencia-b-primera");
  });

  it("se abstiene si ni la URL ni el título corresponden a un trámite", () => {
    const r = servicio.consultar("", {
      url: "http://localhost:5173/Tramites/ver/registro-de-mascotas",
      titulo: "Registro de mascotas | Municipalidad de Peñalolén",
    });
    assert.equal(r.encontrado, false);
    if (!r.encontrado) assert.equal(r.abstencion, true);
  });
});

describe("TramiteService.buscarPorId", () => {
  it("devuelve null para un id inexistente (no inventa una ficha)", () => {
    assert.equal(servicio.buscarPorId("no-existe"), null);
  });

  it("devuelve la ficha cuando el id existe", () => {
    const r = servicio.consultar("licencia B");
    const id = !r.encontrado && r.opciones ? r.opciones[0].id : "";
    assert.ok(servicio.buscarPorId(id));
  });
});
