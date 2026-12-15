'use strict';
const $=id=>document.getElementById(id);
const parametros=new URLSearchParams(location.search);
const aventura=parametros.has('aventura');
const libre=aventura||parametros.has('libre');
// El contenedor del piloto es del mismo origen. El iframe solo recibe su
// espacio de guardado y dos acciones, nunca el código en la dirección del juego.
const piloto=aventura&&parametros.has('piloto')&&parent!==window?parent.piloto:null;
function elegirAventura(){
 if(!aventura)return 1;
 if(!parametros.has('nueva')){
   const n=Number(parametros.get('partida'));
   return Number.isSafeInteger(n)&&n>0?n:1;
 }
 let numero;
 try{numero=siguienteAventura(localStorage)}catch{return 1}
 // Al recargar se reanuda este espacio en vez de pedir otro.
 const destino='?aventura&partida='+numero;
 try{history.replaceState(null,'',destino)}catch{location.replace(destino)}
 return numero;
}
const numeroAventura=elegirAventura();
const partida = new Partida(aventura?'aventura':libre,piloto?()=>piloto.almacen:undefined,numeroAventura);
const git = partida.git;
// El commit de entrada es el punto de reanudación dentro del castillo.
let patio=aventura&&git.base===null;
const acceso=()=>accesoSuelo(git,patio,paseo.zona);
const sonido=controlSonido($('sound'),null,$('storySound'));
const voz=iniciarDialogos(sonido);
const claveGuia=aventura?partida.clave.replace('gitverse:','gitverse:tutorial:'):'gitverse:tutorial:v1';
let fase=null;
if(libre){
 try{if(!aventura||partida.anterior)fase=partida.local.getItem(claveGuia)}catch{ /* Guía disponible durante la sesión. */ }
 if(!['placa','git','libre'].includes(fase))fase=partida.datos.acciones.length?'libre':'inicio';
 if(fase==='placa'&&partida.datos.acciones.length)fase='git';
}
const aprendiendo=()=>libre&&['placa','volver','git'].includes(fase);
const hayDialogo=()=>!!document.querySelector('dialog[open]');
function guardarFase(valor){
 fase=valor;
 try{
   if(!valor)partida.local.removeItem(claveGuia);
   else partida.local.setItem(claveGuia,valor==='volver'?'git':valor);
 }catch{ /* El progreso de Git se guarda por separado. */ }
}
if(aventura){
  completarSalidas(partida.salidas,git);
  // Las figuras representan líneas visitadas. La música pertenece a las placas.
  for(const id of ['amber','cyan']){
    $(id).className='recording';
    $(id+'Name').className='echo-label';
  }
  $('world').classList.add('adventure');
  $('story').classList.add('adventure');
  $('comicTop').prepend($('storyTitle'));
  $('comicTop').hidden=false;
  $('mode').textContent='Modo libre →';
  $('mode').href='?libre';
  if(piloto)document.querySelectorAll('footer a').forEach(a=>a.remove());
  $('roomPlan').querySelector('li:last-child span').textContent='Reúne ambas líneas en main y sincroniza las placas.';
}else if(libre){
  $('mode').textContent='Probar solo el final →';
  $('mode').href='interfaz.html';
  document.querySelector('footer span').textContent='GITVERSE ✦ SILENCIO';
}

const relato=aventura?iniciarRelato(partida,aprendiendo,()=>paseo.parar(),voz):null;
const tabs=[...document.querySelectorAll('[data-tab]')];
function compasActual(){
 const otra=git.busy&&!git.applied?git.nodes[git.refs.get(git.incoming)].beat:[];
 return git.track.map((v,i)=>v||otra[i]||[1,3][i]);
}
let view='cards',selected=libre?'branch':'merge',mix=partida.ensayo||compasActual(),tick=0,historyPos=0,draft='',onAccept;
const historyList=[];
const cards={
 merge:['Reunir ecos','merge','#ffce77',3,'Trae los cambios de una rama a la actual. Si hay cambios incompatibles, tendrás que decidir cómo combinarlos.'],
 switch:['Viajar','switch','#91e5ff',4,'Cambia la rama activa. Las grabaciones de la otra rama quedan guardadas allí.'],
 branch:['Abrir línea','branch','#d4acff',0,'Elige el punto de partida y un nombre. Marca Viajar al crear para entrar en la nueva rama en un solo paso.'],
 status:['Estado','status','#9dffde',1,'Muestra la rama activa, las ediciones locales y los cambios preparados. No modifica el mundo.'],
 log:['Historia','log','#ffc5d2',2,'Recorre los anclajes de la rama activa. Para comparar todas las líneas, abre el mapa.'],
 add:['Preparar','add','#90eecc',5,'Guarda una copia de los cambios elegidos para el próximo anclaje. Si vuelves a editarlos, prepáralos otra vez.'],
 commit:['Anclar','commit','#ffd079',6,'Registra la versión preparada en la línea activa. Si hay una fusión pendiente, la termina.'],
 abort:['Cancelar','merge --abort','#ff9999',7,'Abandona la fusión y descarta la mezcla en curso. Ambas grabaciones originales se conservan.'],
 beat:['Compás','pulso.txt','#ffd290',8,'Escucha las notas o sigue las luces. Haz coincidir los pulsos para que la puerta responda.']
};
function modal(title,body,accept='',fn,resumen=null){
 paseo.parar();
 $('practiceCore').hidden=true;
 $('dialog').classList.toggle('victory',!!resumen);
 $('homecoming').hidden=$('ending').hidden=!resumen;
 $('kicker').textContent=resumen?'✦  MISIÓN COMPLETA  /  TIEMPO '+resumen.tiempo:'GITVERSE  /  UMBRAL';
 $('verification').hidden=true;
 $('heading').textContent=title;$('body').textContent=body;
 $('accept').hidden=!accept;$('accept').textContent=accept;onAccept=fn;
 $('dialog').showModal();
 if(resumen)mostrarHistoria(resumen);
 $('dialog').scrollTop=0;
}
$('accept').onclick=()=>{$('dialog').close();onAccept?.()};
$('close').onclick=()=>$('dialog').close();
function estadoGuardado(){
 $('saved').textContent=partida.aviso||((piloto?'Piloto · ':aventura?'Aventura '+numeroAventura+' · ':'')+
   (partida.anterior?'✓ Guardado en este navegador':'Guardado automático'));
 $('saved').classList.toggle('warning',!!partida.aviso);
}
function reiniciar(){
 const detalle=piloto?'Volverás al patio. Tus respuestas del piloto se conservan.':
   aventura?'Se borrará solo la aventura '+numeroAventura+'. Las demás partidas se conservarán.':
   'Se borrará solo esta partida. Los otros modos conservarán sus avances.';
 modal('¿Reiniciar la partida?',detalle,'Reiniciar',()=>{
   if(partida.reiniciar()){
     if(libre)guardarFase(null);
     location.reload();
   }
   else estadoGuardado();
 });
}
$('reset').onclick=reiniciar;
$('help').onclick=()=>{
 const recorrido=aventura?
   '1. En el patio, conecta los dos sellos y crea la llave. En la plataforma dorada usa «Preparar» y «Anclar» para abrir el castillo.\n2. Crea dos ramas desde el primer commit. Cada puzle revela una plataforma. Písala y pulsa E para dejar el eco en su rama. Prepara y ancla los cambios.\n3. Reúne las ramas, sincroniza las voces y lleva el resultado a main.':
   libre?
   '1. Resuelve el puzle de cada portal lateral y pulsa «Llevar eco a Umbral».\n2. Guarda cada eco con «Preparar» y «Anclar».\n3. Reúne los dos ecos al mismo ritmo en main, la línea principal. Cruza la puerta del centro.':
   'En esta práctica ya tienes dos ecos en ramas distintas. Usa «Reunir ecos», iguala sus tiempos en «Compás» y aplica la mezcla. Pulsa «Preparar» y «Anclar» para guardar la solución en main.';
 modal('Cómo jugar',[
   'Ayuda a Bit a volver a casa. Sus dos ecos tienen que pisar las placas al mismo tiempo para abrir la puerta.',
   'Ahora · '+guia().mensaje,
   recorrido,
   'Toca el suelo o usa las flechas o WASD para caminar. Toca un portal para entrar o pulsa E cuando estés cerca.',
   aventura?'Las cartas, la terminal y el Compás funcionan en el círculo y las plataformas visibles. Fuera de ellas puedes volver a main si Git lo permite.\n\nToca el nombre de un fantasma o pulsa F cerca de él para consultar su último commit. Las notas indican el estado de las grabaciones. «Ver misión» te dice en qué rama está cada eco.':
     '«Ver misión» muestra dónde está cada eco. «Pista» explica el siguiente paso.',
   'C · Cartas     T · Terminal     M · Mapa\nP · Compás     V · Sonido',
   'El juego se guarda en este navegador. Los comandos solo afectan a tu partida.'
 ].join('\n\n'));
 $('practiceCore').hidden=!aventura;
 if(libre){
   $('accept').hidden=false;
   $('accept').textContent=aventura?'Historia de Bit':'Historia y tutorial';
   onAccept=aventura?relato.releer:presentacion;
 }
};
function presentacion(){
 paseo.parar();
 $('storyNote').textContent=partida.datos.acciones.length?
   'La guía se adapta a tu partida. Conservarás tus avances.':
   'Usa WASD, las flechas o toca el suelo. Puedes jugar solo con cartas.';
 if(aventura)return relato.inicio(()=>guardarFase('libre'));
 voz.mostrar();
 $('story').showModal();
 $('story').scrollTop=0;
}
function elegirGuia(activar){
 voz.completar();
 $('story').close();
 if(activar){
   const inicio=paseo.sobrePlaca?'volver':'placa';
   guardarFase(aventura||partida.datos.acciones.length?'git':inicio);
   selected=suggest();
   deckRevision=-1;
   show(git.unresolved&&!git.applied&&git.canMix?'beat':'cards');
   if(guia().lugar)mostrarPlan(true);
 }else{
   guardarFase('libre');
   mostrarPlan(false);
   message(guia().mensaje);
   actualizarLeccion();
 }
}
$('learn').onclick=()=>elegirGuia(true);
$('skip').onclick=()=>elegirGuia(false);
$('story').oncancel=()=>{if(fase==='inicio')guardarFase('libre')};
$('stopLesson').onclick=()=>{
 if(aventura||aprendiendo())elegirGuia(!aprendiendo());
 else presentacion();
};

function preguntarPorEco(){
 const nombre=git.name;
 $('situation').textContent='Acabas de guardar un eco en '+nombre+'. Si abres otra línea desde main, ¿en cuál de las dos funcionará la grabación?';
 $('only').textContent='Solo en '+nombre;
 $('answer').hidden=true;
 $('continueStory').textContent='Saltar pregunta';
 for(const b of [$('only'),$('both')]){
   b.removeAttribute('aria-pressed');
   b.onclick=()=>{
     $('only').setAttribute('aria-pressed',String(b===$('only')));
     $('both').setAttribute('aria-pressed',String(b===$('both')));
     $('answer').textContent=(b===$('only')?'¡Exacto! ':'Casi. ')+
       'La rama nueva hereda el commit de su origen. main sigue en '+(aventura?'la entrada':'Silencio')+'. Si eligieras '+nombre+' como origen, entonces sí tendrías el eco en ambas.';
     $('answer').hidden=false;
     $('continueStory').textContent='Continuar';
   };
 }
 $('prediction').showModal();
}
$('continueStory').onclick=()=>$('prediction').close();
let epoch;
const puzzle=$('puzzle'), frame=puzzle.querySelector('iframe');
// El barrido parte del arco que se ha cruzado. Es una capa decorativa:
// los controles y la entrega del eco no esperan al final de la animación.
function transicion(superficie,i,regreso){
 superficie.querySelector('.curtain')?.remove();
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||!superficie.animate)return;
 const velo=document.createElement('div');
 velo.className=regreso?'curtain return':'curtain';
 velo.setAttribute('aria-hidden','true');
 const arriba=Boolean(i)!==regreso;
 velo.style.setProperty('--barrido',arriba?'180deg':'0deg');
 velo.style.setProperty('--luz',i?'var(--teal)':'var(--gold)');
 const fin=arriba?'-101%':'101%';
 const animaciones=[];
 superficie.append(velo);
 for(let columna=0;columna<25;columna++){
   const tira=document.createElement('i');
   velo.append(tira);
   const distancia=Math.abs(columna-(i?18:6));
   const delay=distancia*7+(columna%3)*16;
   const efecto=tira.animate([{transform:'translateY(0)'},{transform:'translateY('+fin+')'}],
     {delay,duration:regreso?255:320,easing:'steps(22)',fill:'both'});
   animaciones.push(efecto.finished);
 }
 Promise.allSettled(animaciones).then(()=>velo.remove());
}
function aplicarEnUmbral(accion){
 try{partida.ejecutar(accion)}catch(e){return message(e.message,true)}
 sonido.tocar('pulso',accion[1]===1?2:1);
 mix=compasActual();
 selected=suggest();
 show('cards');
 if(aprendiendo()&&guia().lugar)mostrarPlan(true);
}
function take(i,steps){
 if(aventura)return aplicarEnUmbral(['toma',i,steps]);
 partida.ejecutar(['eco',i,steps]);
 if(aprendiendo()&&fase!=='git')guardarFase('git');
 sonido.tocar('pulso',i+1);
 mix=compasActual();
 selected=suggest();
 show('cards');
 message('¡Eco '+(i?'cian':'ámbar')+' recuperado! '+(aprendiendo()?guia().mensaje:'Usa Preparar para incluir la grabación en tu próximo anclaje.'),false,'success');
}
function visit(i){
 if(!libre||git.busy)return;
 if(aventura&&!git.abierto)return message(guia().mensaje);
 if(git.work[RUTAS[i]])return message('Esa grabación ya está en tu línea.');
 if(aventura&&git.takes[i])return message(guia().mensaje);
 if(git.takes[i]){
   modal('Recuperar una grabación','Ya encontraste este eco en otra historia. Puedes volver a grabar la misma toma en '+git.name+' o traer la historia con Reunir ecos.','Recuperar toma',()=>take(i,git.takes[i].split(',').map(Number)));
   return;
 }
 if(aventura)return relato.visitar(i?'city':'arcade',()=>abrirSala(i));
 abrirSala(i);
}
function abrirSala(i){
 epoch=i;
 sonido.tocar('entrar',epoch);
 puzzle.dataset.sala=i?'city':'arcade';
 const url=new URL(frame.dataset.src,location.href);
 url.searchParams.set('mision',i+1);
 puzzle.setAttribute('aria-busy','true');
 frame.src=url.href;
 puzzle.showModal();
 frame.focus();
}
const abrirNucleo=iniciarNucleo({sonido,encender:()=>aplicarEnUmbral(['nucleo'])});
$('practiceCore').onclick=()=>{
 $('dialog').close();
 abrirNucleo(true);
};
function nombreAccion(lugar){
 if(lugar==='entrada')return git.base!==null?'Entrar al castillo':git.work[NUCLEO]||git.nodes.length>1?'Ver cartas':'Resolver cerradura';
 if(aventura&&(lugar==='amber'||lugar==='cyan')&&git.puedeColocar(Number(lugar==='cyan')))return 'Dejar mi eco';
 if(lugar==='center')return git.canMix?'Abrir compás':'Ver mapa';
 if(lugar==='exit')return git.ready&&view!=='beat'?'Cruzar':'Ver puerta';
 if(lugar==='amber'||lugar==='cyan')return lugar==='amber'?'Placa ámbar':'Placa cian';
 if(lugar==='arcade'||lugar==='city')return $(lugar).hidden?'Ver eco':'Entrar';
 return '';
}
function interactuar(lugar){
 if(lugar==='entrada'){
   if(!patio||paseo.zona!=='entrada')return;
   if(git.base!==null){
     patio=false;
     sonido.tocar('entrar',0);
     paseo.entrar();
     deckRevision=-1;
     selected=suggest();
     show('cards');
     transicion($('room'),0,false);
     relato.visitar('umbral');
     return;
   }
   if(acceso().panel)return show('cards');
   if(git.name!=='main')return message('Vuelve a main para abrir el castillo.');
   return abrirNucleo();
 }
 if(lugar==='center')return show(git.canMix?'beat':'map');
 if(lugar==='exit'){
   if(git.ready&&view!=='beat')return cruzar();
   const pista=git.ready?'Cierra el ensayo y vuelve a las cartas para cruzar.':guia().mensaje;
   return modal('La puerta de Umbral','Necesito los dos ecos en el mismo tiempo, con la mezcla confirmada en main.\n\n'+pista);
 }
 const i=Number(lugar==='cyan'||lugar==='city');
 if(aventura&&(lugar==='amber'||lugar==='cyan')){
   if(lugar!==paseo.zona||!acceso().panel)return;
   if(git.puedeColocar(i))return aplicarEnUmbral(['colocar',i]);
 }
 if(aventura&&(lugar==='amber'||lugar==='cyan')&&!git.work[RUTAS[i]]){
   return modal(i?'Placa cian':'Placa ámbar',estadoMision(git,RUTAS).ecos[i]+'. '+guia().mensaje);
 }
 if((lugar==='arcade'||lugar==='city')&&!$(lugar).hidden)return visit(i);
 const existe=!!git.work[RUTAS[i]];
 const voz=i?'cian':'ámbar',mundo=i?'Altacielo':'Rebobina';
 const estado=existe?'El eco '+voz+' está en '+git.name+'. '+(git.track[i]?'Llega en el tiempo '+git.track[i]+'.':'Falta su tiempo en pulso.txt.'):
   git.takes[i]?'El eco '+voz+' está en otra línea. Abre el mapa para buscarlo.':
   'Entra en '+mundo+' y graba un eco para que ocupe mi lugar.';
 modal('Placa '+voz,'Cuando me alejo, mi luz se apaga. Para volver a casa necesito que las dos placas sigan encendidas mientras cruzo la puerta.\n\n'+estado);
}
puzzle.onclose=()=>{
 puzzle.querySelector('.curtain')?.remove();
 frame.removeAttribute('src');
 frame.style.removeProperty('height');
 sonido.tocar('regresar');
 transicion($('room'),epoch,true);
};
frame.onload=()=>{
 if(!puzzle.open||!frame.hasAttribute('src'))return;
 puzzle.removeAttribute('aria-busy');
 transicion(puzzle,epoch,false);
};
window.addEventListener('message',e=>{
 const sameOrigin=e.origin===location.origin||(location.protocol==='file:'&&e.origin==='null');
 if(!puzzle.open||e.source!==frame.contentWindow||!sameOrigin)return;
 if(e.data?.event==='gitverse-audio')return sonido.recibir(e.data,e.source);
 if(e.data?.event==='gitverse-alto'&&Number.isFinite(e.data.height)){
   frame.style.height=Math.max(180,Math.min(e.data.height,1200))+'px';
   return;
 }
 if(e.data?.event!=='gitverse-eco')return;
 puzzle.close();
 if(e.data.steps)take(epoch,e.data.steps);
});
function info(key) {
 const data=cards[key];
 if(data){
   const actual=view==='cards'&&key===selected?'\n\n'+$('effect').textContent+
     (key!=='beat'?'\n$ '+$('preview').textContent:''):'';
   modal(data[0],data[4]+actual+'\n\n'+(key==='beat'?'Pulsa P para abrir la partitura.':example(key)));
 }
 else modal('Terminal del juego','Comandos disponibles en esta escena\n\n'+Object.keys(cards).filter(k=>k!=='beat').map(example).join('\n')+'\n\nRecorre los comandos anteriores con ↑ y ↓. Escape vuelve a las cartas.');
}
function example(k) {return {merge:'git merge <rama>',branch:'git branch <nombre> [origen] o git switch -c <nombre> [origen]',switch:'git switch <rama>',commit:'git commit -m "mensaje"',add:'git add <archivo>… o git add .'}[k]||'git '+cards[k][1]}
$('explain').onclick=()=>info(selected);
$('syntax').onclick=()=>{let words=$('line').value.trim().split(/\s+/);info(words[1]==='merge'&&words[2]==='--abort'?'abort':Object.hasOwn(cards,words[1])?words[1]:null)};
function message(text,error=false,tone='hint'){
 if(error)tone='error';
 $('guide').dataset.tone=tone;
 $('speaker').textContent={hint:'Bit',success:'Bit · Listo',error:'Bit · Revisa la acción',conflict:'Bit · Conflicto'}[tone];
 if(aprendiendo()&&!error)$('speaker').textContent='Bit · '+guia().titulo;
 $('feedback').textContent=text;
}
function guia(){
 const opciones=choices(),pista=guiaDeBit(git,RUTAS,opciones);
 if(patio&&git.base!==null)return {
   meta:'Entra al castillo',titulo:'Entrada abierta',mensaje:'La llave quedó guardada en main. Cruza la puerta para descubrir las dos salas.',
   detalle:'El círculo central activa las cartas y la terminal dentro del castillo.',
   carta:'log',lugar:'entrada',accion:'Entrar al castillo'
 };
 if(aventura)return guiaParalela(git,RUTAS,opciones,pista);
 return aprendiendo()?leccionDeBit(git,RUTAS,opciones,fase,pista):pista;
}
function actualizarAcceso(){
 const {panel,volver,destino,llave}=acceso();
 $('controls').hidden=!panel||!$('plan').hidden;
 $('controls').inert=!panel;
 if(!panel&&$('controls').contains(document.activeElement))document.activeElement.blur();
 $('controlsButton').hidden=!panel;
 $('branch').disabled=!panel;
 $('branch').title=panel?'Mapa temporal':'Pisa una plataforma para abrir el mapa';
 $('walking').hidden=panel||(patio&&!volver&&!$('plan').hidden&&(!llave||git.base!==null));
 if(panel)return;
 const abierto=patio&&git.base!==null;
 const texto={center:'Ir al círculo',amber:'Ir a la placa ámbar',cyan:'Ir a la placa cian',entrada:'Ir a la plataforma'};
 $('walkTo').hidden=patio&&(!llave||abierto);
 $('walkTo').textContent=texto[destino];
 $('returnMain').hidden=!volver;
 $('floorHint').textContent=patio?(abierto?'✦ Puerta abierta · main #'+git.base:
   llave?'Pisa la plataforma dorada para continuar con la llave.':'La cerradura revela tu primera plataforma de Git.'):
   git.busy?'Fusión en curso. Pisa una plataforma para resolverla o cancelarla.':
   !git.clean?'Conservas tus cambios. Pisa una plataforma para continuar.':
   'El círculo y las plataformas visibles activan las cartas y la terminal.';
}
$('walkTo').onclick=()=>paseo.acercar(acceso().destino);
$('returnMain').onclick=()=>act('git switch main');
function mostrarPlan(visible){
 $('plan').hidden=!visible;
 actualizarAcceso();
 $('mission').setAttribute('aria-expanded',String(visible));
 $('missionLabel').textContent=visible?'Misión ▴':'Ver misión ▾';
 if(!visible)return;
 if(aventura){
   $('plan').querySelector('h2').textContent=patio?'Patio del castillo':'Dos líneas paralelas';
   $('gatePlan').hidden=!patio;
   $('roomPlan').hidden=patio;
   $('lockStatus').textContent=acceso().llave?'Llave creada':'Por resolver';
   $('keyStatus').textContent=git.base!==null||git.staged.includes(NUCLEO)?'Preparada':'Por preparar';
   $('gateStatus').textContent=git.base!==null?'Puerta abierta':'Por abrir';
 }
 const {ecos,puerta}=estadoMision(git,RUTAS);
 $('amberStatus').textContent=ecos[0];
 $('cyanStatus').textContent=ecos[1];
 $('doorStatus').textContent=puerta;
 $('controlsButton').textContent=view==='cards'?'Ver cartas y terminal':'Volver a los controles';
}
$('mission').onclick=()=>{mostrarPlan($('plan').hidden);actualizarLeccion()};
$('controlsButton').onclick=()=>{mostrarPlan(false);actualizarLeccion();tabs.find(b=>b.dataset.tab===view).focus()};
$('marker').onclick=seguirLeccion;
function actualizarLeccion(){
 document.querySelectorAll('.teaching').forEach(n=>n.classList.remove('teaching'));
 const {meta,accion,lugar,panel,carta,estado}=guia();
 $('goal').textContent=meta;
 const activa=aprendiendo();
 $('guide').classList.toggle('learning',activa);
 $('stopLesson').hidden=!libre;
 $('stopLesson').textContent=activa?'Ocultar guía':'Ver guía';
 $('stopLesson').title=activa?'Salir del tutorial y conservar la partida':'Ver la historia y activar el tutorial';
 const mostrandoCarta=view==='cards'&&selected===carta&&!lugar&&!panel&&!estado;
 const mostrandoCompas=panel==='beat'&&view==='beat';
 $('lessonAction').hidden=!activa||(!lugar&&(!acceso().panel||((mostrandoCarta||mostrandoCompas)&&$('plan').hidden)));
 $('marker').hidden=(!activa&&!aventura)||!['amber','cyan','center','entrada'].includes(lugar);
 if(!$('marker').hidden){
   $('marker').dataset.place=lugar;
   $('marker').textContent=aventura?accion:lugar==='amber'?'Pisa aquí':'Vuelve aquí';
 }
 if(!activa)return;
 $('lessonAction').textContent=accion;
 if(lugar){
   const destino={amber:'amberPlate',cyan:'cyanPlate',center:'circleLesson',entrada:'gate'}[lugar]||lugar;
   $(destino).classList.add('teaching');
 }else if(panel==='beat'){
   if(view!=='beat')document.querySelector('[data-tab=beat]').classList.add('teaching');
   else if(mix[0]===mix[1])$('apply').classList.add('teaching');
   else if(pasoReto===0)$('score').querySelectorAll('button')[mix[1]-1].classList.add('teaching');
 }else if(view==='cards'){
   const control=selected===carta?$('fire'):$('deck').querySelector('[data-action="'+carta+'"]');
   control?.classList.add('teaching');
 }
}
function verCarta(carta){
 selected=carta;
 show('cards');
 ($('arg').firstChild||$('fire')).focus();
}
function seguirLeccion(){
 const paso=guia();
 if(paso.lugar){
   if(['amber','cyan','center','entrada'].includes(paso.lugar))return paseo.acercar(paso.lugar,aventura);
   if(paso.lugar==='exit'&&view==='beat')show('cards');
   return $(paso.lugar).click();
 }
 if(!acceso().panel)return paseo.acercar(acceso().destino);
 if(paso.panel==='beat'){
   show('beat');
   if(git.unresolved)$('compare').click();
   return;
 }
 if(paso.estado){
   const estado=partida.ejecutar(['git','git status']);
   modal('Tus cambios · git status','$ git status\n'+estado+'\n\n'+paso.detalle,'Ver carta · Preparar',()=>verCarta('add'));
   return;
 }
 verCarta(paso.carta);
}
$('lessonAction').onclick=seguirLeccion;
$('hint').onclick=()=>{
 if(aprendiendo()||aventura){
   const paso=guia();
   return modal(paso.titulo,paso.mensaje+'\n\n'+paso.detalle,!paso.lugar&&!acceso().panel?'Ir a la plataforma':paso.accion,seguirLeccion);
 }
 const {meta,mensaje,detalle,carta}=guia();
 const action=carta==='map'?'Ver mapa':carta==='beat'?'Abrir compás':'Ver carta · '+cards[carta][0];
 modal(meta,mensaje+'\n\n'+detalle,action,()=>{
   if(carta==='map'||carta==='beat')return show(carta);
   selected=carta;show('cards');
 });
};
$('signal').onclick=()=>{
 const {ecos:estados}=estadoMision(git,RUTAS);
 const ecos=estados.map((estado,i)=>(i?'Cian':'Ámbar')+' · '+estado);
 modal('Estado de la rama',ecos.join('\n')+'\n\n$ git status\n'+git.status()+'\n\n'+guia().mensaje);
};
function indicarEstado(){
 const count=RUTAS.filter(f=>git.work[f]).length;
 const estado=git.unresolved?'Conflicto en pulso.txt':git.busy?'Fusión en curso':
   git.pending.length?git.pending.length+' sin preparar':git.staged.length?git.staged.length+' para anclar':
   git.ready?'Sincronizados':count+'/2 ecos';
 $('signalText').textContent=estado;
 $('signal').setAttribute('aria-label','Estado de la rama · '+estado);
 $('signal').classList.toggle('alert',git.unresolved);
 for(const [i,id] of ['echoA','echoC'].entries())$(id).classList.toggle('lit',!!git.work[RUTAS[i]]);
}
function order(){
 if(patio){
   const acciones=['add','commit','status','log'];
   if(git.name!=='main')acciones.push('switch');
   else if(git.nodes.length>1&&git.base===null)acciones.push('merge');
   return acciones;
 }
 if(!git.clean){
   const actions=['add','commit','status'];
   if(git.canMix)actions.unshift('beat');
   if(git.busy)actions.push('abort');
   else {
     if(!git.canMix||git.refs.size===1)actions.push('branch');
     if(git.refs.size>1)actions.push('switch');
     else if(!git.canMix)actions.push('log');
   }
   return actions;
 }
 if(git.refs.size===1)return git.canMix?['beat','branch','status','log']:['branch','status','log'];
 if(git.canMix&&!git.together)return ['beat','merge','switch','branch','status'];
 return ['merge','switch','branch','status','log'];
}
function suggest(){
 if(patio&&git.nodes.length===1&&!git.work[NUCLEO]&&git.name==='main')return 'status';
 const {carta}=guia();
 if(carta==='map')return git.ready?'log':aprendiendo()?'status':'branch';
 return carta;
}
function choices(){
 const rank=k=>{
   const id=git.refs.get(k), b=git.nodes[id].beat;
   if(id===git.head)return 6;
   if(b.every(Boolean)&&b[0]===b[1])return 0;
   if(b.every(Boolean))return 1;
   if(RUTAS.some(f=>git.nodes[id].files[f]&&!git.work[f]))return 2;
   return k==='main'?3:4;
 };
 return [...git.refs.keys()].filter(k=>k!==git.name).sort((a,b)=>rank(a)-rank(b))
}
function defaultName(){
 let name=aventura?'linea-1':'mi-eco',i=2;
 const prefixes=new Set([...git.refs.keys()].map(k=>k.split('/')[0]));
 while(prefixes.has(name))name=(aventura?'linea-':'mi-eco-')+i++;
 return name;
}

let deckRevision=-1;
function renderCards(){
 const deck=$('deck');
 if(deckRevision===partida.datos.acciones.length&&deck.querySelector('[aria-pressed=true]')?.dataset.action===selected)return;
 deckRevision=partida.datos.acciones.length;
 deck.replaceChildren();
 if(!order().includes(selected))selected=suggest();
 for(const k of order()){
   const [name,verb,tint,icon]=cards[k],b=document.createElement('button');
   b.className='card';b.dataset.action=k;b.style.setProperty('--tint',tint);
   b.style.setProperty('--position',(icon*12.5)+'%');
   b.innerHTML='<i aria-hidden="true"></i><span>'+name+'</span><code>'+(k==='beat'||k==='abort'?'':'git ')+verb+'</code>';
   b.onclick=()=>{
     if(selected!==k){selected=k;detail()}
     if($('guide').dataset.tone==='error')message(guia().mensaje);
     actualizarLeccion();
   };
   deck.append(b)
 }
 detail();
}
function detail(){
 for(const b of $('deck').children)b.setAttribute('aria-pressed',String(b.dataset.action===selected));
 const key=selected;
 $('branchOptions').hidden=key!=='branch';
 if(key==='branch'){
   $('origin').replaceChildren(...[git.name,...choices()].map(n=>new Option(n+' · #'+git.refs.get(n),n)));
   if(aventura&&git.origenBase!=='main')$('origin').add(new Option('Llave · #'+git.base,git.origenBase));
   const origen=guia().origen;
   if(origen)$('origin').value=origen;
   $('enterBranch').checked=!!origen;
 }
 $('label').textContent=cards[key][0];$('arg').replaceChildren();
 let input;
 if(['merge','switch'].includes(key)){
   input=document.createElement('select');
   for(const k of choices())input.add(new Option(k,k));
   if(key==='switch'&&git.together&&git.name!=='main')input.value='main';
   const paso=guia();
   if(paso.carta===key&&paso.rama)input.value=paso.rama;
   input.setAttribute('aria-label','Rama');
 }else if(['commit','branch'].includes(key)){
   input=document.createElement('input');input.maxLength=key==='branch'?60:95;
   input.value=key==='branch'?defaultName():git.staged.includes(NUCLEO)?'Abrir el castillo':git.canMix?'Unir los ecos':git.track[0]?'Grabar el eco ámbar':'Grabar el eco cian';
   input.setAttribute('aria-label',key==='branch'?'Nombre de rama':'Mensaje del anclaje');
 }
 if(key==='add'&&git.pending.length>1){
   input=document.createElement('select');
   input.setAttribute('aria-label','Cambios a preparar');
   input.add(new Option('Todos',git.pending.join(' ')));
   for(const file of git.pending)input.add(new Option(file,file));
 }
 $('field').hidden=!input;
 if(input){
   $('fieldName').textContent={branch:'Nombre',commit:'Mensaje',merge:'Traer de',switch:'Ir a',add:'Archivos'}[key];
   $('arg').append(input);input.oninput=preview;
 }
 preview()
}
$('origin').onchange=preview;
$('enterBranch').onchange=preview;
function recorded(name){
 const files=git.nodes[git.resolve(name)].files;
 const [a,c]=RUTAS.map(f=>files[f]);
 return a&&c?'ambos ecos':a?'eco ámbar':c?'eco cian':files[NUCLEO]?'la llave':'silencio';
}
function preview(){
 const k=selected,arg=$('arg').firstChild?.value.trim()||'';
 let desc=cards[k][4],cmd=example(k);
 if(k==='switch'||k==='merge'){
   cmd='git '+k+' '+arg;
   if(k==='merge'){
     const effect={conflict:'Ambas ramas editaron el compás. Tendrás que elegir el ritmo.',same:'Esta historia ya está incorporada.',advance:'Avance rápido. La rama activa alcanzará el mismo anclaje.',combine:'Git puede combinar los cambios automáticamente.'};
     desc=arg+' → '+git.name+'. '+effect[git.relation(arg)];
   }else{
     try{
       git.checkout(git.resolve(arg));
       desc='Cambia a '+arg+'. Encontrarás '+recorded(arg)+'.'+(!git.clean?' Se conservan tus ediciones compatibles.':'');
     }catch(e){desc=e.message}
   }
 }else if(k==='branch'){
   const from=$('origin').value,enter=$('enterBranch').checked;
   cmd=(enter?'git switch -c ':'git branch ')+arg+(from===git.name?'':' '+from);
   desc=(recorded(from)==='silencio'?'Crea una rama sin ecos.':'La nueva rama heredará '+recorded(from)+'.')+
     (enter?' Viajarás a ella al crearla.':' Seguirás en '+git.name+'.');
   if(!git.clean){
     desc+=' Tus ediciones siguen sin confirmar.';
     if(enter)try{git.checkout(git.resolve(from))}catch(e){desc=e.message}
   }
 }else if(k==='add'){
   cmd='git add '+(arg||git.pending.join(' ')||(patio?NUCLEO:'pulso.txt'));
   desc=git.unresolved&&!git.applied?'Aplica la mezcla antes de preparar pulso.txt.':
     git.pending.length?'Copia los archivos elegidos al área de preparación. Luego podrás anclarlos.':'Ya está todo preparado. Elige Anclar para confirmar.';
 }else if(k==='commit'){
   cmd='git commit -m "'+arg+'"';
   desc=git.unresolved?'Primero aplica la mezcla y prepara pulso.txt.':
     !git.staged.length&&!git.busy?'Primero elige qué cambios incluir con Preparar.':
     (git.busy?'Termina la fusión':'Crea un commit')+' en '+git.name+
       (git.staged.length?' con '+git.staged.join(', '):'')+'.'+(git.pending.length?' Quedan cambios fuera.':'');
 }
 $('effect').textContent=desc;$('preview').textContent=k==='beat'?'':cmd;
 $('transfer').hidden=k==='beat';$('fireText').textContent=k==='beat'?'Abrir compás':'Ejecutar';
 $('transfer').title='Llevar a la terminal sin ejecutar · '+cmd;
 $('transfer').setAttribute('aria-description',cmd);
}
function reportar(cmd,result){
 if(aprendiendo()){
   const prefijo=cmd.startsWith('git commit ')?'Anclaje #'+git.head+' creado. ':'';
   message(prefijo+guia().mensaje,false,'success');
 }else if(git.clean&&/^git\s+branch\s+/.test(cmd)){
   message('Rama creada. Sigues en '+git.name+'. Elige Viajar para entrar en la nueva línea.',false,'success');
 }else if(/^git\s+switch\s+/.test(cmd)){
   message('Estás en '+git.name+'. '+guia().mensaje,false,'success');
 }else if(cmd.startsWith('git add ')&&git.pending.length){
   message('Cambios fuera del anclaje · '+git.pending.join(', ')+'.',false,'success');
 }else if(cmd.startsWith('git add ')&&(git.busy||git.staged.length)){
   message(guia().mensaje,false,'success');
 }else if(cmd.startsWith('git commit ')){
   message('Anclaje #'+git.head+' creado. '+guia().mensaje,false,'success');
 }else if(git.ready){
   message(guia().mensaje,false,'success');
 }else{
   message(result,false,'success');
 }
}
function act(cmd) {
 paseo.parar();
 const {panel,volver}=acceso();
 const regreso=volver&&cmd==='git switch main';
 if(!panel&&!regreso)return message('Pisa una plataforma para usar Git.');
 if(patio&&!regreso&&!esConsulta(cmd)&&!/^git\s+(add|commit)\s/.test(cmd)&&
    !(git.nodes.length>1&&/^git\s+merge\s/.test(cmd))){
   return message('Primero prepara y confirma la llave en main. Dentro podrás crear líneas.',true);
 }
 const origen=git.name,abierta=git.ready,ramas=git.refs.size;
 let result,error=false;
 try {result=partida.ejecutar(['git',cmd],paseo.posicion)} catch(e){result=e.message;error=true}
 if(!error){historyList.push(cmd); historyPos=historyList.length}
 const line=document.createElement('div');line.textContent='$ '+cmd;
 const response=document.createElement('span');response.textContent=result+'\n';
 if(error)response.className='terminal-error';
 $('shell').append(line,response);
 if(!error&&view==='term'&&panel)$('line').value='';
 const conflict=!error&&git.busy&&!git.applied&&/^git\s+merge\s+/.test(cmd);
 if(error)sonido.tocar('error');
 else if(conflict)sonido.tocar('conflicto');
 else if(!abierta&&git.ready)sonido.tocar('puerta');
 else if(git.name!==origen)sonido.tocar('rama');
 else if(/^git\s+commit\s+/.test(cmd))sonido.tocar('anclaje');
 if(!error&&!esConsulta(cmd)){
   if(aprendiendo()&&fase!=='git')guardarFase('git');
   if(conflict||git.clean||git.name!==origen)mix=partida.ensayo||compasActual();
   selected=suggest();
   if(git.clean&&/^git\s+branch\s+/.test(cmd))selected='switch';
 }
 if(error&&view==='cards')return message(result,true);
 const next=conflict&&git.canMix?'beat':view==='cards'&&esConsulta(cmd)?'term':view;
 show(next);
 if(next==='cards'&&aprendiendo()&&guia().lugar)mostrarPlan(true);
 if(git.name!==origen){
   const creacion=aventura&&git.refs.size>ramas?git.origenes.get(git.name):null;
   paseo.viaje(origen,git.name,aventura?partida.salidas:null,creacion);
   actualizarAcceso();
   actualizarLeccion();
 }
 if(!abierta&&git.ready)paseo.celebrar();
 if(!error&&next==='cards'&&selected==='switch'&&/^git\s+branch\s+/.test(cmd)){
   $('arg').firstChild.value=cmd.split(/\s+/)[2];
   preview();
 }
 if(error)message(result,true);
 else if(conflict)message(guia().mensaje,false,'conflict');
 else if(regreso&&!git.clean)message('Estás en main y tus cambios compatibles viajaron contigo. '+guia().mensaje);
 else if(next!=='term')reportar(cmd,result);
 if(!error&&git.nodes.length===(aventura?3:2)&&/^git\s+commit\s/.test(cmd)&&guia().predecir)preguntarPorEco();
 if(view==='term')$('shell').scrollTop=$('shell').scrollHeight;
 if(aventura&&!error&&!hayDialogo()){
   if(conflict&&git.canMix)relato.visitar('mezcla');
   else if(!abierta&&git.ready)relato.visitar('casa');
 }
}
function cardValid(){
 if(selected==='commit'&&!$('arg').firstChild.value.trim()){
   message('Escribe un mensaje corto para recordar qué cambió en este anclaje.',true);
   return false;
 }
 if(selected!=='branch')return true;
 const value=$('arg').firstChild.value.trim();
 if(value&&!/\s|^-/.test(value))return true;
 message('Dale un nombre sin espacios ni guion inicial. Por ejemplo, mi-ruta.',true);
 return false;
}
$('fire').onclick=()=>{
 if(!cardValid())return;
 if(selected==='beat')show('beat');else act($('preview').textContent)
};
$('transfer').onclick=()=>{
 if(!cardValid())return;
 const text=$('preview').textContent;
 const fill=()=>{
   $('line').value=text;show('term');
   message('Comando copiado. Puedes editarlo antes de pulsar Enter. Esc vuelve a las cartas.');
 };
 if($('line').value&&$('line').value!==text)modal('¿Sustituir el borrador?','Conservarás el texto actual si cierras este mensaje.','Sustituir',fill);else fill()
};
document.querySelector('form').onsubmit=e=>{e.preventDefault();const cmd=$('line').value.trim();if(cmd)act(cmd)};
$('line').onkeydown=e=>{
 if(!['ArrowUp','ArrowDown'].includes(e.key))return;
 e.preventDefault();
 if(historyPos===historyList.length)draft=$('line').value;
 historyPos=Math.max(0,Math.min(historyList.length,historyPos+(e.key==='ArrowUp'?-1:1)));
 $('line').value=historyList[historyPos]??draft
};
const ritmo=ritmoDeBit(partida.datos.id);
let pasoReto=0;
const escuchando=()=>pasoReto>0&&pasoReto<=4;
function pintarReto(){
 const terminado=pasoReto===5;
 $('listen').textContent=escuchando()?'■ Detener':terminado?'↻ Repetir':'▶ Reto de Bit';
 $('rhythmHint').textContent=terminado?resultadoReto(ritmo,mix):
   escuchando()?'Tiempo '+pasoReto+' de 4 · '+(ritmo[pasoReto-1]?'Golpe':'Silencio'):
   'Opcional · Encuentra el silencio entre cuatro tiempos.';
 $('challenge').classList.toggle('won',terminado&&mix[0]===mix[1]&&!ritmo[mix[0]-1]);
 for(let i=1;i<=4;i++){
   const h=$('score').children[i],conocido=i<=pasoReto;
   h.textContent=i+(conocido?(ritmo[i-1]?' ●':' ○'):'');
   h.classList.toggle('rest',conocido&&!ritmo[i-1]);
   h.setAttribute('aria-label','Tiempo '+i+(conocido?(ritmo[i-1]?' con golpe':' sin golpe'):''));
 }
}
$('listen').onclick=()=>{
 if(escuchando()){
   pasoReto=0;
   pintarReto();
 }else{
   // Empezar en el primer tiempo y dar a cada pulso sus 660 ms completos.
   clearInterval(reloj);
   pasoReto=0;
   tick=3;
   avanzarPulso(true);
   reloj=setInterval(avanzarPulso,660);
 }
 actualizarLeccion();
};
function renderBeat(){
 const juntas=mix[0]===mix[1];
 $('mixContext').textContent=git.unresolved?'CONFLICTO · PULSO.TXT':git.busy?'FUSIÓN · PULSO.TXT':'ENSAYO · PULSO.TXT';
 $('mixTitle').textContent=juntas?'¡Al unísono!':'Sincroniza los ecos';
 $('mixDesc').textContent=juntas?'Los dos ecos coinciden en el tiempo '+mix[0]+'. Aplica la mezcla para editar pulso.txt.':
   'Ámbar llega en el tiempo '+mix[0]+' y Cian en el '+mix[1]+'. Pon las notas en una misma columna o prueba el reto de Bit.';
 const board=$('score');board.replaceChildren();
 for(const name of ['','1','2','3','4']){
   const h=document.createElement('span');h.textContent=name;board.append(h)
 }
 for(const [i,name] of ['Ámbar','Cian'].entries()){
   const color=i?'var(--teal)':'var(--gold)',title=document.createElement('span');
   title.textContent=name;title.style.color=color;board.append(title);
   for(let j=1;j<=4;j++){
     const button=document.createElement('button');
     button.style.setProperty('--tone',color);
     button.setAttribute('aria-label',name+' tiempo '+j);button.setAttribute('aria-pressed',String(mix[i]===j));
     button.textContent=mix[i]===j?(i?'◆':'■'):'·';
     button.onclick=()=>{
       if(!acceso().panel)return;
       mix[i]=j;partida.ensayar(mix);estadoGuardado();renderBeat();
       board.children[5+i*5+j].focus({preventScroll:true});light();actualizarLeccion();
       message(mix[0]===mix[1]?'Ya coinciden. Aplica la mezcla para editar pulso.txt.':'Todavía llegan por separado. Prueba a mover una de las notas.');
     };
     board.append(button)
   }
 }
 pintarReto();
}
$('compare').onclick=()=>{
 paseo.parar();
 $('versionsWhy').textContent=git.busy?
   'Las dos ramas editaron la misma línea de pulso.txt desde la base común. Git pudo reunir las rutas y te pide decidir el ritmo.':
   'Compara el último commit con los cambios locales y prueba otro ritmo.';
 const filas=$('versionRows');
 filas.replaceChildren();
 for(const {nombre,tiempos} of versionesPulso(git,mix)){
   const fila=filas.insertRow(),titulo=document.createElement('th');
   titulo.scope='row';titulo.textContent=nombre;fila.append(titulo);
   for(const nota of tiempos){
     const celda=fila.insertCell();
     celda.textContent=nota;celda.dataset.nota=nota;
   }
 }
 $('versionsNext').textContent='El ensayo es una vista previa. «Aplicar mezcla» edita el archivo. '+
   (git.unresolved?'Después, git add pulso.txt marca la resolución y git commit finaliza la fusión.':
   'Prepara los cambios que quieras incluir en el próximo commit.');
 $('versions').showModal();
};
$('backToBeat').onclick=()=>$('versions').close();
$('apply').onclick=()=>{
 if(!acceso().panel)return;
 try{partida.ejecutar(['compas',[...mix]]);selected=suggest();show('cards');message(git.together?'Los dos ecos llegan juntos. '+guia().mensaje:'Se oyen en tiempos distintos. Puedes volver a editar el compás.')}
 catch(e){message(e.message,true)}
};
function consultarFantasma(ramas){
 paseo.parar();
 const selector=$('ghostSelect');
 $('ghostGroup').hidden=ramas.length<2;
 selector.replaceChildren(...ramas.map(r=>new Option(r,r)));
 selector.onchange=()=>{
   const otra=fichaRama(git,selector.value,RUTAS),actual=fichaRama(git,git.name,RUTAS);
   $('ghostTitle').textContent='Fantasma de '+otra.nombre;
   $('ghostOrigin').textContent=otra.origen;
   $('ghostCommit').textContent='Último commit · #'+otra.id+'  '+otra.msg;
   $('ghostRef').textContent=otra.nombre+' · #'+otra.id;
   $('activeRef').textContent='Tú · '+actual.nombre+' · #'+actual.id;
   $('ghost').querySelectorAll('tbody tr').forEach((fila,i)=>{
     fila.cells[1].textContent=otra.ecos[i];
     fila.cells[2].textContent=actual.ecos[i];
   });
   const relacion=otra.id===actual.id?'Las dos ramas apuntan al mismo commit. ':'';
   $('ghostLocal').textContent=relacion+(git.clean?'Sigues en '+actual.nombre+'.':
     'La tabla muestra los commits. Tus cambios locales en '+actual.nombre+' siguen fuera de ellos.');
 };
 selector.onchange();
 $('ghost').showModal();
}
$('ghostClose').onclick=()=>$('ghost').close();
function dibujarEcos(){
 for(const [i,id] of ['amber','cyan'].entries()){
   const archivo=RUTAS[i];
   const otra=choices().find(n=>git.nodes[git.refs.get(n)].files[archivo]);
   const ajeno=!git.work[archivo]&&!!otra;
   $(id).classList.toggle('remote',ajeno);
   const nombre=$(id+'Name');
   nombre.textContent=ajeno?'Otra rama':estadoNota(git,archivo,i);
   nombre.hidden=$(id).hidden=!nombre.textContent;
   nombre.title=ajeno?'Eco guardado en '+otra:nombre.textContent;
 }
 paseo.mostrarHuellas(partida.salidas,git.name);
}
function light(){
 const [a,c]=view==='beat'?mix:git.track;
 const blocked=view!=='beat'&&git.busy&&!git.applied;
 for(const [id,time] of [['amber',a],['cyan',c]]){
   const on=!escuchando()&&!blocked&&time&&(time===tick+1 || (git.ready&&view!=='beat'));
   $(id).style.opacity=blocked ? .36 : !time ? ($(id+'Name').hidden?0:.48) : on ? 1 : .78;
   $(id+'Glow').style.opacity=on?1:0
 }
 $('stem').style.opacity=escuchando()?Number(ritmo[tick]):!blocked&&a&&a===c&&((git.ready&&view!=='beat')||a===tick+1)?1:0;
 if(view==='beat')for(let i=1;i<=4;i++)$('score').children[i].classList.toggle('now',i===tick+1);
}
function avanzarPulso(iniciar=false){
 tick=(tick+1)%4;
 if(iniciar||escuchando()){
   if(view!=='beat'||hayDialogo()||document.hidden||$('controls').hidden)pasoReto=0;
   else pasoReto++;
   pintarReto();
 }
 light();
 if(view==='beat'&&!hayDialogo()&&!$('controls').hidden){
   if(escuchando()){
     if(ritmo[tick])sonido.tocar('golpe');
     return;
   }
   const voces=(mix[0]===tick+1?1:0)+(mix[1]===tick+1?2:0);
   if(voces)sonido.tocar('pulso',voces);
 }
}
let reloj=setInterval(avanzarPulso,660);
// La vista final conserva los identificadores aunque falten ramas laterales.
function trazarHistoria(nodos,final=false){
 const depth=[],counts=[];
 const slots=nodos.map(({id,padres})=>{
   const x=padres.length?1+Math.max(...padres.map(p=>depth[p])):0;
   depth[id]=x;
   const y=counts[x]||0;
   counts[x]=y+1;
   return [x,y];
 });
 const paso=final?Math.min(162,Math.max(105,Math.floor($('pathScroll').clientWidth/counts.length))):135;
 const alto=final?65:75;
 const width=counts.length*paso,height=Math.max(final?1:2,...counts)*alto;
 const positions=[];
 slots.forEach(([col,row],i)=>{
   positions[nodos[i].id]=[Math.floor(paso/2)+paso*col,(height-counts[col]*alto)/2+(final?alto/2:26)+alto*row];
 });
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 '+width+' '+height);
 svg.setAttribute('width',width);
 svg.setAttribute('height',height);
 const shape=(tag,attrs,text='')=>{
   const child=document.createElementNS(svg.namespaceURI,tag);
   for(const k in attrs)child.setAttribute(k,attrs[k]);
   child.textContent=text;svg.append(child);return child;
 };
 nodos.forEach(({id,padres})=>{
   const [x,y]=positions[id];
   for(const parent of padres){
     const [sx,sy]=positions[parent];
     const curva=Math.round(paso*.4);
     shape('path',{d:'M'+sx+' '+sy+' C'+(sx+curva)+' '+sy+' '+(x-curva)+' '+y+' '+x+' '+y,fill:'none',stroke:'#aa9bdb','stroke-width':3});
   }
 });
 return {positions,svg,shape,width,paso};
}
function renderMap(){
 const graph=$('graph');
 const {positions,svg,shape}=trazarHistoria(git.nodes.map((n,id)=>({id,padres:n.parents})));
 git.nodes.forEach((node,n)=>{
   const [x,y]=positions[n],[a,c]=RUTAS.map(f=>node.files[f]);
   const label=nombreDelCommit(git,n);
   const color=a&&c?'#ffebcc':a?'#ffcf78':c?'#70f4d5':'#cec1ff';
   const grupo=shape('g',{role:'button',tabindex:0,'aria-label':'Commit #'+n+' · '+label,
     'aria-pressed':n===git.head});
   grupo.append(shape('rect',{x:x-61,y:y-21,width:122,height:58,rx:6,fill:'transparent'}));
   if(git.head===n)grupo.append(shape('circle',{cx:x,cy:y,r:15,fill:'none',stroke:'white','stroke-width':2}));
   grupo.append(shape('circle',{cx:x,cy:y,r:9,fill:color}));
   grupo.append(shape('text',{x,y:y+28,fill:color,'text-anchor':'middle','font-family':'monospace','font-size':13},'#'+n+' '+label));
   const detalle=()=>{
     const info=$('mapInfo');
     const titulo=document.createElement('strong');
     titulo.textContent='Commit #'+n+' · '+label+(git.head===n?' · Estás aquí':'');
     const texto=!n?'Versión inicial del juego, sin ecos.':
       aventura&&n===git.base?'Aquí se guardó la llave del castillo en main. Desde este commit puedes crear las dos ramas.':
       'En '+node.rama+' · '+node.msg;
     info.replaceChildren(titulo,document.createTextNode(texto));
     svg.querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed','false');
     grupo.setAttribute('aria-pressed','true');
   };
   grupo.onclick=detalle;
   grupo.onkeydown=e=>{
     if(e.key==='Enter'||e.key===' '){e.preventDefault();detalle()}
   };
   if(n===git.head)detalle();
 });
 graph.replaceChildren(svg);
 graph.scrollLeft=positions[git.head][0]-graph.clientWidth/2;
 graph.scrollTop=positions[git.head][1]-graph.clientHeight/2;
 $('filter').value='';
 renderBranches();
}
function renderBranches(){
 const branches=$('branches'),query=$('filter').value.trim().toLowerCase();
 branches.replaceChildren();
 for(const name of [git.name,...choices()]){
   if(!name.toLowerCase().includes(query))continue;
   const id=git.refs.get(name);
   const b=document.createElement('button');b.textContent=(name===git.name?'● ':'↗ ')+'#'+id+' '+name;
   const origen=git.origenes.get(name);
   if(aventura && origen){
     const dato=document.createElement('span');
     dato.textContent='Creada desde '+origen.desde+' · #'+origen.id;
     b.append(dato);
   }
   if(name===git.name)b.className='here';
   b.title=git.nodes[id].msg;
   b.onclick=()=>{if(name===git.name)return message('Ya estás aquí. '+git.nodes[id].msg);
     if(git.busy)return message('Antes de viajar, termina o cancela la fusión. '+guia().mensaje);
     selected='switch';show('cards');$('arg').firstChild.value=name;preview()};
   branches.append(b)
 }
 branches.scrollTop=0;
 if(!branches.childElementCount)branches.textContent='No hay líneas con ese nombre.';
}
$('filter').oninput=renderBranches;
function show(id){
 estadoGuardado();
 const canEdit=git.canMix;
 $('world').classList.toggle('dormant',aventura&&!patio&&!git.abierto);
 $('world').classList.toggle('exterior',patio);
 $('world').classList.toggle('unsealed',patio&&git.base!==null);
 $('room').setAttribute('aria-label',patio?'Patio del castillo':'Observatorio Umbral');
 $('gate').hidden=!patio;
 $('exit').hidden=patio;
 $('gate').setAttribute('aria-label',nombreAccion('entrada'));
 if(aventura){
   const {llave,placas}=acceso();
   $('gatePlate').classList.toggle('unlocked',!!llave);
   for(const [i,id] of ['amberPlate','cyanPlate'].entries())$(id).classList.toggle('unlocked',placas[i]);
 }
 for(const [i,id] of ['arcade','city'].entries()){
   $(id).hidden=patio||!libre||git.busy||!!git.work[RUTAS[i]]||(aventura&&(!git.abierto||!!git.takes[i]));
 }
 if(aventura)dibujarEcos();
 paseo.actualizar();
 if(id==='beat'&&!canEdit)return message('El compás se abre con los dos ecos en la misma rama. '+guia().mensaje);
 mostrarPlan(false);
 if(id!=='beat')pasoReto=0;
 view=id;
 tabs.forEach(b=>{
   const here=b.dataset.tab===id;
   b.setAttribute('aria-pressed',String(here));
   if(b.dataset.tab==='beat'){
     b.classList.toggle('locked',!canEdit);
     b.title=canEdit?'Editar el compás':'Reúne ambos ecos para abrir Compás';
   }
   $(b.dataset.tab).hidden=!here;
 });
 $('branch').textContent='⑂ '+git.name;
 const abierta=git.ready&&id!=='beat';
 $('world').classList.toggle('ready',abierta);
 $('exit').firstElementChild.hidden=!abierta;
 $('exit').setAttribute('aria-label',abierta?'Cruzar el portal':'Examinar la puerta');
 indicarEstado();
 message(guia().mensaje,false,git.unresolved?'conflict':'hint');
 if(id==='cards')renderCards();
 if(id==='map'){renderMap();if(!aprendiendo())message('El círculo blanco marca tu posición. Las ramas con el mismo número comparten anclaje. Elige una para ver la carta de viaje.')}
 if(id==='term'){
   $('prefix').textContent=git.name+' $';
   const sugerencias=patio?['git status','git log','git add nucleo.txt','git commit -m "Abrir el castillo"']:
     ['git status','git log','git branch','git switch -c '+defaultName(),'git add .', ...git.pending.map(f=>'git add '+f),'git add pulso.txt','git commit -m "Unir los ecos"','git merge --abort',...choices().flatMap(n=>['git switch '+n,'git merge '+n])];
   $('suggest').replaceChildren(...sugerencias.map(v=>new Option(v,v)));
   $('shell').scrollTop=$('shell').scrollHeight;
   if(acceso().panel)$('line').focus();
 }
 if(id==='beat'){
   renderBeat();
   if(!git.unresolved&&!aprendiendo())message('Esto es un ensayo. Solo al aplicar la mezcla cambiará la partitura de esta rama.');
 }
 light();
 actualizarLeccion();
}
const apiPartidas=document.querySelector('meta[name="gitverse-api"]').content;
const mensajesValidacion={
 lineal:'✓ Verificada · Historia lineal',
 avance:'✓ Verificada · Avance rápido en main',
 automatica:'✓ Verificada · Fusión automática',
 conflicto:'✓ Verificada · Conflicto resuelto',
 pendiente:'Validación pendiente. Tu desenlace sigue disponible. Puedes volver a intentarlo.',
 rechazada:'La API rechazó el recorrido. Tu partida sigue disponible en este navegador.',
 limite:'Esta partida supera los límites de validación. Conservas el desenlace local.'
};
let intento=0;
async function verificarFinal(){
 const actual=++intento;
 const panel=$('verification');
 panel.hidden=false;
 panel.dataset.estado='enviando';
 $('retry').hidden=true;
 $('result').textContent='Comprobando el recorrido…';
 const estado=piloto?await piloto.validar(partida.datos):await solicitarValidacion(apiPartidas,partida.datos);
 if(actual!==intento||panel.hidden||!$('dialog').open)return;
 panel.dataset.estado=estado;
 $('result').textContent=mensajesValidacion[estado];
 $('retry').hidden=estado!=='pendiente';
}
$('retry').onclick=verificarFinal;
function mostrarHistoria({commits,tipo,practica}){
 const graph=$('pathGraph'),scroll=$('pathScroll'),prev=$('previousCommit'),next=$('nextCommit');
 const {positions,svg,width,paso}=trazarHistoria(commits,true);
 svg.setAttribute('aria-hidden','true');
 graph.style.width=width+'px';
 graph.replaceChildren(svg);
 $('historyCount').textContent='Historia de main · '+commits.length+' commits';
 $('practiceLink').hidden=!!piloto||practica||tipo==='conflicto';
 let actual;
 function elegir(i){
   const nodo=commits[i],[x,y]=positions[nodo.id];
   if(actual!==undefined)botones[actual].setAttribute('aria-pressed','false');
   actual=i;
   botones[i].setAttribute('aria-pressed','true');
   prev.disabled=i===0;
   next.disabled=i===commits.length-1;
   $('commitName').textContent='#'+nodo.id+' · Creado en '+nodo.rama+' · '+nodo.mensaje;
   $('commitDetail').textContent=nodo.detalle;
   scroll.scrollLeft=x-scroll.clientWidth/2;
   scroll.scrollTop=y-scroll.clientHeight/2;
 }
 const botones=commits.map((nodo,i)=>{
   const [x,y]=positions[nodo.id],b=document.createElement('button'),rama=document.createElement('span');
   b.className='milestone '+nodo.color;
   b.style.left=x+'px';b.style.top=y+'px';b.style.width=Math.min(paso-24,116)+'px';
   b.textContent='#'+nodo.id+' '+nodo.nombre;
   rama.textContent=nodo.id===git.head?'main':nodo.id?nodo.rama:'Origen';
   b.append(rama);
   b.setAttribute('aria-pressed','false');
   b.onclick=()=>elegir(i);
   graph.append(b);
   return b;
 });
 prev.onclick=()=>elegir(actual-1);
 next.onclick=()=>elegir(actual+1);
 elegir(commits.length-1);
}
function cruzar(){
 if(!git.ready)return;
 sonido.tocar('final');
 const resumen=resumenDeBit(partida.datos);
 modal('Bit vuelve a casa','¡Los dos ecos sonaron juntos! '+resumen.leccion,
   piloto?'Terminar y responder':'Jugar de nuevo',piloto?piloto.terminar:reiniciar,resumen);
 if(piloto)return verificarFinal();
 if(apiPartidas&&location.protocol!=='file:'&&
    (location.origin==='https://gitverse.amplify.app'||apiPartidas==='/v1/partidas'))verificarFinal();
}
tabs.forEach(b=>b.onclick=()=>show(b.dataset.tab));
$('branch').onclick=()=>show('map');
const paseo=iniciarPaseo({
 exterior:()=>patio,placas:()=>aventura?git.takes:[true,true],
 accion:nombreAccion,interactuar,pausado:hayDialogo,consultar:consultarFantasma,
 alPisar:id=>sonido.tocar('pulso',id==='amber'?1:2),
 alCambiarZona:lugar=>{
   if(aventura){
     if(acceso().panel)mostrarPlan(false);
     else actualizarAcceso();
     actualizarLeccion();
     return;
   }
   if(fase==='placa'&&(lugar==='amber'||lugar==='cyan'))guardarFase('volver');
   else if(fase==='volver'&&lugar==='center')guardarFase('git');
   else return;
   if(fase==='git')mostrarPlan(false);
   message((fase==='git'?'¡Se apagó! ':'')+guia().mensaje);
   actualizarLeccion();
 }
});
document.addEventListener('keydown',e=>{
 if(hayDialogo()||!acceso().panel||e.metaKey||e.ctrlKey||e.altKey)return;
 if(e.key==='Enter'&&e.repeat){e.preventDefault();return}
 if(e.key==='Escape'){show('cards');tabs[0].focus();return}
 if(e.key==='Enter'&&$('plan').hidden&&view==='cards'&&!e.isComposing&&
   (e.target===document.body||e.target.matches('#arg input'))){
   e.preventDefault();
   $('fire').click();
   return;
 }
 if(e.target.matches('input,select,textarea'))return;
 if(e.key.length!==1)return;
 const index='ctmp'.indexOf(e.key.toLowerCase());
 if(index>=0){e.preventDefault();paseo.parar();show(tabs[index].dataset.tab)}
});
$('shell').textContent='Umbral · Terminal de práctica\nEscribe git status o lleva una carta a la terminal.\n';
if(aventura||partida.datos.acciones.length)selected=suggest();
show(partida.ensayo||(git.busy&&!git.applied&&git.canMix)?'beat':'cards');
if(aprendiendo()&&guia().lugar)mostrarPlan(true);
if(fase==='inicio')presentacion();
else if(aventura&&!patio&&git.head===git.base&&git.refs.size===1&&git.nodes.length===2){
 // También se puede recargar después de confirmar la llave y antes de cruzar.
 relato.visitar('umbral');
}
function comprobarGuardado(){
 try{
   if(!partida.vigente()){
     partida.aviso='La partida cambió en otra pestaña. Recarga para ver los cambios.';
     estadoGuardado();
   }
 }catch{ /* Los errores de almacenamiento se indican al leer o guardar. */ }
}
window.addEventListener('storage',comprobarGuardado);
window.addEventListener('pageshow',e=>{if(e.persisted)comprobarGuardado()});
