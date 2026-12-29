/* casca v3: módulos em ícones + janela, busca Ctrl+K, avisos, central de ajuda e configurações */
(function(){
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const IC={"painel": "<path d=\"M2 7.8L12 1.5l10 6.3\" stroke-width=\"2.1\"/><g transform=\"translate(2.4 6.5) scale(.8)\" stroke-width=\"2.15\"><rect x=\"3\" y=\"3\" width=\"7\" height=\"9\" rx=\"1.6\"/><rect x=\"14\" y=\"3\" width=\"7\" height=\"5\" rx=\"1.6\"/><rect x=\"14\" y=\"12\" width=\"7\" height=\"9\" rx=\"1.6\"/><rect x=\"3\" y=\"16\" width=\"7\" height=\"5\" rx=\"1.6\"/></g>", "clientes": "<circle cx=\"9\" cy=\"8\" r=\"3.2\"/><path d=\"M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6\"/><path d=\"M16 5.5a3 3 0 0 1 0 5.5M18 14.5c2 .7 3 2.5 3 5.5\"/>", "fin": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M14.6 9.3c-.5-.8-1.4-1.3-2.6-1.3-1.4 0-2.5.8-2.5 2 0 2.6 5 1.5 5 4.1 0 1.2-1.1 2-2.6 2-1.2 0-2.1-.5-2.6-1.3M12 6.4V8M12 16v1.6\"/>", "modelos": "<path d=\"M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z\"/><path d=\"M14 3v5h5M9 13h6M9 17h4\"/>", "certidoes": "<path d=\"M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z\"/><path d=\"M14 3v5h5\"/><path d=\"M9 14l2 2 4-4\"/>", "proc": "<path d=\"M12 3v18M5 21h14M6 7h12\"/><path d=\"M6 7l-3 7a3 3 0 0 0 6 0zM18 7l-3 7a3 3 0 0 0 6 0z\"/>", "esc": "<rect x=\"4\" y=\"3\" width=\"16\" height=\"18\" rx=\"1.5\"/><path d=\"M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2M10 21v-3h4v3\"/>", "pdf": "<path d=\"M12 3l9 5-9 5-9-5z\"/><path d=\"M3 13l9 5 9-5\"/><path d=\"M3 17.5l9 5 9-5\" opacity=\".55\"/>", "site": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M3 12h18M12 3c2.8 3 2.8 15 0 18M12 3c-2.8 3-2.8 15 0 18\"/>", "changelog": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 7v5l3 2\"/>", "casos": "<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M8 7v7\"/><path d=\"M12 7v4\"/><path d=\"M16 7v9\"/>", "whats": "<path d=\"M7.9 20A9 9 0 1 0 4 16.1L2 22Z\"/><path d=\"M9.2 8.6c.3-.6.7-.6 1-.5l.9 1.4c.1.3 0 .6-.3.9l-.5.5c.6 1.2 1.5 2 2.6 2.6l.6-.6c.3-.3.6-.3.9-.2l1.4.9c.2.3.1.7-.3 1.1-.7.8-1.8.9-3 .4-2.1-.9-3.6-2.4-4.4-4.4-.4-1.2-.2-2 .1-2.6z\"/>", "lupa": "<circle cx=\"11\" cy=\"11\" r=\"7\"/><path d=\"M20 20l-4-4\"/>", "bell": "<path d=\"M18 16v-5a6 6 0 0 0-12 0v5l-2 2h16z\"/><path d=\"M10 21a2 2 0 0 0 4 0\"/>", "help": "<circle cx=\"12\" cy=\"12\" r=\"10\"/><circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"m4.93 4.93 4.24 4.24\"/><path d=\"m14.83 9.17 4.24-4.24\"/><path d=\"m14.83 14.83 4.24 4.24\"/><path d=\"m9.17 14.83-4.24 4.24\"/>", "gear": "<path d=\"M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>", "relogio": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 7v5l3 2\"/>", "inbox": "<path d=\"M3 13l3-8h12l3 8v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z\"/><path d=\"M3 13h5l1 3h6l1-3h5\"/>", "check": "<path d=\"M5 12.5l4.5 4.5L19 7.5\"/>", "plus": "<path d=\"M12 5v14M5 12h14\"/>", "nuvem": "<path d=\"M7 18a4.5 4.5 0 1 1 .9-8.9A6 6 0 0 1 19.5 11 3.5 3.5 0 0 1 18 18z\"/>", "olho": "<path d=\"M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>", "lock": "<rect x=\"5\" y=\"11\" width=\"14\" height=\"10\" rx=\"2\"/><path d=\"M8 11V8a4 4 0 0 1 8 0v3\"/>", "paleta": "<path d=\"M12 3a9 9 0 1 0 0 18c1.2 0 2-.8 2-1.8 0-1-.7-1.4-.7-2.3 0-.8.7-1.4 1.6-1.4H17a4 4 0 0 0 4-4c0-4.4-4-8.5-9-8.5z\"/><circle cx=\"7.5\" cy=\"11\" r=\"1\" fill=\"currentColor\"/><circle cx=\"10\" cy=\"7.5\" r=\"1\" fill=\"currentColor\"/><circle cx=\"14.5\" cy=\"7.5\" r=\"1\" fill=\"currentColor\"/>", "sair": "<path d=\"M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9\"/>", "chev": "<path d=\"M9 5l7 7-7 7\"/>", "user": "<circle cx=\"12\" cy=\"8\" r=\"3.5\"/><path d=\"M5 21c0-4 3-7 7-7s7 3 7 7\"/>", "escudo": "<path d=\"M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6z\"/><path d=\"M8.5 12l2.5 2.5L15.5 10\"/>", "raio": "<path d=\"M13 2L4 14h7l-1 8 9-12h-7z\"/>", "sync": "<path d=\"M21 12a9 9 0 0 1-15.5 6.2L3 16\"/><path d=\"M3 12a9 9 0 0 1 15.5-6.2L21 8\"/><path d=\"M21 3v5h-5M3 21v-5h5\"/>"},MODS=[{"v": "painel", "ic": "painel", "n": "Painel", "t": "Meu trabalho › Painel", "d": "agenda, prazos, audiências e casos parados de hoje"}, {"v": "clientes", "ic": "clientes", "n": "Meus clientes", "t": "Meu trabalho › Meus clientes", "d": "a pasta de cada cliente: dados, arquivos, andamento e honorários"}, {"v": "casos", "ic": "casos", "n": "Meus casos", "t": "Meu trabalho › Meus casos", "d": "quadro de casos por fase, atrasos, desfechos e clientes com vários casos"}, {"v": "fin", "ic": "fin", "n": "Financeiro", "t": "Gestão › Financeiro", "d": "honorários, entradas do mês e últimos 6 meses"}, {"v": "modelos", "ic": "modelos", "n": "Modelos", "t": "Documentos › Modelos", "d": "procurações, declarações e contratos prontos para gerar"}, {"v": "certidoes", "ic": "certidoes", "n": "Certidões", "t": "Documentos › Certidões", "d": "atalhos para emitir certidões nos órgãos"}, {"v": "proc", "ic": "proc", "n": "Processos", "t": "Meu trabalho › Processos e DJEN", "d": "publicações do DJEN, prazos e audiências"}, {"v": "whats", "ic": "whats", "n": "WhatsApp", "t": "Meu trabalho › WhatsApp", "d": "atalhos do atendimento: leads, chatbot, conexão e modelos de mensagem"}, {"v": "esc", "ic": "esc", "n": "Escritório", "t": "Gestão › Escritório", "d": "OABs monitoradas, regras de prazo, feriados e avisos"}, {"v": "pdf", "ic": "pdf", "n": "PDF", "t": "Documentos › Ferramentas PDF", "d": "ferramentas para trabalhar com PDFs"}, {"v": "site", "ic": "site", "n": "Site e Aparência", "t": "Gestão › Site do escritório", "d": "editor do site público do escritório"}];
const ic=n=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(IC[n]||'')+'</svg>';
const norm=t=>String(t==null?'':t).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const esc=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const MAC=/Mac|iPhone|iPad/i.test(navigator.platform||navigator.userAgent||''),KK=MAC?'⌘K':'Ctrl+K';
const DEMO=document.documentElement.classList.contains('demo');
const VIEWS=MODS.concat(DEMO?[]:[{v:'changelog',ic:'changelog',n:'Changelog',t:'Sistema › Changelog',d:'o que mudou em cada versão'}]);
const go=v=>{try{SHELLAPI.ir(v)}catch(e){}};
const click=s=>{const b=$(s);if(b)b.click()};
$$('.xk').forEach(e=>e.textContent=KK);
const shellOn=()=>{const s=$('#shell');return s&&!s.hidden};

/* ---------- módulo atual: número, nome, descrição e título da janela ---------- */
function sync(){
  const v=$('.view.on'),k=v?v.id.replace('v-',''):'painel',i=MODS.findIndex(m=>m.v===k),m=VIEWS.find(x=>x.v===k)||VIEWS[0];
  $('#curK').textContent=i>=0?String(i+1).padStart(2,'0')+' / '+String(MODS.length).padStart(2,'0'):'Sistema';
  $('#curN').textContent=m.n;$('#curD').textContent='· '+m.d;$('#wTit').textContent=m.n+' · '+m.d;
  $$('.topo .ic').forEach(b=>b.setAttribute('aria-selected',b.dataset.v===k));
  document.title=m.n+' · '+(DEMO?'Sistema para Advocacia · Demonstração':'André Locatelli · Advocacia');
}
const mo=new MutationObserver(sync);$$('.view').forEach(v=>mo.observe(v,{attributes:true,attributeFilter:['class']}));sync();

/* ---------- dicas flutuantes nos ícones ---------- */
const tip=$('#tip');
function dica(el){const r=el.getBoundingClientRect(),m=UI_TEMA.menu(),lat=/^lat-/.test(m)&&innerWidth>760&&el.closest('.bar');tip.textContent=el.getAttribute('data-tip');tip.classList.remove('lt','rt');
  if(lat){tip.style.top=(r.top+r.height/2)+'px';tip.style.left=(m==='lat-esq'?r.right+10:r.left-10)+'px';tip.classList.add(m==='lat-esq'?'lt':'rt')}
  else{tip.style.top=(r.bottom+9)+'px';const w=tip.offsetWidth||90;tip.style.left=Math.min(Math.max(r.left+r.width/2,w/2+8),innerWidth-w/2-8)+'px'}
  tip.classList.add('on')}
document.addEventListener('mouseover',e=>{const t=e.target.closest&&e.target.closest('[data-tip]');if(t)dica(t)});
document.addEventListener('mouseout',e=>{if(e.target.closest&&e.target.closest('[data-tip]'))tip.classList.remove('on')});
document.addEventListener('focusin',e=>{const t=e.target.closest&&e.target.closest('[data-tip]');if(t&&t.matches(':focus-visible'))dica(t)});
document.addEventListener('focusout',()=>tip.classList.remove('on'));
document.addEventListener('scroll',()=>tip.classList.remove('on'),{passive:true,capture:true});
$$('.topo .ic').forEach(b=>b.addEventListener('click',()=>tip.classList.remove('on')));

/* ---------- busca rápida ---------- */
let cache={t:0,l:[]};
async function clientes(){
  if(Date.now()-cache.t<15000)return cache.l;
  try{const l=await COFRE.listar();cache={t:Date.now(),l:l.filter(c=>!c.excluido).map(c=>({id:c.id,nome:c.nome||'(sem nome)',cpf:String(c.cpf||'').replace(/\D/g,'')}))}}catch(e){cache={t:Date.now(),l:[]}}
  return cache.l}
const proxPal=()=>UI_TEMA.pal()==='ouro'?'indigo':'ouro';
const ACOES=[
 {t:'Novo caso',s:'abrir um caso novo em Meus casos',ic:'casos',k:'criar caso demanda processo quadro',run:()=>SHELLAPI.casos({novo:true})},
 {t:'Novo cliente',s:'abrir uma pasta nova',ic:'plus',k:'cadastrar criar pessoa adicionar',run:()=>{go('clientes');setTimeout(()=>click('#bNovo'),80)}},
 {t:'Gerar procuração',s:'com leitura de RG/CNH e comprovante',ic:'modelos',k:'documento modelo poderes',run:()=>SHELLAPI.gerador('gerador.html?doc=procuracao&emb=1')},
 {t:'Declaração de hipossuficiência',s:'gratuidade de justiça',ic:'modelos',k:'documento modelo justica gratuita',run:()=>SHELLAPI.gerador('gerador.html?doc=hipossuficiencia&emb=1')},
 {t:'Contrato de salário-maternidade',s:'modelo pronto',ic:'modelos',k:'documento contrato inss',run:()=>SHELLAPI.gerador('gerador.html?doc=salario-maternidade&emb=1')},
 {t:'Contrato de serviços previdenciários',s:'50% / mínimo R$ 5 mil',ic:'modelos',k:'documento contrato inss honorarios',run:()=>SHELLAPI.gerador('gerador.html?doc=previdenciario&emb=1')},
 {t:'Organizar o painel',s:'mover, ocultar e restaurar blocos',ic:'painel',k:'blocos layout cadeado',run:()=>{if(window.NOVO&&NOVO.on)return NOVO.editar();go('painel');setTimeout(()=>click('#bOrg'),80)}},
 {t:'Mostrar ou ocultar dados',s:'CPF (8 últimos dígitos), valores R$ e telefones',ic:'olho',k:'privacidade olho esconder borrar sigilo',run:()=>click('#bOlho')},
 {t:'Ícones do menu: alternar Visual / Minimalista',s:'troca o estilo dos ícones',ic:'paleta',k:'icones menu visual minimalista aparencia',run:()=>UI_TEMA.setIcones(UI_TEMA.icones()==='visual'?'min':'visual')},
 ...(DEMO?[]:[
 {t:'Sincronizar com a nuvem',s:'enviar e baixar agora',ic:'sync',k:'nuvem backup supabase',run:()=>click('#bNuvem')},
 {t:'Senha, backup e inteligência artificial',s:'configurações do cofre',ic:'gear',k:'configuracoes seguranca ia',run:()=>click('#bCfg')}]),
 {t:'Trocar a paleta de cores',s:'padrão ou índigo',ic:'paleta',k:'tema cores aparencia',run:()=>UI_TEMA.set(proxPal())},
 {t:'Sair',s:'bloquear o sistema',ic:'sair',k:'fechar bloquear cofre',run:()=>click('#bLock')}
];
const TELAS=VIEWS.map(m=>({t:m.n,s:m.d,ic:m.ic,k:m.t,run:()=>go(m.v)}));
let pSel=0,pRes=[],pFoco=null,pQ='';
function casosBusca(ts){try{if(!window.CASOS||!CASOS.pronto)return [];
  return CASOS.D.itens.map(c=>({c,h:norm([c.cod,c.titulo,c.cn,c.area,c.tipo,(c.proc||[]).join(' ')].join(' '))})).filter(o=>ts.every(t=>o.h.includes(t))).slice(0,5)
   .map(o=>({g:'Casos',t:o.c.cod+' · '+(o.c.titulo||o.c.tipo||'Caso'),s:[o.c.cn,CASOS.fase(o.c.fase).n].filter(Boolean).join(' · '),ic:'casos',pv:1,run:()=>SHELLAPI.casos({abre:o.c.id})}))}catch(e){return []}}
function procs(ts){
  try{const D=window.NUCLEO&&NUCLEO.D;if(!D||!ts.length)return [];
    return Object.values(D.procs||{}).map(p=>({p,h:norm([p.cnj,p.classe,p.orgao,(p.partes||[]).map(x=>x.nome).join(' ')].join(' '))})).filter(o=>ts.every(t=>o.h.includes(t))).slice(0,5)
      .map(o=>({g:'Processos',t:o.p.cnj||'(sem número)',s:[o.p.classe,(o.p.partes||[]).map(x=>x.nome).join(', ')].filter(Boolean).join(' · '),ic:'proc',pv:1,run:()=>go('proc')}))}catch(e){return []}}
function pFiltra(q){
  const ts=norm(q).split(/\s+/).filter(Boolean);
  const base=[].concat(ACOES.map(x=>({g:'Ações',...x})),TELAS.map(x=>({g:'Telas',...x})));
  if(!ts.length)return base;
  const lista=base.map((x,i)=>({x,i,h:norm(x.t+' '+x.s+' '+(x.k||'')+' '+x.g)})).filter(o=>ts.every(t=>o.h.includes(t))).sort((a,b)=>(norm(b.x.t).startsWith(ts[0])-norm(a.x.t).startsWith(ts[0]))||a.i-b.i).map(o=>o.x);
  const dig=q.replace(/\D/g,''),cli=cache.l.filter(c=>ts.every(t=>norm(c.nome).includes(t))||(dig.length>=3&&c.cpf.includes(dig)))
    .sort((a,b)=>(norm(b.nome).startsWith(ts[0])-norm(a.nome).startsWith(ts[0]))||a.nome.localeCompare(b.nome)).slice(0,8)
    .map(c=>({g:'Clientes',t:c.nome,s:'abrir a pasta do cliente',ic:'user',pv:1,run:()=>{go('clientes');setTimeout(()=>{try{CLI.abre(c.id)}catch(e){}},60)}}));
  return cli.concat(procs(ts),casosBusca(ts),lista)}
function pRender(){
  pRes=pFiltra(pQ);if(pSel>=pRes.length)pSel=0;let h='',g='';
  pRes.forEach((x,i)=>{if(x.g!=g){g=x.g;h+='<div class="xgrp" role="presentation">'+g+'</div>'}
    h+='<div class="xopt'+(x.pv?' pv':'')+'" role="option" id="xo'+i+'" data-i="'+i+'" aria-selected="'+(i==pSel)+'"><span class="xico">'+ic(x.ic)+'</span><span><b>'+esc(x.t)+'</b><small>'+esc(x.s)+'</small></span><span class="xgo">↵</span></div>'});
  if(!pRes.length)h='<div class="xno">Nada encontrado para “'+esc(pQ)+'”. Tente o nome de um cliente, “procuração” ou “financeiro”.</div>';
  $('#xl').innerHTML=h;const q=$('#xq');if(pRes.length)q.setAttribute('aria-activedescendant','xo'+pSel);else q.removeAttribute('aria-activedescendant');
  const o=$('#xo'+pSel);if(o&&o.scrollIntoView)o.scrollIntoView({block:'nearest'})}
function pMarca(i){pSel=i;$$('#xl .xopt').forEach((o,k)=>o.setAttribute('aria-selected',k==i));$('#xq').setAttribute('aria-activedescendant','xo'+i)}
function openPal(){if(!shellOn())return;closePop(false);pFoco=document.activeElement;$('#xpal').hidden=false;$('#xq').value='';pQ='';pSel=0;pRender();$('#xq').focus();clientes().then(()=>{if(!$('#xpal').hidden)pRender()})}
function closePal(volta){if($('#xpal').hidden)return;$('#xpal').hidden=true;if(volta!==false&&pFoco&&pFoco.focus){try{pFoco.focus({preventScroll:true})}catch(e){}}}
function pAbre(i){const x=pRes[i];if(!x)return;closePal(false);const b=$('#xsrch');if(b)b.focus({preventScroll:true});try{x.run()}catch(e){console.warn(e)}}
$('#xsrch').onclick=openPal;
$('#xq').addEventListener('input',e=>{pQ=e.target.value;pSel=0;pRender()});
$('#xq').addEventListener('keydown',e=>{
  if(e.key=='ArrowDown'){e.preventDefault();if(pRes.length)pMarca((pSel+1)%pRes.length),$('#xo'+pSel).scrollIntoView({block:'nearest'})}
  else if(e.key=='ArrowUp'){e.preventDefault();if(pRes.length)pMarca((pSel-1+pRes.length)%pRes.length),$('#xo'+pSel).scrollIntoView({block:'nearest'})}
  else if(e.key=='Enter'){e.preventDefault();pAbre(pSel)}});
$('#xl').addEventListener('click',e=>{const o=e.target.closest('.xopt');if(o)pAbre(+o.dataset.i)});
$('#xl').addEventListener('mouseover',e=>{const o=e.target.closest('.xopt');if(o&&+o.dataset.i!=pSel)pMarca(+o.dataset.i)});
$('#xpal').addEventListener('pointerdown',e=>{if(e.target.id=='xpal')closePal()});

/* ---------- avisos (vêm dos prazos e das publicações do DJEN) ---------- */
const br=d=>{const m=/^(\d{4})-(\d{2})-(\d{2})/.exec(d||'');return m?m[3]+'/'+m[2]+'/'+m[1]:(d||'')};
const memLidos=new Set(),LK='ui.avisos';
function lidos(){const s=new Set(memLidos);try{JSON.parse(localStorage.getItem(LK)||'[]').forEach(k=>s.add(k))}catch(e){}return s}
function marca(keys){keys.forEach(k=>memLidos.add(k));try{const s=lidos();keys.forEach(k=>s.add(k));localStorage.setItem(LK,JSON.stringify([...s].slice(-300)))}catch(e){}}
function avisos(){
  const out=[],N=window.NUCLEO;
  try{if(N&&N.D){const D=N.D,ps=D.prazos||[];
    const hj=N.iso(new Date()),dd=(a,b)=>Math.round((N.dt(b)-N.dt(a))/864e5),nomeP=cnj=>{const pr=(D.procs||{})[cnj],d=pr&&(pr.partes||[])[0];return d&&d.nome||''};
    ps.filter(p=>p.status==='aprovado').forEach(p=>{const s=N.situacao(p);if(!['vencido','hoje','urgente'].includes(s))return;
      const du=N.diasUteisAte(p.fatal),mt=s==='vencido'?'venceu há '+dd(p.fatal,hj)+(dd(p.fatal,hj)>1?' dias':' dia'):s==='hoje'?'VENCE HOJE':dd(hj,p.fatal)===1?'vence amanhã':du<1?'vence em '+br(p.fatal):'vence em '+du+(du>1?' dias úteis':' dia útil');
      out.push({k:'pz:'+p.id+':'+s,c:s==='urgente'?'warn':'red',ic:'relogio',t:(p.ato||'Prazo')+' — '+mt,s:[nomeP(p.cnj),p.cnj,'fatal '+br(p.fatal)].filter(Boolean).join(' · '),w:s==='vencido'?'vencido':s==='hoje'?'hoje':'em breve',v:'proc'})});
    ps.forEach(p=>{const v=N.vez&&N.vez(p);if(!v||v.fase==='corre'||v.fase==='veio')return;out.push({k:'es:'+p.id+':'+v.fase,c:'warn',ic:'relogio',t:v.cont?'A outra parte contestou?':'A outra parte respondeu?',s:[nomeP(p.cnj),p.cnj,'confira nos autos'].filter(Boolean).join(' · '),w:'',v:'proc'})});
    const ap=ps.filter(p=>p.status==='a aprovar'&&!(N.vez&&N.vez(p))).length;
    if(ap)out.push({k:'ap:'+ap,c:'blue',ic:'check',t:ap+(ap>1?' prazos aguardam':' prazo aguarda')+' a sua aprovação',s:'Confira o cálculo em Processos.',w:'',v:'proc'});
    const pubsP=Object.values(D.pubs||{}).filter(p=>p.status==='pendente').sort((a,b)=>String(b.disp).localeCompare(String(a.disp)));
    pubsP.slice(0,6).forEach(p=>{const sg=p.sug||{},nome=((p.dest||[])[0]||{}).nome||nomeP(p.cnj),idade=dd(p.disp,hj);let L=null;try{L=N.leitura(p)}catch(e){}
      out.push({k:'pub:'+p.id,c:sg.relevante?'warn':'ai',ic:'inbox',t:(sg.tipo||'Publicação')+(nome?' · '+nome:''),s:[p.cnj,L&&L.acao,L&&L.dias&&'possível data limite '+br(L.fatal)+(L.firme?'':' (presumida, confira)')].filter(Boolean).join(' · '),w:idade<=0?'hoje':idade===1?'ontem':'há '+idade+' dias',v:'proc'})});
    if(pubsP.length>6)out.push({k:'pe:'+(pubsP.length-6),c:'ai',ic:'inbox',t:'+ '+(pubsP.length-6)+' publicações do DJEN para revisar',s:'Veja a fila completa no Radar de Processos.',w:'',v:'proc'})}}catch(e){}
  /* agenda do cliente que passou (perícia, audiência, reunião…): "já aconteceu?" no dia seguinte, com atalho para a ficha */
  try{const ag=window.CLI&&CLI.agendaPassada?CLI.agendaPassada():[];ag.forEach(x=>out.push({k:'ag:'+x.l.id,c:'warn',ic:'relogio',t:'Já aconteceu? '+x.l.t,s:(x.c.nome||'Cliente')+' · '+x.l.d.split('-').reverse().join('/')+' · confirme na ficha ou pergunte pelo WhatsApp',w:x.n===-1?'ontem':'há '+(-x.n)+' dias',v:'@cli:'+x.c.id}))}catch(e){}
  try{const zs=N&&N.zapSemResposta?N.zapSemResposta().length:0;if(zs)out.push({k:'zap:'+zs,c:'blue',ic:'inbox',t:zs+(zs>1?' mensagens do WhatsApp sem resposta':' mensagem do WhatsApp sem resposta'),s:'Clientes e contatos aguardando retorno.',w:'',v:'@zap'})}catch(e){}
  try{if(window.CASOS&&CASOS.pronto){const at=CASOS.atrasados().length;if(at)out.push({k:'cs:'+at,c:'red',ic:'casos',t:at+(at>1?' casos com passo vencido':' caso com passo vencido'),s:'Veja em Meus casos o que está atrasado.',w:'',v:'@casos'})}}catch(e){}
  const st=(($('#stNuvem')||{}).textContent||'').trim();
  if(/^⚠/.test(st))out.push({k:'sync:'+st,c:'warn',ic:'nuvem',t:'Problema de sincronização',s:st.replace(/^⚠\s*/,''),w:'',v:'@sinc'});
  const o={red:0,warn:1,blue:2,ai:3},r=c=>c in o?o[c]:9;return out.sort((a,b)=>r(a.c)-r(b.c))}
/* avisos fechados no ×: somem da lista; se a situação muda (ex.: "em breve" vira "vence hoje"), a chave é outra e o aviso volta */
const FK='avisos.fechados',fechados=()=>{try{return new Set(JSON.parse(localStorage.getItem(FK))||[])}catch(e){return new Set()}},poeFech=s=>{try{localStorage.setItem(FK,JSON.stringify([...s].slice(-300)))}catch(e){}};
let AV=[],AVF=0;
function bdSync(){const L=lidos(),F=fechados(),T=avisos();AV=T.filter(x=>!F.has(x.k));AVF=T.length-AV.length;const n=AV.filter(x=>!L.has(x.k)).length,b=$('#xbd');b.hidden=!n;b.textContent=n;$('#xbell').setAttribute('aria-label','Avisos'+(n?' ('+n+' novos)':''))}

/* ---------- ajuda e configurações ---------- */
const AJUDA=[
 ['Painel','Mostra a agenda do dia, os prazos judiciais, as audiências e os casos parados há mais de 30 dias. O cadeado organiza os blocos: mova, oculte e restaure o padrão.'],
 ['Meus clientes','A pasta de cada cliente. Escolha a matéria pelas abas de ícones (o nome aparece ao passar o mouse) e use a busca por nome ou CPF.'],
 ['Olho (ocultar dados)','O olho, ao lado dos ícones do menu, borra só os 8 últimos dígitos do CPF, os valores em R$ e os telefones, para atender com outras pessoas por perto. Nomes e o resto continuam visíveis. Clique de novo para mostrar.'],
 ['Cores e ícones','Na engrenagem você troca as cores (Padrão, com a cor que você escolher nas bolinhas, Índigo ou Personalizada), o modo claro/escuro e o estilo dos ícones do menu: Visual (os do sistema) ou Minimalista (traço fino).'],
 ['Processos e DJEN','Publicações capturadas, prazos e audiências. O número no ícone de Processos mostra o que pede a sua atenção; os prazos urgentes também aparecem no sino.'],
 ['Segurança e backup','Os dados ficam criptografados com a sua senha mestra. Sem ela não há como recuperar, então baixe um backup de vez em quando (engrenagem › Senha, backup e IA).'],
 ['Atalhos do teclado','<span class="xkb2">'+KK+'</span> busca rápida de clientes, processos, telas e ações &nbsp; <span class="xkb2">Esc</span> fecha painéis']];
const CH='<svg class="ch" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
const row=(a,i,t)=>'<button type="button" class="xrow" data-a="'+a+'"><span class="xico">'+ic(i)+'</span><b>'+t+'</b>'+CH+'</button>';
/* partes que o usuário liga e desliga em ⚙ → O que aparece (guarda só as desligadas, neste aparelho) */
const OPS=[['mat','Abas por matéria','Previdenciário, Família, Trabalhista… em Clientes',1],['tipo','Filtro por ícone','os tipos de cliente em cima da lista',1],['setas','Setas « » nas faixas','para correr as faixas que passam da tela',1],['finpf','Financeiro pessoal','separa o seu dinheiro do escritório'],['fintot','Resumo total no Financeiro','junta escritório e pessoal']];
const opOff=()=>{try{return JSON.parse(localStorage.getItem('sis.op')||'{}').off||[]}catch(e){return[]}},opOn=k=>!opOff().includes(k);
window.SISOP={on:opOn,troca(k){const l=opOff();try{localStorage.setItem('sis.op',JSON.stringify({off:l.includes(k)?l.filter(x=>x!==k):[...l,k]}))}catch(e){}
  document.querySelectorAll('iframe').forEach(f=>{try{f.contentWindow.postMessage({loc:'sis.op'},location.origin==='null'?'*':location.origin)}catch(e){}});if(window.NOVO&&NOVO.desenha)NOVO.desenha()}};
const BUILD={
 bell:()=>{const L=lidos();return '<div class="xph"><h3>Avisos</h3>'+(AV.length?'<button type="button" class="xlnk" id="xall">Marcar todos como lidos</button>':'')+'</div>'+
  (AV.length?AV.map((n,i)=>'<div class="xni"><button type="button" class="xnt'+(L.has(n.k)?'':' un')+'" data-n="'+i+'"><span class="xnd xc-'+n.c+'">'+ic(n.ic)+'</span><span style="flex:1;min-width:0"><b>'+esc(n.t)+'</b><small>'+esc(n.s)+'</small></span>'+(n.w?'<em>'+n.w+'</em>':'')+(L.has(n.k)?'':'<span class="xu" aria-label="não lido"></span>')+'</button><button type="button" class="xnx" data-nx="'+i+'" title="Fechar este aviso" aria-label="Fechar aviso: '+esc(n.t).replace(/"/g,'&quot;')+'">×</button></div>').join('')
   :'<div class="xno">Nenhum aviso por enquanto.<br><small>Prazos urgentes, publicações do DJEN e problemas de sincronização aparecem aqui.</small></div>')+(AVF?'<div class="xnf">'+AVF+(AVF===1?' aviso fechado':' avisos fechados')+' <button type="button" class="xlnk" id="xnv">Mostrar de novo</button></div>':'')},
 help:()=>'<div class="xph"><h3>Central de ajuda</h3></div><div class="xbody"><input class="xhq" id="xhq" type="search" placeholder="Como podemos ajudar?" aria-label="Pesquisar na central de ajuda" autocomplete="off"><div style="display:grid;gap:8px">'+
  AJUDA.map(a=>'<details class="xdet" data-t="'+esc(norm(a[0]+' '+a[1].replace(/<[^>]+>/g,' ')))+'"><summary>'+a[0]+'</summary>'+(a[1].charAt(0)=='<'?'<div>'+a[1]+'</div>':'<p>'+a[1]+'</p>')+'</details>').join('')+
  '<div class="xno" id="xhn" hidden>Nenhum tópico encontrado.</div></div></div>'+(DEMO?'':'<div class="xpl"><button type="button" data-a="changelog">Ver o changelog do sistema ›</button></div>'),
 cfg:()=>{const m=UI_TEMA.modo(),p=UI_TEMA.pal(),ci=UI_TEMA.icones(),pm=UI_TEMA.menu(),cc=UI_TEMA.cores();
  /* cores atuais dos botões do menu (as que aparecem na tela, personalizadas ou não), para os seletores já começarem nelas */
  const aHex=c=>{const m=/rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)/.exec(c||'');return m?'#'+[m[1],m[2],m[3]].map(v=>(+v).toString(16).padStart(2,'0')).join(''):null};
  /* o que vale hoje: a cor guardada pelo usuário; se não há, a do tema (lida num elemento de teste sem transição, para não pegar cor "no meio" da animação do botão) */
  let icf='#8a6b22',icb='#ffffff';try{const pr=document.createElement('i');pr.style.cssText='position:absolute;visibility:hidden;pointer-events:none;transition:none;color:var(--ouro2);background-color:var(--up)';document.body.appendChild(pr);const cs=getComputedStyle(pr);icf=aHex(cs.color)||icf;icb=aHex(cs.backgroundColor)||icb;pr.remove();const sv=UI_TEMA.icCores();icf=sv[0]||icf;icb=sv[1]||icb}catch(e){}
  const seg=(attr,it,cur)=>it.map(t=>'<button type="button" data-'+attr+'="'+t[0]+'" aria-pressed="'+(cur==t[0])+'">'+t[1]+'</button>').join('');
  const NV=document.documentElement.dataset.ver==='nova',lin=(a,t,s)=>'<button type="button" class="xrow" data-a="'+a+'"><b>'+t+(s?'<br><small style="font-weight:400;color:var(--mut)">'+s+'</small>':'')+'</b>'+CH+'</button>';
  return '<div class="xph"><h3>Configurações</h3></div><div class="xbody">'+
  '<div class="xver"><h4>Versão do sistema</h4><div class="xseg dois" role="group" aria-label="Versão do sistema">'+seg('ver',[['nova','Nova'],['classica','Clássica']],NV?'nova':'classica')+'</div><p>Troca só o layout. Os dados são os mesmos nas duas.</p></div>'+
  '<div><h4>Aparência</h4><div class="xseg" role="group" aria-label="Modo">'+seg('modo',[['auto','Automático'],['claro','Claro'],['escuro','Escuro']],m)+'</div></div>'+
  '<div><h4>Cores</h4><div class="xseg" role="group" aria-label="Paleta">'+seg('pal',[['ouro','Padrão'],['indigo','Índigo'],['custom','Personalizada']],p)+'</div>'+
  (p==='ouro'?'<div class="xbolas" role="group" aria-label="Cor padrão">'+UI_TEMA.bolas.map(b=>{const on=b[0].toUpperCase()===UI_TEMA.pad();return '<button type="button" data-bola="'+b[0]+'" title="'+b[1]+'" aria-label="'+b[1]+'" aria-pressed="'+on+'" style="background:'+b[0]+'">'+(on?'✓':'')+'</button>'}).join('')+'</div>':'')+
  (p==='custom'?'<div class="xcor"><label>Cor principal<span class="xc"><input type="color" id="xc1" value="'+cc[0]+'" aria-label="Cor principal"><input type="text" id="xt1" maxlength="7" value="'+cc[0]+'" aria-label="Cor principal em hexadecimal" spellcheck="false"></span></label>'+
  '<label>Cabeçalho<span class="xc"><input type="color" id="xc2" value="'+cc[1]+'" aria-label="Cor do cabeçalho"><input type="text" id="xt2" maxlength="7" value="'+cc[1]+'" aria-label="Cor do cabeçalho em hexadecimal" spellcheck="false"></span></label></div>':'')+
  (p==='custom'?(()=>{const j=UI_TEMA.ajustes();return j.claro||j.escuro?'<p class="xdica" id="xajt">Para o texto continuar legível, o sistema ajustou um pouco essas cores '+(j.claro&&j.escuro?'nos modos claro e escuro':j.claro?'no modo claro':'no modo escuro')+'.</p>':''})():'')+
  (p==='ouro'?'':'<button type="button" class="xmini" data-a="coresPadrao">Voltar ao padrão</button>')+'</div>'+
  (NV?'<div><h4>Ícones do menu</h4><div class="xseg dois" role="group" aria-label="Ícones do menu">'+seg('ico',[['visual','Coloridos'],['min','Minimalista']],ci)+'</div></div>':'<div><h4>Ícones do menu</h4><div class="xseg dois" role="group" aria-label="Ícones do menu">'+seg('ico',[['visual','Visual'],['min','Minimalista']],ci)+'</div>'+(ci==='min'?
   '<div class="xcor ic2"><label>Cor do ícone<span class="xc"><input type="color" id="xi1" value="'+icf+'" aria-label="Cor do ícone dos botões minimalistas"><input type="text" id="xit1" maxlength="7" value="'+icf+'" aria-label="Cor do ícone em hexadecimal" spellcheck="false"></span></label>'+
   '<label>Fundo do botão<span class="xc"><input type="color" id="xi2" value="'+icb+'" aria-label="Cor de fundo dos botões minimalistas"><input type="text" id="xit2" maxlength="7" value="'+icb+'" aria-label="Cor de fundo em hexadecimal" spellcheck="false"></span></label></div>'+
   '<p class="xdica">O botão selecionado continua usando a cor principal. Vale para o modo claro e o escuro.</p><button type="button" class="xmini" data-a="icPadrao">Voltar às cores padrão dos botões</button>':'')+'</div>')+
  (NV?'<div><h4>Menu no computador</h4><div class="xseg mn4" role="group" aria-label="Menu no computador">'+seg('nmn',[['topo','Topo'],['centro','Centro'],['esq','Esquerda'],['dir','Direita']],window.NOVO&&NOVO.menu?NOVO.menu():'esq')+'</div><p class="xdica">Topo e Centro deixam o menu em cima. Esquerda e Direita, numa barra do lado. No celular ele fica embaixo.</p></div>':'<div><h4>Posição do menu</h4><div class="xseg mn4" role="group" aria-label="Posição do menu">'+seg('mn',[['padrao','Padrão'],['centro','Centro'],['lat-esq','Esquerda'],['lat-dir','Direita']],pm)+'</div><p class="xdica">Esquerda e Direita colocam o menu numa barra lateral. No celular o menu fica sempre no topo.</p></div>')+
  '<div class="xops"><h4>O que aparece</h4>'+OPS.filter(o=>NV||!o[3]).map(o=>'<button type="button" class="xrow" role="switch" data-op="'+o[0]+'" aria-checked="'+opOn(o[0])+'"><b>'+o[1]+'<br><small>'+o[2]+'</small></b><i class="xsw"></i></button>').join('')+'</div>'+
  '<div><h4>Atalhos</h4>'+(NV?lin('painel','Editar o painel')+lin('olho',(function(){try{return sessionStorage.getItem('cofre.olho')!=='0'}catch(e){return true}})()?'Mostrar CPF, valores e telefones':'Ocultar CPF, valores e telefones')+(DEMO?'':lin('nuvem','Sincronizar agora',esc(($('#stNuvem')||{}).textContent||'')))+($('#xdesk')&&!$('#xdesk').hidden?lin('desk','Trocar para a tela de '+($('#xdesk').getAttribute('aria-pressed')==='true'?'celular':'computador')):''):row('painel','painel','Organizar o painel'))+(DEMO?row('demo','sync','Reiniciar a demonstração'):row('cofre','gear','Senha, backup e inteligência artificial')+row('sinc','nuvem','Sincronização e arquivos'))+'</div></div>'+
  '<div class="xsair"><button type="button" data-a="sair">'+ic('sair')+'Sair do sistema</button></div>'}};
const POPBTN={bell:'#xbell',help:'#xhelp',cfg:'#xcfg'},POPNOME={bell:'Avisos',help:'Central de ajuda',cfg:'Configurações'};
let pop=null;
function posPop(){const h=$('#hdr3').getBoundingClientRect();$('#xpop').style.setProperty('--xtop',Math.max(8,Math.round(h.bottom+8))+'px')}
function openPop(k){if(pop==k){closePop(true);return}closePal(false);if(k=='bell')bdSync();
  Object.keys(POPBTN).forEach(x=>$(POPBTN[x]).setAttribute('aria-expanded',x==k));
  pop=k;const P=$('#xpop');P.innerHTML=BUILD[k]();P.setAttribute('aria-label',POPNOME[k]);posPop();P.hidden=false;P.scrollTop=0;try{P.focus({preventScroll:true})}catch(e){}}
function closePop(volta){if(!pop)return;const k=pop;pop=null;$('#xpop').hidden=true;Object.keys(POPBTN).forEach(x=>$(POPBTN[x]).setAttribute('aria-expanded','false'));if(volta){try{$(POPBTN[k]).focus({preventScroll:true})}catch(e){}}}
/* Título do cabeçalho (nome do escritório/advogado): sempre cabe, para qualquer nome. Se o nome completo não couber, abrevia os nomes do meio ("Maria A. S. Lima"),
   depois tira os do meio ("Maria Lima"), depois abrevia o sobrenome ("Maria L."), depois só o primeiro nome; só no último caso entram as reticências. O nome completo fica no balãozinho (title). */
(function(){const h=$('.top h1');if(!h)return;let full=h.textContent.replace(/\s+/g,' ').trim(),busy=false,raf=0;
  const PART=/^(d[aeo]s?|e|&)$/i,ini=w=>/^[A-Za-zÀ-ÿ]/.test(w)?w.charAt(0).toUpperCase()+'.':w;
  const cands=n=>{const w=n.split(' ').filter(Boolean),o=[n];
    if(w.length>=3){const m=w.slice(1,-1).filter(x=>!PART.test(x));o.push([w[0],...m.map(ini),w[w.length-1]].join(' '));o.push(w[0]+' '+w[w.length-1])}
    if(w.length>=2){o.push(w[0]+' '+ini(w[w.length-1]));o.push(w[0])}
    return o.filter((x,i)=>o.indexOf(x)===i)};
  const cabe=()=>h.scrollWidth<=h.clientWidth+1;
  function ajusta(){if(busy)return;busy=true;try{const c=cands(full);let u=c[c.length-1];
      for(const x of c){h.textContent=x;if(cabe()){u=x;break}}
      h.textContent=u;if(u!==full)h.title=full;else h.removeAttribute('title')}finally{busy=false}}
  const pede=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;ajusta()})};
  window.fitTitulo=n=>{if(n){full=String(n).replace(/\s+/g,' ').trim()}ajusta()};
  ajusta();addEventListener('resize',pede);addEventListener('load',pede);
  try{document.fonts&&document.fonts.ready.then(pede)}catch(e){}
  try{new ResizeObserver(pede).observe($('.top .in'))}catch(e){}})();
/* Botão "versão para computador" (só em celular e tablet): troca a largura que o aparelho usa para montar a página (1280px = tela de computador, reduzida para caber) e lembra a escolha */
(function(){const b=$('#xdesk');if(!b)return;
  const toque=(()=>{try{return matchMedia('(hover:none) and (pointer:coarse)').matches||/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)}catch(e){return false}})();
  if(!toque)return;b.hidden=false;
  const meta=document.querySelector('meta[name=viewport]'),get=()=>{try{return localStorage.getItem('ui.desk')==='1'}catch(e){return false}};
  const pinta=on=>{b.setAttribute('aria-pressed',on);const t=on?'Voltar à versão para celular':'Ver a versão para computador';b.setAttribute('aria-label',t);b.title=t;
    if(meta)meta.setAttribute('content',on?'width=1280':'width=device-width,initial-scale=1')};
  pinta(get());
  b.onclick=()=>{const on=b.getAttribute('aria-pressed')!=='true';try{localStorage.setItem('ui.desk',on?'1':'0')}catch(e){}pinta(on);try{closePop(false)}catch(e){}setTimeout(()=>{try{menuMed()}catch(e){}},60)}})();
$('#xbell').onclick=()=>openPop('bell');$('#xhelp').onclick=()=>openPop('help');$('#xcfg').onclick=()=>openPop('cfg');
$('#xpop').addEventListener('click',e=>{
  /* só vale o que está DENTRO do painel (o <html> também tem data-pal/data-modo) */
  const Q=sel=>{const x=e.target.closest(sel);return x&&x!==document.documentElement&&$('#xpop').contains(x)?x:null};
  const nx=Q('[data-nx]');if(nx){const i=+nx.dataset.nx,x=AV[i];if(x){const s=fechados();s.add(x.k);poeFech(s);bdSync();const p=$('#xpop'),y=p.scrollTop;p.innerHTML=BUILD.bell();p.scrollTop=y;const f=p.querySelectorAll('.xnx'),z=f[Math.min(i,f.length-1)]||$('#xnv');if(z)z.focus({preventScroll:true})}return}
  if(Q('#xnv')){const s=fechados();avisos().forEach(x=>s.delete(x.k));poeFech(s);bdSync();$('#xpop').innerHTML=BUILD.bell();return}
  const n=Q('[data-n]');if(n){const x=AV[+n.dataset.n];if(x){marca([x.k]);bdSync();closePop(false);if(x.v==='@sinc'){if(window.abreSinc)abreSinc()}else if(x.v==='@casos')SHELLAPI.casos({sit:'atraso'});else if(x.v==='@zap')SHELLAPI.esc('wa');else if(/^@cli:/.test(x.v)){const id=x.v.slice(5);try{CLI.abre(id)}catch(e){go('clientes')}}else go(x.v)}return}
  if(Q('#xall')){marca(AV.map(x=>x.k));bdSync();$('#xpop').innerHTML=BUILD.bell();return}
  const mo=Q('[data-modo]');if(mo){UI_TEMA.set(null,mo.dataset.modo);$('#xpop').innerHTML=BUILD.cfg();return}
  const bo=Q('[data-bola]');if(bo){const v=bo.dataset.bola;UI_TEMA.setPad(v);$('#xpop').innerHTML=BUILD.cfg();const nb=$('#xpop [data-bola="'+v+'"]');if(nb)nb.focus({preventScroll:true});return}
  const pl=Q('[data-pal]');if(pl){if(pl.dataset.pal==='custom'){const c=UI_TEMA.pal()==='custom'?UI_TEMA.cores():UI_TEMA.padCores();   /* começa da cor escolhida como padrão */UI_TEMA.setCores(c[0],c[1])}else UI_TEMA.set(pl.dataset.pal);$('#xpop').innerHTML=BUILD.cfg();return}
  const ib=Q('[data-ico]');if(ib){UI_TEMA.setIcones(ib.dataset.ico);$('#xpop').innerHTML=BUILD.cfg();menuMed();return}
  const vr=Q('[data-ver]');if(vr){if(vr.dataset.ver===document.documentElement.dataset.ver)return;const sv=$('#bSalvar');if(sv&&!sv.disabled&&!confirm('Há alterações não salvas no cliente aberto. Trocar mesmo assim?'))return;try{localStorage.setItem('ui.versao',vr.dataset.ver)}catch(x){}location.reload();return}
  const op=Q('[data-op]');if(op){SISOP.troca(op.dataset.op);const k=op.dataset.op,sc=$('#xpop .xbody'),y=sc?sc.scrollTop:0;$('#xpop').innerHTML=BUILD.cfg();const s2=$('#xpop .xbody');if(s2)s2.scrollTop=y;const nb=$('#xpop [data-op='+k+']');if(nb)nb.focus({preventScroll:true});return}
  const nm=Q('[data-nmn]');if(nm){if(window.NOVO&&NOVO.setMenu)NOVO.setMenu(nm.dataset.nmn);$('#xpop').innerHTML=BUILD.cfg();return}
  const mn=Q('[data-mn]');if(mn){UI_TEMA.setMenu(mn.dataset.mn);$('#xpop').innerHTML=BUILD.cfg();menuMed();return}
  const a=Q('[data-a]');if(!a)return;if(a.dataset.a==='coresPadrao'){UI_TEMA.restaurar('ouro');$('#xpop').innerHTML=BUILD.cfg();return}if(a.dataset.a==='icPadrao'){UI_TEMA.restauraIc();$('#xpop').innerHTML=BUILD.cfg();return}closePop(false);
  ({coresPadrao:()=>{UI_TEMA.restaurar('ouro')},nuvem:()=>click('#bNuvem'),desk:()=>click('#xdesk'),painel:()=>{if(window.NOVO&&NOVO.on)return NOVO.editar();go('painel');setTimeout(()=>click('#bOrg'),80)},olho:()=>click('#bOlho'),cofre:()=>click('#bCfg'),sinc:()=>{if(window.abreSinc)abreSinc()},demo:()=>click('#demoReset'),sair:()=>click('#bLock'),changelog:()=>go('changelog')})[a.dataset.a]()});
$('#xpop').addEventListener('input',e=>{const id=e.target.id;
  if(/^xit?[12]$/.test(id)){const n=id.slice(-1),v=e.target.value.trim();
    if(id[2]==='t'){if(!/^#[0-9a-f]{6}$/i.test(v))return;$('#xi'+n).value=v}else $('#xit'+n).value=v;
    /* guarda só a cor que a pessoa mexeu; a outra continua seguindo o tema */
    UI_TEMA.setIc(n==='1'?$('#xi1').value:null,n==='2'?$('#xi2').value:null);return}
  if(id==='xc1'||id==='xc2'||id==='xt1'||id==='xt2'){const n=id.slice(-1),v=e.target.value.trim();
    if(id[1]==='c')$('#xt'+n).value=v;else{if(!/^#[0-9a-f]{6}$/i.test(v))return;$('#xc'+n).value=v}
    UI_TEMA.setCores($('#xc1').value,$('#xc2').value);
    {const j=UI_TEMA.ajustes(),t=j.claro||j.escuro?'Para o texto continuar legível, o sistema ajustou um pouco essas cores '+(j.claro&&j.escuro?'nos modos claro e escuro':j.claro?'no modo claro':'no modo escuro')+'.':'';let h=$('#xajt');
      if(t){if(!h){h=document.createElement('p');h.className='xdica';h.id='xajt';$('#xpop .xcor').insertAdjacentElement('afterend',h)}h.textContent=t}else if(h)h.remove()}
    $('#xpop').querySelectorAll('[data-pal]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.pal==='custom'));return}
  if(e.target.id!='xhq')return;const q=norm(e.target.value).trim().split(/\s+/).filter(Boolean);let n=0;
  $('#xpop').querySelectorAll('.xdet').forEach(d=>{const ok=q.every(t=>d.dataset.t.includes(t));d.hidden=!ok;if(ok)n++});$('#xhn').hidden=n>0});
document.addEventListener('pointerdown',e=>{if(pop&&!e.target.closest('#xpop,.xhb'))closePop(false)});
/* medidas do menu: largura do olho (no modo “Centralizado” um espaço igual do outro lado mantém os ícones no meio da barra inteira),
   altura do cabeçalho (a barra lateral gruda logo abaixo dele) e orientação do tablist para leitores de tela */
function menuMed(){try{const R=document.documentElement,b=document.getElementById('bOlho'),h=document.getElementById('hdr3'),t=document.getElementById('topo');
  if(b&&b.offsetWidth)R.style.setProperty('--olhoW',b.offsetWidth+'px');
  if(h&&h.offsetHeight)R.style.setProperty('--hdrH',h.offsetHeight+'px');
  if(t)t.setAttribute('aria-orientation',/^lat-/.test(UI_TEMA.menu())&&innerWidth>760?'vertical':'horizontal')}catch(e){}}
addEventListener('resize',()=>{if(pop)posPop();menuMed()});addEventListener('load',menuMed);setTimeout(menuMed,600);
/* menu flutuante (Padrão e Centro): marca .flut quando a barra está grudada sob o cabeçalho e a página já rolou; ao voltar ao topo, solta */
(function(){const bar=document.querySelector('.m3>.bar');if(!bar||!('IntersectionObserver' in window))return;
  const s=document.createElement('div');s.id='barSent';s.setAttribute('aria-hidden','true');bar.parentNode.insertBefore(s,bar);
  let io=null;
  function arma(){if(io)io.disconnect();
    const H=(parseInt(getComputedStyle(document.documentElement).getPropertyValue('--hdrH'))||64)+8;
    io=new IntersectionObserver(es=>{const e=es[es.length-1],lat=/^lat-/.test(document.documentElement.getAttribute('data-menu')||'');
      bar.classList.toggle('flut',!lat&&!e.isIntersecting&&e.boundingClientRect.top<H+1)},{rootMargin:'-'+H+'px 0px 0px 0px',threshold:0});
    io.observe(s)}
  arma();addEventListener('resize',arma);addEventListener('load',arma);setTimeout(arma,700);
})();
document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&!e.altKey&&String(e.key).toLowerCase()=='k'){if(!shellOn())return;e.preventDefault();if($('#xpal').hidden)openPal();else closePal();return}
  if(e.key=='Escape'){if(!$('#xpal').hidden){e.preventDefault();closePal()}else if(pop){e.preventDefault();closePop(true)}}});
/* as telas embutidas (Financeiro, Processos…) também abrem a busca com Ctrl+K */
window.addEventListener('message',e=>{if(e.data&&e.data.loc==='abrir-busca'&&shellOn())openPal()});

/* ---------- tema nas telas embutidas e atualização do sino ---------- */
$$('iframe').forEach(f=>f.addEventListener('load',()=>{try{UI_TEMA.set()}catch(e){}}));
bdSync();setInterval(bdSync,20000);
if(window.NUCLEO&&NUCLEO.ouvir)NUCLEO.ouvir(()=>bdSync());
window.addEventListener('av:sync',()=>{try{bdSync()}catch(e){}});
})();
