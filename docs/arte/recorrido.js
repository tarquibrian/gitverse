'use strict';

// Las posiciones son índices de los botones, de izquierda a derecha y de arriba abajo.
const simbolos = ['Estrella', 'Luna', 'Nota', 'Rayo'];
const cinta = [0, 2, 3, 1, 0];
const placas = [[670,454],[1004,454],[660,633],[1014,633]];
const losetas = [343,471,611].flatMap((y,r)=>
  Array.from({length:5},(_,c)=>[836+(c-2)*[172,184,197][r],y]));

class Recorrido {
  constructor(arcade){
    this.arcade=arcade;
    this.destinos=arcade?placas:losetas;
    this.total=arcade?cinta.length:losetas.length;
    this.pasos=[];
  }
  get completo(){return this.pasos.length===this.total}
  get ultimo(){return this.pasos.at(-1)}
  get posicion(){return this.destinos[this.ultimo]??[836,855]}

  // Una pulsación recorre una arista. La primera sube desde el portal.
  direccion(dx,dy){
    if(this.ultimo===undefined)return dy===-1?(this.arcade?0:12):null;
    const ancho=this.arcade?2:5;
    const x=this.ultimo%ancho+dx,y=Math.floor(this.ultimo/ancho)+dy;
    return x<0||x>=ancho||y<0||y>=this.destinos.length/ancho?null:y*ancho+x;
  }
  error(i){
    if(this.completo)return 'El recorrido ya está completo.';
    if(!Number.isInteger(i)||!this.destinos[i])return this.pasos.length?
      'Ahí termina el tablero. Prueba otra dirección.':'Pulsa ↑ o W para entrar desde el portal.';
    if(this.arcade)return cinta[this.pasos.length]===i?'':'Esa nota no encaja. Conservas los aciertos.';
    if(!this.pasos.length)return i===12?'':'Empieza en el rombo verde del centro inferior.';
    if(this.pasos.includes(i))return 'Ya pisaste esa loseta. Usa Deshacer para retroceder.';
    const dx=Math.abs(i%5-this.ultimo%5),dy=Math.abs(Math.floor(i/5)-Math.floor(this.ultimo/5));
    if(dx+dy!==1)return 'Salta a una loseta vecina, sin diagonales.';
    if(i===2&&this.pasos.length!==14)return 'Reserva la loseta bajo el cristal para el paso 15.';
    return '';
  }
  get bloqueado(){
    return !this.arcade&&!this.completo&&this.destinos.every((_,i)=>this.error(i));
  }
  pisar(i){
    if(this.error(i))return false;
    this.pasos.push(i);
    return true;
  }
  grabacion(){return this.completo?[...this.pasos]:null}
}

if(typeof module!=='undefined')module.exports={Recorrido,cinta};
