/* Desfazer em Processos: toda escolha (marcar, descartar, aprovar, mudar data, assumir, tirar do acervo, salvar…) mostra "Desfazer" na hora.
   Guarda só o que aquela ação mudou e devolve exatamente isso; capturas e leituras da IA que chegarem no meio não são tocadas. */
(()=>{
const css=document.createElement('style');css.textContent=`#dfz{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:40;display:flex;align-items:center;gap:6px;max-width:calc(100% - 20px);box-sizing:border-box;background:#211e16;color:#fff;border-radius:16px;padding:6px 6px 6px 16px;font-size:14.5px;box-shadow:0 10px 30px #0006}#dfz[hidden]{display:none}#dfz span{min-width:0}#dfz button{min-height:44px;border:0;border-radius:12px;background:#f0d08a;color:#211e16;font-weight:700;font-size:14.5px;padding:0 16px;white-space:nowrap}#dfz button.x{background:none;color:#d3cdbc;padding:0 12px;font-size:20px}`;document.head.append(css);
const B=document.createElement('div');B.id='dfz';B.hidden=true;B.setAttribute('role','status');B.innerHTML='<span></span><button type="button" id="qDesf">Desfazer</button><button type="button" class="x" aria-label="Fechar">×</button>';document.body.append(B);
const J=x=>JSON.stringify(x,(k,v)=>k==='ia'?undefined:v),K=['pubs','procs'];
const foto=()=>{const D=N.D,o={prazos:{}};K.forEach(k=>{o[k]={};for(const i in D[k])o[k][i]=J(D[k][i])});D.prazos.forEach(p=>o.prazos[p.id]=J(p));o.zap=J(D.zapIn||[]);return o};
let antes=null,t0=0,msg='',rot='',tm=0,ult=null,voltando=false,marcado=false;
const pega=e=>{if(voltando||e.target.closest&&e.target.closest('#dfz'))return;const b=e.target.closest&&e.target.closest('button,select,input,a');if(!b)return;antes=foto();t0=Date.now();msg='';rot=(b.textContent||'').trim()};
['click','change'].forEach(t=>document.addEventListener(t,pega,true));
/* o aviso da própria ação vira o texto da barra, em vez de aparecer duas vezes */
const toast0=toast;const T=(m,ms)=>{if(antes&&Date.now()-t0<900&&!/^IA/.test(m)){msg=m;setTimeout(()=>{if(msg===m&&B.hidden)toast0(m,ms)},60);return}toast0(m,ms)};
toast=T;
function confere(){marcado=false;if(!antes||voltando||Date.now()-t0>1500)return;const D=N.D,L=[];
  K.forEach(k=>{new Set([...Object.keys(antes[k]),...Object.keys(D[k])]).forEach(i=>{const a=antes[k][i],d=D[k][i]&&J(D[k][i]);if(a!==d)L.push([k,i,a])})});
  const pz={};D.prazos.forEach(p=>pz[p.id]=J(p));new Set([...Object.keys(antes.prazos),...Object.keys(pz)]).forEach(i=>{if(antes.prazos[i]!==pz[i])L.push(['prazos',i,antes.prazos[i]])});
  if(antes.zap!==J(D.zapIn||[]))L.push(['zap','',antes.zap]);
  if(!L.length)return;
  /* captura do Diário traz dezenas de itens novos: não é escolha, não entra */
  if(L.length>60&&L.every(x=>!x[2]))return;
  const nz=D.prazos.find(p=>antes.prazos[p.id]===undefined),desc=L.some(([k,i,a])=>k==='pubs'&&a&&D.pubs[i]&&JSON.parse(a).status==='pendente'&&D.pubs[i].status==='processada');
  livre=null;ult=L;antes=foto();B.firstChild.textContent=msg||(nz?'Prazo marcado: '+N.br(nz.fatal):desc?'Intimação descartada':'Feito: '+(rot&&rot.length<40?rot:'alteração salva'));
  B.hidden=false;clearTimeout(tm);tm=setTimeout(()=>B.hidden=true,15000)}
N.ouvir(()=>{if(antes&&!voltando&&!marcado){marcado=true;setTimeout(confere,0)}});
/* desfazer de uma escolha que não mexe nos dados (ex.: deixar para depois) */
let livre=null;window.DESFAZ=(m,f)=>{ult=null;livre=f;B.firstChild.textContent=m;B.hidden=false;clearTimeout(tm);tm=setTimeout(()=>B.hidden=true,15000)};
B.children[1].onclick=()=>{if(livre){const f=livre;livre=null;B.hidden=true;return f()}if(!ult)return;voltando=true;const D=N.D;ult.forEach(([k,i,a])=>{
    if(k==='zap'){D.zapIn=JSON.parse(a);return}
    if(k==='prazos'){const j=D.prazos.findIndex(p=>p.id===i);if(a===undefined){if(j>=0)D.prazos.splice(j,1)}else if(j>=0)D.prazos[j]=JSON.parse(a);else D.prazos.push(JSON.parse(a));return}
    if(a===undefined){delete D[k][i];return}const ia=D[k][i]&&D[k][i].ia;D[k][i]=JSON.parse(a);if(ia)D[k][i].ia=ia});
  ult=null;antes=null;B.hidden=true;N.grava();desenha();voltando=false;toast0('Desfeito')};
B.children[2].onclick=()=>{B.hidden=true};
})();
