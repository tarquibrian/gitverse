const test = require('node:test');
const assert = require('node:assert/strict');
const UmbralGit = require('../docs/arte/umbral-git.js');
const guiaDeBit = require('../docs/arte/guia.js');

const rutas = ['ambar.ruta', 'cian.ruta'];
const pista = git => guiaDeBit(git, rutas);
const ambar = [0,2,3,1,0];
const cian = [12,11,10,5,0,1,6,7,8,13,14,9,4,3,2];

test('Bit distingue el conflicto, la edición, el índice y el regreso a main', () => {
  const git = new UmbralGit();
  assert.equal(pista(git).carta,'merge');
  assert.match(pista(git).mensaje,/main.*feat\/cian/);
  git.run('git merge main');
  assert.equal(pista(git).carta,'beat');
  assert.match(pista(git).mensaje,/pulso.txt/);
  git.apply([3,3]);
  assert.equal(pista(git).carta,'add');
  git.run('git add pulso.txt');
  assert.equal(pista(git).carta,'commit');
  git.run('git commit -m "dueto"');
  assert.equal(pista(git).carta,'switch');
  assert.ok(!git.ready);
  git.run('git switch main');
  assert.equal(pista(git).carta,'merge');
  git.run('git merge feat/cian');
  assert.ok(git.ready);
  assert.match(pista(git).mensaje,/Cruza el portal/);
});

test('un add parcial deja visible lo que falta y una ruta confirmada sin pulso cuenta como eco', () => {
  const git = new UmbralGit({libre:true});
  assert.equal(pista(git).carta, 'branch');
  git.run('git switch -c ayer');
  git.capture(0,ambar);
  git.run('git add ambar.ruta');
  assert.equal(pista(git).carta, 'add');
  assert.match(pista(git).detalle,/pulso.txt/);
  git.run('git commit -m "toma"');
  git.run('git switch -c con-ritmo');
  git.run('git add pulso.txt');
  git.run('git commit -m "tiempo"');
  git.run('git switch -c futuro main');
  assert.equal(git.nodes[git.refs.get('ayer')].beat[0],0);
  assert.match(pista(git).mensaje,/ayer/);
  assert.equal(pista(git).carta,'merge');
});

test('el recorrido lineal apunta al siguiente arco y permite corregir el ritmo', () => {
  const git = new UmbralGit({libre:true});
  git.capture(1,cian);
  git.run('git add .');
  git.run('git commit -m "ciudad"');
  assert.match(pista(git).mensaje,/Rebobina/);
  git.capture(0,ambar);
  git.run('git add .');
  git.run('git commit -m "arcade"');
  assert.equal(pista(git).carta,'beat');
  assert.match(pista(git).detalle,/sin repetir/);
  git.apply([2,2]);
  git.run('git add .');
  git.run('git commit -m "mezcla"');
  assert.match(pista(git).mensaje,/Cruza el portal/);
});

test('la pista respeta el orden del selector y consultar la guía no modifica el repositorio', () => {
  const git = new UmbralGit();
  git.run('git branch ayer main');
  const antes = structuredClone({...git});
  const consejo = guiaDeBit(git,rutas,['ayer','main']);
  assert.match(consejo.mensaje,/ayer/);
  assert.deepEqual({...git},antes);
});
