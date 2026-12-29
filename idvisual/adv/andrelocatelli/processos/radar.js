/* Radar de Processos — fila única do que pede ação agora (ideia vinda do Rito, feita com os dados deste sistema).
   Troca a aba "Hoje": em vez de listas soltas (KPIs, prazos, publicações, audiências), uma fila ordenada por urgência,
   com o motivo e os botões de ação em cada item. Também acrescenta, em cada processo, "Situação / pede atenção / para o cliente / peças".
   Roda depois do script da página (usa N, $, esc, procSel, aba, assumir, acaoPub, desenha…). Não grava nada novo no cofre. */
(function(){
const N=window.NUCLEO;if(!N||typeof desHoje!=='function')return;
const hoje=()=>N.iso(new Date()),dif=(a,b)=>Math.round((N.dt(b)-N.dt(a))/864e5);
const URG={4:{k:'crit',t:'Crítica',d:'vencido ou vence hoje'},3:{k:'alta',t:'Alta',d:'agir nos próximos dias'},2:{k:'media',t:'Média',d:'acompanhar'},1:{k:'baixa',t:'Baixa',d:'só para saber'}};
const TIPO={prazo:'Prazo',pub:'Publicação',aud:'Audiência',zap:'WhatsApp',parado:'Parado',espera:'Outra parte',rec:'Recurso'};
const ICO={
 prazo:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
 pub:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 7l8.5 6 8.5-6"/>',
 aud:'<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
 zap:'<path d="M4 5h16v11H9.5L5 20v-4H4z"/>',
 espera:'<path d="M7 4h10M7 20h10M8 4c0 5 8 6 8 16M16 4c0 5-8 6-8 16"/>',
 rec:'<path d="M12 19V6M6.5 11.5L12 6l5.5 5.5"/>',
 parado:'<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>'};
const svg=t=>'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+ICO[t]+'</svg>';
const cutT=(t,n)=>{t=String(t||'').replace(/\s+/g,' ').trim();return t.length<=n?t:t.slice(0,n).replace(/\s+\S*$/,'')+'…'};
const plural=(n,a,b)=>n+' '+(n===1?a:b);
const tempoH=h=>h<1?'menos de 1 hora':h<24?plural(Math.floor(h),'hora','horas'):plural(Math.floor(h/24),'dia','dias');
const fmtTel=t=>{const n=String(t||'').replace(/\D/g,'').replace(/^55/,'');return n.length>=10?'('+n.slice(0,2)+') '+n.slice(2,n.length-4)+'-'+n.slice(-4):String(t||'')};
const nomeDe=cnj=>{const pr=N.D.procs[cnj];if(!pr)return '';const c=cliDe(pr.clienteId);if(c)return c.nome;const d=(pr.partes||[])[0];return d?d.nome:''};
const telDe=cnj=>{const pr=N.D.procs[cnj],c=pr&&cliDe(pr.clienteId);return c&&c.tel?c.tel:''};
const venceEm=(dc,du,f)=>dc<=1?'Vence amanhã · '+N.br(f):du<=0?'Vence em '+N.br(f):'Vence em '+plural(du,'dia útil','dias úteis')+' · '+N.br(f);
const idadeTx=d=>{const n=dif(d,hoje());return n<=0?'hoje':n===1?'ontem':'há '+n+' dias'};

/* ---------- 1) montar a fila ---------- */
function itens(){const out=[],h=hoje();
  N.D.prazos.filter(prazoOk).filter(p=>['a aprovar','aprovado'].includes(p.status)).forEach(p=>{
    /* vez da outra parte: só entra na fila quando há algo a conferir; o resto fica em RADAR.esperas() */
    const rc=N.recurso(p);if(rc){const q=N.diasUteisAte(rc.fatal);out.push({id:'rc:'+p.id,tipo:'rec',urg:q<=2?4:q<=7?3:2,titulo:'Liminar negada: decidir se recorre',cnj:p.cnj,quem:nomeDe(p.cnj),motivo:'O agravo é prazo seu, até '+N.br(rc.fatal),dia:rc.fatal,ord:rc.fatal,prazo:p})}
    const vz=N.vez(p);if(vz){if(vz.fase!=='corre'&&vz.fase!=='veio')out.push({id:'es:'+p.id,tipo:'espera',urg:vz.fase==='mexeu'?2:3,titulo:vz.cont?'A outra parte contestou?':'A outra parte respondeu?',cnj:p.cnj,quem:nomeDe(p.cnj),motivo:N.fraseVez(p,vz),ord:p.fatal,prazo:p,vz});return}
    const s=N.situacao(p),du=N.diasUteisAte(p.fatal),dc=dif(h,p.fatal);let urg,m;
    if(s==='vencido'){urg=4;m='Vencido há '+plural(dif(p.fatal,h),'dia','dias')}
    else if(s==='hoje'){urg=4;m='VENCE HOJE'}
    else if(du<=2){urg=3;m=venceEm(dc,du,p.fatal)}
    else if(du<=7){urg=2;m=venceEm(dc,du,p.fatal)}
    else if(du<=15){urg=1;m=venceEm(dc,du,p.fatal)}
    else return;
    out.push({id:'pz:'+p.id,tipo:'prazo',urg,titulo:p.ato,cnj:p.cnj,quem:nomeDe(p.cnj),motivo:m,nota:p.status==='a aprovar'?'Aguardando a sua aprovação':'',dia:p.fatal,ord:p.fatal,prazo:p})});
  Object.values(N.D.pubs).filter(pubOk).forEach(p=>{const s=p.sug||{},fut=s.audiencia&&s.audiencia.data>=h;
    if(p.status==='pendente'){let urg=s.relevante?3:2;const id=dif(p.disp,h);if(id>=5)urg=Math.min(4,urg+1);
      const L=N.leitura(p);
      if(fut&&dif(h,s.audiencia.data)<=3)urg=Math.max(urg,3);
      out.push({id:'pb:'+p.id,tipo:'pub',urg,titulo:fut?(s.tipo==='Audiência'?'Audiência ':(s.tipo||'Publicação')+' · audiência ')+N.br(s.audiencia.data)+(s.audiencia.hora?' às '+s.audiencia.hora:''):(s.tipo||'Publicação'),cnj:p.cnj,quem:nomeDe(p.cnj)||((p.dest||[])[0]||{}).nome||'',
        motivo:'Publicação '+idadeTx(p.disp)+(id>=5?' — ainda sem revisão':''),sug:L.dias?L.acao+': '+L.dias+(L.uteis?' dias úteis':' dias corridos')+' → possível data limite '+N.br(L.fatal)+(L.firme?'':' (presumida, confira'+(L.minData?'; se for 5 dias, '+N.br(L.minData):'')+')'):L.acao,
        resumo:(p.ia&&p.ia.v===2&&p.ia.resumo)||(typeof resumoPub==='function'&&resumoPub(p.texto))||cutT(p.texto,200),dia:fut?s.audiencia.data:'',ord:p.disp,pub:p})}
    else if(fut){const da=dif(h,s.audiencia.data);if(da<=14)out.push({id:'au:'+p.id,tipo:'aud',urg:da<=3?3:2,titulo:'Audiência '+N.br(s.audiencia.data)+(s.audiencia.hora?' às '+s.audiencia.hora:''),cnj:p.cnj,quem:nomeDe(p.cnj),
      motivo:da===0?'É HOJE':da===1?'Amanhã':'Em '+da+' dias',nota:p.orgao||'',dia:s.audiencia.data,ord:s.audiencia.data,pub:p})}});
  if(N.zapConectado())N.zapSemResposta().forEach(m=>{const hh=(Date.now()-new Date(m.em))/36e5;
    out.push({id:'zp:'+m.id,tipo:'zap',urg:hh>=24?3:2,titulo:m.nome||fmtTel(m.de),quem:'',motivo:'Sem resposta há '+tempoH(hh),resumo:'“'+cutT(m.txt,140)+'”',ord:m.em,zap:m})});
  Object.values(N.D.procs).filter(p=>p.status==='assumido'&&procOk(p)&&p.ultimaPub).forEach(p=>{const d=dif(p.ultimaPub,h);
    if(d>=60&&!N.D.prazos.some(z=>z.cnj===p.cnj&&['a aprovar','aprovado'].includes(z.status)))out.push({id:'pa:'+p.cnj,tipo:'parado',urg:1,titulo:'Processo parado',cnj:p.cnj,quem:nomeDe(p.cnj),motivo:'Sem publicação há '+d+' dias',ord:p.ultimaPub})});
  return out.sort((a,b)=>b.urg-a.urg||String(a.ord).localeCompare(String(b.ord)))}

/* ---------- 2) a tela ---------- */
let fU=0,fT='',fD='';
const abertoDet={};
/* o quadro do alto (níveis, tipos, semana) e a lista já filtrada; o layout novo usa o mesmo quadro */
function topo(extra=''){
  const todos=itens(),h=hoje();
  const cont=u=>todos.filter(x=>x.urg===u).length,filtra=x=>(!fU||x.urg===fU)&&(!fT||x.tipo===fT)&&(!fD||x.dia===fD);
  const lista=todos.filter(filtra);
  const chipU=(u,t)=>`<button type="button" class="rd-ch u${u}${fU===u?' on':''}" data-u="${u}" aria-pressed="${fU===u}"><b>${cont(u)}</b> ${t}</button>`;
  const tipos=[...new Set(todos.map(x=>x.tipo))];
  /* semana: próximos 7 dias corridos, com o que tem data (prazo fatal, audiência) */
  const dias=[];for(let i=0;i<7;i++){const d=N.iso(N.mais(new Date(),i)),its=todos.filter(x=>x.dia===d),mx=its.reduce((m,x)=>Math.max(m,x.urg),0);dias.push({d,its,mx,dt:N.dt(d)})}
  const semana=dias.map(x=>`<button type="button" class="rd-dia${x.its.length?' tem u'+x.mx:''}${fD===x.d?' on':''}${/^[06]$/.test(x.dt.getDay())?' fds':''}" data-d="${x.d}" ${x.its.length?'':'disabled'} title="${x.its.length?plural(x.its.length,'item','itens')+' em '+N.br(x.d):'Nada com data neste dia'}"><small>${x.d===h?'hoje':N.sem[x.dt.getDay()].slice(0,3)}</small><b>${x.dt.getDate()}</b><i>${x.its.length||''}</i></button>`).join('');
  return{todos,lista,total:todos.length,html:`<div class="card rd-topo"><div class="rd-linha"><h2 style="margin:0">Radar — o que fazer agora</h2><span class="esp" style="flex:1"></span><small style="color:var(--mut)">${todos.length?plural(todos.length,'item pede','itens pedem')+' ação':'tudo em dia'}</small>${extra}</div>
   <div class="rd-chs"><button type="button" class="rd-ch${!fU?' on':''}" data-u="0" aria-pressed="${!fU}"><b>${todos.length}</b> Todos</button>${[4,3,2,1].map(u=>chipU(u,URG[u].t)).join('')}</div>
   <div class="rd-chs rd-tipos">${tipos.map(t=>`<button type="button" class="rd-ch t${fT===t?' on':''}" data-t="${t}" aria-pressed="${fT===t}">${svg(t)} ${TIPO[t]}</button>`).join('')}${(fU||fT||fD)?'<button type="button" class="rd-limpa" id="rdLimpa">limpar filtros</button>':''}</div>
   <div class="rd-sem" role="group" aria-label="Próximos 7 dias">${semana}</div></div>`}}
function ligaTopo(root,re){
  root.querySelectorAll('[data-u].rd-ch').forEach(b=>b.onclick=()=>{fU=+b.dataset.u===fU?0:+b.dataset.u;re()});
  root.querySelectorAll('[data-t].rd-ch').forEach(b=>b.onclick=()=>{fT=fT===b.dataset.t?'':b.dataset.t;re()});
  root.querySelectorAll('.rd-dia[data-d]').forEach(b=>b.onclick=()=>{fD=fD===b.dataset.d?'':b.dataset.d;re()});
  const lm=root.querySelector('#rdLimpa');if(lm)lm.onclick=()=>{fU=0;fT='';fD='';re()}}
function desHojeRadar(){const root=$('#rdRoot');if(!root)return;const{todos,lista,html}=topo();
  const sec=u=>{const l=lista.filter(x=>x.urg===u);if(!l.length)return '';const fecha=u<=2&&!fU&&!fT&&!fD&&(todos.some(x=>x.urg>=3));
    const aberta=abertoDet[u]!==undefined?abertoDet[u]:!fecha;
    return `<details class="rd-sec u${u}" data-u="${u}"${aberta?' open':''}><summary><span class="rd-bar"></span><b>${URG[u].t}</b> <span class="rd-n">${l.length}</span> <small>${URG[u].d}</small></summary>${l.map(card).join('')}</details>`};
  root.innerHTML=html+`${lista.length?['4','3','2','1'].map(u=>sec(+u)).join(''):`<div class="card vazio rd-vazio">${todos.length?'Nada neste filtro.':'Nada pedindo ação agora. ✔'}<br><small>${todos.length?'Limpe os filtros para ver o resto.':'Quando chegar publicação nova ou um prazo se aproximar, ele aparece aqui.'}</small></div>`}`;
  ligaTopo(root,desHojeRadar);
  root.querySelectorAll('details.rd-sec').forEach(d=>d.addEventListener('toggle',()=>{abertoDet[d.dataset.u]=d.open}));
  root.querySelectorAll('[data-rx]').forEach(b=>b.onclick=()=>acao(b.dataset.rx,b.dataset.id,b))}

function card(x){const b=(a,t,c)=>`<button type="button" class="${c||'sec'} mini" data-rx="${a}" data-id="${esc(x.id)}">${t}</button>`;let ac='';
  if(x.tipo==='prazo'){const p=x.prazo;ac=(p.status==='a aprovar'?b('aprovar','Aprovar',''):'')+b('cumprido',p.status==='a aprovar'?'Já protocolado':'Cumprido',p.status==='a aprovar'?'sec':'')+b('data','Mudar data')+b('abrir','Abrir processo')}
  else if(x.tipo==='pub'){ac=(N.leitura(x.pub).dias?b('lancar','Marcar prazo',''):'')+b('ajustar','Ajustar…')+b('semprazo','Sem prazo')+b('ler','Ler publicação')+b('abrir','Abrir processo')}
  else if(x.tipo==='aud'){const t=telDe(x.cnj);ac=b('abrir','Abrir processo','')+(t?`<a class="btn sec mini" style="padding:4px 9px;font-size:12px" target="_blank" rel="noopener" href="${esc(N.linkZap(t,'Olá, '+(x.quem||'').split(' ')[0]+'! Lembrando da audiência do processo '+x.cnj+' em '+N.br(x.pub.sug.audiencia.data)+(x.pub.sug.audiencia.hora?' às '+x.pub.sug.audiencia.hora:'')+'.'))}">Avisar cliente</a>`:'')}
  else if(x.tipo==='zap'){ac=`<a class="btn mini" style="padding:4px 9px;font-size:12px" target="_blank" rel="noopener" href="${esc(N.linkZap(x.zap.de,''))}">Responder</a> `+b('respondida','Já respondi')}
  else if(x.tipo==='rec'){ac=b('rec','Marcar o agravo','')+b('recnao','Não vou recorrer')}
  else if(x.tipo==='espera'){ac=b('veio',x.vz.cont?'Já contestaram':'Já responderam','')+(x.vz.fase==='mexeu'?b('ainda','Ainda não'):b('nao',x.vz.cont?'Não contestaram':'Não responderam'))+b('abrir','Abrir processo')}
  else if(x.tipo==='parado'){ac=b('abrir','Abrir processo','')}
  return `<article class="rd-it u${x.urg}" data-it="${esc(x.id)}"><div class="rd-ic">${svg(x.tipo)}</div><div class="rd-b">
   <div class="rd-t"><b>${esc(x.titulo)}</b><span class="rd-tag">${TIPO[x.tipo]}</span>${x.nota?`<span class="rd-tag n">${esc(x.nota)}</span>`:''}</div>
   <div class="rd-s">${[x.quem&&esc(x.quem),x.cnj&&esc(x.cnj)].filter(Boolean).join(' · ')}</div>
   <div class="rd-m u${x.urg}">${esc(x.motivo)}</div>
   ${x.resumo?`<div class="rd-r">${esc(x.resumo)}</div>`:''}${x.sug?`<div class="rd-g">${esc(x.sug)}</div>`:''}
   <div class="rd-a">${ac}</div><div class="rd-x" id="rx-${esc(x.id)}"></div><div id="aj-${esc(x.pub?x.pub.id:'')}"></div></div></article>`}

function abreProc(cnj){const pr=N.D.procs[cnj];if(!pr)return toast('Processo não encontrado');if(pr.status!=='assumido')assumir(cnj);procSel=cnj;andSub=null;andTodos=false;aba('procs')}
const esperas=()=>N.D.prazos.filter(prazoOk).filter(p=>{const v=N.vez(p);return v&&v.fase==='corre'}).sort((a,b)=>a.fatal.localeCompare(b.fatal));
N.fraseVez=(p,v)=>v.fase==='corre'?'Nada a protocolar agora. A data é uma previsão: o prazo dela corre da citação, que aparece nos autos.':v.fase==='mexeu'?'Saiu publicação em '+N.br(v.nova.disp)+', mas ela não diz se a outra parte respondeu.':v.fase==='nao'?'A publicação de '+N.br(v.nova.disp)+' indica que ela não respondeu: “'+v.prova+'”':'A previsão era '+N.br(p.fatal)+' e nada saiu no Diário. A defesa não sai no Diário: confira nos autos.';
const DITO={veio:'Certo. Quando sair a sua intimação, o prazo aparece aqui',nao:'Criei a sua próxima tarefa em Prazos',ainda:'Continua esperando',meu:'Agora é prazo seu: confira a data',recnao:'Certo, sem recurso da liminar',rec:'Prazo do agravo marcado: confira a data'};
function daVez(a,pid){const z=N.D.prazos.find(x=>x.id===pid);if(!z||!DITO[a])return;N.vezAcao(z,a);toast(DITO[a]);desenha()}
function acao(a,id,btn){if(DITO[a]&&/^(es|rc):/.test(id))return daVez(a,id.slice(3));const it=itens().find(x=>x.id===id),area=document.getElementById('rx-'+id);
  if(a==='ler'){const p=N.D.pubs[id.slice(3)];area.innerHTML=area.innerHTML?'':`<div class="rd-tx">${esc(p.texto)}</div>`;btn.textContent=area.innerHTML?'Recolher':'Ler publicação';return}
  if(!it&&a!=='data-ok')return desenha();
  if(a==='abrir')return abreProc(it.cnj);
  if(a==='lancar'||a==='ajustar'||a==='semprazo'){const m={lancar:'prazo',ajustar:'ajustar',semprazo:'feito'}[a];return acaoPub(m,id.slice(3),btn)}
  if(a==='aprovar'){it.prazo.status='aprovado';it.prazo.em_aprovado=new Date().toISOString();N.grava();toast('Prazo aprovado');return desenha()}
  if(a==='cumprido'){it.prazo.status='protocolado';it.prazo.em_protocolado=new Date().toISOString();N.grava();toast('Marcado como protocolado');return desenha()}
  if(a==='data'){if(area.querySelector('[data-rx="data-ok"]')){area.innerHTML='';return}const p=it.prazo;area.innerHTML=`<div class="rd-lin"><label style="margin:0">Nova data fatal</label><input type="date" id="rdD-${esc(p.id)}" value="${esc(p.fatal)}" style="width:auto"><button type="button" class="mini" data-rx="data-ok" data-id="${esc(id)}">Salvar</button></div><small style="color:var(--mut)">Muda só a data deste controle. O prazo do processo continua sendo o que consta nos autos.</small>`;
    area.querySelector('[data-rx="data-ok"]').onclick=()=>{const v=document.getElementById('rdD-'+p.id).value;if(!v)return;p.fatalManual=v;p.fatal=v;p.obs=(p.obs?p.obs+' · ':'')+'Data alterada em '+N.br(hoje());N.grava();toast('Data alterada');desenha()};return}
  if(a==='respondida'){N.zapRespondida(it.zap.id,true);toast('Marcada como respondida');return desenha()}}

/* ---------- 3) dentro do processo: situação, pede atenção, para o cliente, peças ---------- */
const PARACLI={Citação:'a outra parte foi chamada oficialmente para apresentar a defesa dela. Estamos acompanhando o prazo e os próximos passos.',Sentença:'o juiz decidiu o caso. Agora analisamos a decisão e, se for o caso, recorremos dentro do prazo.',Acórdão:'o tribunal julgou o recurso. Estamos analisando o resultado e os próximos passos.',Audiência:'foi marcada uma audiência. Vou orientar o senhor(a) sobre como se preparar.',Despacho:'o juiz deu uma ordem simples no processo. Já estamos cuidando do que foi pedido.',Decisão:'o juiz tomou uma decisão no meio do processo. Estamos analisando se cabe algum recurso e o que precisa ser feito.','Ato ordinatório':'a secretaria do juízo pediu uma providência de rotina no processo. Já estamos cuidando.',Ato:'houve uma movimentação no processo. Já estamos acompanhando.'};
const PECAS={Sentença:[['Apelação','CPC, arts. 1.009 e 1.003, § 5º — 15 dias úteis'],['Embargos de declaração','CPC, art. 1.023 — 5 dias úteis']],
 Acórdão:[['Embargos de declaração','CPC, art. 1.023 — 5 dias úteis'],['Recurso especial ou extraordinário','CPC, art. 1.029 e art. 1.003, § 5º — 15 dias úteis']],
 Audiência:[['Roteiro e pauta da audiência','Organize provas, testemunhas e pedidos antes do dia']],
 Citação:[['Acompanhar a contestação da outra parte','Confira o prazo no ato; depois, réplica (CPC, art. 351 — 15 dias úteis)'],['Réplica à contestação','CPC, art. 351 — 15 dias úteis']],
 Decisão:[['Embargos de declaração','CPC, art. 1.023 — 5 dias úteis'],['Agravo de instrumento','CPC, arts. 1.015 e 1.003, § 5º — 15 dias úteis (só nas hipóteses do art. 1.015)'],['Manifestação nos autos','Se houver ordem a cumprir, no prazo fixado na decisão']],
 'Ato ordinatório':[['Manifestação nos autos','Cumprir o que o ato determina, no prazo nele fixado; na dúvida, 5 dias úteis (CPC, art. 218, § 3º)']],
 Despacho:[['Manifestação nos autos','Prazo fixado no próprio ato; na dúvida, 5 dias úteis (CPC, art. 218, § 3º)']],
 Ato:[['Manifestação nos autos','Prazo fixado no próprio ato; na dúvida, 5 dias úteis (CPC, art. 218, § 3º)']]};
/* Juizado: decisão no meio do processo não tem agravo na Lei 9.099; sentença tem recurso inominado */
const PECASJ={Sentença:[['Recurso inominado','Lei 9.099/95, arts. 41 e 42 — 10 dias'],['Embargos de declaração','Lei 9.099/95, arts. 48 e 49 — 5 dias']],
 Decisão:[['Embargos de declaração','Lei 9.099/95, arts. 48 e 49 — 5 dias, só se houver omissão, contradição ou erro'],['Novo pedido de tutela','Com documento ou fato novo (CPC, art. 296)'],['Aditamento do pedido','Até a audiência de instrução ou a fase de provas (Enunciado 157 do FONAJE)']]};
const ehJef=p=>/juizado/i.test((p.classe||'')+' '+(p.orgao||''));
const pecasDe=(p,c)=>(ehJef(p)&&PECASJ[c.tipoUlt])||PECAS[c.tipoUlt]||PECAS.Ato;
/* texto para o cliente: segue o que o ato decidiu; audiência só quando há data ou designação no texto */
function paraCli(tipo,ult){const R=ult?N.resultadoAto(ult.texto):{};let s='';
  if(R.liminar){s=R.liminar==='negada'?'o juiz não concedeu, por enquanto, o pedido de urgência. Isso não encerra o caso: o processo continua':R.liminar==='concedida'?'o juiz concedeu o pedido de urgência. Estamos acompanhando o cumprimento':'o juiz concedeu parte do pedido de urgência. Estamos acompanhando o cumprimento';
    return s+(R.cita?', e a outra parte foi chamada para apresentar a defesa dela.':'.')}
  if(tipo==='Audiência'&&!(ult&&(ult.sug&&ult.sug.audiencia||/\b(?:re)?designo\b|designada|pauta de audi/i.test(ult.texto||''))))tipo='Ato';
  return PARACLI[tipo]||PARACLI.Ato}
Object.assign(N,{paraCli});
function ctxProc(p){const h=hoje(),ps=Object.values(N.D.pubs).filter(x=>x.cnj===p.cnj).sort((a,b)=>b.disp.localeCompare(a.disp)),ult=ps[0],
  pz=N.D.prazos.filter(x=>x.cnj===p.cnj&&['a aprovar','aprovado'].includes(x.status)).sort((a,b)=>a.fatal.localeCompare(b.fatal)),
  pend=ps.filter(x=>x.status==='pendente'),du=ult?dif(ult.disp,h):(p.ultimaPub?dif(p.ultimaPub,h):null),aud=ps.filter(x=>x.sug&&x.sug.audiencia&&x.sug.audiencia.data>=h).sort((a,b)=>a.sug.audiencia.data.localeCompare(b.sug.audiencia.data))[0];
  const tipoUlt=((ult&&ult.sug)||{tipo:'Ato'}).tipo;return{ps,ult,pz,pend,du,aud,tipoUlt:tipoUlt==='Ato'&&(ult&&ult.tipoCom==='Citação'||ult&&/\bcite-?se\b|\bcita[çc][ãa]o\b/i.test(ult.texto||''))?'Citação':tipoUlt}}
function resumoTx(p,c){const l=[`Processo ${p.cnj}${p.classe?' ('+p.classe+')':''}${p.orgao?', '+p.orgao:''}.`,`Fase: ${p.fase||'—'}.`];
  if(c.du!=null)l.push(`Última movimentação em ${N.br(c.ult?c.ult.disp:p.ultimaPub)} (${c.du<=0?'hoje':c.du===1?'ontem':'há '+c.du+' dias'}).`);
  const Rz=c.ult?N.resultadoAto(c.ult.texto):{};if(c.ult)l.push(`Último ato: ${c.ult.sug.tipo}${Rz.liminar?' (liminar '+(Rz.liminar==='parcial'?'concedida em parte':Rz.liminar)+')':''} — ${(typeof resumoPub==='function'&&resumoPub(c.ult.texto))||cutT(c.ult.texto,160)}`);
  if(c.pend.length)l.push(`Pede atenção: ${plural(c.pend.length,'publicação sem revisão','publicações sem revisão')}.`);
  if(c.pz.length)l.push('Prazos abertos: '+c.pz.map(z=>z.ato+' até '+N.br(z.fatal)).join('; ')+'.');
  if(c.aud)l.push(`Audiência em ${N.br(c.aud.sug.audiencia.data)}${c.aud.sug.audiencia.hora?' às '+c.aud.sug.audiencia.hora:''}.`);return l.join('\n')}
function briefing(p,c,peca,base){return `Redija a minuta de: ${peca}.\nProcesso: ${p.cnj} (${p.tribunal||''}${p.classe?', '+p.classe:''}${p.orgao?', '+p.orgao:''}).\nFase: ${p.fase||'—'}.\nÚltimo ato (${c.tipoUlt}): ${c.ult?((typeof resumoPub==='function'&&resumoPub(c.ult.texto))||cutT(c.ult.texto,300)):'—'}\nPrazo e fundamento: ${base}.\nRegras: não invente artigo, súmula nem jurisprudência; onde faltar informação escreva [CONFERIR]; não use nomes de partes, CPF/RG (use "o autor", "a ré"); estrutura: endereçamento, qualificação resumida, dos fatos, do direito, dos pedidos.`}
function painelProc(p){const c=ctxProc(p),h=hoje(),cli=cliDe(p.clienteId),atencao=[];
  c.pend.forEach(x=>{const L=N.leitura(x);atencao.push(`<div class="rd-at"><div><b>${esc(x.sug.tipo)} de ${N.br(x.disp)} sem prazo lançado</b><small>${esc(L.acao)}${L.dias?' → possível data limite '+N.br(L.fatal)+(L.firme?'':' (presumida, confira)'):''}</small></div><div class="linha"><button type="button" class="mini" data-pp="lancar" data-id="${esc(x.id)}">Lançar prazo</button><button type="button" class="sec mini" data-pp="semprazo" data-id="${esc(x.id)}">Sem prazo</button></div></div>`)});
  c.pz.forEach(z=>{const s=N.situacao(z);if(['vencido','hoje','urgente'].includes(s))atencao.push(`<div class="rd-at"><div><b>${esc(z.ato)} — ${s==='vencido'?'vencido há '+plural(dif(z.fatal,h),'dia','dias'):s==='hoje'?'VENCE HOJE':''+venceEm(dif(h,z.fatal),N.diasUteisAte(z.fatal),z.fatal).replace(/ · .*$/,'').toLowerCase()}</b><small>Data fatal ${N.br(z.fatal)} ${sitPill(z.status)}</small></div></div>`)});
  if(c.du!=null&&c.du>=60&&!c.pz.length)atencao.push(`<div class="rd-at"><div><b>Sem movimentação há ${c.du} dias</b><small>Vale conferir o andamento direto no tribunal.</small></div></div>`);
  const pecas=pecasDe(p,c).map(([n,b],i)=>`<div class="rd-pc"><div><b>${esc(n)}</b><small>${esc(b)}</small></div><div class="linha"><button type="button" class="sec mini" data-pc="copia" data-i="${i}">Copiar pedido para a IA</button>${iaOk()?`<button type="button" class="mini" data-pc="ia" data-i="${i}">Rascunho com a IA</button>`:''}</div><div class="rd-ia" id="rdIa${i}"></div></div>`).join('');
  const LU=c.ult?N.leitura(c.ult):null;if(LU&&LU.tambem&&LU.tambem.fatal>=h&&LU.res&&LU.res.liminar)atencao.push(`<div class="rd-at"><div><b>${LU.res.liminar==='negada'?'Liminar negada':LU.res.liminar==='concedida'?'Liminar concedida':'Liminar concedida em parte'}</b><small>Se quiser embargar (omissão, contradição ou erro): até ${N.br(LU.tambem.fatal)}. Confira no tribunal.${LU.outraRegra?' O prazo de '+LU.dias+' dias do ato é da outra parte.':''}</small></div></div>`);
  const msg=paraCli(c.tipoUlt,c.ult),nome=cli?String(cli.nome||'').split(' ')[0]:'';
  const pcli=`Olá${nome?', '+nome:''}! Sobre o seu processo ${p.cnj}: ${msg}`;
  return `<div class="card rd-proc" id="rdProc"><h2>Situação do processo</h2>
   <div class="rd-fatos"><div><small>Fase</small><b>${esc(p.fase||'—')}</b></div><div><small>Última movimentação</small><b>${c.du==null?'—':N.br(c.ult?c.ult.disp:p.ultimaPub)+' · '+(c.du<=0?'hoje':'há '+c.du+' d')}</b></div><div><small>Prazos abertos</small><b>${c.pz.length}${c.pz[0]?' · próximo '+N.br(c.pz[0].fatal):''}</b></div><div><small>Audiência</small><b>${c.aud?N.br(c.aud.sug.audiencia.data)+(c.aud.sug.audiencia.hora?' '+c.aud.sug.audiencia.hora:''):'—'}</b></div></div>
   <h3 class="rd-h3">Pede atenção</h3>${atencao.length?atencao.join(''):'<div class="rd-ok">✔ Nada pendente neste processo.</div>'}
   <h3 class="rd-h3">Resumo para colar onde precisar</h3><pre class="rd-pre" id="rdRes">${esc(resumoTx(p,c))}</pre><div class="linha"><button type="button" class="sec mini" data-pp="copiaRes">Copiar resumo</button></div>
   <h3 class="rd-h3">Para o cliente entender</h3><div class="rd-cli">${esc(pcli)}</div><div class="linha">${cli&&cli.tel?`<a class="btn sec mini" style="padding:4px 9px;font-size:12px" target="_blank" rel="noopener" href="${esc(N.linkZap(cli.tel,pcli))}">Enviar por WhatsApp</a>`:'<small style="color:var(--mut)">Vincule um cliente do cofre (com telefone) para enviar por WhatsApp.</small>'}<button type="button" class="sec mini" data-pp="copiaCli">Copiar texto</button></div></div>
   <div class="card rd-proc"><h2>Peças e petições sugeridas <small style="text-transform:none;letter-spacing:0;font-weight:400;color:var(--mut)">pelo último ato: ${esc(c.tipoUlt==='Ato'?'andamento':c.tipoUlt)}</small></h2>${pecas}<small style="color:var(--mut)">A minuta é só um ponto de partida: confira artigos, prazos e fatos antes de usar. O pedido enviado à IA não leva nomes das partes nem CPF/RG.</small></div>`}
const iaX=()=>window.IAX||(window.parent&&window.parent!==window&&window.parent.IAX)||null;
const iaOk=()=>{try{const I=iaX();return !!(I&&I.agenteLigado&&I.agenteLigado())}catch(e){return false}};
const copia=async t=>{try{await navigator.clipboard.writeText(t);toast('Copiado')}catch(e){const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy');toast('Copiado')}catch(x){toast('Não consegui copiar')}a.remove()}};
function ligaProc(p){const root=$('#dProc'),c=ctxProc(p);
  root.querySelectorAll('[data-pp]').forEach(b=>b.onclick=()=>{const a=b.dataset.pp;
    if(a==='lancar')return acaoPub('prazo',b.dataset.id,b);if(a==='semprazo')return acaoPub('feito',b.dataset.id,b);
    if(a==='copiaRes')return copia($('#rdRes').textContent);if(a==='copiaCli')return copia(root.querySelector('.rd-cli').textContent)});
  root.querySelectorAll('[data-pc]').forEach(b=>b.onclick=async()=>{const i=+b.dataset.i,[nome,base]=pecasDe(p,c)[i],txt=briefing(p,c,nome,base);
    if(b.dataset.pc==='copia')return copia(txt);
    const area=$('#rdIa'+i),I=iaX();if(!I)return;b.disabled=true;const rot=(I.rotulo&&I.rotulo())||'IA';area.innerHTML=`<small style="color:var(--mut)">Gerando com ${esc(rot)}…${I.ehGratis&&I.ehGratis()?' (IA gratuita: a NVIDIA registra o que recebe)':''}</small>`;
    try{const r=await I.conversar({mensagens:[{r:'u',t:txt}],contexto:''});area.innerHTML=`<textarea readonly style="min-height:180px">${esc(r.resposta)}</textarea><div class="linha" style="margin-top:6px"><button type="button" class="sec mini" id="rdCp${i}">Copiar minuta</button><small style="color:var(--mut)">Rascunho — confira tudo antes de usar.</small></div>`;$('#rdCp'+i).onclick=()=>copia(r.resposta)}
    catch(e){area.innerHTML=`<small style="color:var(--red)">✖ ${esc(e.message)}</small>`}b.disabled=false})}

/* ---------- 4) ligar tudo ---------- */
const css=document.createElement('style');css.textContent=`
.rd-topo{padding:14px}.rd-linha{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.rd-chs{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}
.rd-ch{background:var(--card);color:var(--tx);border:1px solid var(--bd);border-radius:18px;padding:5px 12px;font-weight:600;font-size:13px;display:inline-flex;align-items:center;gap:6px}
.rd-ch b{font-size:14px}.rd-ch svg{width:15px;height:15px}.rd-ch.on{background:var(--ouro);border-color:var(--ouro);color:#fff}
.rd-ch.u4 b{color:#b3261e}.rd-ch.u3 b{color:#d9822b}.rd-ch.u2 b{color:#4a7bd0}.rd-ch.u1 b{color:var(--mut)}.rd-ch.on b{color:#fff}
.rd-tipos .rd-ch{font-size:12px;padding:4px 10px;font-weight:500}.rd-limpa{background:none;border:0;color:var(--ouro2);text-decoration:underline;font-weight:500;padding:4px 6px}
.rd-sem{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;margin-top:12px}
.rd-dia{display:flex;flex-direction:column;align-items:center;gap:0;padding:6px 2px;border-radius:10px;background:var(--card);color:var(--mut);border:1px solid var(--bd);font-weight:500;position:relative}
.rd-dia small{font-size:11px;text-transform:uppercase}.rd-dia b{font-size:17px;color:var(--tx);line-height:1.2}.rd-dia i{font-style:normal;font-size:11px;min-height:15px;line-height:15px}
.rd-dia.tem{cursor:pointer;border-color:var(--ouro)}.rd-dia.tem i{color:#fff;border-radius:8px;padding:0 6px;background:var(--mut)}
.rd-dia.u4 i{background:#b3261e}.rd-dia.u3 i{background:#d9822b}.rd-dia.u2 i{background:#4a7bd0}.rd-dia.on{background:var(--sel);box-shadow:0 0 0 2px var(--ouro)}.rd-dia:disabled{opacity:.55;cursor:default}
.rd-sec{margin-bottom:12px}.rd-sec>summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:8px;padding:6px 2px;font-size:14px}.rd-sec>summary::-webkit-details-marker{display:none}
.rd-sec>summary::before{content:"▸";color:var(--mut);font-size:12px;width:12px}.rd-sec[open]>summary::before{content:"▾"}
.rd-bar{width:4px;height:16px;border-radius:2px;background:var(--mut)}.rd-sec.u4 .rd-bar{background:#b3261e}.rd-sec.u3 .rd-bar{background:#d9822b}.rd-sec.u2 .rd-bar{background:#4a7bd0}
.rd-n{background:var(--bd);color:var(--tx);border-radius:9px;padding:0 8px;font-size:12px;font-weight:700}.rd-sec>summary small{color:var(--mut);font-size:12px}
.rd-it{display:flex;gap:12px;background:var(--card);border:1px solid var(--bd);border-left:4px solid var(--mut);border-radius:10px;padding:12px;margin:6px 0}
.rd-it.u4{border-left-color:#b3261e}.rd-it.u3{border-left-color:#d9822b}.rd-it.u2{border-left-color:#4a7bd0}
.rd-ic{flex:none;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:var(--up);color:var(--ouro2);border:1px solid var(--bd)}.rd-it.u4 .rd-ic{color:#b3261e}.rd-it.u3 .rd-ic{color:#d9822b}
.rd-b{min-width:0;flex:1}.rd-t{display:flex;gap:6px;align-items:center;flex-wrap:wrap;font-size:15px}.rd-t b{overflow-wrap:anywhere}
.rd-tag{font-size:11px;padding:1px 8px;border-radius:9px;border:1px solid var(--bd);background:var(--up);color:var(--mut);font-weight:500}.rd-tag.n{border-color:var(--warnbd);background:var(--warn);color:var(--tx)}
.rd-s{font-size:12.5px;color:var(--mut);margin-top:2px;overflow-wrap:anywhere}.rd-m{font-size:13px;font-weight:700;margin-top:4px}.rd-m.u4{color:#b3261e}.rd-m.u3{color:#c06a14}.rd-m.u2{color:#3b66b0}.rd-m.u1{color:var(--mut)}
.rd-r{font-size:13px;margin-top:5px;padding:6px 9px;background:var(--up);border-radius:7px}.rd-g{font-size:12.5px;margin-top:5px;color:var(--ouro2)}
.rd-a{display:flex;gap:6px;flex-wrap:wrap;margin-top:9px}.rd-x:not(:empty){margin-top:8px}.rd-tx{white-space:pre-wrap;font-size:12.5px;background:var(--up);border:1px solid var(--bd);border-radius:7px;padding:8px;max-height:260px;overflow:auto}
.rd-lin{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:4px}
.rd-vazio{text-align:center;padding:28px 14px}
.rd-fatos{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin-bottom:6px}.rd-fatos div{background:var(--up);border:1px solid var(--bd);border-radius:8px;padding:7px 10px}.rd-fatos small{display:block;color:var(--mut);font-size:11px}.rd-fatos b{font-size:13px}
.rd-h3{font-size:12px;letter-spacing:.05em;text-transform:uppercase;color:var(--mut);margin:14px 0 6px}
.rd-at{display:flex;gap:10px;justify-content:space-between;align-items:center;flex-wrap:wrap;border:1px solid var(--warnbd);background:var(--warn);border-radius:8px;padding:8px 10px;margin:6px 0}.rd-at small{display:block;color:var(--mut)}
.rd-ok{color:#3c8d40;font-weight:600}.rd-pre{white-space:pre-wrap;font:12.5px/1.45 system-ui,sans-serif;background:var(--up);border:1px solid var(--bd);border-radius:8px;padding:9px;margin:0 0 6px}
.rd-cli{background:var(--up);border:1px solid var(--bd);border-radius:8px;padding:9px;margin-bottom:6px}.rd-pc{padding:9px 0;border-top:1px solid var(--bd)}.rd-pc:first-of-type{border-top:0}.rd-pc small{display:block;color:var(--mut)}.rd-pc .linha{margin-top:6px}.rd-ia{margin-top:6px}.rd-ia textarea{min-height:180px}
.rd-dot{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px;background:#3c8d40;vertical-align:middle}.rd-dot.u4{background:#b3261e}.rd-dot.u3{background:#d9822b}.rd-mini{color:var(--mut)}
@media(max-width:560px){.rd-it{padding:10px;gap:9px}.rd-ic{width:30px;height:30px}.rd-sem{gap:4px}}`;
document.head.appendChild(css);

const tabHoje=document.querySelector('#abas [data-a="hoje"]');if(tabHoje)tabHoje.textContent='Radar';
const aHoje=document.getElementById('a-hoje');if(aHoje)aHoje.innerHTML='<div id="rdRoot"></div>';
window.desHoje=desHojeRadar;

const _desProc=window.desProc;
window.desProc=function(){_desProc.apply(this,arguments);const p=procSel&&N.D.procs[procSel];if(!p)return;const box=$('#dProc');
  const h=document.createElement('div');h.innerHTML=painelProc(p);const ref=box.firstChild;[...h.children].forEach(n=>box.insertBefore(n,ref));ligaProc(p)};
const _desProcs=window.desProcs;
window.desProcs=function(){_desProcs.apply(this,arguments);decoraLista()};
function decoraLista(){document.querySelectorAll('#lProc [data-p]').forEach(b=>{const cnj=b.dataset.p,pr=N.D.procs[cnj];if(!pr)return;const c=ctxProc(pr);
  const venc=c.pz.filter(z=>['vencido','hoje'].includes(N.situacao(z))).length,urg=c.pz.filter(z=>N.situacao(z)==='urgente').length;
  const u=venc?4:(urg||c.pend.length)?3:0,txt=[venc&&plural(venc,'prazo vencido/hoje','prazos vencidos/hoje'),urg&&plural(urg,'prazo urgente','prazos urgentes'),c.pend.length&&plural(c.pend.length,'publicação nova','publicações novas')].filter(Boolean).join(' · ');
  const bb=b.querySelector('b');if(bb&&!bb.querySelector('.rd-dot'))bb.insertAdjacentHTML('afterbegin',`<i class="rd-dot${u?' u'+u:''}" title="${u===4?'Prazo vencido ou vencendo hoje':u===3?'Pede atenção':'Em dia'}"></i>`);
  const sp=b.querySelector('span');if(sp&&txt&&!sp.querySelector('.rd-mini'))sp.insertAdjacentHTML('beforeend',`<br><small class="rd-mini">${esc(txt)}</small>`)})}
const fp=$('#fProc');if(fp)fp.oninput=()=>window.desProcs();
window.RADAR={itens,esperas,daVez,topo,ligaTopo,desenha:desHojeRadar,acao,ctxProc,pecasDe,briefing,copia,abreProc,nomeDe,telDe};
try{desenha()}catch(e){}
})();
