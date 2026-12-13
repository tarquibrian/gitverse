const test = require('node:test');
const assert = require('node:assert/strict');
const {mkdtempSync,writeFileSync,rmSync} = require('node:fs');
const {tmpdir} = require('node:os');
const {join} = require('node:path');
const {handler} = require('../api/validar.cjs');
const plantilla = require('../api/infraestructura.cjs');
const {paraVerificar, solicitarValidacion} = require('../docs/arte/verificacion.js');

const id = '0123456789abcdef'.repeat(2);
const git = cmd => ['git','git '+cmd];
const ecoA = ['eco',0,[0,2,3,1,0]];
const ecoC = ['eco',1,[12,11,10,5,0,1,6,7,8,13,14,9,4,3,2]];
const guardar = [git('add .'),git('commit -m "mi texto privado"')];
const mezclar = [['compas',[3,3]],...guardar];
const libre = (...acciones) => ({version:1,modo:'libre',id,acciones});
const lineal = libre(ecoA,ecoC,...mezclar);
const practica = {...libre(git('merge main'),...mezclar,git('switch main'),git('merge feat/cian')),modo:'practica'};
const evento = datos => ({
  routeKey:'POST /partidas', headers:{'content-type':'application/json'},
  isBase64Encoded:false, body:JSON.stringify(datos)
});

test('valida la historia de main y distingue avance, fusión compatible y conflicto', async () => {
  const avance = libre(git('switch -c rama'),...lineal.acciones,git('switch main'),git('merge rama'));
  const divergente = libre(git('branch b'),ecoA,git('add ambar.ruta'),git('commit -m A'),
    ...guardar,git('switch b'),ecoC,git('add cian.ruta'),git('commit -m C'),...guardar,
    git('switch main'),git('merge b'),...mezclar);
  // Dos commits diferentes con el mismo eco admiten una fusión limpia.
  const compatible = libre(git('branch b'),ecoA,...guardar,git('switch b'),ecoA,...guardar,
    git('switch main'),git('merge b'),ecoC,...mezclar);
  for (const [datos,tipo] of [[lineal,'lineal'],[avance,'avance'],[compatible,'automatica'],
      [divergente,'conflicto'],[practica,'conflicto']]) {
    const respuesta = await handler(evento(paraVerificar(datos)));
    assert.equal(respuesta.statusCode, 200);
    const resultado = JSON.parse(respuesta.body);
    assert.equal(resultado.id, id);
    assert.equal(resultado.integracion, tipo);
    assert.equal(resultado.conceptos.includes('resolucion'), tipo === 'conflicto');
    if (datos === practica) assert.ok(resultado.conceptos.includes('fast-forward'));
  }
});

test('elimina mensajes, nombres, borradores y propiedades ajenas sin cambiar los orígenes', async () => {
  const datos = libre(git('switch -c equipo/mañana HEAD'),ecoC,...guardar,
    git('switch -c prueba main'),ecoA,...guardar,git('branch secreto prueba'),
    git('switch secreto'),git('merge equipo/mañana'),git('merge --abort'),
    git('merge equipo/mañana'),...mezclar,git('switch main'),git('merge secreto'));
  datos.ensayo = 'borrador';
  const anonima = paraVerificar(datos);
  assert.doesNotMatch(JSON.stringify(anonima),/privado|equipo|mañana|prueba|secreto|borrador/);
  assert.ok(JSON.stringify(datos).includes('mi texto privado'));
  assert.equal((await handler(evento(anonima))).statusCode,200);
  assert.equal((await handler(evento(datos))).statusCode,400);
  assert.throws(() => paraVerificar(libre(git('add archivo-personal'))));
});

test('rechaza victorias declaradas, rutas imposibles, formato inválido y partidas incompletas', async () => {
  const ok = paraVerificar(lineal);
  for (const datos of [{...ok,ready:true},{...ok,version:2},{...ok,id:'otro'},lineal,
    libre(['eco',0,[0,0,0,0,0]],...ok.acciones.slice(1)),libre(git('status')),
    libre(['compas',[1,1]]),libre(...Array(513).fill(git('add .')))]) {
    assert.equal((await handler(evento(datos))).statusCode,400);
  }
  for (const datos of [libre(), libre(ecoA), libre(ecoA,ecoC,['compas',[1,3]],...ok.acciones.slice(3)),
    {...practica,acciones:paraVerificar(practica).acciones.slice(0,-2)}]) {
    assert.equal((await handler(evento(datos))).statusCode,422);
  }
  const evt = evento(ok);
  assert.equal((await handler({...evt, body:'x'.repeat(65537)})).statusCode,413);
  assert.equal((await handler({...evt, body:'{'})).statusCode,400);
  assert.equal((await handler({...evt, isBase64Encoded:true})).statusCode,415);
  assert.equal((await handler({...evt, routeKey:'GET /partidas'})).statusCode,404);
});

test('reintenta con la misma partida y distingue servicio caído, rechazo y respuesta ajena', async () => {
  const enviados = [];
  const respuesta = (status,datos) => async (_,opciones) => {
    enviados.push(opciones.body);
    if (!status) throw Error('Sin conexión');
    return {status,json:async () => datos};
  };
  const resultado = JSON.parse((await handler(evento(paraVerificar(practica)))).body);
  for (const [status,datos,estado] of [[0,null,'pendiente'],[429,null,'pendiente'],[503,null,'pendiente'],
    [422,null,'rechazada'],[200,{...resultado,id:'otro'},'pendiente'],[200,resultado,'conflicto']]) {
    assert.equal(await solicitarValidacion('/partidas',practica,respuesta(status,datos)),estado);
  }
  assert.equal(new Set(enviados).size,1);
  assert.doesNotMatch(enviados[0],/privado/);
});

test('la función que empaqueta CloudFormation funciona aislada y solo recibe la ruta prevista', async t => {
  const dir = mkdtempSync(join(tmpdir(),'gitverse-lambda-'));
  t.after(() => rmSync(dir,{recursive:true,force:true}));
  const archivo = join(dir,'index.cjs');
  const r = plantilla.Resources;
  writeFileSync(archivo,r.Validar.Properties.Code.ZipFile);
  const lambda = require(archivo);
  const entrada = evento(paraVerificar(practica));
  assert.deepEqual(await lambda.handler(entrada),await handler(entrada));
  assert.equal(r.Partidas.Properties.RouteKey,entrada.routeKey);
  assert.match(r.Permiso.Properties.SourceArn['Fn::Sub'],/\/v1\/POST\/partidas$/);
  assert.deepEqual(r.Api.Properties.CorsConfiguration.AllowOrigins,['https://gitverse.amplify.app']);
  assert.deepEqual(Object.keys(r.Rol.Properties),['AssumeRolePolicyDocument']);
  assert.ok(r.Etapa.Properties.DefaultRouteSettings.ThrottlingRateLimit <= 2);
});
