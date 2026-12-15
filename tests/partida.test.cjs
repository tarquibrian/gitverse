const test = require('node:test');
const assert = require('node:assert/strict');
const {Partida, siguienteAventura, aventurasGuardadas} = require('../docs/arte/partida.js');

function navegador() {
  const memoria = new Map();
  const local = {
    get length(){return memoria.size},
    key: i => [...memoria.keys()][i],
    getItem: k => memoria.get(k) ?? null,
    setItem: (k,v) => memoria.set(k,v),
    removeItem: k => memoria.delete(k)
  };
  return {abrir: (libre = false) => new Partida(libre, () => local), local};
}

test('la rama de salida y el origen de la nueva línea pueden ser distintos', () => {
  const {abrir,local}=navegador();
  const p=abrir('aventura');
  const cmd=(orden,pos)=>p.ejecutar(['git','git '+orden],pos);
  const centro={x:836,y:674}, placa={x:392,y:568};
  p.ejecutar(['nucleo']);
  cmd('add .');
  cmd('commit -m Inicio');
  cmd('switch -c linea-1',centro);
  p.ejecutar(['toma',0,[0,2,3,1,0]]);
  p.ejecutar(['colocar',0]);
  cmd('add .');
  cmd('commit -m Eco');
  cmd('switch -c linea-2 main',placa);
  assert.deepEqual(p.git.origenes.get('linea-1'),{desde:'main',id:1});
  assert.deepEqual(p.git.origenes.get('linea-2'),{desde:'main',id:1});
  assert.equal(p.git.work['ambar.ruta'],undefined);
  cmd('branch hija linea-1',centro);
  assert.deepEqual(p.git.origenes.get('hija'),{desde:'linea-1',id:2});
  assert.throws(()=>cmd('switch -c linea-1',centro));
  assert.throws(()=>cmd('switch -c perdida inexistente',centro));
  assert.equal(p.git.origenes.size,3);
  const q=abrir('aventura');
  assert.deepEqual(q.salidas,new Map([['main',centro],['linea-1',placa]]));
  assert.deepEqual(q.git.origenes,p.git.origenes);
  const anterior=JSON.parse(local.getItem(p.clave));
  assert.equal(anterior.datos.salidas,undefined);
  delete anterior.salidas;
  local.setItem(p.clave,JSON.stringify(anterior));
  const legado=abrir('aventura');
  assert.equal(legado.salidas.size,0);
  assert.deepEqual(legado.git,p.git);
});

test('recupera nombres propios, tomas, historial e índice parcial sin consultas ni errores', () => {
  const {abrir} = navegador();
  const p = abrir(true);
  p.ejecutar(['git','git switch -c prueba/mañana']);
  p.ejecutar(['eco',0,[0,2,3,1,0]]);
  p.ejecutar(['git','git add ambar.ruta']);
  p.ejecutar(['git','git switch main']);
  assert.equal(p.git.name, 'main');
  assert.throws(() => p.ejecutar(['git','git switch inexistente']));
  for (const cmd of ['git status','git log','git branch','git branch --list']) p.ejecutar(['git',cmd]);
  const q = abrir(true);
  assert.deepEqual(q.git, p.git);
  assert.equal(q.datos.acciones.length, 4);
  assert.deepEqual(q.git.pending, ['pulso.txt']);
  assert.deepEqual(q.git.staged, ['ambar.ruta']);
  q.ejecutar(['git','git commit -m "Ámbar"']);
  assert.deepEqual(abrir(true).git, q.git);
});

test('reabre el ensayo de un conflicto sin aplicarlo y permite cancelar', () => {
  const {abrir} = navegador();
  const p = abrir();
  p.ejecutar(['git','git merge main']);
  p.ensayar([2,2]);
  const q = abrir();
  assert.deepEqual(q.ensayo, [2,2]);
  assert.ok(q.git.unresolved && !q.git.applied);
  assert.throws(() => q.ejecutar(['git','git add .']));
  q.ejecutar(['git','git merge --abort']);
  assert.deepEqual(abrir().git, navegador().abrir().git);
  assert.equal(abrir().git.name, 'feat/cian');
  assert.ok(abrir().git.clean);
  assert.equal(abrir().ensayo, null);
});

test('distingue mezcla aplicada, preparada, confirmada e integrada en main', () => {
  const {abrir} = navegador();
  abrir().ejecutar(['git','git merge main']);
  abrir().ejecutar(['compas',[4,4]]);
  assert.ok(abrir().git.unresolved);
  abrir().ejecutar(['git','git add .']);
  assert.ok(!abrir().git.unresolved && abrir().git.busy);
  abrir().ejecutar(['git','git commit -m "Cuatro"']);
  assert.ok(!abrir().git.ready);
  abrir().ejecutar(['git','git switch main']);
  abrir().ejecutar(['git','git merge feat/cian']);
  assert.ok(abrir().git.ready);
  assert.deepEqual(abrir().git.track,[4,4]);
});

test('reiniciar solo quita la partida activa y una pestaña vieja no puede sobrescribirla', () => {
  const {abrir} = navegador();
  const a = abrir(), b = abrir();
  abrir(true).ejecutar(['git','git branch otra']);
  a.ejecutar(['git','git merge main']);
  b.ejecutar(['git','git switch main']);
  assert.match(b.aviso,/otra pestaña/i);
  assert.equal(b.reiniciar(),false);
  assert.ok(abrir().git.busy);
  assert.ok(a.reiniciar());
  assert.ok(abrir().git.clean);
  assert.ok(abrir(true).git.refs.has('otra'));
  assert.notEqual(a.datos.id, abrir().datos.id);
});

test('rechaza el guardado dañado completo y vuelve a guardar al jugar', () => {
  const {abrir,local} = navegador();
  const p = abrir();
  p.ejecutar(['git','git merge main']);
  const datos = p.datos;
  for (const invalido of ['{', {...datos, version: 2}, {...datos,modo:'libre'},
      {...datos,acciones:[...datos.acciones,['compas',[0,8]]]}]) {
    local.setItem(p.clave, typeof invalido === 'string' ? invalido : JSON.stringify({datos:invalido,ensayo:null}));
    const nuevo = abrir();
    assert.ok(nuevo.aviso && nuevo.git.clean);
    nuevo.ejecutar(['git','git switch main']);
    assert.equal(abrir().git.name,'main');
  }
});

test('permite jugar sin almacenamiento o sin cuota', () => {
  const fallo = () => { throw Error('bloqueado') };
  for (const storage of [fallo, () => ({getItem: () => null, setItem: fallo})]) {
    const p = new Partida(false, storage);
    p.ejecutar(['git','git merge main']);
    assert.ok(p.git.busy && p.aviso);
  }
});

test('Nueva partida conserva el guardado original y continuar identifica cada aventura', () => {
  const {local, abrir} = navegador();
  assert.equal(siguienteAventura(local), 1);
  const anterior = abrir('aventura');
  anterior.ejecutar(['nucleo']);
  anterior.ejecutar(['git','git add .']);
  anterior.ejecutar(['git','git commit -m Llave']);
  anterior.ejecutar(['git','git switch -c onda']);
  const antiguo = JSON.parse(local.getItem('gitverse:aventura'));
  delete antiguo.fecha;
  local.setItem('gitverse:aventura', JSON.stringify(antiguo));
  const numero = siguienteAventura(local);
  assert.equal(numero, 2);
  const nueva = new Partida('aventura', () => local, numero);
  assert.equal(nueva.git.base, null);
  nueva.ejecutar(['nucleo']);
  assert.ok(nueva.fecha > 0);
  assert.equal(nueva.datos.fecha, undefined);
  assert.deepEqual(aventurasGuardadas(local), [
    {numero:2, rama:'main', commit:0, etapa:'Patio del castillo', fecha:nueva.fecha},
    {numero:1, rama:'onda', commit:1, etapa:'Umbral', fecha:0}
  ]);
  assert.deepEqual(new Partida('aventura', () => local, 2).git, nueva.git);
  assert.ok(nueva.reiniciar());
  assert.equal(siguienteAventura(local), 2);
  assert.deepEqual(abrir('aventura').git, anterior.git);
});

test('El selector ignora otros modos y reserva los espacios dañados sin sobrescribirlos', () => {
  const {local, abrir} = navegador();
  abrir(true).ejecutar(['git','git branch otra']);
  local.setItem('gitverse:aventura','{');
  local.setItem('gitverse:tutorial:aventura:2','git');
  local.setItem('gitverse:aventura:3',local.getItem('gitverse:libre'));
  assert.deepEqual(aventurasGuardadas(local), []);
  assert.equal(siguienteAventura(local), 2);
  assert.equal(local.getItem('gitverse:aventura'), '{');
});
