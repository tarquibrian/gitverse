'use strict';

// Coordenadas de los pies sobre el fondo de 1672 × 941. La zona transitable
// termina antes del panel incluso cuando se recorta la escena en un portátil.
const lugares = {
  arcade: {x:397, y:395, rx:128, ry:70},
  exit:   {x:836, y:390, rx:126, ry:75},
  city:   {x:1280,y:395, rx:128, ry:70},
  amber:  {x:392, y:568, rx:84,  ry:47},
  cyan:   {x:1277,y:562, rx:98,  ry:71},
  center: {x:836, y:674, rx:130, ry:80}
};

function suelo(x,y){
  y=Math.max(375,Math.min(704,y));
  // Los muebles cierran en diagonal las esquinas inferiores.
  const borde=124+Math.max(0,y-519)*.95;
  return {x:Math.max(borde,Math.min(1672-borde,x)),y};
}

function zona({x,y}){
  for(const [nombre,p] of Object.entries(lugares)){
    const dx=Math.abs(x-p.x)/p.rx,dy=Math.abs(y-p.y)/p.ry;
    const dentro=nombre==='cyan'?dx+dy<=1 :
      nombre==='center'?dx*dx+dy*dy<=1 : Math.max(dx,dy)<=1;
    if(dentro)return nombre;
  }
  return null;
}

// El eje de profundidad se ve acortado por la perspectiva de la cámara.
function avanzar(pos,dx,dy,paso){
  const distancia=Math.hypot(dx,dy/.72);
  if(!distancia)return pos;
  const factor=Math.min(1,paso/distancia);
  return suelo(pos.x+dx*factor,pos.y+dy*factor);
}

function caminar(pos,x,y,paso){
  return avanzar(pos,Math.sign(x)*paso,Math.sign(y)*paso*.72,paso);
}

function iniciarPaseo({accion,interactuar,pausado,alPisar,alCambiarZona}){
  const nodo=id=>document.getElementById(id);
  const mundo=nodo('world'),bit=nodo('bit'),punto=nodo('target');
  const reducir=matchMedia('(prefers-reduced-motion: reduce)');
  const teclas=new Set();
  const direccion={
    a:[-1,0],arrowleft:[-1,0],d:[1,0],arrowright:[1,0],
    w:[0,-1],arrowup:[0,-1],s:[0,1],arrowdown:[0,1]
  };
  let pos=suelo(lugares.center.x,lugares.center.y),destino=null,anterior=0,cuadro=0;
  let recorrido=0,huella=0,cerca=null,cartel;
  const colocar=(el,p)=>{
    el.style.left=p.x/16.72+'%';
    el.style.top=p.y/9.41+'%';
  };
  function actualizar(){
    cerca=zona(pos);
    const texto=accion(cerca);
    nodo('interaction').disabled=!texto;
    const etiqueta=texto||'Interactuar';
    if(nodo('interactionText').textContent!==etiqueta)nodo('interactionText').textContent=etiqueta;
    for(const id of ['arcade','city','exit'])nodo(id).classList.toggle('near',id===cerca);
    for(const id of ['amber','cyan']){
      nodo(id+'Plate').classList.toggle('stepped',id===cerca);
      nodo(id).classList.toggle('overlap',id===cerca);
    }
  }
  function dibujar(siguiente){
    const dx=siguiente.x-pos.x,dy=siguiente.y-pos.y;
    const tramo=Math.hypot(dx,dy/.72);
    if(!tramo)return;
    pos=siguiente;
    colocar(bit,pos);
    if(zona(pos)!==cerca){
      actualizar();
      if(cerca==='amber'||cerca==='cyan')alPisar(cerca);
      alCambiarZona(cerca);
    }
    if(reducir.matches)return;
    recorrido+=tramo;
    bit.dataset.walk=Math.abs(dx)>Math.abs(dy)?(dx>0?'east':'west'):(dy>0?'south':'north');
    bit.style.setProperty('--step',(Math.floor(recorrido/47)%4)*100/3+'%');
    if(recorrido-huella>=64){
      huella=recorrido;
      const polvo=document.createElement('i');
      polvo.className='footprint';
      colocar(polvo,pos);
      mundo.append(polvo);
      polvo.animate([{opacity:.95},{opacity:0}],{duration:510}).finished.then(()=>polvo.remove());
    }
  }
  function parar(){
    cancelAnimationFrame(cuadro);
    cuadro=0;
    destino=null;
    punto.hidden=true;
    teclas.clear();
    delete bit.dataset.walk;
  }
  function animar(ahora){
    if(pausado())return parar();
    const dt=Math.min(.05,Math.max(0,(ahora-anterior)/1000));
    anterior=ahora;
    if(destino){
      const dx=destino.x-pos.x,dy=destino.y-pos.y;
      dibujar(avanzar(pos,dx,dy,reducir.matches?Infinity:dt*950));
      if(Math.hypot(pos.x-destino.x,pos.y-destino.y)<.01){
        const abrir=destino.abrir;
        parar();
        if(abrir&&cerca===abrir)interactuar(abrir);
        return;
      }
    }else{
      let x=0,y=0;
      for(const tecla of teclas){
        x+=direccion[tecla][0];
        y+=direccion[tecla][1];
      }
      const siguiente=caminar(pos,x,y,dt*560);
      if(siguiente.x===pos.x&&siguiente.y===pos.y)delete bit.dataset.walk;
      dibujar(siguiente);
    }
    cuadro=requestAnimationFrame(animar);
  }
  function empezar(){
    if(cuadro)return;
    anterior=performance.now();
    cuadro=requestAnimationFrame(animar);
  }
  function ir(p,abrir=null){
    parar();
    destino={...suelo(p.x,p.y),abrir};
    colocar(punto,destino);
    punto.hidden=false;
    empezar();
  }
  function usar(){
    parar();
    if(cerca)interactuar(cerca);
  }
  mundo.addEventListener('click',e=>{
    if(pausado()||e.target.closest('button'))return;
    const rect=mundo.getBoundingClientRect();
    const x=(e.clientX-rect.left)*1672/rect.width,y=(e.clientY-rect.top)*941/rect.height;
    if(y>=345)ir({x,y});
  });
  for(const id of ['arcade','city','exit'])nodo(id).onclick=()=>ir(lugares[id],id);
  nodo('interaction').onclick=usar;
  document.addEventListener('keydown',e=>{
    if(e.defaultPrevented||pausado()||e.metaKey||e.altKey||e.ctrlKey||e.isComposing||
        e.target.matches('input,select,textarea,[contenteditable]'))return;
    const tecla=e.key.toLowerCase();
    if(tecla==='e'){
      e.preventDefault();
      if(!e.repeat)usar();
    }else if(Object.hasOwn(direccion,tecla)){
      e.preventDefault();
      if(e.repeat)return;
      if(destino)parar();
      teclas.add(tecla);
      // Un toque breve también debe dar un paso aunque ocurra entre dos cuadros.
      const [x,y]=direccion[tecla];
      if(teclas.size===1)dibujar(caminar(pos,x,y,16));
      empezar();
    }else if(tecla==='escape')parar();
  });
  document.addEventListener('keyup',e=>{
    if(teclas.delete(e.key.toLowerCase())&&!teclas.size)parar();
  });
  // Un viaje pendiente nunca debe abrir una época tras un comando o un diálogo.
  document.addEventListener('focusin',e=>{
    if(e.target.closest('.panel,.hud,dialog,footer'))parar();
  });
  window.addEventListener('blur',parar);
  document.addEventListener('visibilitychange',parar);

  // Solo la presentación recuerda coordenadas. El historial de Git guarda
  // acciones reproducibles aunque Bit se aleje de la placa.
  const salidas=new Map();
  function viaje(desde,hasta,mostrarHuella=false){
    if(mostrarHuella){
      salidas.set(desde,pos);
      const lugar=zona(pos);
      const unido=['amber','cyan'].includes(lugar)&&!nodo(lugar+'Name').hidden;
      const sombra=nodo('shadow'), etiqueta=nodo('shadowName');
      sombra.hidden=etiqueta.hidden=unido;
      colocar(sombra,pos);
      etiqueta.textContent='De '+desde;
      colocar(etiqueta,{x:pos.x,y:pos.y-131});
      const llegada=salidas.get(hasta);
      // Dejar a la vista la figura anterior, incluso al partir del círculo.
      pos=llegada||suelo(pos.x+(pos.x>836?-176:176),pos.y);
      colocar(bit,pos);
      actualizar();
    }
    const aviso=nodo('journey');
    aviso.textContent=desde+' → '+hasta;
    aviso.hidden=false;
    clearTimeout(cartel);
    cartel=setTimeout(()=>aviso.hidden=true,1650);
    if(!reducir.matches){
      nodo('wave').animate([{transform:'translateX(-100%)'},{transform:'translateX(100%)'}],
        {duration:580,easing:'ease-out'});
    }
  }
  function celebrar(){
    if(!reducir.matches)bit.animate([{translate:'0 0'},{translate:'0 -26%',offset:.45},{translate:'0 0'}],
      {duration:410,easing:'ease-in-out'});
  }
  colocar(bit,pos);
  actualizar();
  return {
    parar,actualizar,viaje,celebrar,
    acercar:(nombre,usar=false)=>ir(lugares[nombre],usar?nombre:null),
    get sobrePlaca(){return cerca==='amber'||cerca==='cyan'}
  };
}

if(typeof module!=='undefined')module.exports={suelo,zona,avanzar,caminar,lugares};
