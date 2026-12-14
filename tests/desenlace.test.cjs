'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const resumenDeBit = require('../docs/arte/desenlace.js');
const {paraVerificar} = require('../docs/arte/verificacion.js');
const {handler} = require('../api/validar.cjs');

const git = cmd => ['git','git '+cmd];
const ambar = ['eco',0,[0,2,3,1,0]];
const cian = ['eco',1,[12,11,10,5,0,1,6,7,8,13,14,9,4,3,2]];
const guardar = [git('add .'),git('commit -m "Mi toma"')];
const dueto = [['compas',[2,2]],...guardar];
const libre = (...acciones) => ({version:1,modo:'libre',id:'a'.repeat(32),acciones});
const dosRamas = [git('switch -c ayer'),ambar,...guardar,git('switch -c futuro main'),cian,...guardar];
const volver = [git('switch main'),git('merge futuro')];

async function comprobar(datos,tipo) {
  const antes = JSON.stringify(datos);
  const final = resumenDeBit(datos);
  assert.equal(JSON.stringify(datos),antes);
  assert.equal(final.tipo,tipo);
  const respuesta = await handler({routeKey:'POST /partidas',headers:{'content-type':'application/json'},
    body:JSON.stringify(paraVerificar(datos))});
  assert.equal(respuesta.statusCode,200);
  assert.equal(JSON.parse(respuesta.body).integracion,final.tipo);
  return final;
}

test('La puerta cerrada no genera una victoria',()=>{
  assert.equal(resumenDeBit(libre(ambar,cian)),null);
});

test('La historia lineal conserva el mensaje del jugador y admite un solo commit',async()=>{
  const datos = libre(ambar,cian,['compas',[4,4]],git('add .'),git('commit -m "<eco> & luz"'));
  const {commits,tiempo}=await comprobar(datos,'lineal');
  assert.equal(tiempo,4);
  assert.deepEqual(commits.map(n=>n.nombre),['Silencio','Dueto']);
  assert.equal(commits[1].mensaje,'<eco> & luz');
  assert.equal(commits[1].avance,undefined);
});

test('Una rama apartada no entra en el grafo ni aporta un conflicto a la victoria',async()=>{
  const datos=libre(...dosRamas,git('merge ayer'),...dueto,git('switch main'),ambar,cian,...dueto);
  const {commits}=await comprobar(datos,'lineal');
  assert.deepEqual(commits.map(n=>n.id),[0,4]);
  assert.deepEqual(commits[1].padres,[0]);
});

test('El avance de main conserva el nombre de la rama sin inventar un commit',async()=>{
  const {commits}=await comprobar(libre(git('switch -c futuro'),ambar,cian,...dueto,...volver),'avance');
  assert.equal(commits.length,2);
  assert.equal(commits[1].rama,'futuro');
  assert.deepEqual(commits[1].avance,{desde:0,rama:'futuro'});
});

test('Las dos rutas divergentes conservan sus padres tras cancelar y reintentar',async()=>{
  const datos=libre(...dosRamas,git('merge ayer'),git('merge --abort'),git('merge ayer'),...dueto,...volver);
  const {commits}=await comprobar(datos,'conflicto');
  assert.deepEqual(commits.map(n=>n.rama),['main','ayer','futuro','futuro']);
  assert.match(commits[1].detalle,/ambar\.ruta y pulso\.txt/);
  assert.match(commits[2].detalle,/cian\.ruta y pulso\.txt/);
  assert.deepEqual(commits[3].padres,[2,1]);
  assert.match(commits[3].detalle,/ayer/);
  assert.equal(commits[3].avance.rama,'futuro');
});

test('Una integración automática y una corrección posterior tienen explicaciones distintas',async()=>{
  const datos=libre(git('branch otra'),ambar,...guardar,git('switch otra'),ambar,...guardar,
    git('switch main'),git('merge otra'),cian,...dueto);
  const {commits}=await comprobar(datos,'automatica');
  assert.match(commits[3].detalle,/compatibles/);
  assert.match(commits[4].detalle,/tiempo 2/);
});

test('La práctica reconoce los dos commits de partida y la fusión en main',async()=>{
  const datos={...libre(git('switch main'),git('merge feat/cian'),...dueto),modo:'practica'};
  const {commits,practica}=await comprobar(datos,'conflicto');
  assert.equal(practica,true);
  assert.deepEqual(commits.map(n=>n.inicial),[true,true,true,false]);
  assert.deepEqual(commits.map(n=>n.rama),['main','main','feat/cian','main']);
  assert.equal(commits[3].avance,undefined);
});
