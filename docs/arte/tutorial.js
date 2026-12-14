'use strict';

// La guía observa la partida. No lleva una lista de comandos que el jugador
// deba cumplir ni añade acciones al registro que se reproduce en Lambda.
function leccionDeBit(git, rutas, opciones, fase, pista) {
  const paso = (titulo, mensaje, accion, extra = {}) =>
    ({...pista, titulo, mensaje, accion, ...extra});
  const historia = nombre => git.nodes[git.refs.get(nombre)].files;
  const vacia = nombre => rutas.every(r => !historia(nombre)[r]);
  const casas = ['Rebobina', 'Altacielo'];
  const colores = ['ámbar', 'cian'];
  const tiene = rutas.map(r => !!git.work[r]);
  const falta = tiene.indexOf(false);
  const primera = tiene.indexOf(true);
  const dueto = opciones.find(n => {
    const [a,c] = git.nodes[git.refs.get(n)].beat;
    return a && a === c;
  });
  const otra = dueto || opciones.find(n => rutas.every(r => historia(n)[r])) ||
    opciones.find(n => rutas.some((r,i)=>!tiene[i] && historia(n)[r]));
  const libre = opciones.find(n => n !== 'main' && vacia(n));

  if (git.ready) return paso('La puerta de casa',
    '¡Las dos luces siguen encendidas en main! Cruza la puerta del centro conmigo.', 'Cruzar', {lugar:'exit'});
  if (git.unresolved && !git.applied && git.canMix) return paso('Conflicto · pulso.txt',
    'Ambas ramas cambiaron la misma línea. Compara las versiones y coloca mis dos notas en una columna. Después aplica la mezcla.',
    'Ver versiones', {panel:'beat'});
  if (git.busy && !git.canMix) return paso('Fusión en pausa', pista.mensaje, 'Ver carta');
  if (git.unresolved) return paso('Resolver · git add',
    'Ya elegiste el ritmo. Prepara pulso.txt para marcar el conflicto como resuelto. Luego confirmaremos la fusión.', 'Ver carta');
  if (git.pending.length) return paso('Preparar · git add',
    git.staged.length ? 'Aún quedan cambios por preparar. Puedes añadirlos o confirmar solo lo que elegiste.' :
      'Tus cambios están en la zona de trabajo. Revisa los archivos y ejecuta «Preparar» para elegir qué guardar en el próximo commit.',
    'Ver cambios', {estado:true, detalle:'git status muestra qué cambió. «Preparar» copia los archivos elegidos al índice, la selección para el próximo commit. Si los editas otra vez, vuelve a prepararlos.'});
  if (git.staged.length || git.busy) return paso('Anclar · git commit',
    git.busy ? 'Ejecuta «Anclar» para registrar la solución y unir las dos historias en esta rama.' :
      'Lo preparado ya está en el índice. Escribe un mensaje en «Anclar» y ejecuta la carta. El commit quedará en ' + git.name + '.',
    'Ver carta');
  if (git.canMix && !git.together) return paso('Compás',
    'Mis voces llegan por separado. Coloca las dos notas en la misma columna y pulsa «Aplicar mezcla».', 'Abrir compás', {panel:'beat'});
  if (git.together) return paso('Volver · git switch',
    'La mezcla quedó en ' + git.name + '. Usa «Viajar» para volver a main. Allí podremos traerla sin perderla.', 'Ver carta', {rama:'main'});

  if (git.nodes.length === 1 && git.refs.size === 1 && !git.takes.some(Boolean)) {
    if (fase === 'placa') return paso('Una luz fugaz',
      '¿Ves el cuadrado ámbar a la izquierda? Tócalo o camina hasta él con las flechas para encenderlo.', 'Ir a la placa',
      {lugar:'amber', meta:'Pisa una placa', detalle:'Las placas responden a mis pasos. También puedes moverte con WASD o tocar el suelo.'});
    if (fase === 'volver') return paso('Una luz fugaz',
      '¡Se encendió! Vuelve al círculo del centro y mira qué pasa con la luz.', 'Ir al círculo',
      {lugar:'center', meta:'Vuelve al círculo', detalle:'La placa se apaga al salir. Para mantener las dos encendidas mientras cruzo, necesito dos ecos.'});
  }

  // Al partir desde Silencio por segunda vez conviene construir el otro eco
  // antes de reunir los dos cambios. Una rama con el dueto ya puede integrarse.
  const ambasGrabadas = rutas.every((_,i) => git.takes[i]);
  if (otra && (primera !== -1 || ambasGrabadas)) {
    return paso('Reunir · git merge',
      'Estás en ' + git.name + '. Ejecuta «Reunir ecos» para traer aquí lo que guardaste en ' + otra + '. Esa rama se conserva.',
      'Ver carta', {meta:'Reúne los ecos', carta:'merge', rama:otra, detalle:'git merge ' + otra + ' incorpora la historia de ' + otra + ' en la rama actual, ' + git.name + '. Puedes pulsar «Llevar a terminal» para probar el comando y enviarlo con Enter.'});
  }
  if (primera === -1 && git.name === 'main') {
    if (libre) return paso('Viajar · git switch',
      'La rama ya existe, pero sigues en main. Usa «Viajar» para entrar en ' + libre + ' y trabajar allí.', 'Ver carta',
      {meta:'Cambia de línea', carta:'switch', rama:libre, detalle:'Crear una rama con git branch deja la rama activa donde estaba. git switch cambia la rama activa.'});
    if (otra) return paso('Otra rama desde main',
      'El primer eco sigue a salvo en ' + otra + '. Abre otra línea desde main, marca «Viajar al crear» y graba la voz que falta.',
      'Ver carta', {meta:'Abre otra línea', carta:'branch', origen:'main', detalle:'main sigue en Silencio. Una rama creada aquí puede tener su propia historia antes de reunir las dos voces.'});
    return paso('Tu primera rama',
      'Una rama es otra línea de tiempo. Dale un nombre en «Abrir línea», marca «Viajar al crear» y pulsa «Ejecutar».',
      'Ver carta', {meta:'Abre una línea', carta:'branch', origen:'main', detalle:'main es la línea donde se abre la puerta. Una rama nueva empieza en el mismo commit que su origen. Con «Viajar al crear», git switch -c crea la rama y entra en ella.'});
  }
  const mismoInicio = opciones.some(n => git.refs.get(n) === git.head);
  if (primera !== -1 && git.name !== 'main' && vacia('main') && !git.takes[falta] && !mismoInicio) {
    if (libre) return paso('Una historia en paralelo',
      'Tu eco quedó en ' + git.name + '. Usa «Viajar» para entrar en ' + libre + ' y graba allí la otra voz.', 'Ver carta',
      {meta:'Cambia de línea', carta:'switch', rama:libre, detalle:'La rama ' + libre + ' aún no contiene tu primer eco. Puedes trabajar allí sin cambiar la historia de ' + git.name + '.'});
    return paso('Otra rama desde main',
      'Tu eco quedó en ' + git.name + '. Abre otra línea desde main con «Viajar al crear». Así grabaremos la otra voz por separado.',
      'Ver carta', {meta:'Abre otra línea', carta:'branch', origen:'main', predecir:true, detalle:'El campo «Desde» elige lo que heredas. Si eliges main, empiezas sin ecos. Si eliges ' + git.name + ', heredas el eco ' + colores[primera] + '. Ambas rutas son válidas.'});
  }
  const mundo = primera !== -1 ? falta : git.takes[0] && !git.takes[1] ? 1 : 0;
  const elegir = primera === -1 && !git.takes.some(Boolean);
  const mensaje = elegir ? 'Estás en ' + git.name + '. Entra en el arco de Rebobina o Altacielo y lleva el eco a Umbral. El arco conserva tu rama.' :
    (mismoInicio && primera !== -1 ? 'Estas dos ramas comparten el primer eco. ' : '') +
    'Entra en ' + casas[mundo] + ' y lleva el eco ' + colores[mundo] + ' a Umbral. Tu rama seguirá siendo ' + git.name + '.';
  return paso(elegir?'Graba un eco':'La otra voz', mensaje, casas[mundo], {
    meta:elegir?'Graba un eco':'Busca la otra voz', lugar:mundo?'city':'arcade', carta:'map',
    detalle:'Cada época permite crear una grabación. Al traerla a Umbral modificas la ruta y pulso.txt en tu zona de trabajo. Los commits de las demás ramas se conservan.'
  });
}

if (typeof module !== 'undefined') module.exports = leccionDeBit;
