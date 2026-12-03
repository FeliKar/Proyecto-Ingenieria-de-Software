import assert from "node:assert/strict";
import { test } from "node:test";
import { praxsuite } from "../../src/config";
import { invalidarCache, obtenerFichas } from "../../src/services/tramitesRepository";
import { actualizarFichaEnPraxsuite } from "../../src/services/praxsuiteEscritura";

const enlace = "https://tramites.penalolen.cl/Tramites/ver/adopcion-de-un-arbol";

// El gateway puede serializar columnas JSON aunque el valor guardado sea texto.
test("una ficha de catálogo sigue visible al editar y volver a leer su enlace serializado", async (t) => {
  const claveAnterior = praxsuite.apiKey;
  praxsuite.apiKey = "prueba-sin-red";
  invalidarCache();
  t.after(() => { praxsuite.apiKey = claveAnterior; invalidarCache(); });
  const fila = {
    ID: "fila-arbol", Codigo: "adopcion-de-un-arbol", Nombre: "Adopción de un árbol",
    EnlaceOficial: JSON.stringify({ url: enlace, label: "Web oficial" }),
    Solo_Enlace: true,
  };
  t.mock.method(globalThis, "fetch", async (_url: unknown, init: RequestInit) => {
    const body = JSON.parse(String(init.body));
    if (body.mutation) {
      if (body.refs.t === praxsuite.tablas.tramites && body.mutation.type === "update") {
        fila.Nombre = body.mutation.set.Nombre;
        fila.EnlaceOficial = JSON.stringify(body.mutation.set.EnlaceOficial);
      }
      return Response.json({ affectedRows: 1 });
    }
    return Response.json({ data: body.refs.t === praxsuite.tablas.tramites ? [fila] : [] });
  });
  const antes = await obtenerFichas();
  assert.equal(antes[0].enlace_oficial, enlace);
  await actualizarFichaEnPraxsuite({
    ...antes[0], tramite: antes[0].tramite + " (prueba)",
    enlace, soloEnlace: true,
  });
  invalidarCache();
  const despues = await obtenerFichas();
  assert.equal(despues.length, 1);
  assert.equal(despues[0].tramite, "Adopción de un árbol (prueba)");
  assert.equal(despues[0].enlace_oficial, enlace);
  assert.equal(despues[0].solo_enlace, true);
});

test("la lectura admite los formatos anteriores de enlace y descarta los enlaces inseguros", async (t) => {
  const claveAnterior = praxsuite.apiKey;
  praxsuite.apiKey = "prueba-sin-red";
  t.after(() => { praxsuite.apiKey = claveAnterior; invalidarCache(); });
  let valor: unknown;
  t.mock.method(globalThis, "fetch", async (_url: unknown, init: RequestInit) => {
    const body = JSON.parse(String(init.body));
    return Response.json({ data: body.refs.t === praxsuite.tablas.tramites ? [{
      ID: "fila", Codigo: "arbol", Nombre: "Árbol", Solo_Enlace: true,
      EnlaceOficial: valor,
    }] : [] });
  });
  for (valor of [enlace, { url: enlace, label: "Web" }, JSON.stringify({ url: enlace }), JSON.stringify(enlace)]) {
    invalidarCache();
    assert.equal((await obtenerFichas())[0].enlace_oficial, enlace);
  }
  const entornoAnterior = process.env.NODE_ENV;
  process.env.NODE_ENV = "production";
  try {
    valor = JSON.stringify("http://sitio.example");
    invalidarCache();
    await assert.rejects(obtenerFichas(), /trámites utilizables/);
  } finally {
    if (entornoAnterior === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = entornoAnterior;
  }
});
