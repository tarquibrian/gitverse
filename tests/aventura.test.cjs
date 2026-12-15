const test = require('node:test');
const assert = require('node:assert/strict');
const {Partida, reproducir, clavePartida} = require('../docs/arte/partida.js');
const {guiaParalela,fichaRama,estadoNota} = require('../docs/arte/tutorial.js');
const pista = require('../docs/arte/guia.js');
const resumen = require('../docs/arte/desenlace.js');
const {paraVerificar} = require('../docs/arte/verificacion.js');
const {handler} = require('../api/validar.cjs');
const {capitulosDisponibles} = require('../docs/arte/relato.js');
const {accesoSuelo,zonaDeJuego,lugares,suelo} = require('../docs/arte/paseo.js');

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

test('En el patio solo la cerradura resuelta activa la plataforma hasta el commit de entrada',()=>{
  const {g,hacer,cmd,abrir}=aventura();
  const umbral=suelo(836,375,true);
  const puerta=zonaDeJuego(umbral,true,[]);
  assert.equal(puerta,'entrada');
  for(const p of Object.values(lugares))assert.equal(zonaDeJuego(p,true,[]),null);
  assert.equal(accesoSuelo(g,true,puerta).panel,false);
  hacer('nucleo');
  assert.equal(accesoSuelo(g,true,null).panel,false);
  assert.equal(accesoSuelo(g,true,puerta).panel,true);
  cmd('add nucleo.txt');
  assert.equal(accesoSuelo(abrir().git,true,puerta).panel,true);
  cmd('commit -m Entrada');
  assert.equal(accesoSuelo(g,true,puerta).panel,false);
  assert.equal(accesoSuelo(g,false,'center').panel,true);
  assert.equal(accesoSuelo(g,false,null).volver,false);
});

for(const i of [0,1])test('La toma revela solo su plataforma incluso tras recargar o regresar a main · '+rutas[i],()=>{
  const {g,hacer,inicio,cmd,abrir}=aventura();
  const id=['amber','cyan'][i],otra=i?'amber':'cyan';
  inicio();
  cmd('switch -c onda');
  assert.equal(zonaDeJuego(lugares[id],false,g.takes),null);
  assert.equal(accesoSuelo(g,false,id).panel,false);
  hacer('toma',i,pasos[i]);
  assert.equal(zonaDeJuego(lugares[id],false,g.takes),id);
  assert.equal(zonaDeJuego(lugares[otra],false,g.takes),null);
  assert.equal(accesoSuelo(abrir().git,false,id).panel,true);
  assert.equal(accesoSuelo(g,false,otra).panel,false);
  assert.ok(g.clean);
  hacer('colocar',i);
  cmd('add '+rutas[i]);
  const fuera=accesoSuelo(g,false,null);
  assert.equal(fuera.panel,false);
  assert.equal(fuera.volver,true);
  assert.equal(fuera.destino,id);
  cmd('switch main');
  assert.equal(accesoSuelo(g,false,id).panel,true);
  assert.deepEqual(g.staged,[rutas[i]]);
  assert.deepEqual(g.pending,['pulso.txt']);
});

test('Solo la aventura limita el panel y una fusión siempre permite volver al círculo',()=>{
  for(const modo of [true,false]){
    const libre=new Partida(modo,()=>({getItem:()=>null}));
    assert.equal(accesoSuelo(libre.git,false,null).panel,true);
  }
  const {g,inicio,cmd,grabar}=aventura();
  inicio();
  cmd('switch -c onda');grabar(0);
  cmd('switch -c luz main');grabar(1);
  cmd('merge onda');
  assert.ok(g.busy);
  const fuera=accesoSuelo(g,false,null);
  assert.equal(fuera.volver,false);
  assert.equal(fuera.destino,'center');
  assert.equal(accesoSuelo(g,false,fuera.destino).panel,true);
  cmd('merge --abort');
  assert.equal(accesoSuelo(g,false,null).volver,true);
});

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

test('La llave abre el castillo solo al confirmar y cada modo conserva su partida',()=>{
  const {g,cmd,hacer,guia,abrir}=aventura();
  assert.equal(new Set([true,false,'aventura'].map(clavePartida)).size,3);
  assert.equal(guia().lugar,'entrada');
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

for(const i of [0,1])test('Dos líneas desde la entrada, primero '+rutas[i],async()=>{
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
  assert.deepEqual(resumen(p.datos).commits.slice(0,2).map(c=>c.nombre),['Inicio','Llave']);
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

for(const primera of [0,1])test('La historia respeta el orden de las salas y los avances guardados · '+rutas[primera],()=>{
  const {inicio,cmd,grabar,abrir,g,hacer,guardar,p}=aventura();
  const episodios=()=>capitulosDisponibles(abrir().git,[]);
  assert.deepEqual(capitulosDisponibles(g,[]),['patio']);
  inicio();
  assert.deepEqual(episodios(),['patio','umbral']);
  cmd('switch -c una');grabar(primera);
  assert.deepEqual(episodios(),['patio','umbral',primera?'city':'arcade']);
  cmd('switch -c otra main');grabar(1-primera);
  assert.deepEqual(episodios(),['patio','umbral','arcade','city']);
  cmd('merge una');
  assert.equal(episodios().at(-1),'mezcla');
  hacer('compas',[2,2]);guardar();
  assert.equal(episodios().at(-1),'mezcla');
  cmd('switch main');cmd('merge otra');
  const antes=JSON.stringify(p.datos);
  assert.deepEqual(capitulosDisponibles(g,['patio','city','ajeno']),['patio','umbral','arcade','city','mezcla','casa']);
  assert.equal(JSON.stringify(p.datos),antes);
});
