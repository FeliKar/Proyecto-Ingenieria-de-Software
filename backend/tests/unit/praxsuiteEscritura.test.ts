import assert from "node:assert/strict";
import { test } from "node:test";
import { praxsuite } from "../../src/config";
import {
  actualizarFichaEnPraxsuite, crearFichaEnPraxsuite, eliminarFichaEnPraxsuite,
  ejecutarMutacion, type FichaAEscribir,
} from "../../src/services/praxsuiteEscritura";

const ficha: FichaAEscribir = {
  id: "arbol", tramite: "Adopción d'un árbol (prueba)", requisitos: [], pasos: [],
  vigencia: "", alias: [], enlace: "https://penalolen.cl/arbol", soloEnlace: true,
};

// Se valida el contrato real de HTTP sin modificar datos del proyecto en Prax.
test("escrituras de Prax usan query/refs para leer y mutation/refs para guardar", async (t) => {
  const llamadas: any[] = [];
  t.mock.method(globalThis, "fetch", async (_url: unknown, init: RequestInit) => {
    const body = JSON.parse(String(init.body));
    llamadas.push(body);
    if (body.query) {
      assert.equal(typeof body.query, "object");
      return Response.json({ data: [{ ID: "fila-arbol" }] });
    }
    assert.ok(body.mutation);
    assert.ok(body.refs.t);
    assert.equal(body.mutation.table, "t");
    assert.equal(body.query, undefined);
    return Response.json({ affectedRows: 1 });
  });
  await actualizarFichaEnPraxsuite(ficha);
  assert.deepEqual(llamadas[0].query.where, [{ field: "Codigo", op: "eq", value: "arbol" }]);
  assert.equal(llamadas[1].mutation.set.Nombre, ficha.tramite);
  assert.deepEqual(llamadas[1].mutation.where, [{ field: "ID", op: "eq", value: "fila-arbol" }]);
  assert.equal(llamadas[1].refs.t, praxsuite.tablas.tramites);
  assert.ok(llamadas.slice(2).every((c) => c.mutation.type === "delete"));
  llamadas.length = 0;
  await crearFichaEnPraxsuite({ ...ficha, soloEnlace: false, requisitos: ["Cédula"], pasos: ["Solicitar"], alias: ["árbol"] });
  assert.equal(llamadas[0].mutation.values[0].Codigo, ficha.id);
  assert.equal(llamadas[0].mutation.values[0].ID, undefined);
  assert.ok(llamadas.some((c) => c.mutation?.values?.[0]?.Descripcion === "Cédula"));
  assert.ok(llamadas.some((c) => c.mutation?.values?.[0]?.Nombre === "árbol"));
  llamadas.length = 0;
  await eliminarFichaEnPraxsuite(ficha.id);
  assert.equal(llamadas.at(-1).refs.t, praxsuite.tablas.tramites);
  assert.equal(llamadas.at(-1).mutation.type, "delete");
});

test("una lectura fallida no inicia escrituras y una escritura rechazada informa el fallo", async (t) => {
  let llamadas = 0;
  t.mock.method(globalThis, "fetch", async () => {
    llamadas++;
    return new Response("detalle interno", { status: 400 });
  });
  await assert.rejects(actualizarFichaEnPraxsuite(ficha), /identificar el trámite/);
  assert.equal(llamadas, 1);
  await assert.rejects(ejecutarMutacion("usuarios", {
    type: "update", set: { Rol: "funcionario" }, where: [{ field: "ID", op: "eq", value: "usuario-1" }],
  }), /escritura \(400\)/);
  await assert.rejects(ejecutarMutacion("usuarios", { type: "delete", where: [] }), /identificador/);
  assert.equal(llamadas, 2);
});

test("el cambio de rol también envía una mutación JSON", async (t) => {
  const { actualizarRol } = await import("../../src/services/usuariosRepository");
  const claveAnterior = praxsuite.apiKey;
  praxsuite.apiKey = "prueba-sin-red";
  t.after(() => { praxsuite.apiKey = claveAnterior; });
  const llamadas: any[] = [];
  t.mock.method(globalThis, "fetch", async (_url: unknown, init: RequestInit) => {
    const body = JSON.parse(String(init.body));
    llamadas.push(body);
    return Response.json(body.mutation ? { affectedRows: 1 } : {
      data: [{ ID: "usuario-1", Email: "editor@example.test", Nombre: "Editor", Hash: "hash", Rol: "funcionario" }],
    });
  });
  const usuario = await actualizarRol("usuario-1", "funcionario");
  assert.equal(usuario.rol, "funcionario");
  assert.deepEqual(llamadas[0].mutation, {
    type: "update", table: "t", set: { Rol: "funcionario" },
    where: [{ field: "ID", op: "eq", value: "usuario-1" }],
  });
  assert.equal("hash" in usuario, false);
});
