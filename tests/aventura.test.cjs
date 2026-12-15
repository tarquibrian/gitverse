const test = require('node:test');
const assert = require('node:assert/strict');
const {Partida, reproducir, clavePartida} = require('../docs/arte/partida.js');
const {guiaParalela,fichaRama,estadoNota} = require('../docs/arte/tutorial.js');
const pista = require('../docs/arte/guia.js');
const resumen = require('../docs/arte/desenlace.js');
const {paraVerificar} = require('../docs/arte/verificacion.js');
const {handler} = require('../api/validar.cjs');

const rutas = ['ambar.ruta','cian.ruta'];
const pasos = [[0,2,3,1,0],[12,11,10,5,0,1,6,7,8,13,14,9,4,3,2]];
function aventura(){
  const memoria=new Map();
  const abrir=()=>new Partida('aventura',()=>({
    getItem:k=>memoria.get(k)??null, setItem:(k,v)=>memoria.set(k,v)
  }));
  const p=abrir(), g=p.git;
  const hacer=(...accion)=>p.ejecutar(accion);
  const cmd=orden=>hacer('git','git '+orden);
  const guardar=()=>{cmd('add .');cmd('commit -m "Bit"')};
  const inicio=()=>{hacer('nucleo');guardar()};
  const grabar=i=>{hacer('toma',i,pasos[i]);hacer('colocar',i);guardar()};
  const guia=()=>{
    const otras=[...g.refs.keys()].filter(n=>n!==g.name);
    return guiaParalela(g,rutas,otras,pista(g,rutas,otras));
  };
  return {p,g,abrir,hacer,cmd,guardar,inicio,grabar,guia};
}

for(const archivo of ['ambar.ruta','pulso.txt'])test('La ficha compara commits con solo '+archivo+' preparado',()=>{
  const {p,g,inicio,cmd,hacer,abrir}=aventura();
  inicio();
  cmd('switch -c onda');
  hacer('toma',0,pasos[0]);
  hacer('colocar',0);
  const estado=()=>estadoNota(g,rutas[0],0);
  assert.equal(estado(),'Sin preparar');
  cmd('add '+archivo);
  assert.equal(estado(),'Parcial');
  const anterior=abrir();
  const main=fichaRama(g,'main',rutas);
  assert.equal(main.id,fichaRama(g,'onda',rutas).id);
  assert.deepEqual(main.ecos,['Sin grabación','Sin grabación']);
  assert.deepEqual(g,anterior.git);
  assert.deepEqual(p.datos,anterior.datos);
  cmd('add .');
  assert.equal(estado(),'Preparado');
  assert.equal(fichaRama(g,'onda',rutas).ecos[0],'Sin grabación');
  cmd('commit -m Luz');
  cmd('switch -c otra main');
  assert.deepEqual(fichaRama(g,'onda',rutas),{
    id:2,nombre:'onda',msg:'Luz',origen:'Desde main · #1',ecos:['Pulso 1','Sin grabación']
  });
  assert.deepEqual(fichaRama(g,'main',rutas),main);
});

test('El núcleo enciende ambos portales solo al confirmar y cada modo conserva su partida',()=>{
  const {g,cmd,hacer,guia,abrir}=aventura();
  assert.equal(new Set([true,false,'aventura'].map(clavePartida)).size,3);
  assert.equal(guia().lugar,'center');
  assert.throws(()=>hacer('toma',0,pasos[0]));
  assert.throws(()=>hacer('eco',0,pasos[0]));
  hacer('nucleo');
  assert.throws(()=>hacer('nucleo'));
  assert.equal(guia().carta,'add');
  cmd('add nucleo.txt');
  assert.equal(guia().carta,'commit');
  assert.equal(g.abierto,false);
  cmd('commit -m Centro');
  assert.equal(g.abierto,true);
  assert.deepEqual(abrir().git,g);
  assert.equal(guia().origen,'main');
  assert.throws(()=>hacer('toma',1,pasos[0]));
  hacer('toma',1,pasos[1]);
  assert.equal(g.clean,true);
  assert.throws(()=>hacer('colocar',1)); // Regla del mundo. Git sigue disponible.
  cmd('switch -c luz');
  assert.equal(guia().lugar,'cyan');
  assert.throws(()=>hacer('colocar',0));
  hacer('colocar',1);
  assert.deepEqual(g.pending,['cian.ruta','pulso.txt']);
  cmd('switch main');
  assert.deepEqual(g.pending,['cian.ruta','pulso.txt']);
  assert.equal(guia().carta,'branch');
  assert.equal(g.ready,false);
});

for(const i of [0,1])test('Dos líneas desde un núcleo, primero '+rutas[i],async()=>{
  const {p,g,cmd,hacer,guardar,inicio,grabar,guia,abrir}=aventura();
  inicio();
  cmd('switch -c onda');
  grabar(i);
  assert.equal(guia().origen,'main');
  cmd('switch -c prueba'); // Heredar la primera ruta no genera la segunda línea.
  hacer('toma',1-i,pasos[1-i]);
  assert.throws(()=>hacer('colocar',1-i));
  assert.equal(guia().origen,'main');
  cmd('switch -c luz main');
  assert.equal(g.work[rutas[i]],undefined);
  assert.deepEqual(abrir().git,g);
  hacer('colocar',1-i);
  guardar();
  assert.equal(guia().rama,'onda');
  cmd('merge onda');
  assert.equal(g.unresolved,true);
  assert.equal(guia().panel,'beat');
  cmd('merge --abort');
  assert.equal(g.work[rutas[i]],undefined);
  cmd('merge onda');
  hacer('compas',[2,2]);guardar();
  assert.equal(g.ready,false);
  assert.equal(guia().rama,'main');
  cmd('switch main');
  assert.equal(guia().rama,'luz');
  cmd('merge luz');
  assert.equal(guia().lugar,'exit');
  assert.ok(abrir().git.ready);
  assert.equal(resumen(p.datos).commits[1].nombre,'Núcleo');
  const anonima=paraVerificar(p.datos);
  assert.ok(reproducir(anonima).ready);
  const respuesta=await handler({routeKey:'POST /partidas',headers:{'content-type':'application/json'},body:JSON.stringify(anonima)});
  assert.equal(respuesta.statusCode,200);
});

test('Integrar una línea primero permite crear la segunda desde main~1 y resolver en main',()=>{
  const {p,g,cmd,hacer,guardar,inicio,grabar,guia}=aventura();
  inicio();cmd('switch -c A');grabar(0);cmd('switch main');cmd('merge A');
  assert.equal(guia().origen,'main~1');
  cmd('switch -c B main~1');
  assert.equal(g.head,g.base);
  grabar(1);cmd('switch main');cmd('merge B');
  hacer('compas',[1,3]);guardar();
  assert.equal(g.ready,false);
  hacer('compas',[3,3]);guardar();
  assert.ok(reproducir(paraVerificar(p.datos)).ready);
});

test('Git admite confirmar en main, la misión pide grabaciones de dos líneas independientes',()=>{
  const {g,cmd,hacer,guardar,inicio,grabar,guia}=aventura();
  inicio();cmd('switch -c copia');hacer('toma',0,pasos[0]);hacer('colocar',0);
  cmd('switch main');guardar();
  cmd('switch -c otra main~1');grabar(1);
  cmd('switch main');cmd('merge otra');hacer('compas',[1,1]);guardar();
  assert.ok(g.together&&g.clean);
  assert.equal(g.ready,false);
  assert.equal(guia().rama,'copia');
  cmd('switch copia');hacer('colocar',0);guardar();
  cmd('switch main');cmd('merge copia');
  if(g.busy){hacer('compas',[1,1]);guardar()}
  assert.ok(g.ready);
});
