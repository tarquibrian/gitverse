'use strict';

// La lista blanca se aplica también al leer una partida que alguien haya editado.
function paraVerificar({version, modo, id, acciones}) {
  if (version !== 1 || !['libre','practica','aventura'].includes(modo) ||
      typeof id !== 'string' || !/^[0-9a-f]{32}$/.test(id) ||
      !Array.isArray(acciones) || acciones.length > 512) throw Error('Partida fuera de límites');
  const ramas = new Map();
  function etiqueta(nombre) {
    if (nombre === 'main' || nombre === 'HEAD' || (modo === 'practica' && nombre === 'feat/cian')) return nombre;
    if (!ramas.has(nombre)) ramas.set(nombre, 'r' + (ramas.size + 1));
    return ramas.get(nombre);
  }
  function origen(ref) {
    const [,rama,padres] = /^([^~]+)(~\d+)?$/.exec(ref) || [];
    if (!rama) throw Error('Origen inválido');
    return etiqueta(rama) + (padres || '');
  }
  function comando(cmd) {
    if (typeof cmd !== 'string') throw Error('Comando inválido');
    if (cmd.startsWith('git commit -m ')) return 'git commit -m "Eco"';
    if (cmd === 'git merge --abort' || cmd === 'git add .') return cmd;
    if (cmd.startsWith('git add ')) {
      const archivos = [...new Set(cmd.slice(8).trim().split(/\s+/))];
      if (archivos.every(f => ['ambar.ruta','cian.ruta','pulso.txt'].includes(f) || (modo === 'aventura' && f === 'nucleo.txt'))) return 'git add ' + archivos.join(' ');
    }
    const crear = cmd.match(/^git\s+(branch|switch\s+-c)\s+(\S+)(?:\s+(\S+))?$/);
    if (crear) return 'git ' + (crear[1] === 'branch' ? 'branch ' : 'switch -c ') +
      etiqueta(crear[2]) + (crear[3] ? ' ' + origen(crear[3]) : '');
    const viajar = cmd.match(/^git\s+(switch|merge)\s+(\S+)$/);
    if (viajar) return 'git ' + viajar[1] + ' ' + etiqueta(viajar[2]);
    throw Error('Comando inválido');
  }
  const copia = acciones.map(accion => {
    if (!Array.isArray(accion)) throw Error('Acción inválida');
    const [tipo,valor,pasos] = accion;
    if (tipo === 'git' && accion.length === 2) return ['git', comando(valor)];
    if (modo === 'aventura' && tipo === 'nucleo' && accion.length === 1) return ['nucleo'];
    if (modo === 'aventura' && tipo === 'colocar' && accion.length === 2 &&
        (valor === 0 || valor === 1)) return ['colocar',valor];
    if (tipo === (modo === 'aventura' ? 'toma' : 'eco') && accion.length === 3 && (valor === 0 || valor === 1) &&
        Array.isArray(pasos) && pasos.length === (valor ? 15 : 5) && pasos.every(Number.isInteger)) {
      return [tipo, valor, [...pasos]];
    }
    if (tipo === 'compas' && accion.length === 2 && Array.isArray(valor) &&
        valor.length === 2 && valor.every(Number.isInteger)) return ['compas', [...valor]];
    throw Error('Acción inválida');
  });
  return {version, modo, id, acciones: copia};
}

async function solicitarValidacion(url, datos, enviar = fetch) {
  let partida;
  try {
    partida = paraVerificar(datos);
  } catch {
    return 'limite';
  }
  const controlador = new AbortController();
  const temporizador = setTimeout(() => controlador.abort(), 6000);
  try {
    const respuesta = await enviar(url, {
      method: 'POST', headers: {'Content-Type':'application/json'},
      credentials: 'omit', referrerPolicy: 'no-referrer', redirect: 'error',
      body: JSON.stringify(partida), signal: controlador.signal
    });
    if ([400,413,422].includes(respuesta.status)) return 'rechazada';
    if (respuesta.status !== 200) return 'pendiente';
    const resultado = await respuesta.json();
    if (resultado.valida === true && resultado.id === partida.id &&
        ['lineal','avance','automatica','conflicto'].includes(resultado.integracion) &&
        Array.isArray(resultado.conceptos)) return resultado.integracion;
    return 'pendiente';
  } catch {
    return 'pendiente';
  } finally {
    clearTimeout(temporizador);
  }
}

if (typeof module !== 'undefined') module.exports = {paraVerificar, solicitarValidacion};
