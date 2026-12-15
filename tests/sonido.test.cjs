const test = require('node:test');
const assert = require('node:assert/strict');
const { SonidoBit } = require('../docs/arte/sonido.js');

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
