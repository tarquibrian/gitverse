'use strict';
const $=id=>document.getElementById(id);
const libre=new URLSearchParams(location.search).has('libre');
const partida = new Partida(libre);
const git = partida.git;
if(libre){
  $('mode').textContent='Probar solo el final →';
  $('mode').href='interfaz.html';
  document.querySelector('footer span').textContent='GITVERSE ✦ SILENCIO';
}

const tabs=[...document.querySelectorAll('[data-tab]')];
function compasActual(){
 const otra=git.busy&&!git.applied?git.nodes[git.refs.get(git.incoming)].beat:[];
 return git.track.map((v,i)=>v||otra[i]||[1,3][i]);
}
let view='cards',selected=libre?'branch':'merge',mix=partida.ensayo||compasActual(),tick=0,historyPos=0,draft='',onAccept;
const historyList=[];
const cards={
 merge:['Reunir ecos','merge','#ffce77','M5 4v6l7 6 7-6V4M12 16v5M3 3h4v4H3zM17 3h4v4h-4zM10 19h4v3h-4z','Trae los cambios de una rama a la actual. Si hay cambios incompatibles, tendrás que decidir cómo combinarlos.'],
 switch:['Viajar','switch','#91e5ff','M3 10h17l-5-5M21 14H4l5 5','Cambia la rama activa. Las grabaciones de la otra rama quedan guardadas allí.'],
 branch:['Abrir línea','branch','#d4acff','M5 6v12M5 15h5l8-8M3 2h4v4H3zM3 18h4v4H3zM16 3h5v5h-5z','Elige el punto de partida y un nombre. Marca Viajar al crear para entrar en la nueva rama en un solo paso.'],
 status:['Inspeccionar','status','#9dffde','M4 3h11v2h3v10h-3v2H4v-2H2V5h2zM15 15l7 7M7 10h6M10 7v6','Muestra la rama activa, las ediciones locales y los cambios preparados. No modifica el mundo.'],
 log:['Historia','log','#ffc5d2','M4 8a9 9 0 1 1 0 8M4 2v6h6M12 6v6l4 3','Recorre los anclajes de la rama activa. Para comparar todas las líneas, abre el mapa.'],
 add:['Preparar','add','#90eecc','M3 3h18v18H3zM12 7v10M7 12h10','Guarda una copia de los cambios elegidos para el próximo anclaje. Si vuelves a editarlos, prepáralos otra vez.'],
 commit:['Anclar','commit','#ffd079','M1 12h6m10 0h6M12 7l5 5-5 5-5-5zM12 2v2m0 16v2','Registra la versión preparada en la línea activa. Si hay una fusión pendiente, la termina.'],
 abort:['Cancelar','merge --abort','#ff9999','M9 3h6l6 6v6l-6 6H9l-6-6V9zM8 8l8 8M16 8l-8 8','Abandona la fusión y descarta la mezcla en curso. Ambas grabaciones originales se conservan.'],
 beat:['Compás','pulso.txt','#ffd290','M3 10v4m5-9v14m5-17v20m5-16v12m4-9v6','Escucha las dos voces con los ojos. Haz coincidir los pulsos para que la puerta responda.']
};
function modal(title,body,accept='',fn){
 $('verification').hidden=true;
 $('heading').textContent=title;$('body').textContent=body;
 $('accept').hidden=!accept;$('accept').textContent=accept;onAccept=fn;
 $('dialog').showModal()
}
$('accept').onclick=()=>{$('dialog').close();onAccept?.()};
$('close').onclick=()=>$('dialog').close();
function estadoGuardado(){
 $('saved').textContent=partida.aviso||(partida.anterior?'✓ Guardado en este navegador':'Guardado automático');
 $('saved').classList.toggle('warning',!!partida.aviso);
}
function reiniciar(){
 const detalle=libre?'Se borrará tu aventura. Conservarás la práctica de conflicto.':'Se borrará la práctica de conflicto. Conservarás tu aventura.';
 modal('¿Reiniciar la partida?',detalle,'Reiniciar',()=>{
   if(partida.reiniciar())location.reload();
   else estadoGuardado();
 });
}
$('reset').onclick=reiniciar;
$('help').onclick=()=>{
 const intro=libre?'Elige tus propias líneas. Abre dos desde Silencio para experimentar con historias paralelas, o graba ambos ecos en una sola. Entra por los arcos y lleva el dueto a main.':'Empiezas en el acto final. El ámbar está en main y el cian en feat/cian. Lleva las dos voces a main.';
 modal('El último compás',intro+'\n\nC · Cartas. Abrir línea permite elegir origen y nombre.\nT · Terminal. Prueba git switch -c prueba.\nM · Busca y visita tus líneas.\nP · Sincroniza las dos voces.\n\nCada modo se guarda en este navegador. Completa el puzle y lleva el eco a Umbral para conservarlo. Los comandos son simulados.');
};
let epoch;
const puzzle=$('puzzle'), frame=puzzle.querySelector('iframe');
function take(i,steps){
 partida.ejecutar(['eco',i,steps]);
 mix=compasActual();
 selected=suggest();
 show('cards');
 message('Grabación local en '+git.name+'. Puedes prepararla para anclarla.');
}
function visit(i){
 if(!libre||git.busy)return;
 if(git.work[RUTAS[i]])return message('Esa grabación ya está en tu línea.');
 if(git.takes[i]){
   modal('Recuperar una grabación','Ya encontraste este eco en otra historia. Puedes volver a grabar la misma toma en '+git.name+' o traer la historia con Reunir ecos.','Recuperar toma',()=>take(i,git.takes[i].split(',').map(Number)));
   return;
 }
 epoch=i;
 frame.src='escenarios.html?mision='+(i+1);
 puzzle.showModal();
}
$('arcade').onclick=()=>visit(0);
$('city').onclick=()=>visit(1);
puzzle.onclose=()=>{frame.removeAttribute('src')};
window.addEventListener('message',e=>{
 const sameOrigin=e.origin===location.origin||(location.protocol==='file:'&&e.origin==='null');
 if(!puzzle.open||e.source!==frame.contentWindow||!sameOrigin||e.data?.event!=='gitverse-eco')return;
 puzzle.close();
 if(e.data.steps)take(epoch,e.data.steps);
});
function info(key) {
 const data=cards[key];
 if(data) modal(data[0],data[4]+'\n\n'+(key==='beat'?'Pulsa P para abrir la partitura.':example(key)));
 else modal('Terminal del juego','Comandos disponibles en esta escena\n\n'+Object.keys(cards).filter(k=>k!=='beat').map(example).join('\n')+'\n\nRecorre los comandos anteriores con ↑ y ↓. Escape vuelve a las cartas.');
}
function example(k) {return {merge:'git merge <rama>',branch:'git branch <nombre> [origen] o git switch -c <nombre> [origen]',switch:'git switch <rama>',commit:'git commit -m "mensaje"',add:'git add <archivo>… o git add .'}[k]||'git '+cards[k][1]}
$('explain').onclick=()=>info(selected);
$('syntax').onclick=()=>{let words=$('line').value.trim().split(/\s+/);info(words[1]==='merge'&&words[2]==='--abort'?'abort':Object.hasOwn(cards,words[1])?words[1]:null)};
function message(text,error=false){$('feedback').textContent=text;$('feedback').classList.toggle('error',error)}
function hint(){
 if(git.ready)return ['Vuelve a casa','Ambas placas responden juntas. Cruza el portal.'];
 if(git.busy&&!git.canMix)return ['Falta una grabación','Cancela la fusión y reúne los recorridos antes de mezclar sus pulsos.'];
 if(git.busy&&!git.applied)return ['Sincroniza las placas','Prueba los tiempos de cada eco en Compás.'];
 if(git.pending.length)return ['Prepara los cambios','Elige Preparar para guardar los cambios de esta línea.'];
 if(git.staged.length||git.busy)return ['Crea un anclaje','Elige Anclar para confirmar los cambios preparados.'];
 if(git.canMix&&!git.together)return ['Ajusta el compás','Ya tienes los dos recorridos. Abre Compás para hacer que coincidan sus pulsos.'];
 if(git.together)return ['Regresa a main','Viaja a main para llevar allí la mezcla con Reunir ecos.'];
 if(libre&&!git.beat.some(Boolean))return ['Descubre los ecos','Elige una época para grabar en la rama activa. Para ensayar por separado, crea dos líneas desde Silencio.'];
 if(libre&&git.refs.size===1)return ['Busca la otra voz','Puedes crear una rama desde aquí o grabar el segundo eco en main.'];
 return ['Reúne los ecos',libre?'Integra otra historia con Reunir ecos o entra por el arco que falta.':'Elige una carta para ver su efecto o escribe el comando en la terminal.']
}
function order(){
 if(!git.clean){
   const actions=['add','commit','status'];
   if(git.canMix)actions.unshift('beat');
   if(git.busy)actions.push('abort');
   else if(git.canMix)actions.push('branch');
   else actions.push('branch','log');
   return actions;
 }
 if(git.refs.size===1)return git.canMix?['beat','branch','status','log']:['branch','status','log'];
 if(git.canMix&&!git.together)return ['beat','merge','switch','branch','status'];
 return ['merge','switch','branch','status','log'];
}
function suggest(){
 if(git.ready)return 'log';
 if(git.busy&&!git.applied)return git.canMix?'beat':'abort';
 if(git.pending.length)return 'add';
 if(git.staged.length||git.busy)return 'commit';
 if(git.together)return 'switch';
 if(git.canMix)return 'beat';
 if(git.refs.size===1)return 'branch';
 if(libre&&!choices().some(k=>git.nodes[git.refs.get(k)].beat.some((v,i)=>v&&!git.beat[i])))return 'switch';
 return 'merge'
}
function choices(){
 const rank=k=>{
   const id=git.refs.get(k), b=git.nodes[id].beat;
   if(id===git.head)return 6;
   if(b.every(Boolean)&&b[0]===b[1])return 0;
   if(b.every(Boolean))return 1;
   if(b.some((v,i)=>v&&!git.beat[i]))return 2;
   return k==='main'?3:4;
 };
 return [...git.refs.keys()].filter(k=>k!==git.name).sort((a,b)=>rank(a)-rank(b))
}
function defaultName(){
 let name='mi-eco',i=2;
 const prefixes=new Set([...git.refs.keys()].map(k=>k.split('/')[0]));
 while(prefixes.has(name))name='mi-eco-'+i++;
 return name;
}

function renderCards(){
 const deck=$('deck');deck.replaceChildren();
 if(!order().includes(selected))selected=suggest();
 for(const k of order()){
   const [name,verb,tint,icon]=cards[k],b=document.createElement('button');
   b.className='card';b.dataset.action=k;b.style.setProperty('--tint',tint);
   b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="square" d="'+icon+'"/></svg><span>'+name+'</span><code>'+verb+'</code>';
   b.onclick=()=>{selected=k;detail();message(hint()[1])};
   deck.append(b)
 }
 detail();
}
function detail(){
 for(const b of $('deck').children)b.setAttribute('aria-pressed',String(b.dataset.action===selected));
 const key=selected;
 $('branchOptions').hidden=key!=='branch';
 if(key==='branch'){
   $('origin').replaceChildren(...[git.name,...choices()].map(n=>new Option(n+' · #'+git.refs.get(n),n)));
   $('enterBranch').checked=false;
 }
 $('label').textContent=cards[key][0];$('arg').replaceChildren();
 let input;
 if(['merge','switch'].includes(key)){
   input=document.createElement('select');
   for(const k of choices())input.add(new Option(k,k));
   if(key==='switch'&&git.together&&git.name!=='main')input.value='main';
   input.setAttribute('aria-label','Rama');
 }else if(['commit','branch'].includes(key)){
   input=document.createElement('input');input.maxLength=key==='branch'?60:95;
   input.value=key==='branch'?defaultName():git.canMix?'Unir los ecos':git.track[0]?'Grabar el eco ámbar':'Grabar el eco cian';
   input.setAttribute('aria-label',key==='branch'?'Nombre de rama':'Mensaje del anclaje');
 }
 if(key==='add'&&git.pending.length>1){
   input=document.createElement('select');
   input.setAttribute('aria-label','Cambios a preparar');
   input.add(new Option('Todos',git.pending.join(' ')));
   for(const file of git.pending)input.add(new Option(file,file));
 }
 if(input){$('arg').append(input);input.oninput=preview}
 preview()
}
$('origin').onchange=preview;
$('enterBranch').onchange=preview;
function recorded(name){
 const files=git.nodes[git.refs.get(name)].files;
 const [a,c]=RUTAS.map(f=>files[f]);
 return a&&c?'ambos ecos':a?'eco ámbar':c?'eco cian':'silencio';
}
function preview(){
 const k=selected,arg=$('arg').firstChild?.value.trim()||'';
 let desc=cards[k][4],cmd=example(k);
 if(k==='switch'||k==='merge'){
   cmd='git '+k+' '+arg;
   if(k==='merge'){
     const effect={conflict:'Ambas líneas cambiaron el compás.',same:'La historia ya está incorporada.',advance:'Avance rápido, sin otro anclaje.',combine:'Cambios compatibles.'};
     desc='De '+arg+' hacia '+git.name+'. '+effect[git.relation(arg)];
   }else{
     desc='Viaja a '+arg+'. Encontrarás '+recorded(arg)+'.';
   }
 }else if(k==='branch'){
   const from=$('origin').value,enter=$('enterBranch').checked;
   cmd=(enter?'git switch -c ':'git branch ')+arg+(from===git.name?'':' '+from);
   desc='Anclaje #'+git.refs.get(from)+' · '+recorded(from)+'. '+(enter?'Entrarás en la nueva línea.':'Sigues en '+git.name+'.');
   if(!git.clean)desc+=' Las ediciones pendientes siguen sin confirmar.';
 }else if(k==='add')cmd='git add '+(arg||git.pending.join(' ')||'pulso.txt');
 else if(k==='commit')cmd='git commit -m "'+arg+'"';
 $('effect').textContent=desc;$('preview').textContent=k==='beat'?'Editar pulso.txt':cmd;
 $('transfer').hidden=k==='beat';$('fire').textContent=k==='beat'?'Abrir compás':'Ejecutar ↵';
}
function act(cmd) {
 let result,error=false;
 try {result=partida.ejecutar(['git',cmd])} catch(e){result=e.message;error=true}
 if(!error){historyList.push(cmd); historyPos=historyList.length}
 const line=document.createElement('div');line.textContent='$ '+cmd;
 $('shell').append(line,document.createTextNode(result+'\n'));
 if(!error&&view==='term')$('line').value='';
 const conflict=!error&&git.busy&&!git.applied&&/^git\s+merge\s+/.test(cmd);
 if(!error){
   if(conflict||git.clean)mix=partida.ensayo||compasActual();
   selected=suggest();
 }
 if(error&&view==='cards')return message(result,true);
 const next=conflict&&git.canMix?'beat':view==='cards'&&['git log','git status','git branch'].includes(cmd)?'term':view;
 show(next);
 if(error||next!=='term')message(result.replaceAll('\n',' · '),error);
 if(view==='term')$('shell').scrollTop=$('shell').scrollHeight;
}
function cardValid(){
 if(selected!=='branch')return true;
 const value=$('arg').firstChild.value.trim();
 if(value&&!/\s|^-/.test(value))return true;
 message('Dale un nombre sin espacios ni guion inicial. Por ejemplo, mi-ruta.',true);
 return false;
}
$('fire').onclick=()=>{
 if(!cardValid())return;
 if(selected==='beat')show('beat');else act($('preview').textContent)
};
$('transfer').onclick=()=>{
 if(!cardValid())return;
 const text=$('preview').textContent;
 const fill=()=>{$('line').value=text;show('term')};
 if($('line').value&&$('line').value!==text)modal('¿Sustituir el borrador?','Conservarás el texto actual si cierras este mensaje.','Sustituir',fill);else fill()
};
document.querySelector('form').onsubmit=e=>{e.preventDefault();const cmd=$('line').value.trim();if(cmd)act(cmd)};
$('line').onkeydown=e=>{
 if(!['ArrowUp','ArrowDown'].includes(e.key))return;
 e.preventDefault();
 if(historyPos===historyList.length)draft=$('line').value;
 historyPos=Math.max(0,Math.min(historyList.length,historyPos+(e.key==='ArrowUp'?-1:1)));
 $('line').value=historyList[historyPos]??draft
};
function renderBeat(){
 $('mixTitle').textContent=mix[0]===mix[1]?'¡Al unísono!':'Sincroniza los ecos';
 const board=$('score');board.replaceChildren();
 for(const name of ['','1','2','3','4']){
   const h=document.createElement('span');h.textContent=name;board.append(h)
 }
 for(const [i,name] of ['Ámbar','Cian'].entries()){
   const color=i?'var(--teal)':'var(--gold)',title=document.createElement('span');
   title.textContent=name;title.style.color=color;board.append(title);
   for(let j=1;j<=4;j++){
     const button=document.createElement('button');
     button.style.setProperty('--tone',color);
     button.setAttribute('aria-label',name+' tiempo '+j);button.setAttribute('aria-pressed',String(mix[i]===j));
     button.textContent=mix[i]===j?(i?'◆':'■'):'·';
     button.onclick=()=>{mix[i]=j;partida.ensayar(mix);estadoGuardado();renderBeat();board.children[5+i*5+j].focus({preventScroll:true});light();message('Ensayo local. Aplica la mezcla cuando esté lista.')};
     board.append(button)
   }
 }
}
$('compare').onclick=()=>{
 const format=beats=>[1,2,3,4].map(n=>((beats[0]===n?'A':'')+(beats[1]===n?'C':''))||'-').join('|');
 const alt=git.busy?'\n'+git.incoming+'    '+format(git.nodes[git.refs.get(git.incoming)].beat):'';
 modal('Partitura · pulso.txt',git.name+'    '+format(git.beat)+alt+'\nEnsayo    '+format(mix)+'\n\nA es ámbar y C es cian. Busca el modo de iluminar ambas placas en el mismo tiempo.')
};
$('apply').onclick=()=>{
 try{partida.ejecutar(['compas',[...mix]]);selected=suggest();show('cards');message(git.together?'Los dos ecos llegan juntos. '+hint()[1]:'Se oyen en tiempos distintos. Puedes volver a editar el compás.')}
 catch(e){message(e.message,true)}
};
function light(){
 const [a,c]=view==='beat'?mix:git.track;
 const blocked=view!=='beat'&&git.busy&&!git.applied;
 for(const [id,time] of [['amber',a],['cyan',c]]){
   const on=!blocked&&time&&(time===tick+1 || (git.ready&&view!=='beat'));
   $(id).style.opacity=blocked ? .36 : !time ? 0 : on ? 1 : .78;
   $(id+'Glow').style.opacity=on?1:0
 }
 $('stem').style.opacity=!blocked&&a&&a===c&&((git.ready&&view!=='beat')||a===tick+1)?1:0;
 if(view==='beat')for(let i=1;i<=4;i++)$('score').children[i].classList.toggle('now',i===tick+1);
}
setInterval(()=>{tick=(tick+1)%4;light()},660);
function renderMap(){
 const graph=$('graph'),depth=[],counts=[];
 const slots=git.nodes.map(node=>{
   const x=node.parents.length?1+Math.max(...node.parents.map(p=>depth[p])):0;
   depth.push(x);
   const y=counts[x]||0;
   counts[x]=y+1;
   return [x,y];
 });
 const width=counts.length*135,height=Math.max(2,...counts)*75;
 const positions=slots.map(([col,row])=>[67+135*col,(height-counts[col]*75)/2+26+75*row]);
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 '+width+' '+height);
 svg.setAttribute('width',width);
 svg.setAttribute('height',height);
 const shape=(tag,attrs,text='')=>{
   const child=document.createElementNS(svg.namespaceURI,tag);
   for(const k in attrs)child.setAttribute(k,attrs[k]);
   child.textContent=text;svg.append(child);return child;
 };
 git.nodes.forEach((node,n)=>{
   const [x,y]=positions[n];
   for(const parent of node.parents){
     const [sx,sy]=positions[parent];
     shape('path',{d:'M'+sx+' '+sy+' C'+(sx+55)+' '+sy+' '+(x-55)+' '+y+' '+x+' '+y,fill:'none',stroke:'#aa9bdb','stroke-width':3});
   }
 });
 git.nodes.forEach((node,n)=>{
   const [x,y]=positions[n],[a,c]=RUTAS.map(f=>node.files[f]);
   const label=a&&c?(node.beat[0]&&node.beat[0]===node.beat[1]?'Dueto':'Dos ecos'):a?'Ámbar':c?'Cian':n?'Compás':'Silencio';
   const color=a&&c?'#ffebcc':a?'#ffcf78':c?'#70f4d5':'#cec1ff';
   if(git.head===n)shape('circle',{cx:x,cy:y,r:15,fill:'none',stroke:'white','stroke-width':2});
   shape('circle',{cx:x,cy:y,r:9,fill:color});
   const caption=shape('text',{x,y:y+28,fill:color,'text-anchor':'middle','font-family':'monospace','font-size':13},'#'+n+' '+label);
   const title=document.createElementNS(svg.namespaceURI,'title');
   title.textContent=node.msg;caption.append(title);
 });
 graph.replaceChildren(svg);
 graph.scrollLeft=positions[git.head][0]-graph.clientWidth/2;
 graph.scrollTop=positions[git.head][1]-graph.clientHeight/2;
 $('filter').value='';
 renderBranches();
}
function renderBranches(){
 const branches=$('branches'),query=$('filter').value.trim().toLowerCase();
 branches.replaceChildren();
 for(const name of [git.name,...choices()]){
   if(!name.toLowerCase().includes(query))continue;
   const id=git.refs.get(name);
   const b=document.createElement('button');b.textContent=(name===git.name?'● ':'↗ ')+'#'+id+' '+name;
   if(name===git.name)b.className='here';
   b.title=git.nodes[id].msg;
   b.onclick=()=>{if(name===git.name)return message('Ya estás aquí. '+git.nodes[id].msg);
     if(!git.clean)return message('Antes de viajar, termina el anclaje o la fusión. '+hint()[1]);
     selected='switch';show('cards');$('arg').firstChild.value=name;preview()};
   branches.append(b)
 }
 branches.scrollTop=0;
 if(!branches.childElementCount)branches.textContent='No hay líneas con ese nombre.';
}
$('filter').oninput=renderBranches;
function show(id){
 estadoGuardado();
 const canEdit=git.canMix;
 $('arcade').hidden=!libre||git.busy||!!git.work[RUTAS[0]];
 $('city').hidden=!libre||git.busy||!!git.work[RUTAS[1]];
 if(id==='beat'&&!canEdit)return message('Trae primero el otro eco para editar el compás.');
 view=id;
 tabs.forEach(b=>{const here=b.dataset.tab===id;b.setAttribute('aria-pressed',String(here));b.hidden=b.dataset.tab==='beat'&&!canEdit;$(b.dataset.tab).hidden=!here});
 $('goal').textContent=hint()[0];$('branch').textContent='⑂ '+git.name;$('exit').hidden=!git.ready||id==='beat';
 $('signal').textContent=git.busy?'◆ Fusión pendiente':git.pending.length?'◇ Edición local':git.staged.length?'◉ Preparado':git.ready?'✦ Sincronizados':'✧ '+(git.canMix?'Dos ecos':git.beat[0]?'Eco ámbar':git.beat[1]?'Eco cian':'Silencio');
 message(hint()[1]);
 if(id==='cards')renderCards();
 if(id==='map'){renderMap();message('El círculo blanco marca tu posición. Las ramas con el mismo número comparten anclaje. Elige una para ver la carta de viaje.')}
 if(id==='term'){
   $('prefix').textContent=git.name+' $';
   $('suggest').replaceChildren(...['git status','git log','git branch','git switch -c '+defaultName(),'git add .', ...git.pending.map(f=>'git add '+f),'git add pulso.txt','git commit -m "Unir los ecos"','git merge --abort',...choices().flatMap(n=>['git switch '+n,'git merge '+n])].map(v=>new Option(v,v)));
   $('shell').scrollTop=$('shell').scrollHeight;
   $('line').focus();
 }
 if(id==='beat'){renderBeat();message('El cuadrado y el rombo muestran en qué tiempo llega cada eco.')}
 light()
}
const apiPartidas=document.querySelector('meta[name="gitverse-api"]').content;
const mensajesValidacion={
 lineal:'✓ Verificada · Historia lineal',
 avance:'✓ Verificada · Avance rápido en main',
 automatica:'✓ Verificada · Fusión automática',
 conflicto:'✓ Verificada · Conflicto resuelto',
 pendiente:'Validación pendiente. Tu desenlace sigue disponible. Puedes volver a intentarlo.',
 rechazada:'La API rechazó el recorrido. Tu partida sigue disponible en este navegador.',
 limite:'Esta partida supera los límites de validación. Conservas el desenlace local.'
};
let intento=0;
async function verificarFinal(){
 const actual=++intento;
 const panel=$('verification');
 panel.hidden=false;
 panel.dataset.estado='enviando';
 $('retry').hidden=true;
 $('result').textContent='Comprobando el recorrido…';
 const estado=await solicitarValidacion(apiPartidas,partida.datos);
 if(actual!==intento||panel.hidden||!$('dialog').open)return;
 panel.dataset.estado=estado;
 $('result').textContent=mensajesValidacion[estado];
 $('retry').hidden=estado!=='pendiente';
}
$('retry').onclick=verificarFinal;
$('exit').onclick=()=>{
 const story=git.history().map(n=>git.nodes[n]);
 const resolved=story.some(n=>n.resolved);
 const recap=resolved?'Dos líneas cambiaron el mismo compás de formas incompatibles. Conservaste los recorridos y resolviste el conflicto en pulso.txt.':
   story.some(n=>n.parents.length===2)?'Los cambios de las dos historias eran compatibles. Git pudo combinarlos automáticamente.':
   'La historia de main es lineal. Cada anclaje partió del anterior, así que pudiste sincronizar los ecos sin resolver un conflicto.';
 const extra=libre&&!resolved?'\n\n¿Quieres practicar un conflicto? Cierra este mensaje y elige «Probar solo el final».':'';
 modal('Bit vuelve a casa','Los ecos llegaron juntos en el tiempo '+git.track[0]+'. La puerta de Umbral está abierta.\n\n'+recap+extra,'Jugar de nuevo',reiniciar);
 if(apiPartidas&&location.protocol!=='file:'&&
    (location.origin==='https://gitverse.amplify.app'||apiPartidas==='/v1/partidas'))verificarFinal();
};
tabs.forEach(b=>b.onclick=()=>show(b.dataset.tab));
$('branch').onclick=()=>show('map');
document.addEventListener('keydown',e=>{
 if(puzzle.open||$('dialog').open||e.metaKey||e.ctrlKey||e.altKey)return;
 if(e.key==='Escape'){show('cards');tabs[0].focus();return}
 if(e.target.matches('input,select,textarea'))return;
 const index='ctmp'.indexOf(e.key.toLowerCase());
 if(index>=0){e.preventDefault();show(tabs[index].dataset.tab)}
});
$('shell').textContent='Umbral · Terminal de práctica\nEscribe git status o lleva una carta a la terminal.\n';
if(partida.datos.acciones.length)selected=suggest();
show(partida.ensayo||(git.busy&&!git.applied&&git.canMix)?'beat':'cards');
function comprobarGuardado(){
 try{
   if(!partida.vigente()){
     partida.aviso='La partida cambió en otra pestaña. Recarga para ver los cambios.';
     estadoGuardado();
   }
 }catch{ /* Los errores de almacenamiento se indican al leer o guardar. */ }
}
window.addEventListener('storage',comprobarGuardado);
window.addEventListener('pageshow',e=>{if(e.persisted)comprobarGuardado()});
