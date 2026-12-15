'use strict';
const el=id=>document.getElementById(id);
const scenes=[
 ['umbral','Umbral · El encuentro','#c5afff','Bit y los dos ecos ante la puerta en el observatorio.'],
 ['rebobina','Rebobina · El eco ámbar','#ffcb55','Sala arcade con una estrella y una luna arriba, una nota y un rayo abajo.'],
 ['altacielo','Altacielo · El eco cian','#70f4d5','Quince losetas entre las nubes. Une el centro inferior con el centro superior.']
];
const nav=[...document.querySelectorAll('nav button')];
const mission=Number(new URLSearchParams(location.search).get('mision'));
const embedded=window.parent!==window&&(mission===1||mission===2);
const origen=location.protocol==='file:'?'*':location.origin;
const sonido=controlSonido(el('sound'),embedded?(efecto,valor,eco)=>{
 window.parent.postMessage({event:'gitverse-audio',efecto,valor,eco},origen);
}:null);
const reducir=matchMedia('(prefers-reduced-motion: reduce)');
const walker=el('walker');
const rutas=[null,new Recorrido(true),new Recorrido(false)];
const direcciones={w:[0,-1],arrowup:[0,-1],s:[0,1],arrowdown:[0,1],a:[-1,0],arrowleft:[-1,0],d:[1,0],arrowright:[1,0]};
let scene=0,actual,clean=false,hint=true,frame=0,pausa=0,fallo=0,repeticion=null;
const cola=[];
const visible=()=>repeticion??actual;

if(embedded){
 document.body.classList.add('embedded');
 document.querySelector('header').hidden=true;
 document.querySelector('footer').hidden=true;
 new ResizeObserver(([entry])=>{
   window.parent.postMessage({event:'gitverse-alto',height:Math.ceil(entry.contentRect.height)},origen);
 }).observe(document.querySelector('main'));
}

function colocar([x,y]){
 walker.style.left=x/16.72+'%';
 walker.style.top=y/9.41+'%';
}
function detener(){
 cancelAnimationFrame(frame);
 clearTimeout(pausa);
 clearTimeout(fallo);
 frame=0;
 cola.length=0;
 repeticion=null;
 delete walker.dataset.walk;
 delete walker.dataset.eco;
 walker.style.removeProperty('--jump');
 el('hotspots').querySelectorAll('.destination,.miss').forEach(b=>b.classList.remove('destination','miss'));
}

function destino([x,y],w,h,name,fn){
 const b=document.createElement('button');
 b.style.cssText='left:'+x/16.72+'%;top:'+y/9.41+'%;width:'+w/16.72+'%;height:'+h/9.41+'%';
 b.setAttribute('aria-label',name);
 b.title=name;
 b.onclick=fn;
 el('hotspots').append(b);
}

function abrir(index){
 detener();
 scene=index;
 actual=rutas[index];
 const [file,title,accent,alt]=scenes[index];
 if(!embedded&&index)sonido.tocar('entrar',index-1);
 document.documentElement.style.setProperty('--accent',accent);
 nav.forEach((b,i)=>b.setAttribute('aria-current',String(i===scene)));
 el('art').src=file+'-v1.png';
 el('art').alt=alt;
 el('full').href=el('art').src;
 el('title').textContent=title;
 el('hotspots').replaceChildren();
 if(!scene){
   destino([394,212],290,278,'Entrar en Rebobina',()=>abrir(1));
   destino([1273,211],302,280,'Entrar en Altacielo',()=>abrir(2));
   for(const b of el('hotspots').children)b.className='portal';
 }else{
   actual.destinos.forEach((point,i)=>{
     const nombre=actual.arcade?simbolos[i]:'Fila '+(1+Math.floor(i/5))+' columna '+(i%5+1);
     destino(point,actual.arcade?192:150,actual.arcade?118:92,nombre,()=>solicitar(i));
   });
 }
 dibujar();
}

function dibujar(aviso=''){
 const ruta=visible(),fin=actual?.completo;
 el('hotspots').hidden=clean;
 el('effects').toggleAttribute('hidden',clean||!scene);
 el('recording').hidden=walker.hidden=clean||!scene;
 el('tape').hidden=clean||scene!==1;
 el('replay').hidden=clean||!fin;
 el('replay').textContent=repeticion?'Detener':'Repetir eco';
 el('back').hidden=clean||fin;
 el('sound').hidden=clean;
 el('redo').hidden=clean||!scene;
 el('go').hidden=clean;
 el('go').disabled=!!frame&&!repeticion;
 el('count').textContent='';
 el('back').disabled=false;
 el('message').classList.toggle('warn',!!aviso);
 if(clean){el('message').textContent=scenes[scene][3];return}
 if(!scene){
   el('message').textContent='Entra por un arco lateral para probar su puzle.';
   el('back').textContent='Ir a Rebobina';
   el('go').textContent='Ir a Altacielo';
   return;
 }
 const n=ruta.pasos.length;
 if(!frame)colocar(ruta.posicion);
 el('go').textContent=fin?(embedded?'Llevar eco a Umbral':scene===1?'Probar Altacielo':'Probar Rebobina'):'Volver a Umbral';
 el('mode').textContent=repeticion?'REPRODUCIENDO':fin?'ECO LISTO':'GRABANDO';
 el('recording').classList.toggle('done',fin);
 el('count').textContent=n+' / '+ruta.total;
 const botones=[...el('hotspots').children];
 el('trail').setAttribute('points',ruta.pasos.map(i=>ruta.destinos[i].join(',')).join(' '));
 let mensaje;
 if(ruta.arcade){
   el('back').textContent=hint?'Ocultar pista':'Ver secuencia';
   const notas=cinta.map((id,k)=>{
     const nota=document.createElement('span');
     nota.textContent=hint||k<n?['✦','☾','♪','ϟ'][id]:'·';
     nota.className=k<n?'hit':k===n?'next':'';
     return nota;
   });
   el('tape').replaceChildren(...notas);
   botones.forEach((b,i)=>b.classList.toggle('lit',ruta.completo||hint&&cinta[n]===i));
   mensaje=hint?'Toca las placas o usa las flechas. '+cinta.map((id,k)=>k===n?'['+simbolos[id]+']':simbolos[id]).join(' → ')+'.':
     'Repite la cinta de memoria. Pulsa «Ver secuencia» para recuperar la pista.';
   if(!n)mensaje+=' Con teclado, empieza con ↑ o W.';
 }else{
   el('back').textContent='Deshacer';
   el('back').disabled=!n&&!frame;
   botones.forEach((b,i)=>{
     const k=ruta.pasos.indexOf(i);
     b.textContent=k<0?'':k+1;
     b.classList.toggle('taken',k>=0);
     b.classList.toggle('last',i===ruta.ultimo);
     b.setAttribute('aria-pressed',String(k>=0));
   });
   mensaje=!n?'Toca el rombo verde o pulsa ↑ o W para empezar. Visita las 15 losetas y termina bajo el cristal.':
     ruta.bloqueado?'El camino se cerró. Usa Deshacer para probar otra ruta.':
     'Usa las flechas, WASD o toca una loseta vecina. Sin diagonales ni repeticiones. Reserva el cristal para el final.';
 }
 if(fin){
   mensaje=ruta.arcade?'Cinta completa. El eco ámbar llega en el primer tiempo.':
     'Puente completo. El eco cian llega en el tercer tiempo.';
   if(embedded)mensaje+=' Pulsa «Llevar eco a Umbral» para volver con tu grabación.';
 }
 if(repeticion)mensaje='Estás viendo tu grabación. Puedes detenerla o llevar el eco a Umbral.';
 el('message').textContent=aviso||mensaje;
}

// El punto de apoyo sigue el suelo. Solo se eleva el cuerpo durante un salto.
function mover(desde,hasta,alLlegar){
 const [x,y]=desde,dx=hasta[0]-x,dy=hasta[1]-y;
 // Desde el arco se sube por el pasillo central para no pisar la nota antes de la estrella.
 if(actual.arcade&&y>actual.destinos[2][1]&&dx!==0){
   const giro=[x,hasta[1]];
   return mover(desde,giro,()=>mover(giro,hasta,alLlegar));
 }
 const distancia=Math.hypot(dx,dy);
 const ms=actual.arcade?Math.min(480,distancia*1.15):235;
 const inicio=performance.now();
 if(!reducir.matches)walker.dataset.walk=Math.abs(dx)>Math.abs(dy)?(dx>0?'east':'west'):(dy>0?'south':'north');
 function avanzar(ahora){
   const t=reducir.matches?1:Math.min(1,Math.max(0,(ahora-inicio)/ms));
   colocar([x+t*dx,y+t*dy]);
   walker.style.setProperty('--step',Math.floor(t*distancia/47)%4*100/3+'%');
   walker.style.setProperty('--jump',(actual.arcade?0:-4*t*(1-t)*44)+'%');
   if(t<1){frame=requestAnimationFrame(avanzar);return}
   frame=0;
   delete walker.dataset.walk;
   walker.style.removeProperty('--jump');
   alLlegar();
 }
 frame=requestAnimationFrame(avanzar);
 el('go').disabled=!repeticion;
 if(!actual.arcade)el('back').disabled=false;
}

// Resolver cada tecla desde la última llegada evita saltarse casillas con entradas rápidas.
function solicitar(orden){
 if(!actual||actual.completo||clean||cola.length>=actual.total)return;
 cola.push(orden);
 siguiente();
}
function pisada(ruta,i,eco){
 ruta.pisar(i);
 sonido.tocar(ruta.arcade?'placa':'loseta',i,eco);
 if(ruta.completo)sonido.tocar('completo',Number(!ruta.arcade),eco);
}
function siguiente(){
 if(frame||!cola.length||actual.completo)return;
 const orden=cola.shift();
 const i=Array.isArray(orden)?actual.direccion(...orden):orden;
 const error=actual.error(i);
 const b=el('hotspots').children[i];
 if(error){
   sonido.tocar('error');
   cola.length=0;
   el('hotspots').querySelector('.miss')?.classList.remove('miss');
   clearTimeout(fallo);
   b?.classList.add('miss');
   fallo=setTimeout(()=>b?.classList.remove('miss'),350);
   return dibujar(error);
 }
 b.classList.add('destination');
 mover(actual.posicion,actual.destinos[i],()=>{
   b.classList.remove('destination');
   pisada(actual,i,false);
   dibujar();
   siguiente();
 });
}

function reproducir(){
 detener();
 repeticion=new Recorrido(actual.arcade);
 walker.dataset.eco=String(scene);
 dibujar();
 function proximo(){
   const i=actual.pasos[repeticion.pasos.length];
   mover(repeticion.posicion,repeticion.destinos[i],()=>{
     pisada(repeticion,i,true);
     dibujar();
     const fin=repeticion.completo;
     pausa=setTimeout(fin?()=>{detener();dibujar()}:proximo,fin?550:reducir.matches?380:135);
   });
 }
 proximo();
}

function deshacer(){
 if(!actual||actual.arcade||actual.completo)return;
 const interrumpido=!!frame;
 detener();
 if(interrumpido||!actual.pasos.length)return dibujar();
 const desde=actual.posicion;
 actual.pasos.pop();
 sonido.tocar('atras');
 mover(desde,actual.posicion,()=>{dibujar();siguiente()});
 dibujar();
}

nav.forEach((b,i)=>b.onclick=()=>abrir(i));
el('clean').onclick=()=>{
 detener();
 clean=!clean;
 el('clean').textContent=clean?'Explorar':'Solo arte';
 el('clean').setAttribute('aria-pressed',String(clean));
 dibujar();
};
el('go').onclick=()=>{
 const steps=actual?.grabacion();
 detener();
 if(embedded)window.parent.postMessage({event:'gitverse-eco',steps},origen);
 else abrir(!scene?2:steps?3-scene:0);
};
el('back').onclick=()=>{
 if(!scene)return abrir(1);
 if(!actual.arcade)return deshacer();
 hint=!hint;
 dibujar();
};
el('redo').onclick=()=>{
 rutas[scene]=new Recorrido(scene===1);
 hint=true;
 abrir(scene);
};
el('replay').onclick=()=>{
 if(repeticion){detener();dibujar()}
 else reproducir();
};
document.addEventListener('keydown',e=>{
 if(!scene||clean||e.metaKey||e.ctrlKey||e.altKey||e.isComposing)return;
 const tecla=e.key.toLowerCase();
 if(tecla==='escape'&&embedded){
   // El diálogo pertenece a Umbral. El navegador puede retener Esc en el iframe.
   e.preventDefault();
   detener();
   window.parent.postMessage({event:'gitverse-eco',steps:null},origen);
 }else if(Object.hasOwn(direcciones,tecla)){
   e.preventDefault();
   if(!e.repeat)solicitar(direcciones[tecla]);
 }else if(tecla==='backspace'&&!actual.arcade){
   e.preventDefault();
   if(!e.repeat)deshacer();
 }
});
abrir(embedded?mission:0);
