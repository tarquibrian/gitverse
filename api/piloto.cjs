'use strict';

const {createHash} = require('node:crypto');
const huella = valor => createHash('sha256').update(valor).digest('hex');
const codigo = valor => typeof valor === 'string' && /^[a-f0-9]{64}$/.test(valor);
const opcion = (n,max) => Number.isInteger(n) && n >= 0 && n <= max;
const ronda = a => Array.isArray(a) && a.length === 3 && a.every(n => opcion(n,3));
const campos = {
  estado: [], inicio: ['acepto','antes'], victoria: ['partida'],
  cierre: ['despues','ayuda','dificultad']
};

function respuesta(statusCode,datos = {}) {
  return {statusCode,headers:{'content-type':'application/json','cache-control':'no-store'},body:JSON.stringify(datos)};
}

function estado(ficha) {
  return respuesta(200,{
    fase:ficha.despues ? 'cerrada' : ficha.antes ? 'juego' : 'antes',
    integracion:ficha.integracion || null
  });
}

// La invitación se crea fuera del servicio. El cliente nunca recibe la ficha ni su clave.
function crearPiloto(tabla, verificar, ahora = () => Math.floor(Date.now()/1000)) {
  return async evento => {
    if (evento.routeKey !== 'POST /piloto') return respuesta(404);
    if (evento.isBase64Encoded || typeof evento.body !== 'string' ||
        evento.headers?.['content-type']?.split(';')[0] !== 'application/json') return respuesta(415);
    if (Buffer.byteLength(evento.body)>66560) return respuesta(413);
    let p;
    try { p=JSON.parse(evento.body); } catch { return respuesta(400); }
    if (!codigo(p?.token) || !codigo(p.sesion) || typeof p.accion !== 'string' ||
        !Object.hasOwn(campos,p.accion) || Object.keys(p).length !== 3+campos[p.accion].length ||
        !campos[p.accion].every(k=>Object.hasOwn(p,k))) return respuesta(400);
    const {accion,antes,despues,ayuda,dificultad}=p;
    if (accion==='inicio' && (p.acepto!==true || !ronda(antes))) return respuesta(400);
    if (accion==='cierre' && (!ronda(despues) || !opcion(ayuda,2) || !opcion(dificultad,8))) return respuesta(400);
    const clave=huella(p.token), sesion=huella(p.sesion);
    try {
      // Si llegan dos solicitudes a la vez, releer permite reconocer el reintento.
      for(let intento=0;intento<3;intento++){
        const registro=await tabla.leer(clave);
        if (!registro || registro.vence<=ahora()) return respuesta(410);
        const {ficha,revision}=registro;
        if (ficha.sesion && ficha.sesion!==sesion) return respuesta(409);
        if (accion==='estado') return estado(ficha);
        let cambios;
        if (accion==='inicio') {
          cambios={sesion,antes};
        } else {
          if (!ficha.antes) return respuesta(409);
          if (accion==='cierre') cambios={despues,ayuda,dificultad};
          else {
            if (p.partida?.modo!=='aventura') return respuesta(400);
            const resultado=await verificar({...evento,routeKey:'POST /partidas',body:JSON.stringify(p.partida)});
            if (resultado.statusCode!==200) return respuesta(resultado.statusCode);
            cambios={integracion:JSON.parse(resultado.body).integracion};
          }
        }
        if (Object.keys(cambios).some(k=>Object.hasOwn(ficha,k))) {
          const mismo=Object.entries(cambios).every(([k,v])=>JSON.stringify(ficha[k])===JSON.stringify(v));
          return mismo ? estado(ficha) : respuesta(409);
        }
        if (ficha.despues) return respuesta(409);
        const nueva={...ficha,...cambios};
        if (await tabla.guardar(clave,revision,nueva,ahora())) return estado(nueva);
      }
    } catch {
      // Nunca registrar el cuerpo, los códigos ni las respuestas.
    }
    return respuesta(503);
  };
}

function dynamo(nombre,{DynamoDBClient,GetItemCommand,UpdateItemCommand}) {
  const cliente=new DynamoDBClient({});
  const item=clave=>({TableName:nombre,Key:{clave:{S:clave}}});
  return {
    async leer(clave){
      const {Item:r}=await cliente.send(new GetItemCommand({...item(clave),ConsistentRead:true}));
      return r && {vence:Number(r.vence.N),revision:Number(r.revision.N),ficha:JSON.parse(r.ficha.S)};
    },
    async guardar(clave,revision,ficha,ahora){
      try{
        await cliente.send(new UpdateItemCommand({
          ...item(clave),
          ConditionExpression:'attribute_exists(clave) AND vence > :ahora AND #r = :anterior',
          UpdateExpression:'SET ficha = :datos, #r = :nueva',
          ExpressionAttributeNames:{'#r':'revision'},
          ExpressionAttributeValues:{
            ':ahora':{N:String(ahora)},':anterior':{N:String(revision)},':nueva':{N:String(revision+1)},
            ':datos':{S:JSON.stringify(ficha)}
          }
        }));
        return true;
      }catch(error){
        if(error.name==='ConditionalCheckFailedException')return false;
        throw error;
      }
    }
  };
}

module.exports={crearPiloto,dynamo,huella};
