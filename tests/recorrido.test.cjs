const test = require('node:test');
const assert = require('node:assert/strict');
const { Recorrido } = require('../docs/arte/recorrido.js');
const UmbralGit = require('../docs/arte/umbral-git.js');

const izquierda = [12,11,10,5,0,1,6,7,8,13,14,9,4,3,2];
const derecha = [12,13,14,9,4,3,8,7,6,11,10,5,0,1,2];

test('La salida del portal y la consulta de un destino no graban pasos anticipados', () => {
  for (const arcade of [true, false]) {
    const ruta = new Recorrido(arcade);
    assert.equal(ruta.direccion(1, 0), null);
    assert.equal(ruta.direccion(0, -1), arcade ? 0 : 12);
    for (const i of [null, -1, 1, 1.5, 15]) assert.equal(ruta.pisar(i), false);
    assert.deepEqual(ruta.pasos, []);
    assert.equal(ruta.grabacion(), null);
  }
});

test('Rebobina conserva los aciertos y entrega la cinta correcta a la rama activa', () => {
  const ruta = new Recorrido(true);
  const juego = new UmbralGit({libre:true});
  juego.run('git switch -c mi-eco');
  for (const [dx, dy] of [[0,-1],[0,1],[1,0],[0,-1],[-1,0]]) {
    assert.equal(ruta.grabacion(), null);
    assert.equal(ruta.pisar(ruta.direccion(dx, dy)), true);
    if (ruta.pasos.length === 1) {
      assert.equal(ruta.pisar(1), false);
      assert.deepEqual(ruta.pasos, [0]);
    }
  }
  const copia = ruta.grabacion();
  copia.pop();
  assert.equal(ruta.pisar(0), false);
  assert.deepEqual(ruta.grabacion(), [0,2,3,1,0]);
  juego.capture(0, ruta.grabacion());
  assert.equal(juego.takes[0], '0,2,3,1,0');
  assert.deepEqual(juego.track, [1,0]);
  assert.equal(juego.clean, false);
});

test('Altacielo rechaza repeticiones, diagonales, saltos entre bordes y el cristal prematuro', () => {
  const ruta = new Recorrido(false);
  assert.equal(ruta.pisar(12), true);
  assert.equal(ruta.pisar(6), false);
  assert.equal(ruta.pisar(7), true);
  assert.equal(ruta.pisar(12), false);
  assert.equal(ruta.pisar(2), false);
  assert.deepEqual(ruta.pasos, [12,7]);
  for (const i of [6, 5]) assert.equal(ruta.pisar(i), true);
  assert.equal(ruta.direccion(-1, 0), null);
  assert.equal(ruta.pisar(4), false);
  assert.equal(ruta.grabacion(), null);
});

test('Un callejón sin salida permite regresar y volver a elegir sin reiniciar', () => {
  const ruta = new Recorrido(false);
  for (const i of [12,7,6,1,0,5,10,11]) assert.equal(ruta.pisar(i), true);
  assert.equal(ruta.bloqueado, true);
  assert.equal(ruta.grabacion(), null);
  ruta.pasos.pop();
  assert.equal(ruta.bloqueado, false);
  assert.equal(ruta.ultimo, 10);
});

test('Las únicas dos soluciones de Altacielo se pueden repetir y entregar a Umbral', () => {
  const ruta = new Recorrido(false);
  const soluciones = [];
  function explorar() {
    if (ruta.completo) soluciones.push(ruta.grabacion());
    for (let i = 0; i < 15; i++) {
      if (!ruta.pisar(i)) continue;
      explorar();
      ruta.pasos.pop();
    }
  }
  explorar();
  assert.deepEqual(soluciones, [izquierda, derecha]);
  for (const pasos of soluciones) {
    const eco = new Recorrido(false);
    for (const i of pasos) assert.equal(eco.pisar(i), true);
    const juego = new UmbralGit({libre:true});
    juego.capture(1, eco.grabacion());
    assert.equal(juego.takes[1], pasos.join(','));
    assert.deepEqual(juego.track, [0,3]);
  }
});
