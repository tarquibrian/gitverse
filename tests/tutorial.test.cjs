const test = require('node:test');
const assert = require('node:assert/strict');
const { Partida, reproducir } = require('../docs/arte/partida.js');
const guiaDeBit = require('../docs/arte/guia.js');
const {leccionDeBit, estadoMision} = require('../docs/arte/tutorial.js');
const rutas = ['ambar.ruta','cian.ruta'];
const ecos = [[0,2,3,1,0],[12,11,10,5,0,1,6,7,8,13,14,9,4,3,2]];

function partida(){
  const local = new Map();
  const guardar = () => ({
    getItem: k => local.get(k) ?? null,
    setItem: (k,v) => local.set(k,v)
  });
  let juego = new Partida(true,guardar);
  const paso = (fase='git') => {
    const g = juego.git;
    const opciones = [...g.refs.keys()].filter(k => k!==g.name);
    return leccionDeBit(g,rutas,opciones,fase,guiaDeBit(g,rutas,opciones));
  };
  const cmd = texto => juego.ejecutar(['git',texto]);
  const grabar = i => juego.ejecutar(['eco',i,ecos[i]]);
  function anclar(){
    assert.equal(paso().carta,'add');
    cmd('git add .');
    assert.equal(paso().carta,'commit');
    cmd('git commit -m "Toma"');
  }
  return {paso,cmd,grabar,anclar,actual:()=>juego,recargar:()=>{juego=new Partida(true,guardar)}};
}

test('Las dos primeras indicaciones enseñan a moverse sin tocar el repositorio',()=>{
  const {paso,actual} = partida();
  assert.equal(paso('placa').lugar,'amber');
  assert.equal(paso('volver').lugar,'center');
  assert.equal(paso('volver').origen,'main');
  assert.equal(paso().carta,'branch');
  assert.equal(paso().origen,'main');
  assert.deepEqual(actual().datos.acciones,[]);
  assert.equal(actual().git.refs.size,1);
});

test('La misión ubica las grabaciones al cambiar de rama y distingue una mezcla de una victoria',()=>{
  const {actual,cmd,grabar,anclar,recargar}=partida();
  const resumen=()=>estadoMision(actual().git,rutas);
  assert.deepEqual(resumen().ecos,['Por grabar','Por grabar']);
  cmd('git switch -c ayer');
  grabar(0);
  assert.equal(resumen().ecos[0],'Por confirmar aquí');
  anclar();
  assert.equal(resumen().ecos[0],'✓ Guardado aquí');
  cmd('git switch -c futuro main');
  recargar();
  assert.equal(resumen().ecos[0],'Guardado en ayer');
  grabar(1);
  anclar();
  assert.equal(resumen().puerta,'Reúne los ecos');
  cmd('git merge ayer');
  assert.equal(resumen().puerta,'Sincroniza las voces');
  actual().ejecutar(['compas',[3,3]]);
  assert.equal(resumen().puerta,'Confirma la mezcla');
  anclar();
  assert.equal(resumen().puerta,'Lleva la mezcla a main');
  cmd('git switch main');
  assert.equal(resumen().puerta,'Reúne los ecos');
  cmd('git merge futuro');
  const antes=structuredClone(actual().datos);
  assert.equal(resumen().puerta,'✓ Lista para cruzar');
  assert.deepEqual(actual().datos,antes);
});

for (const i of [0,1]) test('Dos ramas propias, recuperación y conflicto al empezar por '+['Rebobina','Altacielo'][i],()=>{
  const {paso,cmd,grabar,anclar,actual,recargar} = partida();
  cmd('git switch -c prueba/voz');
  assert.equal(paso().lugar,'arcade');
  grabar(i);
  assert.equal(paso().estado,true);
  cmd('git status');
  assert.equal(actual().datos.acciones.length,2);
  anclar();
  assert.equal(paso().predecir,true);
  assert.equal(paso().origen,'main');
  cmd('git switch -c otra main');
  recargar();
  assert.equal(paso().lugar,i?'arcade':'city');
  grabar(1-i);
  anclar();
  assert.equal(paso().carta,'merge');
  assert.equal(paso().rama,'prueba/voz');
  cmd('git merge prueba/voz');
  recargar();
  assert.equal(paso().panel,'beat');
  actual().ejecutar(['compas',[4,4]]);
  assert.equal(paso().carta,'add');
  cmd('git add pulso.txt');
  assert.equal(paso().carta,'commit');
  cmd('git commit -m "Dueto"');
  assert.equal(paso().rama,'main');
  cmd('git switch main');
  assert.equal(paso().rama,'otra');
  cmd('git merge otra');
  assert.equal(paso().lugar,'exit');
  assert.equal(reproducir(actual().datos).ready,true);
});

test('Con dos ramas desde Silencio se puede viajar sin volver a crearlas',()=>{
  const {paso,cmd,grabar,anclar} = partida();
  cmd('git branch uno');
  assert.equal(paso().carta,'switch');
  assert.equal(paso().rama,'uno');
  cmd('git branch dos');
  cmd('git switch uno');
  grabar(0);
  anclar();
  assert.equal(paso().rama,'dos');
  cmd('git switch dos');
  assert.equal(paso().lugar,'city');
});

for (const i of [0,1]) test('Volver a main tras grabar en '+['Rebobina','Altacielo'][i]+' permite crear la segunda historia',()=>{
  const {paso,cmd,grabar,anclar} = partida();
  cmd('git switch -c origen');
  grabar(i);
  anclar();
  cmd('git switch main');
  assert.equal(paso().carta,'branch');
  assert.equal(paso().origen,'main');
  cmd('git switch -c nueva');
  assert.equal(paso().lugar,i?'arcade':'city');
  assert.equal(paso().meta,'Busca la otra voz');
  grabar(1-i);
  anclar();
  cmd('git merge origen');
  assert.equal(paso().panel,'beat');
  cmd('git merge --abort');
  assert.equal(paso().rama,'origen');
});

test('Si una nueva rama ya heredó el primer eco, Bit invita a grabar el otro',()=>{
  const {paso,cmd,grabar,anclar} = partida();
  cmd('git switch -c ayer');
  grabar(0);
  anclar();
  cmd('git switch -c futuro');
  assert.equal(paso().lugar,'city');
  assert.match(paso().mensaje,/comparten el primer eco/);
  grabar(1);
  anclar();
  assert.equal(paso().panel,'beat');
});

test('La ruta lineal admite preparación parcial y sincronización sin conflicto',()=>{
  const {paso,grabar,cmd,anclar,actual} = partida();
  grabar(1);
  cmd('git add cian.ruta');
  assert.equal(paso().carta,'add');
  assert.match(paso().mensaje,/quedan cambios/);
  anclar();
  assert.equal(paso().lugar,'arcade');
  grabar(0);
  anclar();
  assert.equal(paso().panel,'beat');
  actual().ejecutar(['compas',[2,2]]);
  anclar();
  assert.equal(paso().lugar,'exit');
  assert.equal(actual().git.nodes.some(n=>n.resolved),false);
});
