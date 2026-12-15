const test=require('node:test');
const assert=require('node:assert/strict');
const UmbralGit=require('../docs/arte/umbral-git.js');
const {lineaPulso,versionesPulso,ritmoDeBit,resultadoReto}=require('../docs/arte/compas.js');

test('el comparador usa la base común y respeta la dirección de la fusión',()=>{
  for(const inverso of [false,true]){
    const g=new UmbralGit();
    if(inverso)g.run('git switch main');
    g.run('git merge '+(inverso?'feat/cian':'main'));
    const antes=structuredClone(g);
    const filas=versionesPulso(g,[2,2]);
    assert.equal(filas[0].nombre,'Base común · #0');
    assert.deepEqual(filas[0].tiempos,['–','–','–','–']);
    assert.equal(filas[1].nombre,'Actual · '+g.name+' · #'+g.head);
    assert.equal(filas[2].nombre,'Entrante · '+g.incoming+' · #'+g.refs.get(g.incoming));
    assert.deepEqual(filas[1].tiempos,lineaPulso(inverso?'10':'03'));
    assert.deepEqual(filas[2].tiempos,lineaPulso(inverso?'03':'10'));
    assert.deepEqual(filas[3].tiempos,['–','AC','–','–']);
    assert.deepEqual(structuredClone(g),antes);
    g.run('git merge --abort');
    assert.ok(!g.busy&&g.clean);
  }
});

test('el ensayo, el archivo editado y el índice pueden tener ritmos distintos',()=>{
  const g=new UmbralGit();
  g.run('git merge main');
  g.apply([1,3]);
  assert.ok(g.unresolved);
  g.run('git add pulso.txt');
  g.apply([1,1]);
  const filas=versionesPulso(g,[4,4]);
  assert.deepEqual(filas.slice(-3),[
    {nombre:'Preparado',tiempos:lineaPulso('13')},
    {nombre:'Área de trabajo',tiempos:lineaPulso('11')},
    {nombre:'Tu ensayo',tiempos:lineaPulso('44')}
  ]);
  g.run('git commit -m Dueto');
  assert.deepEqual(g.beat,[1,3]);
  assert.deepEqual(g.track,[1,1]);
  assert.deepEqual(versionesPulso(g,[3,3]).map(f=>f.nombre),
    ['Actual · feat/cian · #3','Área de trabajo','Tu ensayo']);
});

test('el reto deja un hueco libre y cualquier unísono sigue abriendo la puerta',()=>{
  for(const semilla of ['a','b']){
    const ritmo=ritmoDeBit(semilla.repeat(32));
    assert.equal(ritmo.filter(Boolean).length,3);
    const hueco=ritmo.indexOf(false)+1;
    assert.ok([2,4].includes(hueco));
    assert.match(resultadoReto(ritmo,[1,3]),/Junta/);
    assert.match(resultadoReto(ritmo,[1,1]),/Ya coinciden/);
    assert.match(resultadoReto(ritmo,[hueco,hueco]),/Reto logrado/);
  }
  for(const t of [1,2,3,4]){
    const g=new UmbralGit();
    g.run('git merge main');
    g.apply([t,t]);
    g.run('git add pulso.txt');
    g.run('git commit -m Dueto');
    g.run('git switch main');
    g.run('git merge feat/cian');
    assert.ok(g.ready);
  }
});
