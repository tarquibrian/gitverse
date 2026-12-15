const test = require('node:test');
const assert = require('node:assert/strict');
const {suelo, zona, avanzar, caminar, lugares, llegadaA, agruparHuellas, completarSalidas} = require('../docs/arte/paseo.js');

test('salir de la placa antes del cambio de rama deja una sola silueta por línea', () => {
  const ambar={'ambar.ruta':'0,2,3,1,0'};
  const git={name:'linea-1',nodes:[{rama:'main',files:{}},{rama:'linea-1',files:ambar}]};
  const salidas=new Map([['main',{x:836,y:674}]]);
  const figuras=()=>{
    completarSalidas(salidas,git);
    return [git.name,...agruparHuellas(salidas,git.name).flatMap(g=>g.ramas)];
  };
  assert.deepEqual(figuras(),['linea-1','main']);
  const fueraDelCuadrado={x:609,y:646};
  salidas.set('linea-1',fueraDelCuadrado);
  git.name='linea-2';
  assert.deepEqual(figuras(),['linea-2','main','linea-1']);
  const cian={'cian.ruta':'pasos'};
  git.nodes.push({rama:'linea-2',files:cian},{rama:'linea-2',files:{...ambar,...cian}});
  assert.deepEqual(figuras(),['linea-2','main','linea-1']);
  assert.deepEqual(salidas.get('linea-1'),fueraDelCuadrado);
  salidas.clear(); // Una partida antigua solo puede recuperar la placa.
  assert.deepEqual(figuras(),['linea-2','main','linea-1']);
  assert.equal(zona(salidas.get('linea-1')),'amber');
});

test('la primera visita conserva los pies de Bit y al volver recupera la última posición', () => {
  const centro={x:836,y:674}, placa={x:397,y:565};
  const salidas=new Map([['main',centro],['linea-1',placa]]);
  assert.deepEqual(llegadaA(placa,salidas,'linea-2'),placa);
  assert.deepEqual(llegadaA(placa,salidas,'main'),centro);
  const grupos=agruparHuellas(salidas,'linea-2');
  assert.deepEqual(grupos,[
    {...centro,placa:null,ramas:['main']},
    {...placa,placa:'amber',ramas:['linea-1']}
  ]);
  assert.deepEqual(agruparHuellas(salidas,'main'),[grupos[1]]);
});

test('las salidas que coinciden comparten figura y la rama activa no se duplica', () => {
  const {center,amber}=lugares;
  const salidas=new Map([['main',center],['a',center],['b',amber],['c',{x:448,y:568}]]);
  assert.deepEqual(agruparHuellas(salidas,'d').map(g=>g.ramas),[['main','a'],['b','c']]);
  assert.deepEqual(agruparHuellas(salidas,'c').map(g=>g.ramas),[['main','a'],['b']]);
  assert.deepEqual(agruparHuellas(new Map(),'main'),[]);
  assert.deepEqual(agruparHuellas(new Map(),'a'),[{x:center.x,y:center.y,placa:null,ramas:['main']}]);
});

test('regresar desde la segunda placa lleva al punto de main, incluso sin coordenadas antiguas', () => {
  const salidas=new Map([['linea-2',lugares.cyan]]);
  const regresar=()=>llegadaA(lugares.cyan,salidas,'main');
  assert.deepEqual(regresar(),{x:836,y:674});
  const origen={x:692,y:515};
  salidas.set('main',origen);
  assert.deepEqual(regresar(),origen);
  assert.deepEqual(llegadaA(origen,salidas,'linea-2'),{x:1277,y:562});
});

test('los pies de Bit quedan entre los arcos, las mesas y el borde del panel', () => {
  assert.equal(suelo(836,0).y,375);
  assert.equal(suelo(836,941).y,704);
  assert.ok(suelo(0,695).x>260);
  assert.ok(suelo(1672,695).x<1400);
  for (const punto of Object.values(lugares)) {
    const {x,y}=punto;
    assert.deepEqual(suelo(x,y),{x,y});
  }
});

test('la placa cuadrada y el rombo se activan por la posición de los pies', () => {
  assert.equal(zona({x:322,y:535}),'amber');
  assert.equal(zona({x:322,y:635}),null);
  assert.equal(zona({x:1277,y:510}),'cyan');
  assert.equal(zona({x:1200,y:510}),null);
  assert.equal(zona({x:836,y:530}),null);
  for(const [id,p] of Object.entries(lugares))assert.equal(zona(p),id);
});

test('caminar en diagonal o usar dos teclas equivalentes no aumenta la velocidad', () => {
  const inicio={x:836,y:550};
  for(const [dx,dy] of [[1,0],[0,1],[1,1],[-1,-1],[2,1]]){
    const {x,y}=caminar(inicio,dx,dy,56);
    assert.ok(Math.abs(Math.hypot(x-inicio.x,(y-inicio.y)/.72)-56)<1e-8);
  }
  assert.deepEqual(caminar(inicio,0,0,56),inicio);
  assert.deepEqual(caminar({x:836,y:375},0,-1,56),{x:836,y:375});
});

test('un clic llega al lugar elegido sin rebasarlo, incluso desde las esquinas', () => {
  for(const start of [suelo(0,941),suelo(1672,941),suelo(0,0),suelo(1672,0),lugares.center]){
    for(const [id,fin] of Object.entries(lugares)){
      let p=start;
      for(let i=0;i<100;i++)p=avanzar(p,fin.x-p.x,fin.y-p.y,18);
      assert.equal(zona(p),id);
      assert.equal(p.x,fin.x);
      assert.equal(p.y,fin.y);
      assert.equal(zona(avanzar(start,fin.x-start.x,fin.y-start.y,Infinity)),id);
    }
  }
});
