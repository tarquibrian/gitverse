const test=require('node:test');
const assert=require('node:assert/strict');
const {crearPiloto,huella}=require('../api/piloto.cjs');
const {handler}=require('../api/validar.cjs');
const {paraVerificar}=require('../docs/arte/verificacion.js');
const plantilla=require('../api/infra-piloto.cjs');
const token='a'.repeat(64),sesion='b'.repeat(64);
const inicio={accion:'inicio',acepto:true,antes:[1,0,3]};
const cierre={accion:'cierre',despues:[2,1,0],ayuda:0,dificultad:8};
const estado={accion:'estado'};
const evento=p=>({routeKey:'POST /piloto',headers:{'content-type':'application/json'},body:JSON.stringify({token,sesion,...p})});
function partida(){
  const git=cmd=>['git','git '+cmd];
  const grabar=[git('add .'),git('commit -m "Privado"')];
  return paraVerificar({version:1,modo:'aventura',id:'d'.repeat(32),acciones:[
    ['nucleo'],...grabar,git('switch -c original'),['toma',0,[0,2,3,1,0]],['colocar',0],...grabar,
    git('switch -c otra main'),['toma',1,[12,11,10,5,0,1,6,7,8,13,14,9,4,3,2]],['colocar',1],
    ...grabar,git('merge original'),['compas',[3,3]],...grabar,git('switch main'),git('merge otra')
  ]});
}
const victoria={accion:'victoria',partida:partida()};
function entorno(){
  const fila={revision:0,vence:30,ficha:{}};
  const tabla={
    async leer(k){return k===huella(token)?structuredClone(fila):null},
    async guardar(k,rev,ficha,t){
      assert.equal(k,huella(token));
      if(rev!==fila.revision||fila.vence<=t)return false;
      fila.revision++;fila.ficha=ficha;return true;
    }
  };
  const api=crearPiloto(tabla,handler,()=>10);
  const enviar=p=>api(evento(p));
  return {fila,enviar,api,tabla};
}

test('Una invitación acepta dos rondas, verifica en el servidor y omite el historial',async()=>{
  const {enviar,fila}=entorno();
  for(const [p,fase] of [[estado,'antes'],[inicio,'juego'],[victoria,'juego'],[cierre,'cerrada']]){
    for(let i=0;i<2;i++){
      const r=await enviar(p);
      assert.equal(r.statusCode,200);
      assert.deepEqual(JSON.parse(r.body),{fase,integracion:fila.revision>=2?'conflicto':null});
    }
  }
  assert.equal(fila.revision,3);
  assert.deepEqual(fila.ficha,{sesion:huella(sesion),antes:inicio.antes,integracion:'conflicto',
    despues:cierre.despues,ayuda:0,dificultad:8});
});

test('Sin victoria también se puede responder, pero el cierre es definitivo',async()=>{
  const {enviar,fila}=entorno();
  for(const p of [cierre,victoria])assert.equal((await enviar(p)).statusCode,409);
  await enviar(inicio);
  assert.equal((await enviar({...victoria,partida:{...partida(),acciones:[]}})).statusCode,422);
  assert.equal((await enviar({...victoria,partida:{...partida(),modo:'libre'}})).statusCode,400);
  assert.equal((await enviar(cierre)).statusCode,200);
  assert.equal((await enviar({...cierre,ayuda:1})).statusCode,409);
  assert.equal((await enviar(victoria)).statusCode,409);
  assert.equal(fila.ficha.integracion,undefined);
});

test('Sin consentimiento, con campos extra, tipos inválidos o un enlace vencido no escribe',async()=>{
  const {api,enviar,fila,tabla}=entorno();
  for(const p of [{...inicio,acepto:false},{...inicio,antes:[1,4,0]},{...inicio,antes:[0,0]},
    {...cierre,despues:[0,1,'2']},{...cierre,ayuda:3},{...cierre,dificultad:-1},
    {...estado,email:'a'},{...cierre,integracion:'conflicto'},{accion:'constructor'},
    {accion:'informe'},{...inicio,sesion:[]},{...inicio,token:'x'}])assert.equal((await enviar(p)).statusCode,400);
  assert.equal((await api({...evento(inicio),body:'x'.repeat(67000)})).statusCode,413);
  assert.equal((await api({...evento(inicio),routeKey:'GET /piloto'})).statusCode,404);
  assert.equal((await enviar({...inicio,token:'1'.repeat(64)})).statusCode,410);
  fila.vence=10;
  assert.equal((await enviar(inicio)).statusCode,410);
  tabla.leer=()=>{throw Error(token)};
  const fallo=await enviar(inicio);
  assert.equal(fallo.statusCode,503);assert.equal(fallo.body,'{}');
  assert.equal(fila.revision,0);
});

test('Dos navegadores no pueden usar el mismo enlace y los reintentos simultáneos son idempotentes',async()=>{
  const {enviar,fila}=entorno();
  const otra={...inicio,sesion:'f'.repeat(64)};
  const salidas=await Promise.all([inicio,otra,inicio].map(enviar));
  assert.deepEqual(salidas.map(r=>r.statusCode),[200,409,200]);
  assert.equal((await enviar({...estado,sesion:otra.sesion})).statusCode,409);
  assert.equal((await enviar({...cierre,sesion:otra.sesion})).statusCode,409);
  assert.equal((await enviar({...inicio,antes:[1,1,1]})).statusCode,409);
  assert.equal(fila.revision,1);
});

test('La Lambda empaquetada usa solo la tabla del piloto y escritura condicional con vencimiento',async()=>{
  const r=plantilla.Resources;
  const permisos=r.Rol.Properties.Policies[0].PolicyDocument.Statement;
  assert.deepEqual(permisos,[{Effect:'Allow',Action:['dynamodb:GetItem','dynamodb:UpdateItem'],Resource:{'Fn::GetAtt':['Invitaciones','Arn']}}]);
  assert.deepEqual(r.Invitaciones.Properties.TimeToLiveSpecification,{AttributeName:'vence',Enabled:true});
  assert.equal(r.Partidas.Properties.RouteKey,'POST /piloto');
  assert.equal(require('../api/infraestructura.cjs').Resources.Partidas.Properties.RouteKey,'POST /partidas');
  const entrada=evento(inicio);
  const registro={revision:{N:'0'},vence:{N:'9999999999'},ficha:{S:'{}'}};
  class Cliente{
    send(c){
      assert.equal(c.TableName,'test');assert.equal(c.Key.clave.S,huella(token));
      if(c.ConsistentRead)return {Item:registro};
      assert.match(c.ConditionExpression,/attribute_exists.*vence > :ahora.*#r = :anterior/);
      registro.ficha=c.ExpressionAttributeValues[':datos'];
      registro.revision=c.ExpressionAttributeValues[':nueva'];
    }
  }
  class Comando{constructor(datos){Object.assign(this,datos)}}
  const sdk={DynamoDBClient:Cliente,GetItemCommand:Comando,UpdateItemCommand:Comando};
  const salida={};
  const cargar=new Function('exports','require','process',r.Validar.Properties.Code.ZipFile);
  cargar(salida,n=>n==='@aws-sdk/client-dynamodb'?sdk:require(n),{env:{TABLA:'test'}});
  assert.equal((await salida.handler(entrada)).statusCode,200);
  assert.equal((await salida.handler(evento(victoria))).statusCode,200);
  assert.equal(JSON.parse(registro.ficha.S).integracion,'conflicto');
});
