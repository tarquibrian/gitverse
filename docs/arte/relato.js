'use strict';

// Cada viñeta presenta una observación de Bit y la idea que quiere probar.
// Las dos salas se pueden visitar en cualquier orden, incluso desde main.
const relatosBit={
 patio:{
   titulo:'Patio del castillo',
   paginas:[
     'Soy Bit. ¿Oyes esa canción? Siempre me guía a casa, pero se corta justo en esta puerta…',
     '¡Dos sellos y una estrella! Si giro las piezas de la cerradura y llevo luz a los dos, podré crear la llave.'
   ]
 },
 umbral:{
   titulo:'Umbral',accion:'Explorar Umbral',
   paginas:[
     '¡Ahí está otra vez! Una nota sale de cada arco. La puerta del centro necesita las dos a la vez. ¿Cómo voy a estar en dos salas al mismo tiempo?',
     '¡Ya sé! Puedo crear dos líneas de tiempo desde el commit de la llave en main. Resolveré un puzle en cada rama y dejaré un eco en cada plataforma.'
   ]
 },
 arcade:{
   titulo:'Rebobina',accion:'Seguir la cinta',
   paginas:[
     '¡Clic, clac! La cinta se rebobina cada cinco símbolos. Espera… los dibujos del suelo son iguales a los de la cinta.',
     'Voy a pisarlos en el mismo orden. Si llevo la grabación a Umbral, aparecerá el cuadrado ámbar donde puedo dejar mi eco.'
   ]
 },
 city:{
   titulo:'Altacielo',accion:'Explorar Altacielo',
   paginas:[
     'Esa nota viene del cristal. Quince losetas… Si salto directo hacia él, ¿cómo voy a recoger las notas de las esquinas?',
     'Tengo que pasar por todas una sola vez y terminar junto al cristal. Cuando vuelva con la grabación, buscaré el rombo cian en Umbral.'
   ]
 },
 mezcla:{
   titulo:'El compás perdido',accion:'Ir al Compás',
   paginas:[
     '¡Ay! Los dos ecos quieren cantar a su manera. En cada rama escribí un ritmo distinto en la misma línea de pulso.txt. ¿Qué versión guardo?',
     '¡Puedo escribir una tercera! Compararé las dos versiones y haré que las notas caigan en el mismo tiempo. Después toca preparar y confirmar la mezcla.'
   ]
 },
 casa:{
   titulo:'Camino a casa',accion:'Volver a la sala',
   paginas:[
     '¡La canción está completa! Mis dos ecos siguen cantando juntos en main, incluso cuando me alejo.',
     'La puerta del centro se ha abierto. Esta vez puedo cruzar sin que se apague la música. ¿Vienes conmigo?'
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

function iniciarRelato(partida,conGuia,detener){
 const el=id=>document.getElementById(id);
 const dialogo=el('story'),selector=el('chapters'),avanzar=el('nextPage');
 const clave=partida.clave+':relato';
 const vistos=new Set();
 // Este marcador de lectura no forma parte de los comandos ni de la validación.
 try{
   const memoria=JSON.parse(localStorage.getItem(clave));
   if(memoria?.id===partida.datos.id)for(const nombre of memoria.vistos)vistos.add(nombre);
 }catch{ /* La sesión sigue funcionando sin almacenamiento. */ }

 function abrir(nombre,{inicio=false,repaso=false,alCerrar}={}){
   detener();
   let pagina=0;
   const cerrar=()=>{
     dialogo.close();
     alCerrar?.();
   };
   function pintar(){
     const {titulo,paginas,accion}=relatosBit[nombre];
     const ultima=pagina===paginas.length-1;
     dialogo.dataset.scene=nombre;
     dialogo.querySelector('.duet').hidden=nombre!=='mezcla'&&nombre!=='casa';
     dialogo.dataset.page=String(pagina);
     el('storyTitle').textContent=titulo;
     el('storyText').textContent=paginas[pagina];
     el('storyPower').hidden=!inicio;
     if(inicio)el('storyPower').textContent=paginas[1];
     el('pageCount').textContent=inicio?'':(pagina+1)+' / '+paginas.length;
     el('prevPage').disabled=!pagina;
     avanzar.textContent=ultima?(repaso?'Volver al juego':accion||'Continuar'):'Siguiente →';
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
       localStorage.setItem(clave,JSON.stringify({id:partida.datos.id,vistos:[...vistos]}));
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

if(typeof module!=='undefined')module.exports={relatosBit,capitulosDisponibles};
