'use strict';

// Cada viñeta presenta una observación de Bit y la idea que quiere probar.
// Las dos salas se pueden visitar en cualquier orden, incluso desde main.
const relatosBit={
 patio:{
   titulo:'Patio del castillo',
   paginas:[
     'Soy Bit. ¿Oyes esa *canción*? Me guía a casa… ¡y viene del castillo!',
     'La puerta está cerrada. Si giro las piezas y llevo luz a los *dos sellos*, tendré la *llave*.'
   ]
 },
 umbral:{
   titulo:'Umbral',accion:'Explorar Umbral',
   paginas:[
     '¡Una nota en cada arco! La puerta central necesita las dos *a la vez*. ¿Cómo voy a estar en dos salas al mismo tiempo?',
     '¡Ya sé! Puedo crear *dos líneas de tiempo* desde el commit de la *llave* en *main*. Resolveré un puzle en cada rama y dejaré un eco en cada plataforma.'
   ]
 },
 arcade:{
   titulo:'Rebobina',accion:'Seguir la cinta',
   paginas:[
     '¡Clic, clac! La cinta se rebobina cada *cinco símbolos*. Espera… los dibujos del suelo son iguales a los de la cinta.',
     'Voy a pisarlos en el mismo orden. Si llevo la grabación a Umbral, aparecerá el *cuadrado ámbar* donde puedo dejar mi eco.'
   ]
 },
 city:{
   titulo:'Altacielo',accion:'Explorar Altacielo',
   paginas:[
     'Esa nota viene del cristal. Quince losetas… Si salto directo hacia él, ¿cómo voy a recoger las notas de las esquinas?',
     'Tengo que pasar por todas *una sola vez* y terminar junto al cristal. Cuando vuelva con la grabación, buscaré el *rombo cian* en Umbral.'
   ]
 },
 mezcla:{
   titulo:'El compás perdido',accion:'Ir al Compás',
   paginas:[
     '¡Ay! Los dos ecos quieren cantar a su manera. En cada rama escribí un ritmo distinto en la misma línea de *pulso.txt*. ¿Qué versión guardo?',
     '¡Puedo escribir *una tercera*! Compararé *las dos versiones* y haré que las notas caigan en el mismo tiempo. Después toca preparar y confirmar la mezcla.'
   ]
 },
 casa:{
   titulo:'Camino a casa',accion:'Volver a la sala',
   paginas:[
     '¡La *canción* está completa! Mis dos ecos siguen cantando juntos en *main*, incluso cuando me alejo.',
     'La *puerta del centro* se ha abierto. Esta vez puedo cruzar sin que se apague la música. ¿Vienes conmigo?'
   ]
 }
};

function capitulosDisponibles(git,vistos){
 const disponibles=new Set(['patio',...vistos]);
 if(git.base!==null)disponibles.add('umbral');
 if(git.takes[0])disponibles.add('arcade');
 if(git.takes[1])disponibles.add('city');
 if(git.busy||git.nodes.some(n=>n.resolved))disponibles.add('mezcla');
 if(git.ready)disponibles.add('casa');
 return Object.keys(relatosBit).filter(id=>disponibles.has(id));
}

function escribirDialogo(destino, texto){
 // Los asteriscos señalan pistas. El relato siempre se inserta como texto.
 const fragmentos=texto.split('*');
 destino.replaceChildren(...fragmentos.map((parte,i)=>{
   if(i%2===0)return parte;
   const marca=document.createElement('strong');
   marca.textContent=parte;
   return marca;
 }));
}

// Un mismo reloj guía la lectura, la boca y las notas. Los silencios separan las frases.
function ritmoDialogo(texto){
 let pausa=0;
 return Array.from(texto,letra=>{
   const vocal='aeiou'.indexOf(letra.toLowerCase().normalize('NFD')[0]);
   let espera=24;
   if(letra==='…')espera=300;
   else if(/[.?!]/.test(letra))espera=205;
   else if(/[,;:]/.test(letra))espera=107;
   else if(/\s/.test(letra))espera=14;
   const cantar=vocal>=0&&pausa<=0;
   if(cantar)pausa=118;
   pausa-=espera;
   return {espera,vocal:cantar?vocal:null};
 });
}

function iniciarDialogos(sonido){
 const dialogo=document.getElementById('story'),texto=document.getElementById('lines');
 const accion=document.getElementById('readLine'),siguiente=document.getElementById('nextPage');
 const navegacion=document.getElementById('pageButtons'),lectura=document.getElementById('storySpeech');
 const reducido=matchMedia('(prefers-reduced-motion: reduce)');
 let reloj=null,letras=[],pasos=[],etiqueta='';

 // Los lectores de pantalla reciben la página entera una vez. La copia visual
 // mantiene la distribución de los párrafos y sus pistas al cambiar la opacidad.
 function preparar(){
   const parrafos=[...texto.querySelectorAll('p:not([hidden])')];
   lectura.textContent=parrafos.map(p=>p.textContent).join(' ');
   for(const p of parrafos){
     if(p.querySelector('span'))continue;
     const recorrido=document.createTreeWalker(p,NodeFilter.SHOW_TEXT);
     const nodos=[];
     while(recorrido.nextNode())nodos.push(recorrido.currentNode);
     for(const nodo of nodos){
       const grupo=Array.from(nodo.data,caracter=>{
         const tramo=document.createElement('span');
         tramo.textContent=caracter;
         return tramo;
       });
       nodo.replaceWith(...grupo);
     }
   }
   letras=texto.querySelectorAll('p:not([hidden]) span');
   pasos=ritmoDialogo(parrafos.map(p=>p.textContent).join(''));
 }
 function completar(){
   if(reloj===null)return false;
   clearTimeout(reloj);
   reloj=null;
   delete dialogo.dataset.hablando;
   delete dialogo.dataset.boca;
   siguiente.textContent=etiqueta;
   accion.textContent='Repetir';
   accion.hidden=reducido.matches;
   return true;
 }
 function reproducir(){
   accion.hidden=reducido.matches||!letras.length;
   accion.textContent='Repetir';
   if(accion.hidden||document.hidden)return;
   etiqueta=siguiente.textContent;
   accion.hidden=!navegacion.hidden;
   accion.textContent='Ver texto';
   if(accion.hidden)siguiente.textContent='Ver texto';
   for(const letra of letras)letra.classList.remove('leida');
   dialogo.dataset.hablando='';
   let i=0,boca=0;
   function avanzar(){
     if(!dialogo.open||i===letras.length){completar();return}
     letras[i].classList.add('leida');
     const {espera,vocal}=pasos[i++];
     if(vocal!==null){
       sonido.tocar('habla',vocal);
       dialogo.dataset.boca=vocal===1||vocal===2?'sonrisa':'abierta';
       boca=68;
     }
     if(boca<=0||espera>100)delete dialogo.dataset.boca;
     boca-=espera;
     reloj=setTimeout(avanzar,espera);
   }
   reloj=setTimeout(avanzar,0);
 }
 accion.onclick=()=>{
   if(completar())return;
   if(!navegacion.hidden)siguiente.focus({preventScroll:true});
   reproducir();
 };
 texto.onclick=()=>{
   if(completar())(navegacion.hidden?document.getElementById('learn'):siguiente).focus({preventScroll:true});
 };
 dialogo.addEventListener('keydown',e=>{
   if(e.isComposing||e.ctrlKey||e.altKey||e.metaKey||!['Enter',' '].includes(e.key))return;
   if(e.target.matches('select,#storySound,#skip,#skipPages,#prevPage'))return;
   if(e.repeat||completar())e.preventDefault();
 });
 dialogo.addEventListener('close',()=>{if(!dialogo.open)completar()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)completar()});
 reducido.addEventListener('change',()=>{
   if(reducido.matches)completar();
   accion.hidden=reducido.matches;
 });
 return {
   completar,
   mostrar(){
     preparar();
     reproducir();
   }
 };
}

function iniciarRelato(partida,conGuia,detener,voz){
 const el=id=>document.getElementById(id);
 const dialogo=el('story'),selector=el('chapters'),avanzar=el('nextPage');
 const clave=partida.clave+':relato';
 const vistos=new Set();
 // Este marcador de lectura no forma parte de los comandos ni de la validación.
 try{
   const memoria=JSON.parse(partida.local.getItem(clave));
   if(memoria?.id===partida.datos.id)for(const nombre of memoria.vistos)vistos.add(nombre);
 }catch{ /* La sesión sigue funcionando sin almacenamiento. */ }

 function abrir(nombre,{inicio=false,repaso=false,alCerrar}={}){
   detener();
   let pagina=0;
   const cerrar=()=>{
     voz.completar();
     dialogo.close();
     alCerrar?.();
   };
   function pintar(){
     voz.completar();
     const {titulo,paginas,accion}=relatosBit[nombre];
     const ultima=pagina===paginas.length-1;
     dialogo.dataset.scene=nombre;
     dialogo.querySelector('.duet').hidden=nombre!=='mezcla'&&nombre!=='casa';
     dialogo.dataset.page=String(pagina);
     el('storyTitle').textContent=titulo;
     escribirDialogo(el('storyText'),paginas[pagina]);
     el('storyPower').hidden=!inicio;
     if(inicio)escribirDialogo(el('storyPower'),paginas[1]);
     else el('storyPower').replaceChildren();
     el('pageCount').textContent=inicio?'':(pagina+1)+' / '+paginas.length;
     el('prevPage').disabled=!pagina;
     avanzar.textContent=ultima?(repaso?'Volver al juego':accion||'Continuar'):'Siguiente →';
     voz.mostrar();
   }
   selector.hidden=!repaso;
   if(repaso){
     const capitulos=capitulosDisponibles(partida.git,vistos);
     selector.replaceChildren(...capitulos.map(id=>new Option(relatosBit[id].titulo,id)));
     selector.value=nombre;
     selector.onchange=()=>{nombre=selector.value;pagina=0;pintar()};
   }
   el('storyModes').hidden=el('storyNote').hidden=!inicio;
   el('pageButtons').hidden=el('skipPages').hidden=inicio;
   el('skipPages').textContent=repaso?'Cerrar':'Saltar';
   el('skipPages').onclick=cerrar;
   el('prevPage').onclick=()=>{pagina--;pintar();avanzar.focus()};
   avanzar.onclick=()=>{
     if(voz.completar())return;
     if(pagina+1===relatosBit[nombre].paginas.length)return cerrar();
     pagina++;
     pintar();
   };
   dialogo.oncancel=e=>{e.preventDefault();cerrar()};
   pintar();
   dialogo.showModal();
   (inicio?el('learn'):avanzar).focus({preventScroll:true});
   dialogo.scrollTop=0;
 }
 return {
   inicio:alCerrar=>abrir('patio',{inicio:true,alCerrar}),
   visitar(nombre,alCerrar){
     if(vistos.has(nombre))return alCerrar?.();
     vistos.add(nombre);
     try{
       partida.local.setItem(clave,JSON.stringify({id:partida.datos.id,vistos:[...vistos]}));
     }catch{ /* Solo se recuerda durante esta sesión. */ }
     if(!conGuia())return alCerrar?.();
     abrir(nombre,{alCerrar});
   },
   releer(){
     const git=partida.git;
     const actual=git.ready?'casa':git.busy?'mezcla':git.base===null?'patio':'umbral';
     abrir(actual,{repaso:true});
   }
 };
}

if(typeof module!=='undefined')module.exports={relatosBit,capitulosDisponibles,ritmoDialogo};
