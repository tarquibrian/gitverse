'use strict';

// La partitura es una línea. Puede conservar un tiempo incluso si alguien
// confirmó solo pulso.txt y todavía falta la ruta de esa voz.
function lineaPulso(pulsos){
  return [1,2,3,4].map(n=>
    ((Number(pulsos[0])===n?'A':'')+(Number(pulsos[1])===n?'C':''))||'–');
}

function versionesPulso(git,ensayo){
  const filas=[];
  const agregar=(nombre,valor)=>filas.push({nombre,tiempos:lineaPulso(valor)});
  const commit=(nombre,id)=>agregar(nombre+' · #'+id,git.nodes[id].files['pulso.txt']);
  const entrante=git.refs.get(git.incoming);
  if(git.busy){
    for(const id of git.basesComunes(entrante))commit('Base común',id);
  }
  commit('Actual · '+git.name,git.head);
  if(git.busy)commit('Entrante · '+git.incoming,entrante);
  if(!git.unresolved&&git.staged.includes('pulso.txt'))agregar('Preparado',git.index['pulso.txt']);
  if(git.applied||!git.busy)agregar('Área de trabajo',git.work['pulso.txt']);
  agregar('Tu ensayo',ensayo);
  return filas;
}

// La señal se repite en la misma partida. Elige un hueco libre entre las
// dos notas iniciales del juego (1 y 3). La puerta acepta cualquier unísono.
function ritmoDeBit(id){
  const silencio=parseInt(id[0],16)%2?4:2;
  return [1,2,3,4].map(n=>n!==silencio);
}

function resultadoReto(ritmo,mezcla){
  if(mezcla[0]!==mezcla[1])return 'Junta las dos voces en el tiempo sin golpe (○).';
  if(ritmo[mezcla[0]-1])return 'Ya coinciden. Para ganar el reto, busca el silencio (○).';
  return '★ ¡Reto logrado! Las dos voces llenan el silencio.';
}

if(typeof module!=='undefined')module.exports={lineaPulso,versionesPulso,ritmoDeBit,resultadoReto};
