/* Casca do sistema: entrada (ENTRAR / lembrar neste dispositivo), menu do topo, painel, ⚙ e ☁ */
(function(){
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('on'),2600)};
let novo=false,salvo=false,noApp=false;

/* ---------- entrada ---------- */
function modo(){
  const b=$('#lgBox');b.classList.toggle('novo',novo);b.classList.toggle('salvo',salvo&&!novo);
  $('#entrar').textContent=novo?'CRIAR SENHA MESTRA':'ENTRAR';
  $('#lgLnk').hidden=!novo;$('#lgAviso').hidden=!novo;$('#erroTrava').textContent='';
  $('#lem').checked=novo?false:salvo?true:$('#lem').checked;
}
function mostraLogin(descanso){
  noApp=false;$('#shell').hidden=true;$('#login').hidden=false;$('#pw').value='';$('#pw2').value='';
  try{sessionStorage.removeItem('loc.entrou')}catch(e){}
  if(descanso&&COFRE.aberto()){salvo=true;novo=false}
  modo();if(!salvo)setTimeout(()=>$('#pw').focus(),50)
}
async function abreApp(){
  $('#login').hidden=true;$('#shell').hidden=false;noApp=true;
  try{sessionStorage.setItem('loc.entrou','1')}catch(e){}
  if(!abreApp.ok){abreApp.ok=true;relogio();setInterval(relogio,1000)}
  if(window.NUCLEO){try{await NUCLEO.iniciarCofre();if(COFRE.demo)await NUCLEO.semeiaDemo(await COFRE.listar())}catch(e){console.warn(e)}}
  if(window.CASOS){CASOS.ouvir(casosAtual);try{await CASOS.carrega()}catch(e){console.warn(e)}}
  await window.CLI.entra();
  const h=(location.hash||'').replace('#','');ir(['painel','clientes','casos','fin','modelos','certidoes','proc','whats','esc','pdf','site','changelog'].includes(h)?h:'painel');
  procBadge();if(window.NUCLEO)NUCLEO.autoCaptura().then(r=>{procBadge();if(r&&r.novas)toast('DJEN: '+r.novas+' publicação(ões) nova(s) — veja em Processos')}).catch(()=>{});
}
async function entrar(){
  const er=$('#erroTrava');er.textContent='';
  try{
    if(novo){if($('#pw').value!==$('#pw2').value)throw new Error('As senhas não conferem.');await COFRE.criar($('#pw').value)}
    else if(COFRE.demo){await COFRE.abrir('demonstracao')}
    else if(salvo){
      if(!(await COFRE.retomar())){salvo=false;modo();throw new Error('Não consegui abrir com a chave deste dispositivo — digite a senha mestra.')}
    }else await COFRE.abrir($('#pw').value);
    if(!COFRE.demo&&!(salvo&&!novo)){if($('#lem').checked)await COFRE.lembrarDispositivo();else await COFRE.esquecerDispositivo()}
    await abreApp();
  }catch(e){er.textContent=e.message}
}
$('#entrar').onclick=entrar;
$('#lem').onchange=async e=>{
  if(novo)return;
  if(!e.target.checked){if(salvo){salvo=false;modo();$('#lem').checked=false;$('#pw').focus()}}
  else if(!salvo&&await COFRE.temDispositivo()){salvo=true;modo()}
};
['#pw','#pw2'].forEach(s=>$(s).onkeydown=e=>{if(e.key==='Enter')entrar()});
$('#fImp0').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const r=await COFRE.importar(f);toast(`Restaurado: ${r.clientes} cliente(s), ${r.arquivos} arquivo(s)`);boot()}catch(x){alert(x.message)}};
$('#bNuvem0').onclick=async()=>{const er=$('#erroTrava');er.textContent='';
  try{if(!SYNC.configurado())throw new Error('A nuvem ainda não está configurada neste site.');
    er.textContent='Entrando e baixando…';const st=await SYNC.executar(true);
    if(st&&st.novoAparelho){er.textContent='';return boot()}
    throw new Error(st&&st.vazio?'Não há cofre na nuvem para esta conta (envie primeiro a partir do aparelho que já tem os clientes).':'Não foi possível baixar.')}
  catch(e){er.textContent=e.message==='SEM_CONFIG'?'A nuvem ainda não está configurada neste site.':e.message}};

async function bootDemo(){
  if(!(await COFRE.configurado())){await COFRE.criar('demonstracao');await window.DEMO_SEED()}
  novo=false;salvo=true;
  let entrou=false;try{entrou=sessionStorage.getItem('loc.entrou')==='1'}catch(e){}
  if(entrou&&await COFRE.retomar())return abreApp();
  $('#login').hidden=false;modo();
  try{await COFRE.abrir('demonstracao')}catch(e){$('#erroTrava').textContent='Falha ao abrir a demonstração.';return}
  await abreApp()
}
async function boot(){
  if(COFRE.demo)return bootDemo();
  novo=!(await COFRE.configurado());salvo=false;
  let entrou=false;try{entrou=sessionStorage.getItem('loc.entrou')==='1'}catch(e){}
  if(!novo&&entrou&&await COFRE.retomar())return abreApp();
  if(!novo&&await COFRE.temDispositivo())salvo=true;
  $('#login').hidden=false;modo();if(!salvo)setTimeout(()=>(novo?$('#pw'):$('#pw')).focus(),50);
}

/* ---------- menu / telas ---------- */
const frames={fin:'#fr-fin',changelog:'#fr-cl',proc:'#fr-proc',casos:'#fr-casos',esc:'#fr-esc',pdf:'#fr-pdf',site:'#fr-site'};
function ir(v){
  $$('.view').forEach(x=>x.classList.toggle('on',x.id==='v-'+v));
  $$('.topo button.m').forEach(b=>b.classList.toggle('on',b.dataset.v===v));
  const f=frames[v]&&$(frames[v]);if(f&&!f.getAttribute('src'))f.src=f.dataset.src;
  if(v==='whats'){zapInfo();zapBadge()}
  try{history.replaceState(null,'','#'+v)}catch(e){}window.scrollTo(0,0);
}
$$('.topo button.m').forEach(b=>b.onclick=()=>ir(b.dataset.v));
$('#bCl').onclick=()=>ir('changelog');
$('#logoB').onclick=()=>mostraLogin(true);
$$('[data-md]').forEach(a=>a.onclick=e=>{e.preventDefault();$('#fr-md').src=a.getAttribute('href');$('#mdMenu').hidden=true;$('#mdFrWrap').hidden=false});
$('#mdVolta').onclick=()=>{$('#mdFrWrap').hidden=true;$('#mdMenu').hidden=false;$('#fr-md').removeAttribute('src')};


/* ---------- Painel: organizar blocos (🔒/🔓) ---------- */
const KPIW=['k-intim','k-prazos','k-aud'];
const PDEF={K:KPIW.slice(),L:['resumo','agenda','prazos','audiencias','partos','parados'],R:['relogio','calendario']};
let play=null;
function pLoad(){let l=null;try{l=JSON.parse(localStorage.getItem('painel.layout'))}catch(e){}
  const ids=$$('#hPool .w, #hGrid .w').map(w=>w.dataset.w),ok=a=>Array.isArray(a)?a.filter(i=>ids.includes(i)):[];
  play=l&&l.L&&l.R?{K:ok(l.K||[]),L:ok(l.L),R:ok(l.R)}:JSON.parse(JSON.stringify(PDEF));
  /* widgets KPI (intimações, prazos, audiências): entram uma vez, na faixa do topo, em layouts já salvos */
  try{if(!localStorage.getItem('painel.kpis')){localStorage.setItem('painel.kpis','1');KPIW.forEach(i=>{if(!play.K.includes(i)&&!play.L.includes(i)&&!play.R.includes(i))play.K.push(i)});pSave()}}catch(e){}
  /* bloco novo 'Prazos judiciais': entra uma vez abaixo da agenda em layouts já salvos */
  try{if(!localStorage.getItem('painel.prazos')){localStorage.setItem('painel.prazos','1');if(!play.L.includes('prazos')&&!play.R.includes('prazos')){const i=play.L.indexOf('agenda');play.L.splice(i<0?play.L.length:i+1,0,'prazos');pSave()}}}catch(e){}
  /* bloco 'Audiências previstas' (agora alimentado também pelo DJEN): entra uma vez logo abaixo dos prazos em layouts já salvos */
  try{if(!localStorage.getItem('painel.audi')){localStorage.setItem('painel.audi','1');if(!play.L.includes('audiencias')&&!play.R.includes('audiencias')){const i=play.L.indexOf('prazos');play.L.splice(i<0?play.L.length:i+1,0,'audiencias');pSave()}}}catch(e){}
  const dup=new Set();['K','L','R'].forEach(k=>play[k]=play[k].filter(i=>!dup.has(i)&&dup.add(i)))}
function pSave(){try{localStorage.setItem('painel.layout',JSON.stringify(play))}catch(e){}}
function pRender(){
  const all={};$$('.w').forEach(w=>all[w.dataset.w]=w);
  ['K','L','R'].forEach(k=>play[k].forEach(i=>$('#col'+k).appendChild(all[i])));
  const on=new Set([...play.K,...play.L,...play.R]);
  Object.keys(all).forEach(i=>{if(!on.has(i))$('#hPool').appendChild(all[i])});
  $$('.w').forEach(w=>{if(!w.querySelector('.wc')){const c=document.createElement('div');c.className='wc';
    c.innerHTML='<button type="button" class="sec mini" data-a="up" title="Subir">▲</button><button type="button" class="sec mini" data-a="dn" title="Descer">▼</button><button type="button" class="sec mini" data-a="lado" title="Mudar de lado">⇄</button><button type="button" class="sec mini" data-a="rm" title="Remover do painel">✕</button>';
    w.appendChild(c);w.draggable=false;
    c.onclick=e=>{const b=e.target.closest('button');if(b)pAcao(w.dataset.w,b.dataset.a)}}});
  $('#hTrayB').innerHTML=Object.keys(all).filter(i=>!on.has(i)).map(i=>`<button type="button" class="sec mini" data-add="${i}">+ ${all[i].dataset.nome}</button>`).join('')||'<small style="color:var(--mut)">nenhum — todos estão no painel</small>';
  $$('[data-add]').forEach(b=>b.onclick=()=>{const i=b.dataset.add;(i.startsWith('k-')?play.K:play.R.length<play.L.length?play.R:play.L).push(i);pSave();pRender()});
  $$('.w').forEach(w=>w.draggable=$('#v-painel').classList.contains('org'));
  try{if(window.CLI&&CLI.aviso)CLI.aviso()}catch(e){}}
function pAcao(i,a){
  const k=play.K.includes(i)?'K':play.L.includes(i)?'L':'R',arr=play[k],x=arr.indexOf(i);
  if(a==='up'&&x>0)[arr[x-1],arr[x]]=[arr[x],arr[x-1]];
  else if(a==='dn'&&x<arr.length-1)[arr[x+1],arr[x]]=[arr[x],arr[x+1]];
  else if(a==='lado'){arr.splice(x,1);play[i.startsWith('k-')?{K:'L',L:'R',R:'K'}[k]:(k==='L'?'R':'L')].push(i)}
  else if(a==='rm')arr.splice(x,1);
  pSave();pRender()}
$('#bOrg').onclick=()=>{const v=$('#v-painel'),on=!v.classList.contains('org');v.classList.toggle('org',on);
  $('#bOrg').textContent=on?'🔓':'🔒';$('#bOrg').classList.toggle('on',on);$('#bOrg').setAttribute('aria-pressed',on);$('#hTray').hidden=!on;pRender()};
$('#bOrgPad').onclick=()=>{play=JSON.parse(JSON.stringify(PDEF));pSave();pRender()};
let arr=null;
document.addEventListener('dragstart',e=>{const w=e.target.closest&&e.target.closest('.w');if(w&&$('#v-painel').classList.contains('org')){arr=w.dataset.w;w.classList.add('arrasta');e.dataTransfer.setData('text/plain',arr);e.dataTransfer.effectAllowed='move'}});
document.addEventListener('dragend',()=>{arr=null;$$('.w.arrasta').forEach(w=>w.classList.remove('arrasta'))});
$$('#v-painel .col, #colK').forEach(col=>{col.ondragover=e=>{if(arr)e.preventDefault()};
  col.ondrop=e=>{if(!arr)return;e.preventDefault();const alvo=e.target.closest('.w'),k=col.dataset.col;
    ['K','L','R'].forEach(z=>play[z]=play[z].filter(i=>i!==arr));
    const pos=alvo&&alvo.dataset.w!==arr?play[k].indexOf(alvo.dataset.w):-1;
    if(pos>=0)play[k].splice(pos,0,arr);else play[k].push(arr);pSave();pRender()}});
pLoad();pRender();
/* widgets KPI: clique (ou Enter) abre a aba certa do módulo Processos; fora do modo organizar */
function irProc(a){try{sessionStorage.setItem('proc.aba',a)}catch(e){}ir('proc');const f=$('#fr-proc');try{f&&f.contentWindow&&f.contentWindow.postMessage({loc:'proc.aba',a},'*')}catch(e){}}
/* abrir Meus casos (com filtro/atalho) e o Escritório numa aba; WhatsApp = atalhos para o que já existe */
/* o atalho vai por sessionStorage (iframe ainda não carregado) e por mensagem (já carregado); se já estava carregado, apaga o recado para não valer numa recarga futura */
function irMod(sel,chave,val,msg,v){const fr=$(sel),had=!!(fr&&fr.getAttribute('src'));try{sessionStorage.setItem(chave,val)}catch(e){}ir(v);try{fr&&fr.contentWindow&&fr.contentWindow.postMessage(msg,'*')}catch(e){}if(had){try{sessionStorage.removeItem(chave)}catch(e){}}}
function irCasos(f){irMod('#fr-casos','casos.f',JSON.stringify(f||{}),{loc:'casos.f',f:f||{}},'casos')}
function irEsc(a){irMod('#fr-esc','esc.aba',a,{loc:'esc.aba',a},'esc')}
function irFin(a){irMod('#fr-fin','fin.aba',a,{loc:'fin.aba',a},'fin')}
function abreKw(k){if(k.dataset.casos!=null)irCasos(k.dataset.casos?{sit:k.dataset.casos}:{});else if(k.dataset.fin)irFin(k.dataset.fin);else if(k.dataset.ir)ir(k.dataset.ir);else irProc(k.dataset.aba)}
document.addEventListener('click',e=>{const k=e.target.closest&&e.target.closest('.kw');if(k&&!$('#v-painel').classList.contains('org'))abreKw(k)});
document.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const k=e.target.closest&&e.target.closest('.kw');if(k&&!$('#v-painel').classList.contains('org')){e.preventDefault();abreKw(k)}});
document.addEventListener('click',e=>{const z=e.target.closest&&e.target.closest('[data-wz]');if(!z)return;const a=z.dataset.wz;if(a==='clientes')ir('clientes');else irEsc(a)});
function zapInfo(){try{const n=(window.NUCLEO&&NUCLEO.C&&NUCLEO.C.leads||[]).length,b=$('#wzLeads');if(b){b.hidden=!n;b.textContent=n}}catch(e){}}
/* selo de Meus casos = casos com passo vencido; e re-desenha os widgets do Painel que dependem dos casos */
function casosAtual(){try{const n=window.CASOS&&CASOS.pronto?CASOS.atrasados().length:0,b=$('#bdgCasos');if(b){b.hidden=!n;b.textContent=n||''}}catch(e){}try{if(window.CLI&&CLI.cal&&noApp)CLI.cal()}catch(e){}}
window.addEventListener('message',e=>{const d=e.data;if(!d)return;if(d.loc==='casos.mudou'&&window.CASOS)CASOS.carrega().catch(()=>{});
  /* janela aberta dentro de Meus casos: encaixa o módulo na tela para o botão Salvar nunca ficar abaixo da dobra */
  if(d.loc==='casos.modal'){const f=$('#fr-casos');if(!f)return;const r=f.getBoundingClientRect();if(r.bottom>innerHeight||r.top<64){try{window.scrollTo({top:Math.max(0,scrollY+r.top-72),behavior:'auto'})}catch(x){}}}});

/* ---------- relógio ---------- */
function relogio(){const d=new Date(),z=n=>String(n).padStart(2,'0'),h=$('#hora');if(!h)return;
  h.textContent=z(d.getHours())+':'+z(d.getMinutes())+':'+z(d.getSeconds());
  const t=d.toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long',year:'numeric'});$('#dia').textContent=t.charAt(0).toUpperCase()+t.slice(1)}

/* ---------- ⚙ configurações / ☁ / 👁 ---------- */
const autoOn=()=>{try{return localStorage.getItem('sync.auto')!=='0'}catch(e){return true}};
function marcaAuto(){$('#auto').checked=autoOn();$('#bNuvem').classList.toggle('auto',autoOn())}
/* leitura de documentos com IA: liga/desliga neste aparelho (localStorage) */
function iaMarca(){let on='0',mod='';try{on=localStorage.getItem('ia.on')||'0';mod=localStorage.getItem('ia.modelo')||''}catch(e){}
  $('#iaOn').checked=on==='1'&&!COFRE.demo;$('#iaOn').disabled=!!COFRE.demo;$('#iaModelo').value=mod;$('#iaRes').textContent=COFRE.demo?'Indisponível na demonstração.':''}
$('#iaOn').onchange=()=>{try{localStorage.setItem('ia.on',$('#iaOn').checked?'1':'0')}catch(e){}};
$('#iaModelo').onchange=()=>{try{localStorage.setItem('ia.modelo',$('#iaModelo').value)}catch(e){}};
$('#iaTesta').onclick=async()=>{const r=$('#iaRes');r.style.color='';r.textContent='Testando…';
  try{const x=await SYNC.chamarFuncao('ler-documento',{acao:'teste'});r.style.color='var(--ok,#2e7d32)';r.textContent='✔ Conectado. Modelo padrão: '+x.modelo+(x.chave?'':' — mas falta a chave do OpenRouter no servidor')}
  catch(e){r.style.color='var(--red,#b3261e)';r.textContent='✖ '+e.message}};
$('#bCfg').onclick=()=>{marcaAuto();iaMarca();$('#erroCfg').textContent='';const u=window.SYNC&&SYNC.ultima&&SYNC.ultima();$('#ult').textContent=u?'Última sincronização: '+new Date(u).toLocaleString('pt-BR'):'';$('#cfg').hidden=false};
$('#cfgX').onclick=()=>$('#cfg').hidden=true;
$('#cfg').onclick=e=>{if(e.target.id==='cfg')$('#cfg').hidden=true};
$('#auto').onchange=e=>{try{localStorage.setItem('sync.auto',e.target.checked?'1':'0')}catch(x){}marcaAuto();toast(e.target.checked?'Sincronização automática ligada':'Sincronização automática desligada')};
$('#cfgSinc').onclick=()=>{$('#cfg').hidden=true;$('#bNuvem').click()};
$('#bEsq').onclick=async()=>{await COFRE.esquecerDispositivo();toast('Este dispositivo não guarda mais a senha')};
$('#bSenhaM').onclick=async()=>{
  const er=$('#erroCfg');er.textContent='';
  try{if($('#pn1').value!==$('#pn2').value)throw new Error('As senhas novas não conferem.');
    await COFRE.trocarSenha($('#pa').value,$('#pn1').value);
    ['#pa','#pn1','#pn2'].forEach(s=>$(s).value='');$('#cfg').hidden=true;toast('Senha mestra alterada');
    if(window.SYNC&&SYNC.configurado()&&autoOn())SYNC.executar(false).catch(()=>{});
  }catch(e){er.textContent=e.message}};
/* ---------- ☁ Sincronização e arquivos: resolver erros de dentro do sistema ----------
   Lista o que a nuvem recusou, o que está só neste aparelho e os maiores arquivos do cofre, com ações:
   manter só neste aparelho (cancela o envio), voltar a enviar, tentar de novo, baixar uma cópia e apagar de vez. */
const fmtTam=b=>{const m=b/1048576;return m>=10?Math.round(m)+' MB':m>=.1?(Math.round(m*10)/10+'').replace('.',',')+' MB':Math.max(1,Math.round(b/1024))+' KB'};
async function desenhaSinc(){
  const box=$('#sincCorpo');if(!box)return;
  let arqs=[],clis=[],sem=new Set(),rec=new Set();
  try{arqs=await COFRE.resumoArquivos();clis=await COFRE.listar();sem=new Set(await SYNC.semNuvem());rec=new Set(SYNC.recusados())}catch(e){}
  const nomeCli=Object.fromEntries(clis.map(c=>[c.id,c.nome||'(sem nome)'])),R=SYNC.resultado(),porId=new Map(arqs.map(a=>[a.id,a])),msgDe={};
  R.falhas.forEach(f=>msgDe[f.id]=f.msg);
  const falhou=new Set([...R.falhas.map(f=>f.id),...rec].filter(id=>porId.has(id)&&!sem.has(id)));
  const lixo=a=>a.lixeira?'<span class="chp o">na lixeira</span>':'';
  const linha=(a,acoes,extra)=>`<div class="sl"><div class="n"><b>${esc(nomeCli[a.cid]||'(cliente removido)')}</b> — ${esc(a.nome)} <span class="chp">${fmtTam(a.tamanho)}</span>${lixo(a)}${sem.has(a.id)?'<span class="chp o">só neste aparelho</span>':''}${extra?'<small>'+esc(extra)+'</small>':''}</div><div class="ac">${acoes.map(([k,t,c])=>`<button type="button" class="${c||'sec'} mini" data-sa="${k}" data-id="${esc(a.id)}">${t}</button>`).join('')}</div></div>`;
  const rodando=SYNC.rodando(),cfg=SYNC.configurado();
  let h='';
  /* estado */
  if(!cfg)h+='<div class="sinc-err">A nuvem não está ativa neste modo (demonstração ou sem projeto Supabase). Os arquivos abaixo existem só neste aparelho.</div>';
  else if(rodando)h+='<p>Sincronizando agora…</p>';
  else if(R.erro)h+='<div class="sinc-err"><b>Último erro:</b> '+esc(R.erro)+'</div>';
  else if(R.em)h+='<p style="margin:6px 0">'+(R.falhas.length?'⚠ ':'✔ ')+'Última sincronização às '+new Date(R.em).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})+(R.falhas.length?' — '+R.falhas.length+' arquivo(s) não subiram.':'.')+'</p>';
  else h+='<p style="margin:6px 0;color:var(--mut)">Ainda não sincronizou neste aparelho desde que a página abriu.</p>';
  if(cfg)h+='<div class="linha"><button type="button" id="sincGo"'+(rodando?' disabled':'')+'>☁ '+(R.erro||R.falhas.length?'Tentar de novo':'Sincronizar agora')+'</button>'+(R.erro?'<button type="button" class="sec" id="sincRel">Entrar na nuvem de novo</button>':'')+'</div><small style="color:var(--mut);display:block;margin-top:6px">Depois de resolver um arquivo abaixo, a sincronização roda sozinha. Os erros que não forem de arquivo aparecem em “Último erro”.</small>';
  /* 1) não subiram */
  const L1=[...falhou].map(id=>porId.get(id));
  h+='<div class="sinc-h">Arquivos que não subiram para a nuvem</div>';
  h+=L1.length?L1.map(a=>linha(a,[['aqui','Manter só neste aparelho'],['tenta','Tentar de novo'],['baixa','Baixar cópia'],['apaga','Apagar de vez','perigo']],msgDe[a.id]?msgDe[a.id].replace(/\s*\[original:.*$/,''):'A nuvem recusou este arquivo (tamanho).')).join(''):'<p style="margin:4px 0;color:var(--mut)">Nenhum.</p>';
  /* 2) só neste aparelho */
  const L2=[...sem].filter(id=>porId.has(id)).map(id=>porId.get(id));
  h+='<div class="sinc-h">Mantidos só neste aparelho (não vão para a nuvem)</div>';
  h+=L2.length?L2.map(a=>linha(a,[['volta','Voltar a enviar'],['baixa','Baixar cópia'],['apaga','Apagar de vez','perigo']])).join(''):'<p style="margin:4px 0;color:var(--mut)">Nenhum.</p>';
  /* 3) maiores arquivos do cofre */
  const L3=arqs.filter(a=>!falhou.has(a.id)&&!sem.has(a.id)).sort((a,b)=>b.tamanho-a.tamanho).slice(0,8);
  h+='<div class="sinc-h">Maiores arquivos do cofre</div><small style="color:var(--mut)">Inclui os da lixeira: “Excluir” no cliente só manda o arquivo para a lixeira, ele continua ocupando espaço aqui.</small>';
  h+=L3.length?L3.map(a=>linha(a,[['aqui','Manter só neste aparelho'],['baixa','Baixar cópia'],['apaga','Apagar de vez','perigo']],a.lixeira?'Na lixeira: não é enviado à nuvem enquanto ficar lá.':'')).join(''):'<p style="margin:4px 0;color:var(--mut)">Nenhum arquivo no cofre.</p>';
  box.innerHTML=h;
}
async function abreSinc(){$('#mSinc').hidden=false;await desenhaSinc()}
window.abreSinc=abreSinc;
const rodaSincDepois=()=>{if(window.SYNC&&SYNC.configurado()&&!COFRE.demo)SYNC.executar(false).catch(()=>{})};
$('#sincCorpo').onclick=async e=>{
  const g=e.target.closest('#sincGo'),r=e.target.closest('#sincRel'),b=e.target.closest('[data-sa]');
  if(g){g.disabled=true;try{await SYNC.executar(true)}catch(x){toast('Erro: '+(x&&x.message||x))}desenhaSinc();return}
  if(r){try{await SYNC.sair();await SYNC.executar(true)}catch(x){toast('Erro: '+(x&&x.message||x))}desenhaSinc();return}
  if(!b)return;const id=b.dataset.id,a=(await COFRE.resumoArquivos()).find(z=>z.id===id),nm=a?a.nome+' ('+fmtTam(a.tamanho)+')':'este arquivo';
  try{
    if(b.dataset.sa==='aqui'){await SYNC.manterSoAqui(id);toast('Pronto: o arquivo fica só neste aparelho e não dá mais erro.');await desenhaSinc();rodaSincDepois()}
    else if(b.dataset.sa==='volta'){await SYNC.voltarAEnviar(id);toast('O arquivo volta a ser enviado na próxima sincronização.');await desenhaSinc();rodaSincDepois()}
    else if(b.dataset.sa==='tenta'){await SYNC.voltarAEnviar(id);toast('Tentando enviar de novo…');await desenhaSinc();rodaSincDepois()}
    else if(b.dataset.sa==='baixa'){const bl=await COFRE.lerArquivo(id);if(!bl)return toast('Arquivo não encontrado.');const u=document.createElement('a');u.href=URL.createObjectURL(bl);u.download=a?a.nome:'arquivo';document.body.appendChild(u);u.click();setTimeout(()=>{URL.revokeObjectURL(u.href);u.remove()},4000)}
    else if(b.dataset.sa==='apaga'){
      if(!confirm('Apagar DE VEZ '+nm+'?\n\nO arquivo some deste aparelho e da nuvem e NÃO pode ser restaurado. Se ele também estiver em outro aparelho, apague lá também (senão ele volta).'))return;
      const x=await SYNC.apagarArquivo(id);toast('Arquivo apagado'+(x.nuvem?' (aqui e na nuvem).':' (só havia neste aparelho ou a nuvem não está conectada).'));await desenhaSinc();rodaSincDepois()}
  }catch(x){toast(x&&x.message||String(x));desenhaSinc()}};
$('#sincX').onclick=()=>$('#mSinc').hidden=true;
$('#mSinc').onclick=e=>{if(e.target.id==='mSinc')$('#mSinc').hidden=true};
if(window.SYNC)SYNC.aoMudarEstado(t=>{if(!$('#mSinc').hidden&&(t==='fim'||t==='erro'))desenhaSinc()});
$('#cfgSincTela').onclick=()=>{$('#cfg').hidden=true;abreSinc()};
/* o ☁ gira enquanto sincroniza */
new MutationObserver(()=>{const t=($('#stNuvem').textContent||'');$('#bNuvem').classList.toggle('gira',/^Sincronizando/.test(t))}).observe($('#stNuvem'),{childList:true,characterData:true,subtree:true});
/* o olho vale também para as telas em quadro (financeiro etc.) */
function avisaOlho(){let v='1';try{v=sessionStorage.getItem('cofre.olho')==='0'?'0':'1'}catch(e){}$$('iframe').forEach(f=>{try{f.contentWindow.postMessage({loc:'olho',v},'*')}catch(e){}})}
$('#bOlho').addEventListener('click',()=>setTimeout(avisaOlho,0));
$$('iframe').forEach(f=>f.addEventListener('load',avisaOlho));

function gerador(u){ir('modelos');$('#mdMenu').hidden=true;$('#mdFrWrap').hidden=false;$('#fr-md').src=u}
$('#demoReset').onclick=async()=>{if(!confirm('Reiniciar a demonstração? Os dados voltam ao estado inicial.'))return;try{COFRE.bloquear();sessionStorage.removeItem('loc.entrou')}catch(e){}
  await new Promise(r=>{const q=indexedDB.deleteDatabase('locatelli-demo');q.onsuccess=q.onerror=q.onblocked=()=>r()});location.reload()};
/* ---------- Processos & DJEN: contador no menu ---------- */
function procBadge(n){try{if(n==null&&window.NUCLEO){const D=NUCLEO.D;n=Object.values(D.pubs).filter(p=>p.status==='pendente').length+D.prazos.filter(p=>p.status==='a aprovar'||(p.status==='aprovado'&&['vencido','hoje','urgente'].includes(NUCLEO.situacao(p)))).length}
  const b=$('#bdgProc');if(b){b.hidden=!n;b.textContent=n||''}}catch(e){}try{zapBadge()}catch(e){}}
/* WhatsApp: mensagens recebidas sem resposta (só quando a conexão está ligada) — número vermelho no ícone do WhatsApp, como o do DJEN */
function zapBadge(n){try{if(n==null&&window.NUCLEO)n=NUCLEO.zapSemResposta().length;const b=$('#bdgZap');if(b){b.hidden=!n;b.textContent=n||'';const m=b.closest('button');if(m)m.setAttribute('aria-label','WhatsApp'+(n?' ('+n+(n>1?' mensagens sem resposta)':' mensagem sem resposta)'):''))}
  const t=$('#wkWa'),w=$('#wzWa');if(t&&window.NUCLEO){t.hidden=!NUCLEO.zapConectado();if(w){w.hidden=!n;w.textContent=n||''}}}catch(e){}}
window.addEventListener('message',e=>{if(e.data&&e.data.loc==='esc.badge')zapBadge(e.data.n)});
window.addEventListener('message',e=>{if(e.data&&e.data.loc==='proc.badge')procBadge(e.data.n)});
if(window.NUCLEO){NUCLEO.ouvir(()=>{procBadge();try{if(noApp&&window.CLI&&CLI.cal)CLI.cal()}catch(e){}});setInterval(()=>{if(noApp)NUCLEO.autoCaptura().then(r=>{if(r&&r.novas)toast('DJEN: '+r.novas+' publicação(ões) nova(s)')}).catch(()=>{})},10*60e3)}
window.SHELLAPI={ir,casos:irCasos,esc:irEsc,gerador,async sair(){salvo=COFRE.demo||await COFRE.temDispositivo();novo=false;mostraLogin(false)},toast};
boot();
})();
