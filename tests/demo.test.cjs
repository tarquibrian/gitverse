const test = require('node:test');
const assert = require('node:assert/strict');
const {Recorrido} = require('../docs/arte/recorrido.js');
const {solicitarValidacion} = require('../docs/arte/verificacion.js');
const {handler} = require('../api/validar.cjs');

// Las teclas del guion y los archivos que selecciona la carta «Preparar».
function eco(indice, teclas) {
  const ruta = new Recorrido(indice === 0);
  const direccion = {W:[0,-1], S:[0,1], A:[-1,0], D:[1,0]};
  for (const tecla of teclas) {
    assert.ok(ruta.pisar(ruta.direccion(...direccion[tecla])));
  }
  return ['eco', indice, ruta.grabacion()];
}

const git = cmd => ['git', 'git ' + cmd];
function partida(compas, integrar) {
  const acciones = [
    git('switch -c ayer'), eco(0, 'WSDWA'),
    git('add ambar.ruta pulso.txt'), git('commit -m "Grabar el eco ámbar"'),
    git('switch -c futuro main'), eco(1, 'WAAWWDSDDSDWWAA'),
    git('add cian.ruta pulso.txt'), git('commit -m "Grabar el eco cian"'),
    git('merge ayer'), ['compas', compas],
    git('add pulso.txt'), git('commit -m "Unir los ecos"'), git('switch main')
  ];
  if (integrar) acciones.push(git('merge futuro'));
  return {version:1, modo:'libre', id:'a'.repeat(32), acciones};
}

// Si cambia el formato, revisar también las medidas del README y del guion.
const casos = [
  ['Falta git merge futuro en main', partida([3,3], false), 422, 476],
  ['Mezcla confirmada con tiempos distintos', partida([1,3], true), 422, 499],
  ['Dueto sincronizado en main', partida([3,3], true), 200, 499]
];

for (const [nombre, datos, codigo, esperado] of casos) {
  test(nombre, async t => {
    // Sustituimos solo el transporte. El cliente y el verificador son los del juego.
    const envios = [];
    const resultado = await solicitarValidacion('/v1/partidas', datos, async (url, peticion) => {
      const {body, method, headers} = peticion;
      const respuesta = await handler({
        routeKey:method + ' ' + url.slice('/v1'.length),
        headers:Object.fromEntries(new Headers(headers)), body
      });
      envios.push({status:respuesta.statusCode, bytes:Buffer.byteLength(body)});
      return {status:respuesta.statusCode, json:async () => JSON.parse(respuesta.body)};
    });
    assert.equal(envios.length, 1);
    const {status, bytes} = envios[0];
    assert.equal(status, codigo);
    assert.equal(bytes, esperado);
    assert.equal(resultado, codigo === 200 ? 'conflicto' : 'rechazada');
    t.diagnostic('HTTP ' + status + ' · ' + datos.acciones.length + ' acciones · ' + bytes + ' bytes de JSON');
  });
}
