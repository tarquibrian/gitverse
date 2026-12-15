'use strict';

const el=id=>document.getElementById(id);
const ruta=document.currentScript.dataset.preguntas;
const api=document.querySelector('meta[name="gitverse-piloto"]').content;
const token=location.hash.slice(1);
const hex=bytes=>Array.from(bytes,n=>n.toString(16).padStart(2,'0')).join('');
let banco,clave,datos,integracion,envio;
const fases=['antes','juego','despues'];

function pantalla(fase,html){
  document.body.classList.toggle('jugando',fase==='juego');
  el('juego').hidden=fase!=='juego';
  if(fase!=='juego')el('sala').replaceChildren();
  el('aviso').textContent='';
  document.querySelectorAll('li').forEach((li,i)=>{
    li.classList.toggle('hecho',i<(fase==='cerrada'?3:fases.indexOf(fase)));
    if(fases[i]===fase)li.setAttribute('aria-current','step');
    else li.removeAttribute('aria-current');
  });
  el('panel').innerHTML=html;
  const h=el('panel').querySelector('h1');
  if(h){h.tabIndex=-1;h.focus({preventScroll:true})}
  window.scrollTo(0,0);
}
function aviso(texto){
  el('aviso').textContent=texto;
  el('aviso').scrollIntoView({block:'nearest'});
}
function error(texto,reintentar=false){
  pantalla('', '<h1>Invitación del piloto</h1><p id="mensaje"></p><div class="acciones">'+
    (reintentar?'<button class="primary" id="reintentar">Reintentar</button>':'')+
    '<a href="index.html">Jugar fuera del piloto →</a></div>');
  el('mensaje').textContent=texto;
  if(reintentar)el('reintentar').onclick=()=>location.reload();
}
function guardar(){localStorage.setItem(clave,JSON.stringify(datos))}
async function enviar(accion,campos={}){
  const control=new AbortController();
  const fin=setTimeout(()=>control.abort(),12000);
  try{
    const r=await fetch(api,{method:'POST',headers:{'Content-Type':'application/json'},
      credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',cache:'no-store',
      signal:control.signal,body:JSON.stringify({accion,token,sesion:datos.sesion,...campos})});
    if(!r.ok)throw r.status;
    const info=await r.json();
    if(!['antes','juego','cerrada'].includes(info.fase))throw Error();
    integracion=info.integracion;
    return info.fase;
  }finally{clearTimeout(fin)}
}
function tratar(codigo){
  if(codigo===410)return error('La invitación venció o el enlace está incompleto. Pide una nueva invitación.');
  if(codigo===409)return error('Esta invitación ya está en uso. Vuelve al navegador donde la iniciaste o pide otro enlace.');
  aviso('No pudimos confirmar el envío. Revisa tu conexión y vuelve a intentarlo con tus respuestas.');
}

function bienvenida(){
  pantalla('antes','<div class="patio" aria-hidden="true"></div>'+
    '<h1>¿Me ayudas a volver a casa?</h1><p>Soy Bit. Hay dos ecos al otro lado del castillo. Necesito tu ayuda para reunirlos.</p>'+
    '<p><b>Unos 15 minutos en computadora.</b> Responde tres preguntas, juega y prueba tres casos nuevos. Puedes pasar al cierre aunque te atasques. Si haces una pausa, abre tu enlace en este mismo navegador.</p>'+
    '<details><summary>Qué se guarda y quién puede verlo</summary>'+
    '<p>Participar es voluntario. El organizador verá tus elecciones por código y si completaste la misión. Para comprobar la solución se envían tus acciones al cruzar la puerta, sustituyendo nombres de ramas y mensajes. Solo se conserva el tipo de recorrido verificado.</p>'+
    '<p>El acceso caduca a los 30 días de emitir el enlace. La eliminación en AWS puede tardar más. Si cierras antes de terminar, quedará lo que ya enviaste. Solo compartiremos cifras agrupadas.</p>'+
    '<p>La partida se guarda aparte en este navegador. Vuelve con el mismo enlace y navegador para continuar. No pedimos nombre, correo ni grabaciones.</p></details>'+
    '<label><input id="acepto" type="checkbox">Acepto participar y que el organizador consulte mis respuestas y el resultado de mi partida.</label>'+
    '<div class="acciones"><a href="index.html">Jugar sin participar</a><button class="primary" id="comenzar" disabled>Empezar →</button></div>');
  el('acepto').onchange=()=>el('comenzar').disabled=!el('acepto').checked;
  el('comenzar').onclick=async()=>{
    el('comenzar').disabled=true;
    try{
      datos=JSON.parse(localStorage.getItem(clave))||{sesion:hex(crypto.getRandomValues(new Uint8Array(32)))};
      guardar();
    }catch{return error('Activa el almacenamiento de este sitio para guardar tu sesión o juega fuera del piloto.')}
    await recuperar();
  };
}
async function recuperar(){
  try{
    const fase=await enviar('estado');
    if(fase==='cerrada')return gracias();
    if(fase==='antes')return encuesta(false);
    if(integracion)delete datos.pendiente;
    if(datos.encuesta)return encuesta(true);
    jugar();
  }catch(e){
    if(e===410||e===409)return tratar(e);
    error('No se pudo consultar tu invitación. Revisa la conexión y vuelve a intentarlo.',true);
  }
}
function encuesta(final){
  const fase=final?'despues':'antes';
  const grupo=banco.preguntas[Number(final)];
  const opciones=grupo.map(([texto,respuestas],i)=>[(i+1)+'. '+texto,[...respuestas,'Aún no lo sé']]);
  if(final)opciones.push(['¿Recibiste ayuda de otra persona?',banco.ayuda],['¿Qué te resultó más difícil?',banco.dificultad]);
  const borrador=datos[fase]||[];
  const preguntas=opciones.map(([texto,lista],i)=>
    '<fieldset><legend>'+texto+'</legend>'+lista.map((opcion,j)=>
      '<label><input required type="radio" name="p'+i+'" value="'+j+'" '+(borrador[i]===j?'checked':'')+'>'+opcion+'</label>'
    ).join('')+'</fieldset>').join('');
  pantalla(fase,'<h1>'+(final?'Tres casos para cerrar el viaje':'Antes de entrar al castillo')+'</h1>'+
    (final?'<div class="nota">'+(integracion?'✦ Completaste la misión. AWS verificó tu recorrido.':'Puedes enviar tus respuestas aunque no hayas cruzado la puerta.')+'</div>':'')+
    '<p>Elige una opción por pregunta. Si tienes dudas, puedes marcar «Aún no lo sé».</p>'+
    '<form id="preguntas">'+preguntas+'<div class="acciones">'+(final?'<button type="button" id="volver">← Volver a la partida</button>':'')+
    '<button class="primary" type="submit">'+(final?'Enviar y terminar':'Ir a la aventura →')+'</button></div></form>');
  const form=el('preguntas');
  const valores=()=>opciones.map((_,i)=>form.elements['p'+i].value===''?null:Number(form.elements['p'+i].value));
  form.onchange=()=>{datos[fase]=valores();guardar()};
  if(final)el('volver').onclick=jugar;
  form.onsubmit=async e=>{
    e.preventDefault();
    const lista=valores(),grupo=lista.slice(0,3);
    if(lista.includes(null))return aviso('Revisa las preguntas que faltan.');
    for(const campo of form.elements)campo.disabled=true;
    try{
      if(final&&datos.pendiente&&!integracion)await confirmarVictoria();
      const estado=final?await enviar('cierre',{despues:grupo,ayuda:lista[3],dificultad:lista[4]}):
        await enviar('inicio',{antes:grupo,acepto:true});
      if(estado==='cerrada')return gracias(final?grupo:null);
      delete datos.antes;
      jugar();
    }catch(e){
      for(const campo of form.elements)campo.disabled=false;
      tratar(e);
    }
  };
}

function gracias(respuestas){
  let resumen='';
  if(respuestas){
    const aciertos=banco.preguntas[1].filter((q,i)=>q[2]===respuestas[i]).length;
    resumen='<h2>Acertaste '+aciertos+' de 3 casos al final</h2>'+banco.preguntas[1].map((q,i)=>
      '<div class="nota"><strong>'+(respuestas[i]===q[2]?'✓ ':'Para repasar · ')+banco.temas[i]+'</strong><p>'+q[1][q[2]]+'</p></div>').join('');
  }
  pantalla('cerrada','<h1>¡Gracias por ayudar a Bit!</h1><p>Respuestas recibidas. Tu participación ha terminado.</p>'+resumen+'<a href="index.html">Volver a GitVerse →</a>');
  datos={sesion:datos.sesion};
  guardar();
  for(const nombre of Object.keys(localStorage))if(nombre.startsWith(clave+':'))localStorage.removeItem(nombre);
}

async function confirmarVictoria(){
  if(!datos.pendiente||integracion)return;
  if(!envio)envio=enviar('victoria',{partida:datos.pendiente}).then(()=>{
    delete datos.pendiente;guardar();
    el('resultado').textContent='✓ Partida verificada';
  }).finally(()=>{envio=null});
  await envio;
}
async function validar(partida){
  if(integracion)return integracion;
  try{datos.pendiente=paraVerificar(partida);guardar()}catch{return 'limite'}
  try{await confirmarVictoria();return integracion}
  catch(e){
    if([400,413,422].includes(e)){delete datos.pendiente;guardar();return 'rechazada'}
    el('resultado').textContent='Verificación pendiente. Reintenta al cerrar.';
    return 'pendiente';
  }
}
async function terminar(){
  el('fin').disabled=true;
  if(envio)await envio.catch(()=>{});
  datos.encuesta=true;
  guardar();encuesta(true);
}
function jugar(){
  datos.encuesta=false;guardar();
  pantalla('juego','');
  el('resultado').textContent=integracion?'✓ Partida verificada':'Puedes responder aunque no termines.';
  el('fin').disabled=false;
  el('fin').onclick=terminar;
  window.piloto={validar,terminar,almacen:{
    getItem:k=>localStorage.getItem(clave+':'+k),
    setItem:(k,v)=>localStorage.setItem(clave+':'+k,v),
    removeItem:k=>localStorage.removeItem(clave+':'+k)
  }};
  const marco=document.createElement('iframe');
  marco.title='Aventura de Bit';
  marco.src='docs/arte/interfaz.html?aventura&piloto';
  el('sala').replaceChildren(marco);
  if(datos.pendiente)confirmarVictoria().catch(()=>{el('resultado').textContent='Verificación pendiente.'});
}
async function iniciar(){
  if(!/^[a-f0-9]{64}$/.test(token)||!api)return error('Necesitas un enlace de invitación completo para participar.');
  try{
    const resumen=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token));
    clave='gitverse:piloto:'+hex(new Uint8Array(resumen));
    banco=await (await fetch(ruta)).json();
    datos=JSON.parse(localStorage.getItem(clave));
    if(datos?.sesion)await recuperar();
    else bienvenida();
  }catch{error('No se pudo abrir la prueba. Comprueba la conexión y el almacenamiento del navegador.',true)}
}
iniciar();
