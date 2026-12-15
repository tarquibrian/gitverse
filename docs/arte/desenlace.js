'use strict';

// Los rótulos describen el contenido. El mensaje original se conserva en git log.
function nombreDelCommit(repo,id){
  if(!id)return repo.aventura?'Inicio':'Silencio';
  if(repo.aventura&&id===repo.base)return 'Llave';
  const {files,beat}=repo.nodes[id];
  const a=files['ambar.ruta'],c=files['cian.ruta'];
  if(a&&c)return beat[0]&&beat[0]===beat[1]?'Dueto':'Dos ecos';
  return a?'Ámbar':c?'Cian':'Compás';
}

// La rama que creó un commit puede apuntar a otro lugar al cruzar la puerta.
// Recuperamos ese dato de las acciones locales, sin cambiar el guardado.
function resumenDeBit(datos) {
  const reconstruir = typeof module === 'undefined' ? reproducir : require('./partida.js').reproducir;
  const origen = new Map();
  const avances = new Map();
  let entrante;
  const repo = reconstruir(datos, ([tipo, cmd], git, previo) => {
    if (tipo !== 'git') return;
    const [, operacion, rama] = cmd.split(/\s+/);
    if (operacion === 'merge') {
      entrante = rama === '--abort' ? null : rama;
      if (git.name === 'main' && git.head !== previo.head && git.nodes.length === previo.total) {
        avances.set(git.head, {desde:previo.head, rama});
      }
    }
    if (git.nodes.length > previo.total) {
      origen.set(git.head, {rama:git.name, entrante:git.nodes[git.head].parents.length === 2 ? entrante : null});
    }
  });
  if (!repo.ready) return null;

  const rutas = ['ambar.ruta','cian.ruta'];
  const commits = repo.history().reverse().map(id => {
    const nodo = repo.nodes[id];
    const [a,c] = rutas.map(f => nodo.files[f]);
    const dueto = nodo.beat[0] && nodo.beat[0] === nodo.beat[1];
    const nombre = nombreDelCommit(repo,id);
    const inicial = !origen.has(id);
    const {rama,entrante} = origen.get(id) || {};
    let detalle;
    if (!id) detalle = 'Aquí empezó la historia. Cada rama creada desde este punto comienza sin ecos.';
    else if (repo.aventura && id===repo.base) detalle = 'Este anclaje guardó la llave del castillo. Las dos líneas paralelas nacieron de la misma versión.';
    else if (inicial) detalle = 'Esta grabación ya estaba guardada al iniciar la práctica. Puedes seguir su línea hasta la fusión.';
    else if (nodo.resolved) detalle = 'Al traer «' + entrante + '» a «' + rama + '», las dos versiones de pulso.txt chocaron. Elegiste el ritmo y usaste git add para marcar el conflicto como resuelto.';
    else if (nodo.parents.length === 2) detalle = 'Al traer «' + entrante + '» a «' + rama + '», Git combinó cambios compatibles. Las dos líneas llegan a este commit.';
    else if (dueto) detalle = 'Guardaste las dos voces en el tiempo ' + nodo.beat[0] + '. El commit registró en «' + rama + '» la versión que preparaste con git add.';
    else {
      const anterior = repo.nodes[nodo.parents[0]].files;
      const cambios = [...rutas,'pulso.txt'].filter(f => nodo.files[f] !== anterior[f]);
      detalle = 'Con git add preparaste ' + cambios.join(' y ') + '. El commit guardó esa versión en «' + rama + '» sin mover las otras ramas.';
    }
    const avance = avances.get(id);
    if (avance) detalle += ' Con git merge ' + avance.rama + ', main avanzó desde #' + avance.desde + ' hasta aquí sin crear otro commit.';
    return {
      id, nombre, padres:nodo.parents, mensaje:nodo.msg, detalle, inicial,
      rama:rama || (id === 2 ? 'feat/cian' : 'main'),
      resuelto:nodo.resolved, avance, color:a && c ? 'duo' : a ? 'amber' : c ? 'cyan' : 'root'
    };
  });
  // La misma prioridad que el verificador. Una fusión resuelta puede ir
  // seguida de un avance rápido de main, y ambos hechos quedan visibles.
  const tipo = commits.some(n => n.resuelto) ? 'conflicto' :
    commits.some(n => n.padres.length === 2) ? 'automatica' : avances.size ? 'avance' : 'lineal';
  const leccion = {
    conflicto:'Resolviste el conflicto de pulso.txt y conservaste las dos rutas.',
    automatica:'Git pudo unir las dos historias porque sus cambios eran compatibles.',
    avance:'main alcanzó la otra línea sin crear un commit de fusión.',
    lineal:'Un commit siguió al otro. Pudiste sincronizar los ecos sin resolver un conflicto.'
  }[tipo];
  return {tipo, leccion:repo.aventura?'Dos líneas desde la entrada, un solo ritmo. '+leccion:leccion, commits, tiempo:repo.track[0], practica:!repo.libre};
}

if (typeof module !== 'undefined') module.exports = resumenDeBit;
