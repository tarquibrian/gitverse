'use strict';

// Las pistas solo leen el repositorio. Cada sugerencia puede abrir una vista,
// pero el jugador decide qué ejecutar y en qué orden.
function guiaDeBit(git, rutas, alternativas = [...git.refs.keys()]) {
  const pista = (meta, mensaje, detalle, carta) => ({meta, mensaje, detalle, carta});
  const archivos = git.nodes[git.head].files;
  if (git.ready) return pista('Vuelve a casa',
    '¡Las dos placas se encendieron juntas! Cruza el portal del centro para volver a casa.',
    'Tu mezcla ya está confirmada en main. En el mapa puedes repasar cómo llegaron los dos ecos hasta aquí.', 'map');
  if (git.busy && !git.canMix) return pista('Falta una grabación',
    'Nos falta un eco para mezclar. Cancela la fusión y reúne los dos recorridos.',
    'Al cancelar se recupera la versión anterior de tu rama. Cada anclaje permanece en su línea.', 'abort');
  if (git.unresolved && !git.applied) return pista('Sincroniza las placas',
    'Las dos ramas cambiaron pulso.txt. Elige la misma columna para Ámbar y Cian y aplica la mezcla.',
    'La fusión se detuvo porque cada rama propone un compás distinto. Conserva las dos rutas y ajusta sus tiempos. Al aplicar la mezcla aún tendrás que prepararla y anclarla.', 'beat');
  if (git.unresolved) return pista('Prepara la mezcla',
    'Ya editaste pulso.txt. Usa Preparar para marcar el conflicto como resuelto.',
    'Aplicar cambia el archivo en tu zona de trabajo. Con git add pulso.txt eliges la versión que entrará en el anclaje de fusión.', 'add');
  if (git.pending.length) return pista('Prepara los cambios',
    git.staged.length ? 'Quedan cambios fuera del próximo anclaje. Puedes prepararlos o anclar solo lo que ya elegiste.' :
      'Elige Preparar para decidir qué cambios entrarán en tu próximo anclaje.',
    'Cambios locales · ' + git.pending.join(', ') + '\n\nPreparar copia la versión actual al índice. Si vuelves a editarla, tendrás que prepararla otra vez.', 'add');
  if (git.staged.length || git.busy) return pista('Crea un anclaje',
    git.busy ? 'La mezcla está preparada. Usa Anclar para terminar la fusión de las dos historias.' :
      'Ya elegiste los cambios. Usa Anclar y escribe un mensaje para recordarlos.',
    'Un commit registra lo que preparaste en la rama activa.' +
      (git.busy ? ' Este tendrá dos anclajes de origen, uno por cada historia.' : ' Las demás ramas se quedan en el mismo lugar.'), 'commit');
  if (git.canMix && !git.together) return pista('Ajusta el compás',
    'Los dos ecos están aquí, pero llegan en tiempos distintos. Abre Compás para sincronizarlos.',
    'Elige el mismo tiempo para las dos voces. Aplica el cambio, prepáralo y crea un anclaje. Puedes corregir el ritmo sin repetir la fusión.', 'beat');
  if (git.together) return pista('Regresa a main',
    '¡Suena el dueto! Viaja a main y usa Reunir ecos para llevar allí esta versión.',
    'La puerta responde a la historia de main. Al viajar, tu mezcla queda a salvo en ' + git.name + '. Desde main podrás integrarla con git merge ' + git.name + '.', 'switch');

  const otra = alternativas.find(nombre => nombre !== git.name &&
    rutas.some(f => !archivos[f] && git.nodes[git.refs.get(nombre)].files[f]));
  if (otra) return pista('Reúne los ecos',
    'En ' + otra + ' hay un eco que nos falta. Usa Reunir ecos para traerlo a ' + git.name + '.',
    'Git incorpora los cambios en la rama donde estás. Elige la rama que aporta el eco y revisa la dirección antes de ejecutar la carta.', 'merge');
  const [ambar,cian] = rutas.map(f => !!archivos[f]);
  if (ambar || cian) return pista('Busca la otra voz',
    'Ya tenemos el eco ' + (ambar ? 'ámbar' : 'cian') + '. Entra en ' + (ambar ? 'Altacielo' : 'Rebobina') + ' para encontrar al otro.',
    'Puedes grabar ambos ecos aquí. Para explorar dos historias independientes, viaja a una rama que todavía parta de Silencio, si conservaste una.', 'map');
  return pista('Descubre los ecos',
    'Ayúdame a abrir la puerta. Entra en Rebobina o Altacielo y trae el primer eco.',
    'Puedes empezar por cualquiera de los dos arcos. Para ensayar en paralelo, crea dos ramas desde Silencio antes del primer anclaje. Marca «Viajar al crear» para entrar en una de ellas.', 'branch');
}

if (typeof module !== 'undefined') module.exports = guiaDeBit;
