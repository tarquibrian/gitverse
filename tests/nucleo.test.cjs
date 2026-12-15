const test=require('node:test');
const assert=require('node:assert/strict');
const {Circuito}=require('../docs/arte/nucleo.js');

test('solo la bifurcación desde abajo hasta ambas salidas completa el circuito',()=>{
  const circuito=new Circuito();
  const soluciones=[];
  for(let a=0;a<4;a++)for(let b=0;b<4;b++)for(let c=0;c<4;c++){
    circuito.giros=[a,b,c];
    const {ambar,cian,listo}=circuito.estado();
    assert.equal(ambar,a===0&&(b===0||b===1));
    assert.equal(cian,c===0&&(b===0||b===3));
    if(listo)soluciones.push([a,b,c]);
  }
  assert.deepEqual(soluciones,[[0,0,0]]);
});

test('las pistas se adaptan y los dos portales se pueden conectar en cualquier orden',()=>{
  for(const primero of [0,2]){
    const circuito=new Circuito();
    assert.match(circuito.pista(),/pieza 2/);
    circuito.girar(1);
    circuito.girar(1);
    for(const lado of [primero,2-primero]){
      assert.equal(circuito.estado().listo,false);
      circuito.girar(lado);
      if(lado===2)circuito.girar(lado);
    }
    assert.equal(circuito.estado().listo,true);
    circuito.girar(0);
    assert.match(circuito.pista(),/pieza 1/);
    assert.equal(circuito.estado().listo,false);
    for(let i=0;i<3;i++)circuito.girar(0);
    circuito.girar(2);
    assert.match(circuito.pista(),/pieza 3/);
  }
});
