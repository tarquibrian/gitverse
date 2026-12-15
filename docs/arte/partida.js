'use strict';

const MotorGit = typeof module === 'undefined' ? UmbralGit : require('./umbral-git.js');
const esConsulta = cmd => ['git status','git branch','git branch --list','git log'].includes(cmd);
const esCompas = notas => Array.isArray(notas) && notas.length === 2 &&
  notas.every(n => Number.isInteger(n) && n >= 1 && n <= 4);

// Tanto la recuperación local como el verificador empiezan en el mismo estado inicial.
function ejecutarAccion(git, accion) {
  if (!Array.isArray(accion)) throw Error('Acción inválida');
  const [tipo, valor, pasos] = accion;
  if (tipo === 'git' && accion.length === 2 && typeof valor === 'string' &&
      valor === valor.trim() && !esConsulta(valor)) return git.run(valor);
  if (tipo === 'nucleo' && accion.length === 1) return git.encender();
  if (tipo === 'toma' && accion.length === 3) return git.resolver(valor, pasos);
  if (tipo === 'colocar' && accion.length === 2) return git.colocar(valor);
  if (tipo === 'eco' && accion.length === 3 && git.libre && !git.aventura) return git.capture(valor, pasos);
  if (tipo === 'compas' && accion.length === 2 && esCompas(valor)) return git.apply(valor);
  throw Error('Acción inválida');
}

function reproducir(partida, observar) {
  const {version, modo, id, acciones} = partida;
  if (version !== 1 || !['libre','practica','aventura'].includes(modo) ||
      typeof id !== 'string' || !/^[0-9a-f]{32}$/.test(id) || !Array.isArray(acciones)) {
    throw Error('Partida inválida');
  }
  const git = new MotorGit({libre: modo === 'libre', aventura: modo === 'aventura'});
  for (const accion of acciones) {
    const previo = {head:git.head, total:git.nodes.length};
    ejecutarAccion(git, accion);
    observar?.(accion, git, previo);
  }
  return git;
}

function clavePartida(libre, numero = 1) {
  if (libre === 'aventura') {
    if (!Number.isSafeInteger(numero) || numero < 1) throw Error('Número de aventura inválido');
    // El primer espacio conserva los guardados anteriores al selector.
    return numero === 1 ? 'gitverse:aventura' : 'gitverse:aventura:' + numero;
  }
  return libre ? 'gitverse:libre' : 'gitverse:practica';
}

function siguienteAventura(local) {
  let numero = 1;
  while (local.getItem(clavePartida('aventura', numero)) !== null) numero++;
  return numero;
}

function aventurasGuardadas(local) {
  const partidas = [];
  for (let i = 0; i < local.length; i++) {
    const coincidencia = /^gitverse:aventura(?::([1-9]\d*))?$/.exec(local.key(i));
    if (!coincidencia) continue;
    const numero = Number(coincidencia[1] || 1);
    if (!Number.isSafeInteger(numero) || coincidencia[1] === '1') continue;
    const partida = new Partida('aventura', () => local, numero);
    if (partida.aviso || !partida.anterior) continue;
    const {git} = partida;
    const etapa = git.ready ? 'Puerta final' : git.busy ? 'Fusión en curso' :
      git.base === null ? 'Patio del castillo' : 'Umbral';
    partidas.push({numero, etapa, rama:git.name, commit:git.head, fecha:partida.fecha});
  }
  return partidas.sort((a,b) => b.fecha - a.fecha || b.numero - a.numero);
}

class Partida {
  constructor(libre, almacenamiento = () => localStorage, numero = 1) {
    const modo = libre === 'aventura' ? 'aventura' : libre ? 'libre' : 'practica';
    this.clave = clavePartida(libre, numero);
    this.fecha = 0;
    this.datos = {version: 1, modo, id: Array.from(crypto.getRandomValues(new Uint8Array(16)),
      n => n.toString(16).padStart(2,'0')).join(''), acciones: []};
    this.git = new MotorGit({libre: modo === 'libre', aventura: modo === 'aventura'});
    this.salidas = new Map();
    this.ensayo = null;
    this.aviso = '';
    try {
      this.local = almacenamiento();
      this.anterior = this.local.getItem(this.clave);
    } catch {
      this.aviso = 'Sin guardado. El navegador bloqueó el almacenamiento.';
      return;
    }
    if (this.anterior === null) return;
    try {
      const {datos, ensayo, salidas, fecha} = JSON.parse(this.anterior);
      if (datos.modo !== modo) throw Error();
      const git = reproducir(datos);
      if (ensayo !== null && (!git.canMix || !esCompas(ensayo))) throw Error();
      this.git = git;
      this.datos = datos;
      this.fecha = Number.isFinite(fecha) ? fecha : 0;
      this.ensayo = ensayo;
      if (git.aventura && salidas && typeof salidas === 'object') {
        for (const [rama,p] of Object.entries(salidas)) {
          if (git.refs.has(rama) && Number.isFinite(p?.x) && Number.isFinite(p?.y)) {
            this.salidas.set(rama,{x:p.x,y:p.y});
          }
        }
      }
    } catch {
      this.aviso = 'No se pudo recuperar la partida. Tu próximo cambio iniciará otra.';
    }
  }

  ejecutar(accion, posicion) {
    if (accion[0] === 'git' && esConsulta(accion[1])) return this.git.run(accion[1]);
    const desde = this.git.name;
    const resultado = ejecutarAccion(this.git, accion);
    if (this.git.aventura && desde !== this.git.name && posicion) {
      this.salidas.set(desde,{x:posicion.x,y:posicion.y});
    }
    this.datos.acciones.push(accion);
    if (accion[0] !== 'git' || !this.git.canMix || this.git.clean || (this.git.busy && !this.git.applied && /^git\s+merge\s/.test(accion[1]))) {
      this.ensayo = null;
    }
    this.guardar();
    return resultado;
  }

  ensayar(notas) {
    this.ensayo = [...notas];
    this.guardar();
  }

  // Una pestaña vieja no debe sobrescribir ni reiniciar el progreso de otra.
  vigente() {
    return this.local.getItem(this.clave) === this.anterior;
  }

  guardar() {
    try {
      if (!this.vigente()) {
        this.aviso = 'Otra pestaña cambió la partida. Recarga para continuar desde allí.';
        return;
      }
      // Las coordenadas quedan fuera de datos.acciones y de la verificación.
      const salidas = this.git.aventura ? Object.fromEntries(this.salidas) : undefined;
      const fecha = Date.now();
      const texto = JSON.stringify({datos: this.datos, ensayo: this.ensayo, salidas, fecha});
      this.local.setItem(this.clave, texto);
      this.fecha = fecha;
      this.anterior = texto;
      this.aviso = '';
    } catch {
      this.aviso = 'No se pudo guardar el progreso. Puedes seguir jugando en esta pestaña.';
    }
  }

  reiniciar() {
    if (!this.local) return true;
    try {
      if (!this.vigente()) {
        this.aviso = 'La partida cambió en otra pestaña. Recarga antes de reiniciar.';
        return false;
      }
      this.local.removeItem(this.clave);
      return true;
    } catch {
      this.aviso = 'No se pudo borrar el guardado. Revisa los permisos del navegador.';
      return false;
    }
  }
}

if (typeof module !== 'undefined') module.exports = {Partida, reproducir, clavePartida, siguienteAventura, aventurasGuardadas};
