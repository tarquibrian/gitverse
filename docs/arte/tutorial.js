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
    'Las dos ramas cambiaron el ritmo. Toca una casilla para alinear Ámbar y Cian en la misma columna y pulsa «Aplicar mezcla».',
    'Ver versiones', {panel:'beat'});
  if (git.busy && !git.canMix) return paso('Fusión en pausa', pista.mensaje, 'Ver carta');
  if (git.unresolved) return paso('Resolver · git add',
    'Ya editaste el ritmo. Ejecuta «Preparar» para indicar a Git que elegiste una versión de pulso.txt.', 'Ver carta');
  if (git.pending.length) return paso('Preparar · git add',
    git.staged.length ? 'Aún quedan cambios por preparar. Puedes añadirlos o confirmar solo lo que elegiste.' :
      'Ejecuta «Preparar» para elegir qué guardar. Luego usarás «Anclar» para dejarlo en la historia de esta rama.',
    'Ver cambios', {estado:true, detalle:'git status muestra qué cambió. «Preparar» copia los archivos elegidos al índice, la selección para el próximo commit. Si los editas otra vez, vuelve a prepararlos.'});
  if (git.staged.length || git.busy) return paso('Anclar · git commit',
    git.busy ? 'Ejecuta «Anclar» para registrar la solución y unir las dos historias en esta rama.' :
      'Ejecuta «Anclar» para guardar lo que preparaste en ' + git.name + '. Ese punto de la historia se llama commit.',
    'Ver carta');
  if (git.canMix && !git.together) return paso('Compás',
    'Mis voces llegan por separado. Coloca las dos notas en la misma columna y pulsa «Aplicar mezcla».', 'Abrir compás', {panel:'beat'});
  if (git.together) return paso('Volver · git switch',
    'La puerta solo se abre en main. Usa «Viajar» para volver allí. La mezcla te espera en ' + git.name + '.', 'Ver carta', {rama:'main'});

  if (git.nodes.length === 1 && git.refs.size === 1 && !git.takes.some(Boolean)) {
    if (fase === 'placa') return paso('Tu primer paso',
      'Toca el cuadrado ámbar de la izquierda o camina hasta él con las flechas. ¡Vamos a encenderlo!', 'Ir a la placa',
      {lugar:'amber', origen:'main', meta:'Pisa una placa', detalle:'Tú mueves a la estrella con bufanda. También puedes usar WASD o pulsar «Ir a la placa» para que camine hasta allí.'});
    if (fase === 'volver') return paso('Prueba la luz',
      'Ahora vuelve al círculo del centro. Mira qué pasa con la placa cuando te alejas.', 'Ir al círculo',
      {lugar:'center', origen:'main', meta:'Vuelve al círculo', detalle:'Al salir, la luz se apaga. Necesitamos dos ecos que se queden en las placas mientras cruzamos.'});
  }

  // Al partir desde Silencio por segunda vez conviene construir el otro eco
  // antes de reunir los dos cambios. Una rama con el dueto ya puede integrarse.
  const ambasGrabadas = rutas.every((_,i) => git.takes[i]);
  if (otra && (primera !== -1 || ambasGrabadas)) {
    return paso('Reunir · git merge',
      'Ejecuta «Reunir ecos» para traer los cambios de ' + otra + ' a ' + git.name + '. Git intentará combinar las dos historias.',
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
      'Vamos a guardar un eco en otra línea de tiempo, una rama. Usa «Abrir línea» con «Viajar al crear» y pulsa «Ejecutar».',
      'Ver carta', {meta:'Crea una rama', carta:'branch', origen:'main', detalle:'main es la historia principal. Puedes dejar el nombre sugerido o escribir otro. Con «Viajar al crear» entras en la nueva rama. Lo que guardes allí dejará main intacta hasta que unas las historias.'});
  }
  const mismoInicio = opciones.some(n => git.refs.get(n) === git.head);
  if (primera !== -1 && git.name !== 'main' && vacia('main') && !git.takes[falta] && !mismoInicio) {
    if (libre) return paso('Una historia en paralelo',
      'Tu eco quedó en ' + git.name + '. Usa «Viajar» para entrar en ' + libre + ' y graba allí la otra voz.', 'Ver carta',
      {meta:'Cambia de línea', carta:'switch', rama:libre, detalle:'La rama ' + libre + ' aún no contiene tu primer eco. Puedes trabajar allí sin cambiar la historia de ' + git.name + '.'});
    return paso('Otra rama desde main',
      'Tu eco quedó en ' + git.name + '. Ejecuta «Abrir línea» desde main con «Viajar al crear» para grabar el otro por separado.',
      'Ver carta', {meta:'Abre otra línea', carta:'branch', origen:'main', predecir:true, detalle:'El campo «Desde» elige lo que heredas. Si eliges main, empiezas sin ecos. Si eliges ' + git.name + ', heredas el eco ' + colores[primera] + '. Ambas rutas son válidas.'});
  }
  const mundo = primera !== -1 ? falta : git.takes[0] && !git.takes[1] ? 1 : 0;
  const elegir = primera === -1 && !git.takes.some(Boolean);
  const mensaje = elegir ? 'Ya estás en ' + git.name + '. Toca Rebobina, el arco izquierdo. Repite los cinco símbolos y pulsa «Llevar eco a Umbral».' :
    (mismoInicio && primera !== -1 ? 'Estas dos ramas comparten el primer eco. ' : '') +
    'Toca ' + casas[mundo] + (mundo?' a la derecha.':' a la izquierda.') + ' Graba el eco ' + colores[mundo] + ' y pulsa «Llevar eco a Umbral».';
  return paso(elegir?'Graba un eco':'La otra voz', mensaje, casas[mundo], {
    meta:elegir?'Graba un eco':'Busca la otra voz', lugar:mundo?'city':'arcade', carta:'map',
    detalle:'Cada época permite crear una grabación. Al traerla a Umbral modificas la ruta y pulso.txt en tu zona de trabajo. Los commits de las demás ramas se conservan.'
  });
}

// El fantasma lee la punta de una rama. Una toma disponible o un archivo
// preparado en el índice no forman parte de ese commit.
function fichaRama(git,nombre,rutas) {
  const id=git.refs.get(nombre);
  const {files,beat,msg}=git.nodes[id];
  const origen=git.origenes.get(nombre);
  return {id,nombre,msg,origen:origen?'Desde '+origen.desde+' · #'+origen.id:'Línea principal',
    ecos:rutas.map((ruta,i)=>!files[ruta]?'Sin grabación':beat[i]?'Pulso '+beat[i]:'Sin ritmo')};
}

function estadoNota(git,ruta,i) {
  if(!git.work[ruta])return '';
  if(git.busy&&git.unresolved&&!git.applied)return 'En mezcla';
  const pendiente=git.work[ruta]!==git.index[ruta]||git.work['pulso.txt'][i]!==git.index['pulso.txt'][i];
  const preparado=git.staged.includes(ruta)||Number(git.index['pulso.txt'][i])!==git.beat[i];
  if(pendiente)return preparado?'Parcial':'Sin preparar';
  if(preparado)return 'Preparado';
  return git.track[i]?'Pulso '+git.track[i]:'Falta ritmo';
}

// El mapa de la misión distingue una grabación local de un eco ya confirmado.
function estadoMision(git, rutas) {
  const ecos = rutas.map((ruta,i) => {
    if(git.aventura&&git.work[ruta]){
      const estado=estadoNota(git,ruta,i);
      if(estado==='Parcial')return 'Preparado en parte';
      if(estado==='En mezcla'||estado==='Sin preparar'||estado==='Preparado')return estado;
    }
    if (git.nodes[git.head].files[ruta]) return '✓ Guardado aquí';
    if (git.work[ruta]) return git.index[ruta]?'Preparado aquí':'Por confirmar aquí';
    if (!git.takes[i]) return 'Por grabar';
    for (const [nombre, id] of git.refs) {
      if (git.nodes[id].files[ruta]) return 'Guardado en ' + nombre;
    }
    return git.aventura?'Lista para colocar':'Toma disponible';
  });
  const puerta = git.aventura && git.base===null ? 'Castillo cerrado' :
    git.aventura && !git.busy && git.clean && !git.paralelas(git.head) ? 'Reúne dos líneas paralelas' :
    git.ready ? '✓ Lista para cruzar' :
    git.together ? (git.clean ? 'Lleva la mezcla a main' : 'Confirma la mezcla') :
    git.canMix ? 'Sincroniza las voces' :
    git.takes[0] && git.takes[1] ? 'Reúne los ecos' : 'Necesitas los dos ecos';
  return {ecos, puerta};
}

// En aventura, una sala se puede visitar desde cualquiera de las líneas.
// Las recomendaciones se calculan a partir de los commits, no de los nombres.
function guiaParalela(git,rutas,opciones,pista) {
  const paso=(meta,mensaje,detalle,extra={})=>({
    meta,titulo:meta,mensaje,detalle,carta:'map',accion:'Ver carta',...extra
  });
  const cambiar=rama=>paso('Cambia de línea','Usa «Viajar» para entrar en '+rama+'.',
    'Al cambiar de rama, dejas una silueta y ves los cambios de la línea elegida.',{carta:'switch',rama});
  const integrar=rama=>paso('Reúne las líneas','En '+git.name+', ejecuta «Reunir ecos» para integrar '+rama+'.',
    'git merge '+rama+' trae su historia a '+git.name+'. Las demás ramas conservan sus anclajes.',{carta:'merge',rama});
  const guardar=()=>leccionDeBit(git,rutas,opciones,'git',pista);
  if(git.busy||git.ready)return guardar();
  if(git.base===null){
    if(git.work['nucleo.txt']&&!git.clean){
      if(git.name!=='main')return cambiar('main');
      if(git.pending.length)return paso('Prepara la llave','La plataforma dorada activa las cartas. Usa «Preparar» para elegir la llave (nucleo.txt).',
        'git add copia esta versión al área de preparación. El próximo commit guardará lo elegido.',
        {carta:'add',estado:true,accion:'Ver cambios'});
      return paso('Tu primer commit','Usa «Anclar» para guardar la llave en main y abrir el castillo.',
        'Un commit registra lo que preparaste. Este será el punto de partida de las dos líneas.',{carta:'commit'});
    }
    if(git.name!=='main')return cambiar('main');
    const conNucleo=opciones.find(n=>git.nodes[git.refs.get(n)].files['nucleo.txt']);
    if(conNucleo)return integrar(conNucleo);
    return paso('Abre el castillo','Toca «Resolver cerradura» o camina hasta la puerta y pulsa E. Une la estrella con los dos sellos.',
      'Al crear la llave aparecerá una plataforma dorada. Písala para preparar y confirmar la llave en main.',
      {lugar:'entrada',accion:'Resolver cerradura'});
  }
  if(!git.abierto)return cambiar('main');
  const origen=git.origenBase;
  const abrir=(segunda,trasladar=false)=>paso(segunda?'Otra línea en paralelo':'Crea una línea',
    trasladar?'Tu ensayo está en main. Usa «Abrir línea» con «Viajar al crear» para llevarlo a una rama propia.':
    segunda?'Parte otra vez del primer commit en '+origen+'. Ejecuta «Abrir línea» para resolver el otro puzle en paralelo.':
    git.takes.some(Boolean)?'Conservas la grabación. Abre una línea desde la entrada y entra en ella para dejar tu eco.':
    'El círculo central activa el panel. Usa «Abrir línea» con «Viajar al crear» para empezar la primera rama.',
    'Las dos ramas nacen del mismo commit. Puedes darles el nombre que quieras y jugar los puzles en cualquier orden.',
    {carta:'branch',origen,predecir:segunda&&origen==='main'});
  if(!git.clean){
    if(git.name==='main'&&git.head===git.base&&rutas.some(f=>git.work[f]))return abrir(false,true);
    return guardar();
  }

  const lineas=[git.name,...opciones].map(rama=>{
    const id=git.refs.get(rama);
    return {rama,id,logros:git.logros(id)};
  });
  const actual=lineas[0];
  if(git.paralelas(git.head))return guardar();
  const unidas=lineas.find(l=>git.paralelas(l.id));
  if(unidas)return git.name==='main'?integrar(unidas.rama):cambiar('main');
  const fuentes=rutas.map((_,i)=>lineas.find(l=>l.logros[i].size));
  if(fuentes.every(Boolean)){
    const otra=fuentes.find(l=>l!==actual);
    return integrar(otra.rama);
  }

  const segunda=fuentes.some(Boolean);
  const disponible=l=>l.rama!=='main'&&l.id===git.base;
  if(!disponible(actual)){
    const libre=lineas.find(disponible);
    return libre?cambiar(libre.rama):abrir(segunda);
  }
  const i=fuentes[0]?1:fuentes[1]?0:git.takes[1]&&!git.takes[0]?1:0;
  const color=i?'cian':'ámbar', sala=i?'Altacielo':'Rebobina';
  if(git.takes[i])return paso('Coloca el eco '+color,'Toca «Dejar mi eco» sobre '+(i?'el rombo cian':'el cuadrado ámbar')+'. Bit irá hasta la placa.',
    'La plataforma apareció al resolver el puzle. Pisa la marca y pulsa E para colocar el eco. Allí podrás preparar y confirmar los cambios.',
    {lugar:i?'cyan':'amber',accion:'Dejar mi eco'});
  const inicio=git.origenes.get(git.name);
  return paso(segunda?'El segundo puzle':'Elige un puzle',
    (inicio?git.name+' nació de '+inicio.desde+' en #'+inicio.id+'. ':'')+
    (segunda?'Entra en '+sala+'. ':'Toca cualquiera de los dos portales. ')+
    'Al terminar elige «Llevar eco a Umbral».',
    'Al moverte verás la silueta que dejaste al cambiar de rama. Los portales abren puzles y mantienen tu línea activa.',
    {lugar:i?'city':'arcade',accion:sala});
}

if (typeof module !== 'undefined') module.exports = {leccionDeBit, estadoMision, guiaParalela, fichaRama, estadoNota};
