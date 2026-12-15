'use strict';

// Notas originales en semitonos a partir de do central. Las cuatro placas
// conservan su voz en la cinta y en la repetición, igual que cada loseta.
const notasArcade=[0,4,7,12];
const notasCiudad=[7,9,12,14,16, 2,4,7,9,12, -5,-3,0,2,4];
const vocalesBit=[9,12,16,7,5];

class SonidoBit {
  constructor(entorno){
    this.entorno=entorno;
    this.voces=new Set();
    this.activo=true;
    this.contexto=null;
  }

  // Solo se llama desde un gesto del jugador. El juego funciona sin Web Audio.
  iniciar(){
    if(!this.activo)return;
    try{
      const Audio=this.entorno.AudioContext||this.entorno.webkitAudioContext;
      if(!Audio)return;
      this.contexto??=new Audio();
      if(this.contexto.state!=='running')this.contexto.resume().catch(()=>{});
    }catch{ /* Algunos navegadores restringen el audio. */ }
  }

  parar(){
    for(const voz of this.voces)voz.stop();
    this.voces.clear();
  }

  tocar(efecto,valor=0,eco=false){
    const ctx=this.contexto;
    if(!ctx||!this.activo||this.entorno.document.hidden||ctx.state==='closed')return;
    const ahora=ctx.currentTime;
    // Ataque corto y caída suave para que los saltos rápidos no produzcan clics.
    const nota=(altura,demora,largo,volumen,tipo='sine',fin=altura)=>{
      if(!Number.isFinite(altura)||this.voces.size>=32)return;
      const inicio=ahora+demora;
      const voz=ctx.createOscillator(),nivel=ctx.createGain();
      const hz=n=>261.626*2**(n/12);
      voz.type=tipo;
      voz.frequency.setValueAtTime(hz(altura),inicio);
      if(fin!==altura)voz.frequency.exponentialRampToValueAtTime(hz(fin),inicio+largo);
      nivel.gain.setValueAtTime(0,inicio);
      nivel.gain.linearRampToValueAtTime(volumen*(eco ? .65 : 1),inicio+.008);
      nivel.gain.exponentialRampToValueAtTime(.0001,inicio+largo);
      voz.connect(nivel);
      nivel.connect(ctx.destination);
      this.voces.add(voz);
      voz.onended=()=>{
        this.voces.delete(voz);
        voz.disconnect();
        nivel.disconnect();
      };
      voz.start(inicio);
      voz.stop(inicio+largo+.01);
    };
    const ambar=(n,t=0)=>{
      nota(n,t,.32,.12,'triangle');
      nota(n+12,t,.115,.025,'square');
    };
    const cristal=(n,t=0)=>{
      nota(n,t,.53,.105);
      nota(n+19,t,.26,.026);
    };
    switch(efecto){
      case 'habla': {
        // Un gorjeo por sílaba. No acumular sílabas si el navegador aún bloquea el audio.
        const tono=vocalesBit[valor];
        if(ctx.state!=='running'||!Number.isInteger(valor)||tono===undefined)break;
        nota(tono,0,.083,.046,'triangle',tono+(valor<3?3:-3));
        nota(tono+12,0,.05,.009,'sine',tono+9);
        break;
      }
      case 'golpe': nota(7,0,.15,.115,'triangle',-7); break;
      case 'placa': if(Number.isInteger(valor)&&notasArcade[valor]!==undefined)ambar(notasArcade[valor]); break;
      case 'loseta': if(Number.isInteger(valor)&&notasCiudad[valor]!==undefined)cristal(notasCiudad[valor]+12); break;
      case 'pulso':
        if(valor&1)ambar(0);
        if(valor&2)cristal(7);
        break;
      case 'entrar':
        if(valor){
          nota(-5,0,.46,.07,'sine',19);
          [7,14,19].forEach((n,i)=>cristal(n,i*.075));
        }else{
          nota(18,0,.25,.038,'square',-3);
          [12,7,0].forEach((n,i)=>ambar(n,i*.08));
        }
        break;
      case 'regresar': nota(12,0,.35,.08,'triangle',0); break;
      case 'completo': [7,12,16].forEach((n,i)=>(valor?cristal:ambar)(n,.09+i*.085)); break;
      case 'atras': nota(9,0,.16,.075,'sine',2); break;
      case 'error': nota(-2,0,.17,.09,'triangle',-9); break;
      case 'rama': nota(0,0,.27,.075,'sine',12); cristal(7,.1); break;
      case 'anclaje': ambar(-5); cristal(7,.075); break;
      case 'conflicto': ambar(0); ambar(1,.105); break;
      case 'puerta': ambar(0); cristal(7); cristal(12,.14); break;
      case 'final':
        [0,4,7,12].forEach((n,i)=>{ambar(n-12,i*.12);cristal(n,i*.12)});
        nota(19,.5,1.15,.095);
        break;
    }
  }
}

// En el juego integrado solo Umbral crea el contexto. Los puzles le envían
// los mismos eventos de sonido que usan en la galería independiente.
function controlSonido(boton,canal=null,espejo=null){
  const clave='gitverse.sonido';
  const audio=canal?null:new SonidoBit(window);
  const origen=location.protocol==='file:'?'*':location.origin;
  boton.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">'+
    '<path d="M2 9h4V7h2V5h2V3h2v18h-2v-2H8v-2H6v-2H2z"/>'+
    '<path class="ondas" d="M15 8h2v2h1v4h-1v2h-2v-2h1v-4h-1zM18 5h2v2h1v2h1v6h-1v2h-1v2h-2v-2h1v-2h1V9h-1V7h-1z"/>'+
    '<path class="silencio" d="M15 9h2v2h2V9h2v2h-2v2h2v2h-2v-2h-2v2h-2v-2h2v-2h-2z"/></svg>';
  const controles=espejo?[boton,espejo]:[boton];
  if(espejo)espejo.replaceChildren(boton.firstElementChild.cloneNode(true));
  function indicar(activo){
    for(const control of controles){
      control.setAttribute('aria-pressed',String(activo));
      control.title=(activo?'Silenciar':'Activar')+' sonido (V)';
    }
  }
  function alternar(){
    if(canal)return canal('alternar');
    audio.activo=!audio.activo;
    indicar(audio.activo);
    try{localStorage.setItem(clave,audio.activo?'1':'0')}catch{ /* Preferencia de sesión. */ }
    if(!audio.activo)return audio.parar();
    audio.iniciar();
    audio.tocar('pulso',3);
  }
  for(const control of controles){
    control.setAttribute('aria-keyshortcuts','V');
    control.onclick=alternar;
  }
  document.addEventListener('keydown',e=>{
    if(e.key.toLowerCase()!=='v'||e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.isComposing||
       e.target.matches('input,select,textarea,[contenteditable]'))return;
    e.preventDefault();
    alternar();
  });
  if(canal){
    window.addEventListener('message',e=>{
      if(e.source===parent&&e.origin===location.origin&&e.data?.event==='gitverse-volumen')indicar(e.data.activo);
    });
    canal('estado');
    return {tocar:canal};
  }
  try{audio.activo=localStorage.getItem(clave)!=='0'}catch{ /* El guardado es opcional. */ }
  indicar(audio.activo);
  for(const tipo of ['pointerdown','keydown','click']){
    document.addEventListener(tipo,()=>audio.iniciar(),{capture:true});
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)audio.parar()});
  return {
    tocar:(...args)=>audio.tocar(...args),
    recibir(mensaje,fuente){
      const {efecto,valor,eco}=mensaje;
      if(efecto==='alternar')alternar();
      if(efecto==='estado'||efecto==='alternar'){
        fuente.postMessage({event:'gitverse-volumen',activo:audio.activo},origen);
      }else if(['placa','loseta','completo','atras','error'].includes(efecto)){
        audio.tocar(efecto,valor,eco);
      }
    }
  };
}

if(typeof module!=='undefined')module.exports={SonidoBit};
