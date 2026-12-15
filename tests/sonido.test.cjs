const test = require('node:test');
const assert = require('node:assert/strict');
const { SonidoBit } = require('../docs/arte/sonido.js');
const { ritmoDialogo, relatosBit } = require('../docs/arte/relato.js');

// Registramos los eventos del reloj de Web Audio sin abrir altavoces en Node.
function instrumento() {
  const voces = [];
  class Contexto {
    currentTime = 10;
    state = 'running';
    createGain() {
      const voz = voces.at(-1);
      return {
        gain: {
          setValueAtTime: v => assert.equal(v, 0),
          linearRampToValueAtTime: v => voz.nivel = v,
          exponentialRampToValueAtTime: v => assert.ok(v > 0 && v < voz.nivel)
        },
        connect() {}, disconnect() {}
      };
    }
    createOscillator() {
      const voz = {
        frequency: {
          setValueAtTime: hz => voz.hz = hz,
          exponentialRampToValueAtTime: hz => voz.fin = hz
        },
        connect() {}, disconnect() {},
        start(t) { this.inicio = t; },
        stop(t) { this.cierre = t; }
      };
      voces.push(voz);
      return voz;
    }
  }
  const audio = new SonidoBit({AudioContext: Contexto, document: {hidden: false}});
  return {audio, voces};
}

test('El sonido espera un gesto y admite navegadores sin contexto de audio', () => {
  const {audio, voces} = instrumento();
  audio.tocar('final');
  assert.equal(voces.length, 0);
  for (const AudioContext of [undefined, class { constructor() { throw Error('bloqueado'); } }]) {
    const bloqueado = new SonidoBit({AudioContext});
    bloqueado.iniciar();
    bloqueado.tocar('entrar');
    assert.equal(bloqueado.contexto, null);
  }
});

test('Bit acentúa las vocales, respira con la puntuación y deja espacio entre notas', () => {
  const pasos = ritmoDialogo('¡Á!É,Í…Ó.Ü');
  assert.deepEqual(pasos.map(p => p.vocal), [null, 0, null, 1, null, 2, null, 3, null, 4]);
  assert.ok(pasos[6].espera > pasos[2].espera);
  assert.ok(pasos[2].espera > pasos[4].espera);
  assert.ok(pasos[4].espera > pasos[1].espera);
  assert.equal(ritmoDialogo('aeiou').filter(p => p.vocal !== null).length, 1);
  for (const {paginas} of Object.values(relatosBit)) {
    for (const pagina of paginas) {
      const texto = pagina.replaceAll('*', '');
      const ritmo = ritmoDialogo(texto);
      assert.equal(ritmo.length, Array.from(texto).length);
      let tiempo = 0, anterior = -Infinity;
      for (const {espera, vocal} of ritmo) {
        if (vocal !== null) {
          assert.ok(tiempo - anterior >= 100);
          anterior = tiempo;
        }
        tiempo += espera;
      }
      assert.ok(anterior >= 0);
    }
  }
});

test('Las cinco vocales son breves y no se acumulan al silenciar o suspender el audio', () => {
  const {audio, voces} = instrumento();
  audio.tocar('habla', 1);
  audio.iniciar();
  for (const estado of ['suspended', 'interrupted', 'closed']) {
    audio.contexto.state = estado;
    audio.tocar('habla', 1);
  }
  audio.contexto.state = 'running';
  audio.activo = false;
  audio.tocar('habla', 1);
  audio.activo = true;
  for (const vocal of [-1, 5, 0.5, '1']) audio.tocar('habla', vocal);
  assert.equal(voces.length, 0);
  for (let i = 0; i < 5; i++) audio.tocar('habla', i);
  assert.equal(new Set(voces.filter(v => v.type === 'triangle').map(v => v.hz)).size, 5);
  for (const voz of voces) {
    assert.ok(voz.cierre - voz.inicio < .1);
    assert.ok(voz.nivel > 0 && voz.nivel < .05);
    voz.onended();
  }
  assert.equal(audio.voces.size, 0);
});

test('Las dos épocas tienen timbres distintos y el eco conserva su nota a menor volumen', () => {
  const {audio, voces} = instrumento();
  audio.iniciar();
  for (const [accion, total] of [['placa', 4], ['loseta', 15]]) {
    for (let i = 0; i < total; i++) {
      audio.tocar(accion, i);
      audio.tocar(accion, i, true);
      const [original, , eco] = voces.slice(-4);
      assert.equal(original.type, accion === 'placa' ? 'triangle' : 'sine');
      assert.equal(eco.hz, original.hz);
      assert.ok(eco.nivel < original.nivel);
      for (const voz of voces.slice(-4)) voz.onended();
      assert.equal(audio.voces.size, 0);
    }
    const antes = voces.length;
    for (const i of [-1, total, 1.5, '0']) audio.tocar(accion, i);
    assert.equal(voces.length, antes);
  }
});

test('el golpe del reto termina antes del siguiente pulso y respeta el silencio',()=>{
  const {audio,voces}=instrumento();
  audio.iniciar();
  audio.tocar('golpe');
  assert.equal(voces.length,1);
  assert.ok(voces[0].cierre-voces[0].inicio<.66);
  audio.activo=false;
  audio.tocar('golpe');
  assert.equal(voces.length,1);
});

test('Al coincidir los pulsos las dos voces empiezan en el mismo instante', () => {
  const {audio, voces} = instrumento();
  audio.iniciar();
  for (const mask of [0,1,2,3]) audio.tocar('pulso', mask);
  const notas = voces.map(v => v.hz);
  assert.equal(notas.length, 8);
  assert.notEqual(notas[0], notas[2]);
  assert.deepEqual(notas.slice(0,4), notas.slice(4));
  assert.ok(voces.every(v => v.inicio === 10));
});

test('Silenciar cancela incluso las notas futuras y una pestaña oculta no emite pulsos', () => {
  const {audio, voces} = instrumento();
  audio.iniciar();
  audio.tocar('final');
  assert.ok(voces.some(v => v.inicio > 10));
  const total = voces.length;
  audio.activo = false;
  audio.parar();
  assert.ok(voces.every(v => v.cierre === undefined));
  audio.tocar('entrar', 1);
  audio.activo = true;
  audio.entorno.document.hidden = true;
  audio.tocar('pulso', 3);
  assert.equal(voces.length, total);
  assert.equal(audio.voces.size, 0);
});

test('Ambos viajes, el regreso y las acciones de Git programan efectos breves y acotados', () => {
  const {audio, voces} = instrumento();
  audio.iniciar();
  for (const [efecto, i] of [['entrar',0],['entrar',1],['regresar'],['completo',0],
    ['completo',1],['atras'],['error'],['rama'],['anclaje'],['conflicto'],['puerta'],['final']]) {
    audio.tocar(efecto, i);
    assert.ok(audio.voces.size > 0, efecto);
    for (const voz of audio.voces) {
      assert.ok(voz.hz > 80 && voz.hz < 5000);
      assert.ok(voz.nivel > 0 && voz.nivel <= .12);
      assert.ok(voz.cierre > voz.inicio && voz.cierre < 12);
      voz.onended();
    }
  }
  for (let i = 0; i < 100; i++) audio.tocar('error');
  assert.equal(audio.voces.size, 32);
  assert.ok(voces.length > 32);
});
