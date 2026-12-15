// Repositorio local de la partida. La partitura es una sola línea de dos
// posiciones (0 = voz ausente). Cada ruta conserva la primera toma válida.
const RUTAS = ['ambar.ruta', 'cian.ruta'];
const PULSO = 'pulso.txt';
const NUCLEO = 'nucleo.txt';
const ARCHIVOS = [...RUTAS, PULSO, NUCLEO];

function tiempos(files) {
  return RUTAS.map((file,i)=>files[file] ? Number(files[PULSO][i]) : 0);
}

function validarRuta(i, pasos) {
  if((i!==0&&i!==1) || !Array.isArray(pasos) || !pasos.every(Number.isInteger)) return false;
  if(i===0) return pasos.join(',')==='0,2,3,1,0';
  if(i!==1 || pasos.length!==15 || pasos[0]!==12 || pasos[14]!==2 || new Set(pasos).size!==15) return false;
  return pasos.every((n,k)=>{
    const prev=pasos[k-1];
    return n>=0 && n<15 && (!k || Math.abs(n%5-prev%5)+Math.abs(Math.floor(n/5)-Math.floor(prev/5))===1);
  });
}

class UmbralGit {
  constructor({libre=false,aventura=false}={}) {
    this.aventura=aventura;
    this.libre=libre||aventura;
    this.nodes=[];
    this.takes=[];
    const root=this.node([], {[PULSO]:'00'},'Silencio');
    this.refs=new Map([['main',root]]);
    // Dato pedagógico del comando de creación, independiente de la punta
    // actual de cada rama. Se reconstruye al reproducir la partida.
    this.origenes=new Map();
    this.name='main';
    if(!this.libre){
      this.takes=['0,2,3,1,0','12,11,10,5,0,1,6,7,8,13,14,9,4,3,2'];
      this.refs.set('main',this.node([root],{[RUTAS[0]]:this.takes[0],[PULSO]:'10'},'Eco del arcade'));
      this.refs.set('feat/cian',this.node([root],{[RUTAS[1]]:this.takes[1],[PULSO]:'03'},'Eco de la ciudad'));
      this.name='feat/cian';
    }
    this.cancel();
  }

  node(parents, contents, msg, resolved=false) {
    const files=Object.freeze({...contents});
    return this.nodes.push({parents,files,beat:tiempos(files),msg,resolved,rama:this.name||'main'})-1;
  }
  get head() { return this.refs.get(this.name) }
  get beat() { return this.nodes[this.head].beat }
  get track() { return tiempos(this.work) }
  get busy() { return this.incoming!=null }
  get staged() { return ARCHIVOS.filter(f=>this.index[f]!==this.nodes[this.head].files[f]) }
  get pending() { return ARCHIVOS.filter(f=>this.work[f]!==this.index[f] || (f===PULSO&&this.unresolved&&this.applied)) }
  get clean() { return !this.busy && !this.pending.length && !this.staged.length }
  get canMix() { return RUTAS.every(f=>this.work[f]) }
  get together() { return this.track[0]>0 && this.track[0]===this.track[1] }
  get ready() {
    return this.clean && this.together && this.name==='main' &&
      (!this.aventura || this.paralelas(this.head));
  }

  // El primer cambio posible en aventura es el núcleo. Al avanzar main
  // sigue siendo posible bifurcar desde ese commit por su primer padre.
  get base() {
    if(!this.aventura||!this.nodes[this.refs.get('main')].files[NUCLEO])return null;
    return this.nodes.findIndex(n=>n.files[NUCLEO]);
  }
  get origenBase() {
    let id=this.refs.get('main'), n=0;
    const base=this.base;
    while(base!==null && id!==base && id){id=this.nodes[id].parents[0];n++}
    return n?'main~'+n:'main';
  }
  resolve(ref) {
    const [,nombre,pasos]=/^([^~]+)(?:~(\d+))?$/.exec(ref||'HEAD')||[];
    let id=nombre==='HEAD'?this.head:this.refs.get(nombre);
    for(let i=0;i<Number(pasos)&&id!=null;i++)id=this.nodes[id].parents[0];
    return id;
  }
  get abierto(){return this.base!==null && !!this.nodes[this.head].files[NUCLEO]}
  encender(){
    if(!this.aventura||this.busy||this.name!=='main'||this.work[NUCLEO]||this.nodes.length>1)
      throw Error('Activa el núcleo una sola vez en main.');
    this.work[NUCLEO]='activo';
  }
  resolver(i,pasos){
    if(!this.abierto||this.busy||!validarRuta(i,pasos)||this.takes[i])
      throw Error('Comprueba el núcleo y el recorrido del puzle.');
    this.takes[i]=pasos.join(',');
  }
  puedeColocar(i){
    return (i===0||i===1) && this.abierto && !this.busy && this.name!=='main' && this.head===this.base &&
      !!this.takes[i] && !RUTAS.some(f=>this.work[f]);
  }
  colocar(i){
    if(!this.puedeColocar(i))throw Error('Necesitas una línea propia desde el núcleo y una grabación.');
    this.capture(i,this.takes[i].split(',').map(Number));
  }
  // Solo cuentan las primeras grabaciones de historias independientes.
  // Un nombre nuevo sobre un commit heredado no aporta otra grabación.
  logros(id){
    const ramas=[new Set(),new Set()];
    for(const n of this.history(id)){
      const {parents,files,rama}=this.nodes[n];
      if(parents.length!==1||rama==='main'||!files[NUCLEO])continue;
      const antes=this.nodes[parents[0]].files;
      for(const [i,ruta] of RUTAS.entries()){
        if(files[ruta]&&!antes[ruta]&&!files[RUTAS[1-i]])ramas[i].add(rama);
      }
    }
    return ramas;
  }
  paralelas(id){
    const [a,c]=this.logros(id);
    return [...a].some(r=>[...c].some(s=>r!==s));
  }

  cancel() {
    this.incoming=null;
    this.applied=false;
    this.unresolved=false;
    this.index={...this.nodes[this.head].files};
    this.work={...this.index};
  }

  capture(i,pasos) {
    if(this.busy) throw Error('Termina o cancela la fusión antes de volver a grabar.');
    if(!validarRuta(i,pasos)) throw Error('El recorrido todavía está incompleto.');
    if(this.work[RUTAS[i]]) throw Error('Ya tienes esta voz en tu línea.');
    // Una toma por época y partida. Recuperarla en otra línea es una edición
    // local; nunca se copian cambios a las otras ramas o sus commits.
    this.takes[i]??=pasos.join(',');
    this.work[RUTAS[i]]=this.takes[i];
    const pulse=this.work[PULSO].split('');
    pulse[i]=i===0?'1':'3';
    this.work[PULSO]=pulse.join('');
  }
  apply(values) {
    if(!this.canMix) throw Error('Primero reúne los dos ecos.');
    if(values.length!==2 || !values.every(n=>Number.isInteger(n)&&n>=1&&n<=4)) throw Error('Elige dos tiempos válidos.');
    this.work[PULSO]=values.join('');
    this.applied=true;
  }

  history(id=this.head) {
    const todo=[id],seen=new Set();
    while(todo.length){
      const n=todo.pop();
      if(seen.has(n)) continue;
      seen.add(n);
      todo.push(...this.nodes[n].parents);
    }
    return [...seen].sort((a,b)=>b-a);
  }

  basesComunes(target,ours=this.history(),theirs=new Set(this.history(target))){
    // Los ancestros comunes máximos importan, no el orden de creación.
    const common=ours.filter(n=>theirs.has(n));
    const older=new Set(common.flatMap(n=>this.nodes[n].parents));
    return common.filter(n=>!older.has(n));
  }
  plan(name){
    if(!this.refs.has(name)) throw Error('Esa línea no existe. Consulta el mapa.');
    const target=this.refs.get(name), ours=this.history();
    if(ours.includes(target)) return {type:'same'};
    const theirs=new Set(this.history(target));
    if(theirs.has(this.head)) return {type:'advance',target};
    const bases=this.basesComunes(target,ours,theirs).map(n=>this.nodes[n].files);
    const left=this.nodes[this.head].files, right=this.nodes[target].files;
    const files={...left};
    let type='combine';
    for(const file of ARCHIVOS){
      if(left[file]===right[file]) continue;
      if(bases.every(base=>base[file]===left[file])) files[file]=right[file];
      else if(!bases.every(base=>base[file]===right[file])) type='conflict';
    }
    return {type,files,target};
  }
  relation(name) { return this.plan(name).type }

  // Validar todos los archivos antes de mover HEAD. Un switch -c rechazado
  // tampoco debe crear la rama de destino.
  checkout(id) {
    if(this.busy) throw Error('Termina o cancela la fusión antes de cambiar de rama.');
    const actual=this.nodes[this.head].files, destino=this.nodes[id].files;
    const index={...this.index}, work={...this.work};
    for(const f of ARCHIVOS){
      if(actual[f]===destino[f] || index[f]===destino[f]) continue;
      if(index[f]!==actual[f] || work[f]!==index[f])
        throw Error('El viaje sobrescribiría '+f+'. Sigues en '+this.name+' y conservas tus cambios.');
      if(destino[f]===undefined){delete index[f];delete work[f]}
      else index[f]=work[f]=destino[f];
    }
    return {index,work};
  }

  create(name,from,switchNow) {
    if(this.refs.has(name)) throw Error('Esa línea ya existe. Usa git switch '+name+' para viajar.');
    if(name==='HEAD'||!/^[\p{L}\p{N}_][\p{L}\p{M}\p{N}_./-]*$/u.test(name)||
       /[./]$|\.\.|\/\/|\/\.|\.lock(\/|$)/.test(name)){
      throw Error('Usa letras, números, guiones o barras. Por ejemplo, prueba/mañana.');
    }
    for(const existing of this.refs.keys()){
      if(existing.startsWith(name+'/')||name.startsWith(existing+'/'))
        throw Error('El nombre se superpone con '+existing+'. Elige otro.');
    }
    if(this.busy) throw Error('Termina o cancela la fusión antes de abrir otra línea en esta prueba.');
    const id=this.resolve(from);
    if(id==null) throw Error('No existe la línea de origen. Consulta el mapa.');
    const cambios=switchNow && this.checkout(id);
    const desde=(from||'HEAD').replace(/^HEAD(?=~|$)/,this.name);
    this.origenes.set(name,{desde,id});
    this.refs.set(name,id);
    if(switchNow){
      this.name=name;
      Object.assign(this,cambios);
    }
    return 'Línea '+name+' creada en #'+id+'. '+(switchNow?'Ahora estás aquí.':'Sigues en '+this.name+'.');
  }
  status(){
    const lines=['Línea activa · '+this.name];
    if(this.clean) lines.push('Sin cambios pendientes.');
    if(this.busy) lines.push('Fusión con '+this.incoming);
    if(this.unresolved) lines.push('Sin resolver · '+PULSO);
    for(const f of this.staged) lines.push('Preparado · '+f);
    for(const f of this.pending) lines.push('Cambio local · '+f);
    return lines.join('\n');
  }
  run(raw) {
    const cmd=raw.trim();
    if(cmd==='git status') return this.status();
    if(cmd==='git log') return this.history().map(n=>'#'+n+'  '+this.nodes[n].msg).join('\n');
    if(cmd==='git branch'||cmd==='git branch --list')
      return [...this.refs.keys()].map(k=>(k===this.name?'* ':'  ')+k).join('\n');
    if(cmd==='git merge --abort'){
      if(!this.busy) throw Error('No hay una fusión abierta.');
      this.cancel(); return 'Fusión cancelada. Las grabaciones siguen a salvo.';
    }
    if(cmd.startsWith('git add ')){
      const paths=cmd==='git add .'?this.pending:cmd.slice(8).trim().split(/\s+/);
      if(paths.some(f=>!ARCHIVOS.includes(f)||!this.work[f])) throw Error('Archivo desconocido. Revisa git status.');
      if(this.unresolved&&!this.applied&&(paths.includes(PULSO)||cmd==='git add .'))
        throw Error('Ajusta el compás y aplica la mezcla primero.');
      for(const f of paths){
        this.index[f]=this.work[f];
        if(f===PULSO) this.unresolved=false;
      }
      return this.staged.length||this.busy?'Preparado. '+this.staged.join(', ')+'. Crea un anclaje.':'No hay cambios para preparar.';
    }
    const commit=cmd.match(/^git commit -m (?:"([^"]+)"|'([^']+)'|([^\s"']+))$/);
    if(commit){
      const msg=(commit[1]||commit[2]||commit[3]).trim();
      if(!msg) throw Error('Dale un nombre al anclaje.');
      if(this.unresolved) throw Error('Aplica la mezcla y prepara pulso.txt antes de anclar.');
      if(!this.staged.length&&!this.busy) throw Error('No hay cambios preparados. Usa git add.');
      const parents=[this.head], local=this.work;
      if(this.busy) parents.push(this.refs.get(this.incoming));
      this.refs.set(this.name,this.node(parents,this.index,msg,this.busy));
      this.cancel();
      this.work=local;
      return 'Anclaje creado en '+this.name+'.'+(this.pending.length?' Quedan ediciones locales.':'');
    }
    const create=cmd.match(/^git\s+(branch|switch\s+-c)\s+(\S+)(?:\s+(\S+))?$/);
    if(create)return this.create(create[2],create[3],create[1]!=='branch');
    const match=cmd.match(/^git\s+(switch|merge)\s+(\S+)$/);
    if(!match) throw Error(cmd.startsWith('git swich ')?'¿Querías escribir git switch?':'Comando no disponible en esta escena. Consulta la ayuda con ⓘ.');
    const [,action,name]=match;
    if(!this.refs.has(name)) throw Error('Esa línea no existe. Consulta el mapa.');
    if(action==='switch'){
      const cambios=this.checkout(this.refs.get(name));
      this.name=name;
      Object.assign(this,cambios);
      return 'Ahora estás en '+name+'.';
    }
    if(!this.clean) throw Error('En esta misión, confirma los cambios o termina la fusión antes de integrar.');
    const plan=this.plan(name);
    if(plan.type==='same') return 'Esa historia ya está incorporada.';
    if(plan.type==='advance'){
      this.refs.set(this.name,plan.target);
      this.cancel();
      return 'Avance rápido. '+this.name+' alcanza a '+name+'.';
    }
    if(plan.type==='combine'){
      this.refs.set(this.name,this.node([this.head,plan.target],plan.files,'Integrar '+name));
      this.cancel();
      return 'Historias combinadas.';
    }
    this.index={...plan.files};
    this.work={...plan.files};
    this.incoming=name;
    this.unresolved=true;
    return 'Conflicto en pulso.txt. Elige cuándo llega cada eco.';
  }
}

if (typeof module !== 'undefined') module.exports = UmbralGit;
