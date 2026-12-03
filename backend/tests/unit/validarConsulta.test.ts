import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  validarConsulta,
  LARGO_MAXIMO_PREGUNTA,
} from "../../src/middleware/validarConsulta";

// Respuesta falsa que registra el estado y el cuerpo enviados.
function ejecutar(body: unknown) {
  const res: any = { codigo: 0, cuerpo: undefined };
  res.status = (c: number) => ((res.codigo = c), res);
  res.json = (b: unknown) => ((res.cuerpo = b), res);
  let siguio = false;
  validarConsulta({ body } as any, res, () => {
    siguio = true;
  });
  return { codigo: res.codigo, siguio };
}

describe("validarConsulta", () => {
  it("deja pasar una pregunta normal", () => {
    assert.deepEqual(ejecutar({ pregunta: "licencia B" }), { codigo: 0, siguio: true });
  });

  it("deja pasar una pregunta del largo máximo exacto", () => {
    const r = ejecutar({ pregunta: "a".repeat(LARGO_MAXIMO_PREGUNTA) });
    assert.equal(r.siguio, true);
  });

  it("responde 413 si la pregunta supera el largo máximo", () => {
    const r = ejecutar({ pregunta: "a".repeat(LARGO_MAXIMO_PREGUNTA + 1) });
    assert.deepEqual(r, { codigo: 413, siguio: false });
  });

  it("responde 400 si la pregunta está vacía o no es texto", () => {
    assert.equal(ejecutar({ pregunta: "   " }).codigo, 400);
    assert.equal(ejecutar({ pregunta: 42 }).codigo, 400);
    assert.equal(ejecutar(undefined).codigo, 400);
  });

  it("rechaza una pregunta que no es texto aunque haya contexto o trámite elegido", () => {
    assert.deepEqual(ejecutar({ pregunta: 42, contexto: { titulo: "licencia B" } }), {
      codigo: 400,
      siguio: false,
    });
    assert.equal(ejecutar({ pregunta: 42, tramiteId: "primera-licencia-b" }).codigo, 400);
  });

  it("deja pasar una elección por id aunque no traiga pregunta", () => {
    assert.equal(ejecutar({ tramiteId: "primera-licencia-b" }).siguio, true);
  });

  it("deja pasar el contexto de la página sin pregunta", () => {
    const r = ejecutar({
      contexto: { url: "http://localhost:5173/Tramites/ver/licencia-b" },
    });
    assert.deepEqual(r, { codigo: 0, siguio: true });
  });

  it("rechaza campos de contexto que no son texto", () => {
    assert.equal(ejecutar({ contexto: { url: 42, titulo: "licencia B" } }).codigo, 400);
    assert.equal(ejecutar({ contexto: { url: "https://ejemplo.cl/Tramites/ver/licencia-b", titulo: 42 } }).codigo, 400);
    assert.equal(ejecutar({ pregunta: "licencia B", contexto: [] }).codigo, 400);
  });

  it("sigue exigiendo pregunta si el contexto viene vacío", () => {
    assert.equal(ejecutar({ contexto: { url: "  " } }).codigo, 400);
    assert.equal(ejecutar({ contexto: {} }).codigo, 400);
  });

  it("responde 413 si el título de contexto es demasiado largo", () => {
    const r = ejecutar({
      contexto: { titulo: "a".repeat(5000) },
    });
    assert.deepEqual(r, { codigo: 413, siguio: false });
  });
});
