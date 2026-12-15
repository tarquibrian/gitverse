const test = require('node:test');
const assert = require('node:assert/strict');
const UmbralGit = require('../docs/arte/umbral-git.js');

function resolve(game, times) {
  game.apply(times);
  game.run('git add pulso.txt');
  game.run('git commit -m "Mezcla de prueba"');
}

test('Integración en la rama cian y avance rápido desde main', () => {
  const g = new UmbralGit();
  g.run('git merge main');
  assert.equal(g.busy, true);
  assert.throws(() => g.run('git commit -m "sin resolver"'));
  resolve(g, [2, 2]);
  assert.deepEqual(g.nodes[g.head].parents, [2, 1]);
  assert.equal(g.ready, false);
  g.run('git switch main');
  assert.deepEqual(g.track, [1, 0]);
  g.run('git merge feat/cian');
  assert.equal(g.ready, true);
  assert.equal(g.nodes.length, 4);
});

test('Cancelar preserva las dos pistas', () => {
  const g = new UmbralGit();
  g.run('git merge main');
  g.apply([4, 4]);
  g.run('git merge --abort');
  assert.equal(g.clean, true);
  assert.deepEqual(g.track, [0, 3]);
  assert.equal(g.relation('main'), 'conflict');
});

test('Una mezcla desfasada exige corregir el compás, no repetir la fusión', () => {
  const g = new UmbralGit();
  g.run('git switch main');
  g.run('git merge feat/cian');
  resolve(g, [1, 3]);
  assert.equal(g.clean, true);
  assert.equal(g.ready, false);
  assert.equal(g.relation('feat/cian'), 'same');
  resolve(g, [4, 4]);
  assert.equal(g.ready, true);
});

test('El commit conserva la mezcla preparada antes de una nueva edición', () => {
  const g = new UmbralGit();
  g.run('git merge main');
  g.apply([1, 3]);
  g.run('git add pulso.txt');
  g.apply([2, 2]);
  g.run('git commit -m "Primera versión"');
  assert.deepEqual(g.track, [2, 2]);
  assert.deepEqual(g.beat, [1, 3]);
  assert.equal(g.clean, false);
});

test('Crear una rama no cambia la activa y los comandos desconocidos no se ejecutan', () => {
  const g = new UmbralGit();
  g.run('git branch prueba');
  assert.equal(g.name, 'feat/cian');
  assert.throws(() => g.run('git switch prueba && git branch extra'));
  assert.equal(g.name, 'feat/cian');
  assert.equal(g.refs.size, 3);
});

const arcade = [0, 2, 3, 1, 0];
const ciudad = [12, 11, 10, 5, 0, 1, 6, 7, 8, 13, 14, 9, 4, 3, 2];
function grabar(g, i) {
  g.capture(i, i ? ciudad : arcade);
  g.run('git add .');
  g.run('git commit -m "Grabación"');
}

test('Los nombres son libres y varias etiquetas comparten el mismo anclaje', () => {
  const g = new UmbralGit({libre: true});
  g.run('git branch ensayo/mañana');
  for(let i=0; i<25; i++) g.run('git branch idea-' + i);
  assert.equal(g.nodes.length, 1);
  assert.equal(g.name, 'main');
  assert.equal(g.refs.size, 27);
  assert.match(g.run('git branch'), /\* main\n  ensayo\/mañana/);
  for(const nombre of ['ensayo/mañana', 'ensayo', 'main/otra', 'a..b', 'HEAD', 'ensayo//b', 'a.lock', 'idea-100 fantasma'])
    assert.throws(() => g.run('git switch -c '+nombre));
  assert.equal(g.refs.size, 27);
  g.run('git switch idea-24');
  grabar(g, 0);
  assert.equal(g.head, 1);
  assert.equal(g.refs.get('idea-23'), 0);
  assert.equal(g.refs.get('main'), 0);
});

for (const primero of [0, 1]) {
  test('Dos ramas desde Silencio y una tercera de integración, primero '+(primero?'ciudad':'arcade'), () => {
    const g = new UmbralGit({libre:true});
    g.run('git switch -c intento');
    grabar(g, primero);
    g.run('git switch -c otro main');
    assert.deepEqual(g.track, [0, 0]);
    grabar(g, 1-primero);
    g.run('git switch -c mezcla intento');
    assert.equal(g.head, 1);
    g.run('git merge otro');
    assert.equal(g.unresolved, true);
    assert.equal(g.canMix, true);
    assert.throws(() => g.run('git switch -c a-medias'));
    assert.throws(() => g.run('git add .'));
    resolve(g, [4, 4]);
    assert.equal(g.ready, false);
    assert.deepEqual(g.nodes[g.head].parents, [1, 2]);
    g.run('git switch main');
    assert.equal(g.relation('mezcla'), 'advance');
    g.run('git merge mezcla');
    g.run('git merge otro');
    assert.equal(g.nodes.length, 4);
    assert.equal(g.ready, true);
    assert.deepEqual([...g.refs.values()], [3, 1, 2, 3]);
  });
}

test('Una rama nacida después del primer eco lo hereda y no necesita conflicto', () => {
  const g = new UmbralGit({libre:true});
  g.run('git switch -c invento');
  grabar(g, 1);
  g.run('git switch -c invento-2');
  assert.deepEqual(g.track, [0, 3]);
  grabar(g, 0);
  assert.equal(g.relation('invento'), 'same');
  resolve(g, [1, 1]);
  g.run('git switch main');
  assert.equal(g.relation('invento-2'), 'advance');
  g.run('git merge invento-2');
  assert.equal(g.ready, true);
  assert.ok(g.nodes.every(n=>n.parents.length < 2));
});

test('Se puede abrir la puerta en main sin crear ramas', () => {
  const g = new UmbralGit({libre:true});
  assert.throws(() => g.capture(0, [0, 1]));
  assert.throws(() => g.capture(1, ciudad.slice(1)));
  assert.equal(g.clean, true);
  grabar(g, 0);
  grabar(g, 1);
  assert.equal(g.ready, false);
  resolve(g, [3, 3]);
  assert.equal(g.ready, true);
  assert.equal(g.refs.size, 1);
});

test('Una rama nueva en HEAD conserva el trabajo sin confirmar y el índice parcial', () => {
  const g = new UmbralGit({libre:true});
  g.capture(0, arcade);
  g.run('git add ambar.ruta');
  g.run('git switch -c boceto');
  assert.deepEqual(g.staged, ['ambar.ruta']);
  assert.deepEqual(g.pending, ['pulso.txt']);
  g.run('git commit -m "Solo la ruta"');
  g.run('git branch parcial');
  g.run('git switch main');
  assert.equal(g.work['ambar.ruta'], undefined);
  assert.deepEqual(g.pending, ['pulso.txt']);
  g.run('git switch boceto');
  assert.equal(g.work['ambar.ruta'], arcade.join(','));
  g.run('git add .');
  g.run('git commit -m "Añadir el pulso"');
  g.run('git switch main');
  grabar(g, 1);
  assert.equal(g.relation('parcial'), 'combine');
  g.run('git merge parcial');
  assert.equal(g.busy, false);
  assert.deepEqual(g.track, [0, 3]);
  assert.equal(g.canMix, true);
  resolve(g, [2, 2]);
  assert.equal(g.ready, true);
});

test('Viajar a otro commit conserva una edición compatible, incluso al crear una rama',()=>{
  const g=new UmbralGit({libre:true});
  g.run('git switch -c cian');
  g.capture(1,ciudad);
  g.run('git add cian.ruta');
  g.run('git commit -m Ruta');
  g.run('git switch -c otra main');
  assert.equal(g.name,'otra');
  assert.deepEqual(g.pending,['pulso.txt']);
  assert.equal(g.work['cian.ruta'],undefined);
  assert.equal(g.work['pulso.txt'],'03');
  assert.equal(g.nodes[g.head].files['pulso.txt'],'00');
});

test('Un rechazo por pulso o ruta sin seguimiento no muta ni crea la rama',()=>{
  const g=new UmbralGit({libre:true});
  g.run('git switch -c cian');
  grabar(g,1);
  g.run('git switch main');
  g.capture(1,ciudad);
  for(const archivo of ['cian.ruta','pulso.txt']){
    const antes=structuredClone(g);
    for(const cmd of ['git switch cian','git switch -c viaje cian']){
      assert.throws(()=>g.run(cmd),e=>e.message.includes(archivo));
      assert.deepEqual(structuredClone(g),antes);
    }
    g.run('git add '+archivo);
  }
  g.run('git switch cian');
  assert.equal(g.clean,true);
  assert.equal(g.refs.get('main'),0);
});
