import test from "node:test";
import assert from "node:assert/strict";
import {
  esPaginaDeTramite,
  leerContexto,
  tituloCorto,
} from "../src/widget/contexto";

test("leerContexto toma la URL y el título del documento", () => {
  const contexto = leerContexto({
    title: "Primera licencia clase B | Municipalidad de Peñalolén",
    location: {
      href: "http://localhost:5173/Tramites/ver/licencia-b",
    },
  });

  assert.deepEqual(contexto, {
    url: "http://localhost:5173/Tramites/ver/licencia-b",
    titulo: "Primera licencia clase B | Municipalidad de Peñalolén",
  });
});

test("esPaginaDeTramite reconoce solo las fichas del portal", () => {
  assert.equal(
    esPaginaDeTramite("http://localhost:5173/Tramites/ver/pago-permiso-de-circulacion"),
    true
  );
  assert.equal(
    esPaginaDeTramite("https://tramites.penalolen.cl/Tramites/ver/pago-permiso-de-circulacion/"),
    true
  );
  assert.equal(esPaginaDeTramite("http://localhost:5173/Tramites"), false);
  assert.equal(esPaginaDeTramite("http://localhost:5173/demo/"), false);
  assert.equal(esPaginaDeTramite(undefined), false);
  assert.equal(esPaginaDeTramite(""), false);
});

test("tituloCorto quita el sufijo del sitio", () => {
  assert.equal(
    tituloCorto("Pago permiso de circulación | Municipalidad de Peñalolén"),
    "Pago permiso de circulación"
  );
  assert.equal(
    tituloCorto("Pago permiso de circulación - Portal de trámites"),
    "Pago permiso de circulación"
  );
  assert.equal(
    tituloCorto("Primera licencia clase B – Municipalidad de Peñalolén"),
    "Primera licencia clase B"
  );
});

test("tituloCorto recorta títulos largos con elipsis", () => {
  const corto = tituloCorto("a".repeat(100), 20);
  assert.equal(corto.length, 20);
  assert.ok(corto.endsWith("…"));
});

test("tituloCorto devuelve un texto vacío sin título", () => {
  assert.equal(tituloCorto(""), "");
});
