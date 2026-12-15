'use strict';

// Lados en sentido horario. La estrella alimenta la pieza central desde abajo.
const ladosNucleo=['arriba','derecha','abajo','izquierda'];
const piezasNucleo=[[0,1],[1,2,3],[3,0]];

class Circuito {
  constructor(){
    this.giros=[3,2,2];
  }
  girar(i){
    if(Number.isInteger(i)&&i>=0&&i<3)this.giros[i]++;
  }
  estado(){
    const lados=piezasNucleo.map((pieza,i)=>pieza.map(lado=>(lado+this.giros[i])%4));
    const fuente=lados[1].includes(2);
    const cables=[fuente&&lados[1].includes(3),fuente&&lados[1].includes(1)];
    const activas=[cables[0]&&lados[0].includes(1),fuente,cables[1]&&lados[2].includes(3)];
    const ambar=activas[0]&&lados[0].includes(0);
    const cian=activas[2]&&lados[2].includes(0);
    return {lados,cables,activas,ambar,cian,listo:ambar&&cian};
  }
  pista(){
    const {cables,ambar,cian}=this.estado();
    if(!cables.every(Boolean))return 'Gira la pieza 2 hasta que la T conecte la estrella con ambos lados.';
    if(!ambar)return 'Gira la pieza 1 hasta unir la derecha con la parte de arriba.';
    if(!cian)return 'Gira la pieza 3 hasta unir la izquierda con la parte de arriba.';
    return 'Las dos rutas reciben energía de la misma estrella.';
  }
}

function iniciarNucleo({sonido,encender}){
  const dialogo=document.getElementById('core');
  const piezas=[...dialogo.querySelectorAll('.rotor')];
  const cables=dialogo.querySelectorAll('.wire');
  const salidas=dialogo.querySelectorAll('.socket');
  const cuenta=document.getElementById('coreCount'),texto=document.getElementById('coreStatus');
  const aplicar=document.getElementById('coreApply'),pista=document.getElementById('coreHint');
  let circuito,practica;

  function dibujar(){
    const {lados,cables:conectados,activas,ambar,cian,listo}=circuito.estado();
    piezas.forEach((boton,i)=>{
      boton.querySelector('svg').style.rotate=circuito.giros[i]*90+'deg';
      boton.classList.toggle('powered',activas[i]);
      boton.setAttribute('aria-label','Girar pieza '+(i+1)+'. Conecta '+lados[i].map(l=>ladosNucleo[l]).join(', ')+
        (activas[i]?'. Con energía.':'. Sin energía.'));
    });
    cables.forEach((c,i)=>c.classList.toggle('powered',conectados[i]));
    salidas.forEach((s,i)=>s.classList.toggle('powered',i?cian:ambar));
    cuenta.textContent=(Number(ambar)+Number(cian))+'/2';
    texto.textContent=listo?(practica?'¡Lo lograste! Tu partida sigue intacta.':'¡Ambas rutas listas! Enciende el núcleo para crear nucleo.txt.') :
      ambar?'Rebobina recibe energía. Falta Altacielo.':cian?'Altacielo recibe energía. Falta Rebobina.':
      !activas[1]?'Conecta la estrella de abajo con la pieza central.':'Lleva la luz a las dos salidas de arriba.';
    aplicar.disabled=!listo;
    pista.disabled=listo;
  }
  function girar(i){
    const antes=circuito.estado();
    circuito.girar(i);
    dibujar();
    const actual=circuito.estado();
    if(actual.listo&&!antes.listo)sonido.tocar('puerta');
    else if(actual.ambar&&!antes.ambar||actual.cian&&!antes.cian)sonido.tocar('pulso',actual.ambar?1:2);
    else sonido.tocar('placa',i);
  }
  piezas.forEach((boton,i)=>boton.onclick=()=>girar(i));
  dialogo.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey||e.repeat||!['1','2','3'].includes(e.key))return;
    e.preventDefault();
    girar(Number(e.key)-1);
  });
  pista.onclick=()=>texto.textContent=circuito.pista();
  document.getElementById('coreClose').onclick=()=>dialogo.close();
  aplicar.onclick=()=>{
    if(!dialogo.open||!circuito.estado().listo)return;
    dialogo.close();
    if(!practica)encender();
  };
  return (ensayo=false)=>{
    practica=ensayo;
    circuito=new Circuito();
    document.getElementById('coreMode').textContent=ensayo?'Práctica · Sin guardar':'Umbral · main';
    aplicar.textContent=ensayo?'Volver al juego':'Encender núcleo';
    dibujar();
    dialogo.showModal();
  };
}

if(typeof module!=='undefined')module.exports={Circuito};
