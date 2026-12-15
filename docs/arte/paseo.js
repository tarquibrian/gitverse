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

const entrada={x:836,y:511,rx:128,ry:43};

function suelo(x,y,patio=false){
  y=Math.max(patio?468:375,Math.min(704,y));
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

// El patio y la sala comparten cámara, pero nunca puntos de interacción.
function zonaDeJuego(pos,patio,placas){
  if(patio)return Math.abs(pos.x-entrada.x)<=entrada.rx&&Math.abs(pos.y-entrada.y)<=entrada.ry?'entrada':null;
  const lugar=zona(pos);
  if(lugar==='amber'&&!placas[0]||lugar==='cyan'&&!placas[1])return null;
  return lugar;
}

// La posición pertenece a la aventura. El simulador y las repeticiones de
// partidas conservan las mismas reglas de Git incluso al abandonar una placa.
function accesoSuelo(git,patio,lugar){
  if(!git.aventura)return {panel:true,placas:[true,true]};
  const placas=[!!git.takes[0],!!git.takes[1]];
  const volver=git.name!=='main'&&!git.busy;
  if(patio){
    // También se puede recuperar una partida antigua que ancló la llave en otra rama.
    const llave=!!git.work['nucleo.txt']||git.nodes.length>1;
    return {panel:llave&&git.base===null&&lugar==='entrada',placas:[false,false],volver,
      llave,destino:'entrada'};
  }
  const panel=lugar==='center'||lugar==='amber'&&placas[0]||lugar==='cyan'&&placas[1];
  const destino=git.busy?'center':git.work['ambar.ruta']&&!git.work['cian.ruta']?'amber':
    git.work['cian.ruta']&&!git.work['ambar.ruta']?'cyan':'center';
  return {panel,placas,volver,destino};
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

// Las partidas anteriores a las huellas no guardaban la salida de main.
// Su figura y el punto de regreso deben usar la misma posición.
function salidaDe(salidas,rama){
  return salidas.get(rama)??(rama==='main'?lugares.center:null);
}

function llegadaA(pos,salidas,rama){
  const guardada=salidaDe(salidas,rama);
  return guardada?suelo(guardada.x,guardada.y):pos;
}

// Una partida anterior a las coordenadas sí conserva en qué rama se grabó
// cada ruta. Usa su placa solo si falta la salida de esa rama de trabajo.
function completarSalidas(salidas,git){
  for(const {rama,files} of git.nodes){
    if(rama==='main'||rama===git.name||salidas.has(rama))continue;
    if(!!files['ambar.ruta']===!!files['cian.ruta'])continue;
    const {x,y}=files['ambar.ruta']?lugares.amber:lugares.cyan;
    salidas.set(rama,{x,y});
  }
}

function agruparHuellas(salidas,activa){
  const grupos=[];
  function agregar(rama,p){
    if(rama===activa)return;
    const punto=suelo(p.x,p.y), lugar=zona(punto);
    const placa=lugar==='amber'||lugar==='cyan'?lugar:null;
    const grupo=grupos.find(g=>(placa&&g.placa===placa)||
      (!placa&&!g.placa&&Math.abs(g.x-punto.x)<115&&Math.abs(g.y-punto.y)<80));
    if(grupo)grupo.ramas.push(rama);
    else grupos.push({...punto,placa,ramas:[rama]});
  }
  if(!salidas.has('main'))agregar('main',salidaDe(salidas,'main'));
  for(const [rama,p] of salidas)agregar(rama,p);
  return grupos;
}

function iniciarPaseo({accion,interactuar,pausado,alPisar,alCambiarZona,consultar,exterior,placas}){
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
  const sombras=[];
  let porDescubrir=null,vecina=null;
  function revelar(){
    let distancia=160;
    vecina=null;
    for(const {grupo,elemento,figura} of sombras){
      // Solo se oculta la silueta recién creada, hasta el primer paso.
      elemento.hidden=grupo.ramas.length===1&&grupo.ramas[0]===porDescubrir;
      figura.classList.toggle('overlap',coincide(grupo));
      const d=Math.hypot(pos.x-grupo.x,(pos.y-grupo.y)/.72);
      if(!elemento.hidden&&d<distancia){
        distancia=d;
        vecina=grupo;
      }
    }
    for(const {grupo,etiqueta} of sombras)etiqueta.classList.toggle('nearby',grupo===vecina);
  }
  function coincide(p){
    return Math.abs(pos.x-p.x)<30&&Math.abs(pos.y-p.y)<64;
  }
  const colocar=(el,p)=>{
    el.style.left=p.x/16.72+'%';
    el.style.top=p.y/9.41+'%';
  };
  const zonaActual=()=>zonaDeJuego(pos,exterior(),placas());
  function actualizar(){
    cerca=zonaActual();
    const texto=accion(cerca);
    nodo('interaction').disabled=!texto;
    const etiqueta=texto||'Interactuar';
    if(nodo('interactionText').textContent!==etiqueta)nodo('interactionText').textContent=etiqueta;
    for(const id of ['arcade','city','exit'])nodo(id).classList.toggle('near',id===cerca);
    nodo('circleLesson').classList.toggle('stepped',cerca==='center'&&mundo.classList.contains('adventure'));
    nodo('gatePlate').classList.toggle('stepped',cerca==='entrada');
    for(const id of ['amber','cyan']){
      nodo(id+'Plate').classList.toggle('stepped',id===cerca);
      if(nodo(id).classList.contains('sprite'))nodo(id).classList.toggle('overlap',id===cerca);
    }
  }
  function dibujar(siguiente){
    if(exterior())siguiente=suelo(siguiente.x,siguiente.y,true);
    const dx=siguiente.x-pos.x,dy=siguiente.y-pos.y;
    const tramo=Math.hypot(dx,dy/.72);
    if(!tramo)return;
    pos=siguiente;
    porDescubrir=null;
    colocar(bit,pos);
    revelar();
    if(zonaActual()!==cerca){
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
    destino={...suelo(p.x,p.y,exterior()),abrir};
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
  nodo('gate').onclick=()=>ir(entrada,'entrada');
  nodo('interaction').onclick=usar;
  document.addEventListener('keydown',e=>{
    if(e.defaultPrevented||pausado()||e.metaKey||e.altKey||e.ctrlKey||e.isComposing||
        e.target.matches('input,select,textarea,[contenteditable]'))return;
    const tecla=e.key.toLowerCase();
    if(tecla==='f'&&vecina){
      e.preventDefault();
      if(!e.repeat)consultar(vecina.ramas);
    }else if(tecla==='e'){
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

  function mostrarHuellas(salidas,activa){
    const capa=nodo('shadows');
    capa.replaceChildren();
    sombras.length=0;
    for(const grupo of agruparHuellas(salidas,activa)){
      const {ramas}=grupo;
      const elemento=document.createElement('div');
      const sombra=document.createElement('div'), etiqueta=document.createElement('button');
      sombra.className='sprite shadow';
      etiqueta.className='ghost-label';
      etiqueta.textContent=ramas.length===1?'De '+ramas[0]:
        ramas.slice(0,2).join(' · ')+(ramas.length>2?' +'+(ramas.length-2):'');
      etiqueta.setAttribute('aria-label','Consultar fantasma de '+ramas.join(', '));
      etiqueta.title='Consultar el último commit. También puedes acercarte y pulsar F.';
      etiqueta.onclick=()=>consultar(ramas);
      colocar(sombra,grupo);
      colocar(etiqueta,{x:grupo.x,y:grupo.y-131});
      elemento.append(sombra,etiqueta);
      capa.append(elemento);
      sombras.push({grupo,elemento,etiqueta,figura:sombra});
    }
    revelar();
  }
  function viaje(desde,hasta,salidas,creacion){
    if(salidas){
      porDescubrir=salidaDe(salidas,hasta)?null:desde;
      pos=llegadaA(pos,salidas,hasta);
      colocar(bit,pos);
      actualizar();
      revelar();
    }
    const aviso=nodo('journey');
    aviso.textContent=creacion?creacion.desde+' · #'+creacion.id+' → '+hasta:desde+' → '+hasta;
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
    parar,actualizar,viaje,celebrar,mostrarHuellas,
    entrar(){
      parar();
      pos=suelo(lugares.center.x,lugares.center.y);
      colocar(bit,pos);
      actualizar();
    },
    get zona(){return cerca},
    get posicion(){return {x:pos.x,y:pos.y}},
    acercar:(nombre,usar=false)=>ir(nombre==='entrada'?entrada:lugares[nombre],usar?nombre:null),
    get sobrePlaca(){return cerca==='amber'||cerca==='cyan'}
  };
}

if(typeof module!=='undefined')module.exports={suelo,zona,avanzar,caminar,lugares,llegadaA,agruparHuellas,completarSalidas,zonaDeJuego,accesoSuelo};
