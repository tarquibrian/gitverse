'use strict';

const {reproducir} = require('../docs/arte/partida.js');
const {paraVerificar} = require('../docs/arte/verificacion.js');

function validar(datos) {
  // Rechazar también campos extra, nombres libres y mensajes de commit sin sustituir.
  const canonica = paraVerificar(datos);
  if (Object.keys(datos).length !== 4 ||
      JSON.stringify(datos.acciones) !== JSON.stringify(canonica.acciones)) throw Error('Formato');
  const conceptos = new Set();
  let avanceEnMain = false;
  const git = reproducir(canonica, ([tipo, cmd], repo, previo) => {
    if (tipo !== 'git') return;
    const operacion = cmd.split(' ')[1];
    conceptos.add(operacion);
    if (cmd.startsWith('git switch -c ')) conceptos.add('branch');
    if (cmd === 'git merge --abort') conceptos.add('abort');
    else if (operacion === 'merge' && repo.head !== previo.head && repo.nodes.length === previo.total) {
      conceptos.add('fast-forward');
      if (repo.name === 'main') avanceEnMain = true;
    }
  });
  if (!git.ready) return {valida:false};
  const historia = git.history().map(n => git.nodes[n]);
  let integracion = avanceEnMain ? 'avance' : 'lineal';
  if (historia.some(n => n.parents.length === 2)) integracion = 'automatica';
  if (historia.some(n => n.resolved)) {
    integracion = 'conflicto';
    conceptos.add('resolucion');
  }
  return {valida:true, id:datos.id, integracion, conceptos:[...conceptos]};
}

function responder(statusCode, datos = {valida:false}) {
  return {statusCode, headers:{'content-type':'application/json','cache-control':'no-store'}, body:JSON.stringify(datos)};
}

exports.handler = async event => {
  if (event.routeKey !== 'POST /partidas') return responder(404);
  if (event.isBase64Encoded || typeof event.body !== 'string' ||
      event.headers?.['content-type']?.split(';')[0] !== 'application/json') return responder(415);
  if (Buffer.byteLength(event.body) > 65536) return responder(413);
  try {
    const resultado = validar(JSON.parse(event.body));
    return responder(resultado.valida ? 200 : 422, resultado);
  } catch {
    return responder(400);
  }
};
