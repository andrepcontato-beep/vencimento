/* Ponte (prévia): o sistema aberto responde pedidos de leitura; fechado = "escritório offline". Tudo simulado e com nomes fictícios.
   A resposta sai CIFRADA com chave derivada do segredo do token (HKDF info 'alvpat-cifra-v1' + AES-GCM): nada passa em claro. */
(function(){
'use strict';
if(typeof N==='undefined'||!window.EXTRA||!document.getElementById('exTok'))return;
const en=new TextEncoder(),de=new TextDecoder(),S=crypto.subtle;
const b64=u=>btoa(String.fromCharCode(...new Uint8Array(u)));const ub64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function chave(seg){const k=await S.importKey('raw',en.encode(String(seg)),'HKDF',false,['deriveKey']);
  return S.deriveKey({name:'HKDF',hash:'SHA-256',salt:new Uint8Array(32),info:en.encode('alvpat-cifra-v1')},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function cifra(seg,obj){const iv=crypto.getRandomValues(new Uint8Array(12));return{iv:b64(iv),ct:b64(await S.encrypt({name:'AES-GCM',iv},await chave(seg),en.encode(JSON.stringify(obj))))}}
async function decifra(seg,r){return JSON.parse(de.decode(await S.decrypt({name:'AES-GCM',iv:ub64(r.iv)},await chave(seg),ub64(r.ct))))}
const P={online:false,ultimaCaptura:null,fixos:new Set()};
/* abrir o sistema: captura (simulada na demonstração), atualiza o cofre e fica online */
async function abrir(){let n=null;
  try{if(!(window.COFRE&&COFRE.demo)&&N.autoCaptura){const r=await N.autoCaptura();if(r)n=r.novas}}catch(e){}
  P.ultimaCaptura=new Date().toISOString();P.online=true;const e=EXTRA.ESC();e.ponte={ultimaCaptura:P.ultimaCaptura,novas:n};N.grava();pinta();return{novas:n}}
function fechar(){P.online=false;pinta()}
/* "servidor": confere o token (só a impressão digital), repassa ao sistema aberto, que responde cifrado */
async function pedido(token,consulta){
  const m=/^alvpat_([\w-]{8})_([\w-]{32})$/.exec(String(token||''));const nega={ok:false,status:401,erro:'Token inválido, vencido ou revogado.'};if(!m)return nega;
  const h=await EXTRA.hashAuth(m[2]);const t=EXTRA.ESC().tokens.find(x=>x.id===m[1]&&x.hash===h&&!x.revogado&&new Date(x.expira)>new Date());
  if(!t&&!P.fixos.has(m[1]+':'+h))return nega;
  if(!P.online)return{ok:false,status:503,erro:'Escritório offline: o sistema está fechado. Tente quando estiver aberto.'};
  if(!['prazos','publicacoes'].includes(consulta))return{ok:false,status:400,erro:'Pergunta desconhecida.'};
  const D=N.D,hoje=new Date().toISOString().slice(0,10);
  const dados=consulta==='prazos'?D.prazos.filter(p=>['a aprovar','aprovado'].includes(p.status)).map(p=>({ato:p.ato,fatal:p.fatal,situacao:N.situacao(p)}))
    :Object.values(D.pubs).filter(p=>p.status==='pendente').map(p=>({tipo:(p.sug&&p.sug.tipo)||'Publicação',tribunal:p.tribunal,disponibilizada:p.disp}));
  return{ok:true,status:200,resposta:await cifra(m[2],{consulta,em:hoje,itens:dados})}}
window.PONTE={get online(){return P.online},get ultimaCaptura(){return P.ultimaCaptura},abrir,fechar,pedido,decifra,cifra};
/* ---- painel na aba "API e tokens" ---- */
const css=document.createElement('style');css.textContent='.pt-box{background:var(--up);border:1px solid var(--bd);border-radius:8px;padding:8px;font-size:12px;word-break:break-all;margin-top:6px;max-height:180px;overflow:auto;white-space:pre-wrap}.pt-on{background:var(--okbg);border-color:#b9d6ae;color:#2e6b1f}';document.head.appendChild(css);
function html(){const q=P.ultimaCaptura?new Date(P.ultimaCaptura).toLocaleString('pt-BR'):'—';
  return `<div class="card" id="exPonte"><h2>Ponte <span class="ex-tag">prévia</span></h2>
  <div class="linha"><span class="ex-pill ${P.online?'ok':'vez'}" id="ptSt">${P.online?'Online':'Escritório offline'}</span><small style="color:var(--mut)">Última captura: ${q}</small></div>
  <p style="font-size:13px">Ao abrir o sistema ele captura o DJEN, atualiza o cofre e fica <b>online</b> para as IAs. Fechado, responde <b>"escritório offline"</b>. A resposta sai cifrada com uma chave que só quem tem o token consegue refazer. <b>Simulação com dados fictícios: nenhuma IA real é chamada.</b></p>
  <div class="linha"><button id="ptPed">Simular pedido de uma IA</button><button class="sec" id="ptTg">${P.online?'Simular sistema fechado':'Simular abrir o sistema'}</button></div>
  <div id="ptRes"></div>
  <p style="font-size:12.5px;color:var(--mut);margin-bottom:0"><b>Aviso leve de madrugada <span class="ex-tag">em breve</span></b>: um texto sem dado de cliente, tipo "saiu publicação na OAB tal". O detalhe só aparece ao abrir o sistema.</p></div>`}
function pinta(){const t=document.getElementById('exTok');if(!t||!document.getElementById('a-tok').classList.contains('on'))return;
  let c=document.getElementById('exPonte');const h=document.createElement('div');h.innerHTML=html();
  if(c){const r=document.getElementById('ptRes').innerHTML;c.replaceWith(h.firstElementChild);document.getElementById('ptRes').innerHTML=r}else t.appendChild(h.firstElementChild);liga()}
function liga(){document.getElementById('ptTg').onclick=async()=>{if(P.online)fechar();else await abrir()};
  document.getElementById('ptPed').onclick=async()=>{const out=document.getElementById('ptRes');
    const idb=crypto.getRandomValues(new Uint8Array(6)),sb=crypto.getRandomValues(new Uint8Array(24)),f=u=>btoa(String.fromCharCode(...u)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
    const id=f(idb),seg=f(sb),tok='alvpat_'+id+'_'+seg;P.fixos.add(id+':'+await EXTRA.hashAuth(seg));
    const r=await pedido(tok,'prazos');
    if(!r.ok){out.innerHTML=`<div class="aviso">Resposta ${r.status}: ${r.erro}</div>`;return}
    const claro=await decifra(seg,r.resposta);
    out.innerHTML=`<div class="aviso" style="background:var(--okbg)">Resposta 200. No caminho só viajou texto cifrado:</div><div class="pt-box">${r.resposta.ct.slice(0,160)}…</div><b style="font-size:12px">Decifrado por quem tem o token (${claro.itens.length} prazos):</b><div class="pt-box pt-on">${claro.itens.map(i=>i.ato+' — fatal '+i.fatal+' ('+i.situacao+')').join('\n')||'Nenhum prazo aberto.'}</div>`}}
new MutationObserver(()=>{if(document.getElementById('a-tok').classList.contains('on')&&!document.getElementById('exPonte')&&document.getElementById('exTok').children.length)pinta()}).observe(document.getElementById('exTok'),{childList:true});
window.addEventListener('pagehide',()=>{P.online=false});
abrir();
})();
