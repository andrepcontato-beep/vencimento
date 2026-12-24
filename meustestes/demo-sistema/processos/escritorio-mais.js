/* Escritório — abas novas (prévia): WhatsApp por conversa, Leads com funil, Tribunais, Instagram (em breve), API e tokens.
   Tudo roda no navegador, com o que já existe em NUCLEO. Estado novo fica em NUCLEO.C.esc (vai junto com o cofre). */
(function(){
'use strict';
if(typeof N==='undefined'||!document.getElementById('abas'))return;
const nrm=s=>String(s==null?'':s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const dig=s=>String(s==null?'':s).replace(/\D/g,'');
const chave=t=>{const d=dig(t);return d.length>11&&d.startsWith('55')?d.slice(2):d};
const agora=()=>new Date().toISOString();
const qd=e=>{const m=Math.round((Date.now()-new Date(e))/60000);return m<1?'agora':m<60?'há '+m+' min':m<1440?'há '+Math.round(m/60)+' h':m<2880?'ontem':new Date(e).toLocaleDateString('pt-BR')};
const hm=e=>new Date(e).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
const URG_PADRAO=['prisão','preso','liminar','urgente','urgência','despejo','bloqueio','cortaram','cortado','audiência amanhã','amanhã','prazo'];
const AREAS_PADRAO={'Previdenciário (INSS)':['inss','aposentadoria','benefício','beneficio','auxílio','loas','bpc','perícia','pericia'],'Família':['pensão','pensao','divórcio','divorcio','guarda','alimentos','união estável','visita'],'Consumidor':['produto','defeito','compra','cobrança indevida','negativado','banco','cartão'],'Trabalhista':['demitido','demissão','demissao','rescisão','rescisao','carteira assinada','horas extras','patrão','patrao'],'Cível em geral':['contrato','aluguel','despejo','dívida','divida','vizinho','indenização','indenizacao']};
const ETAPAS=['Novo','Em contato','Reunião marcada','Proposta','Virou cliente','Perdido'];
const PARACLI={Citação:'a outra parte foi chamada oficialmente para apresentar a defesa dela. Estamos acompanhando o prazo e os próximos passos.',Sentença:'o juiz decidiu o caso. Agora analisamos a decisão e, se for o caso, recorremos dentro do prazo.',Acórdão:'o tribunal julgou o recurso. Estamos analisando o resultado e os próximos passos.',Audiência:'foi marcada uma audiência. Vou orientar o senhor(a) sobre como se preparar.',Despacho:'o juiz deu uma ordem simples no processo. Já estamos cuidando do que foi pedido.',Ato:'houve uma movimentação no processo. Já estamos acompanhando.'};
const ESC=()=>{const c=N.C;const e=c.esc=c.esc||{};e.conv=e.conv||{};e.leadx=e.leadx||{};e.tokens=e.tokens||[];if(!e.urg)e.urg=URG_PADRAO.slice();if(!e.areas)e.areas=JSON.parse(JSON.stringify(AREAS_PADRAO));return e};
const simulado=()=>!!(N.C.zap&&N.C.zap.simulado);
const primeiro=n=>String(n||'').trim().split(/\s+/)[0]||'';

/* ---------- estilo ---------- */
const css=document.createElement('style');css.textContent=`
.ex-chips{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 10px}.ex-chip{background:var(--card);color:var(--ouro2);border:1px solid var(--bd);border-radius:16px;padding:4px 11px;font-size:12.5px;font-weight:600;cursor:pointer}.ex-chip.on{background:var(--ouro);border-color:var(--ouro);color:#fff}.ex-chip b{font-weight:700;margin-left:4px}
.ex-chip.red b{color:var(--red)}.ex-chip.on.red b{color:#fff}
.ex-wa{display:grid;grid-template-columns:minmax(250px,340px) minmax(0,1fr);gap:12px;align-items:start}
.ex-lista{border:1px solid var(--bd);border-radius:10px;background:var(--card);overflow:hidden}
.ex-cv{display:block;width:100%;text-align:left;background:var(--card);color:var(--tx);border:0;border-bottom:1px solid var(--bd);border-radius:0;padding:10px 12px;font-weight:400}.ex-cv:last-child{border-bottom:0}.ex-cv.on{background:var(--sel);box-shadow:inset 3px 0 0 var(--ouro)}
.ex-cv .l1{display:flex;gap:6px;align-items:center}.ex-cv .l1 b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13.5px}.ex-cv .l1 small{color:var(--mut);font-size:11.5px;white-space:nowrap}
.ex-cv .l2{color:var(--mut);font-size:12.5px;margin-top:2px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.ex-cv .l3{margin-top:5px;display:flex;gap:5px;flex-wrap:wrap}
.ex-nl{background:var(--red);color:#fff;border-radius:9px;min-width:18px;padding:0 5px;font-size:11px;line-height:18px;text-align:center;font-weight:700}
.ex-pill{display:inline-block;border-radius:9px;padding:1px 8px;font-size:11px;font-weight:700;border:1px solid var(--bd);color:var(--mut);background:var(--card)}
.ex-pill.vez{background:#fdecea;border-color:#e8a29b;color:#8a1d15}.ex-pill.ok{background:var(--okbg);border-color:#b9d6ae;color:#2e6b1f}.ex-pill.quente{background:#fdecea;border-color:#e8a29b;color:#8a1d15}.ex-pill.morno{background:#fff3cd;border-color:#e6c55a;color:#6b5200}.ex-pill.frio{background:#e8f0fb;border-color:#a9c3e8;color:#1f4a8a}.ex-pill.urg{background:var(--red);border-color:var(--red);color:#fff}.ex-pill.robo{background:#efeaf8;border-color:#c9bde6;color:#4a3a85}
@media (prefers-color-scheme:dark){.ex-pill.vez,.ex-pill.quente{background:#3a1f1c;color:#ffb4ab;border-color:#7a3a33}.ex-pill.ok{color:#a8d99a;border-color:#3d5c33}.ex-pill.morno{background:#3a3217;color:#f1d27a}.ex-pill.frio{background:#17283d;color:#a9c8f0}.ex-pill.robo{background:#2a2442;color:#cfc3f2}}
.ex-fio{border:1px solid var(--bd);border-radius:10px;background:var(--card);min-width:0}
.ex-fh{padding:10px 12px;border-bottom:1px solid var(--bd);display:flex;gap:8px;align-items:center;flex-wrap:wrap}.ex-fh .t{flex:1;min-width:150px}.ex-fh .t b{display:block;font-size:14.5px}.ex-fh .t small{color:var(--mut)}
.ex-voltar{display:none}
.ex-msgs{padding:12px;display:flex;flex-direction:column;gap:7px;max-height:430px;overflow:auto;background:var(--up)}
.ex-b{max-width:82%;padding:7px 10px;border-radius:12px;font-size:13.5px;white-space:pre-wrap;word-break:break-word;border:1px solid var(--bd);background:var(--card)}.ex-b small{display:block;color:var(--mut);font-size:11px;margin-top:3px}
.ex-b.out{align-self:flex-end;background:var(--sel);border-color:var(--ouro)}.ex-b.robo{align-self:flex-end;background:#efeaf8;border-color:#c9bde6;color:#2a2147}.ex-b.robo small{color:#6a5d99}
.ex-b.nota{align-self:center;max-width:94%;background:var(--warn);border-color:var(--warnbd);color:var(--tx);font-size:12.5px}
.ex-comp{padding:10px 12px;border-top:1px solid var(--bd)}.ex-comp textarea{width:100%;min-height:64px;resize:vertical;font:inherit;padding:8px;border:1px solid var(--bd);border-radius:8px;background:var(--card);color:var(--tx)}
.ex-cli{padding:9px 12px;border-bottom:1px solid var(--bd);font-size:13px;background:var(--card)}.ex-cli .pr{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:5px;border-top:1px dashed var(--bd);padding-top:5px}.ex-cli .pr span{flex:1;min-width:160px}
.ex-vz{padding:30px 14px;text-align:center;color:var(--mut)}
@media(max-width:860px){.ex-wa{grid-template-columns:1fr}.ex-wa .ex-fio{display:none}.ex-wa.ver .ex-lista{display:none}.ex-wa.ver .ex-fio{display:block}.ex-voltar{display:inline-block}.ex-b{max-width:92%}}
.ex-lead{border:1px solid var(--bd);border-left:4px solid var(--bd);border-radius:9px;background:var(--card);padding:9px 11px;margin:0 0 8px}.ex-lead.q-quente{border-left-color:var(--red)}.ex-lead.q-morno{border-left-color:var(--warnbd)}.ex-lead.q-frio{border-left-color:#7da2d6}
.ex-lead .h{display:flex;gap:6px;align-items:center;flex-wrap:wrap}.ex-lead .h b{flex:1;min-width:120px}.ex-lead .m{color:var(--mut);font-size:12px}.ex-lead .r{font-size:13px;margin:4px 0;white-space:pre-wrap}.ex-lead .mo{font-size:12px;color:var(--mut)}
.ex-lead select{width:auto;min-width:150px;font:inherit;padding:4px 6px;border:1px solid var(--bd);border-radius:7px;background:var(--card);color:var(--tx)}.ex-lead label{display:inline-block;margin:0}
.ex-et{font-size:12.5px;letter-spacing:.05em;text-transform:uppercase;color:var(--ouro2);margin:12px 0 6px;font-weight:700}.ex-et span{color:var(--mut);font-weight:400;margin-left:4px}
.ex-card textarea,.ex-card input[type=text],.ex-card input[type=number],.ex-card select{width:100%;font:inherit;padding:7px 8px;border:1px solid var(--bd);border-radius:7px;background:var(--card);color:var(--tx)}
.ex-grade{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px}.ex-grade>div{border:1px solid var(--bd);border-radius:9px;padding:10px;background:var(--card)}
.ex-grade b{display:block;margin-bottom:3px}.ex-grade p{margin:0;font-size:12.5px;color:var(--mut)}.ex-grade.cinza>div{opacity:.72}
.ex-faixa{border:1px dashed var(--warnbd);background:var(--warn);border-radius:9px;padding:9px 12px;font-size:13px;margin:0 0 12px}
.ex-tag{display:inline-block;background:#efeaf8;color:#4a3a85;border-radius:8px;padding:0 7px;font-size:11px;font-weight:700;margin-left:5px;vertical-align:middle}
.ex-mono{font-family:ui-monospace,Consolas,monospace;font-size:12.5px;word-break:break-all}
.ex-tok{border:1px solid var(--bd);border-radius:9px;padding:9px 11px;margin:0 0 8px;background:var(--card)}.ex-tok.exp{opacity:.6}
.ex-novo{border:2px solid #4c9a3a;background:var(--okbg);border-radius:10px;padding:11px 13px;margin:0 0 12px}
.ex-tb{width:100%;border-collapse:collapse;font-size:13px}.ex-tb th,.ex-tb td{text-align:left;padding:6px 8px;border-bottom:1px solid var(--bd)}.ex-tb th{font-size:11.5px;color:var(--mut);text-transform:uppercase;letter-spacing:.05em}
.abas .eb{font-size:10.5px;font-weight:700;margin-left:5px;padding:0 6px;border-radius:8px;background:#efeaf8;color:#4a3a85}.abas button.on .eb{background:#fff}
`;document.head.appendChild(css);

/* ---------- demonstração: dados fictícios (só quando o WhatsApp está "simulado") ---------- */
function semeia(){const e=ESC();if(!simulado()||e.semeado)return;e.semeado=true;
  const ha=m=>new Date(Date.now()-m*60000).toISOString();
  const k=n=>chave(n);
  e.conv[k('64999990001')]={fio:[{dir:'out',txt:'Oi! Seu documento chegou certinho. Qualquer coisa me chama por aqui.',em:ha(60*29),via:'simulado'}]};
  e.conv[k('64999990003')]={fio:[{dir:'robo',txt:'Olá! Aqui é do escritório André Locatelli Advocacia. Como posso te ajudar hoje?',em:ha(29),via:'robô'}]};
  e.conv[k('64999990002')]={fio:[{dir:'nota',txt:'Cliente pediu retorno sobre a audiência. Conferir o andamento antes de responder.',em:ha(100)}]};
  if(!(N.C.leads||[]).length){N.C.leads=[
   {id:'dl1',em:ha(50),nome:'Beatriz Ferreira (fictícia)',area:'Previdenciário (INSS)',relato:'Meu benefício foi cortado ontem e preciso de ajuda com urgência, estou sem renda.',resp:[{p:'Você tem algum documento sobre o caso? (sim / não / não sei)',r:'sim'},{p:'Quando isso aconteceu?',r:'ontem'}],origem:'WhatsApp',tel:'64999990011'},
   {id:'dl2',em:ha(60*26),nome:'Rogério Alves (fictício)',area:'Família',relato:'Quero saber como funciona a pensão alimentícia para o meu filho.',resp:[{p:'Você tem algum documento sobre o caso? (sim / não / não sei)',r:'não sei'}],origem:'WhatsApp'},
   {id:'dl3',em:ha(60*70),nome:'Marta Nogueira (fictícia)',area:'Consumidor',relato:'Comprei um produto com defeito.',resp:[],origem:'Site'},
   {id:'dl4',em:ha(60*5),nome:'Pedro Lacerda (fictício)',area:'',relato:'Fui demitido sem receber a rescisão e tenho audiência amanhã, preciso de advogado hoje.',resp:[{p:'Você tem algum documento sobre o caso? (sim / não / não sei)',r:'sim'}],origem:'WhatsApp',tel:'64999990012'}]}
  N.grava()}

/* ---------- WhatsApp: conversas ---------- */
const V={filtro:'abertas',sel:null,rasc:{},ver:false};
function conversas(){const e=ESC(),mapa={};
  (N.D.zapIn||[]).forEach(m=>{const k=chave(m.de);const c=mapa[k]=mapa[k]||{k,de:m.de,nome:'',msgs:[]};c.msgs.push({dir:'in',id:m.id,txt:m.txt,em:m.em});if(m.nome&&!c.nome)c.nome=m.nome});
  Object.keys(e.conv).forEach(k=>{const x=e.conv[k];if(!mapa[k]&&x.fio&&x.fio.length)mapa[k]={k,de:k,nome:'',msgs:[]};if(mapa[k])(x.fio||[]).forEach(f=>mapa[k].msgs.push(f))});
  const lista=Object.values(mapa);
  lista.forEach(c=>{c.msgs.sort((a,b)=>String(a.em).localeCompare(String(b.em)));const st=e.conv[c.k]||{};c.st=st;
    c.cli=(typeof CLIS!=='undefined'?CLIS:[]).find(x=>chave(x.tel)===c.k||(x.rep&&chave(x.rep.tel)===c.k))||null;
    if(c.cli&&!c.nome)c.nome=c.cli.nome;
    const reais=c.msgs.filter(m=>m.dir!=='nota');c.ult=reais[reais.length-1]||c.msgs[c.msgs.length-1];
    c.vez=c.ult&&c.ult.dir==='in'?'equipe':'cliente';
    c.naoLidas=c.msgs.filter(m=>m.dir==='in'&&String(m.em)>String(st.lido||'')).length;
    c.resolvida=!!st.resolvidaEm&&!c.msgs.some(m=>m.dir==='in'&&String(m.em)>String(st.resolvidaEm));
    c.humano=!!st.humano;c.fim=(c.msgs[c.msgs.length-1]||{}).em||''});
  return lista.sort((a,b)=>String(b.fim).localeCompare(String(a.fim)))}
const nomeCv=c=>c.nome||('Número '+c.de.replace(/^(\d{2})(\d{5})(\d{4})$/,'($1) $2-$3'));
function renderWa(){const box=document.getElementById('exWa');if(!box)return;semeia();
  const todas=conversas(),f=V.filtro;
  const ab=todas.filter(c=>!c.resolvida),vez=ab.filter(c=>c.vez==='equipe'),agu=ab.filter(c=>c.vez==='cliente'),res=todas.filter(c=>c.resolvida);
  const lista=f==='abertas'?ab:f==='vez'?vez:f==='agu'?agu:f==='res'?res:todas;
  if(V.sel&&!todas.some(c=>c.k===V.sel))V.sel=null;
  const cur=todas.find(c=>c.k===V.sel)||null;
  const chip=(id,t,n,red)=>`<button class="ex-chip${f===id?' on':''}${red?' red':''}" data-f="${id}">${t}<b>${n}</b></button>`;
  box.innerHTML=`<div class="aviso" ${simulado()?'':'hidden'}>Demonstração: conversas e clientes fictícios. No sistema real elas chegam quando o provedor do WhatsApp estiver ligado ao cofre.</div>
  <div class="ex-chips">${chip('abertas','Abertas',ab.length)}${chip('vez','A vez da equipe',vez.length,true)}${chip('agu','Aguardando o cliente',agu.length)}${chip('res','Resolvidas',res.length)}${chip('todas','Todas',todas.length)}</div>
  <div class="ex-wa${V.ver&&cur?' ver':''}"><div class="ex-lista">${lista.length?lista.map(c=>cv(c,cur)).join(''):'<div class="ex-vz">Nenhuma conversa neste filtro.</div>'}</div>
  <div class="ex-fio">${cur?fio(cur):'<div class="ex-vz">Escolha uma conversa à esquerda.</div>'}</div></div>`;
  box.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{V.filtro=b.dataset.f;V.ver=false;renderWa()});
  box.querySelectorAll('[data-cv]').forEach(b=>b.onclick=()=>{V.sel=b.dataset.cv;V.ver=true;const st=(ESC().conv[V.sel]=ESC().conv[V.sel]||{});st.lido=agora();N.grava();renderWa();desWa(true)});
  if(cur)ligaFio(cur,box)}
function cv(c,cur){const ult=c.ult;return `<button class="ex-cv${cur&&cur.k===c.k?' on':''}" data-cv="${esc(c.k)}"><div class="l1"><b>${esc(nomeCv(c))}</b><small>${ult?qd(ult.em):''}</small>${c.naoLidas?`<span class="ex-nl">${c.naoLidas}</span>`:''}</div>
  <div class="l2">${ult?(ult.dir==='in'?'':ult.dir==='robo'?'🤖 ':ult.dir==='out'?'Você: ':'📝 ')+esc(ult.txt):''}</div>
  <div class="l3">${c.resolvida?'<span class="ex-pill ok">Resolvida</span>':c.vez==='equipe'?'<span class="ex-pill vez">Cliente espera resposta</span>':'<span class="ex-pill">Aguardando o cliente</span>'}${c.cli?'<span class="ex-pill">Cliente</span>':'<span class="ex-pill">Número novo</span>'}${!c.resolvida&&(N.C.bot||{}).ativo!==false?(c.humano?'<span class="ex-pill">Você assumiu</span>':'<span class="ex-pill robo">🤖 Robô</span>'):''}</div></button>`}
function procsDe(c){if(!c.cli)return[];return Object.values(N.D.procs).filter(p=>p.clienteId===c.cli.id&&p.status!=='ignorado')}
function tipoUlt(p){const ps=Object.values(N.D.pubs).filter(x=>x.cnj===p.cnj).sort((a,b)=>String(b.disp).localeCompare(String(a.disp)));const r=ps[0];return r&&r.sug&&PARACLI[r.sug.tipo]?r.sug.tipo:'Ato'}
function fio(c){const ps=procsDe(c),modelos=N.C.modelos||{};
  return `<div class="ex-fh"><button class="sec mini ex-voltar" data-voltar>← Conversas</button><div class="t"><b>${esc(nomeCv(c))}</b><small>${esc(c.de)}${c.resolvida?' · resolvida':''}</small></div>
   <button class="sec mini" data-res>${c.resolvida?'Reabrir':'Marcar como resolvida'}</button>${(N.C.bot||{}).ativo!==false?`<button class="sec mini" data-humano>${c.humano?'Devolver ao robô':'Assumir conversa'}</button>`:''}</div>
  <div class="ex-cli">${c.cli?`<b>${esc(c.cli.nome)}</b> · cliente do cofre${ps.length?'':' · sem processo vinculado'}${ps.map(p=>`<div class="pr"><span>${esc(p.cnj)}${p.fase?' · '+esc(p.fase):''}</span><button class="sec mini" data-and="${esc(p.cnj)}">Inserir andamento em linguagem simples</button></div>`).join('')}`
     :`Este número ainda não é de nenhum cliente do cofre. <button class="sec mini" data-lead style="margin-left:6px">Guardar como lead</button>`}</div>
  <div class="ex-msgs" id="exMsgs">${c.msgs.map(m=>`<div class="ex-b ${m.dir==='in'?'':m.dir}">${m.dir==='nota'?'<b>Nota interna</b> — não vai ao cliente<br>':m.dir==='robo'?'<b>🤖 Robô</b><br>':''}${esc(m.txt)}<small>${hm(m.em)}${m.dir==='out'?(m.via==='simulado'?' · simulado':m.via==='link'?' · aberto no WhatsApp':''):''}</small></div>`).join('')}</div>
  <div class="ex-comp"><textarea id="exTxt" placeholder="Escreva a resposta… (a nota interna não vai ao cliente)">${esc(V.rasc[c.k]||'')}</textarea>
   <div class="linha" style="margin-top:7px"><button data-env>Enviar ao cliente</button><button class="sec" data-nota>Salvar como nota interna</button>
   <select id="exMod" style="font:inherit;padding:6px;border:1px solid var(--bd);border-radius:7px;background:var(--card);color:var(--tx);max-width:100%"><option value="">Inserir modelo…</option>${Object.keys(N.MODELOS_PADRAO).filter(k=>k!=='agenda').map(k=>`<option value="${k}">${esc({boasvindas:'Boas-vindas',publicacao:'Nova publicação',prazo:'Prazo aprovado',audiencia:'Lembrete de audiência'}[k]||k)}</option>`).join('')}</select></div></div>`}
function ligaFio(c,box){const e=ESC(),st=(e.conv[c.k]=e.conv[c.k]||{}),$$1=s=>box.querySelector(s),tx=$$1('#exTxt');
  const m=$$1('#exMsgs');if(m)m.scrollTop=m.scrollHeight;
  tx.oninput=()=>{V.rasc[c.k]=tx.value};
  $$1('[data-voltar]').onclick=()=>{V.ver=false;renderWa()};
  $$1('[data-res]').onclick=()=>{if(c.resolvida)st.resolvidaEm=null;else st.resolvidaEm=agora();N.grava();renderWa();desWa(true)};
  const h=$$1('[data-humano]');if(h)h.onclick=()=>{st.humano=!st.humano;N.grava();renderWa();toast(st.humano?'Você assumiu: o robô não responde mais esta conversa.':'Devolvida ao robô.')};
  const ld=$$1('[data-lead]');if(ld)ld.onclick=()=>{const prim=c.msgs.find(x=>x.dir==='in');(N.C.leads=N.C.leads||[]).unshift({id:N.uid(),em:agora(),nome:c.nome||'',area:'',relato:prim?prim.txt:'',resp:[],origem:'WhatsApp',tel:c.de});N.grava();toast('Guardado na aba Leads');desLeads()};
  box.querySelectorAll('[data-and]').forEach(b=>b.onclick=()=>{const p=Object.values(N.D.procs).find(x=>x.cnj===b.dataset.and);if(!p)return;
    const t='Olá, '+primeiro(c.cli.nome)+'! Sobre o seu processo '+p.cnj+': '+(()=>{const u=Object.values(N.D.pubs).filter(x=>x.cnj===p.cnj).sort((a,b)=>String(b.disp).localeCompare(String(a.disp)))[0],R=u?N.resultadoAto(u.texto):{},t=tipoUlt(p);if(R.liminar)return R.liminar==='negada'?'o juiz não concedeu, por enquanto, o pedido de urgência. O processo continua.':'o juiz concedeu '+(R.liminar==='parcial'?'parte do':'o')+' pedido de urgência. Estamos acompanhando o cumprimento.';return PARACLI[t==='Audiência'&&!(u.sug.audiencia||/designo|designada/i.test(u.texto||''))?'Ato':t]})();tx.value=(tx.value?tx.value+'\n':'')+t;V.rasc[c.k]=tx.value;tx.focus();toast('Texto inserido: confira antes de enviar')});
  $$1('#exMod').onchange=ev=>{const k=ev.target.value;if(!k)return;const ps=procsDe(c),p=ps[0];
    const t=N.preenche((N.C.modelos||{})[k]||N.MODELOS_PADRAO[k],{cliente:c.cli?primeiro(c.cli.nome):primeiro(c.nome),processo:p?p.cnj:'',ato:p?(tipoUlt(p)==='Ato'?'andamento':tipoUlt(p)):'',data:'',evento:''});
    tx.value=(tx.value?tx.value+'\n':'')+t;V.rasc[c.k]=tx.value;ev.target.value='';tx.focus()};
  $$1('[data-nota]').onclick=()=>{const t=tx.value.trim();if(!t)return;(st.fio=st.fio||[]).push({dir:'nota',txt:t,em:agora()});V.rasc[c.k]='';N.grava();renderWa()};
  $$1('[data-env]').onclick=async()=>{const t=tx.value.trim();if(!t)return;let via='';
    if(simulado())via='simulado';else{try{const x=await N.zapEnviar(c.de,t);if(x&&x.via==='link'){window.open(x.url,'_blank','noopener');via='link'}}catch(err){toast(err.message||'Não consegui enviar');return}}
    (st.fio=st.fio||[]).push({dir:'out',txt:t,em:agora(),via});c.msgs.filter(x=>x.dir==='in'&&x.id).forEach(x=>N.zapRespondida(x.id,true));st.lido=agora();V.rasc[c.k]='';N.grava();renderWa();desWa(true);toast(via==='simulado'?'Enviado (simulado na demonstração)':via==='link'?'Aberto no WhatsApp: confirme o envio lá':'Enviado')}}

/* badge da aba (substitui o desWa original, que dependia da lista solta) */
window.desWa=function(){const con=N.zapConectado(),pend=N.zapSemResposta();
  $('#tWa').hidden=!con;$('#nWa').hidden=!pend.length;$('#nWa').textContent=pend.length;
  try{parent!==window&&parent.postMessage({loc:'esc.badge',n:pend.length},'*')}catch(x){}
  if(arguments[0]!==true&&!$('#a-wa').classList.contains('on'))return;
  if($('#a-wa').classList.contains('on'))renderWa()};

/* ---------- Leads: funil, temperatura e triagem ---------- */
function temperatura(l){const e=ESC(),txt=nrm([l.relato].concat((l.resp||[]).map(r=>r.r)).join(' ')),mot=[];let p=0;
  const u=e.urg.filter(w=>w.trim()&&txt.includes(nrm(w)));if(u.length){p+=3;mot.push('palavra de urgência: '+u.slice(0,3).join(', '))}
  const doc=(l.resp||[]).find(r=>/documento/i.test(r.p));if(doc&&/^s/.test(nrm(doc.r))){p+=1;mot.push('já tem documentos')}
  if(l.tel){p+=1;mot.push('deixou telefone')}
  if(Date.now()-new Date(l.em)<36e5*24){p+=1;mot.push('chegou nas últimas 24 h')}
  if(String(l.relato||'').length>55){p+=1;mot.push('relato detalhado')}
  if(!mot.length)mot.push('pouca informação até agora');
  return{t:p>=4?'quente':p>=2?'morno':'frio',urgente:u.length>0,mot}}
function areaSug(l){const a=ESC().areas,txt=nrm(l.relato);let melhor='',n=0;Object.keys(a).forEach(k=>{const c=(a[k]||[]).filter(w=>w.trim()&&txt.includes(nrm(w))).length;if(c>n){n=c;melhor=k}});return melhor}
const LV={temp:'todas'};
window.desLeads=function(){const l=C().leads||[];$('#nLeads').hidden=!l.length;$('#nLeads').textContent=l.length;
  if(!$('#a-leads').classList.contains('on'))return;const box=document.getElementById('exLeads');if(!box)return;semeia();const e=ESC();
  const L=(N.C.leads||[]).map(x=>Object.assign({},x,{tp:temperatura(x),et:(e.leadx[x.id]||{}).etapa||'Novo'}));
  const vis=L.filter(x=>LV.temp==='todas'||x.tp.t===LV.temp),cont=t=>L.filter(x=>x.tp.t===t).length;
  const chip=(id,t,n)=>`<button class="ex-chip${LV.temp===id?' on':''}" data-lt="${id}">${t}<b>${n}</b></button>`;
  box.innerHTML=`<div class="ex-chips">${chip('todas','Todos',L.length)}${chip('quente','Quentes',cont('quente'))}${chip('morno','Mornos',cont('morno'))}${chip('frio','Frios',cont('frio'))}</div>`+
   (L.length?ETAPAS.map(et=>{const g=vis.filter(x=>x.et===et);return g.length?`<div class="ex-et">${et}<span>${g.length}</span></div>`+g.map(x=>{const s=areaSug(x);return `<div class="ex-lead q-${x.tp.t}"><div class="h"><b>${esc(x.nome||'Sem nome')}</b><span class="ex-pill ${x.tp.t}">${x.tp.t==='quente'?'Quente':x.tp.t==='morno'?'Morno':'Frio'}</span>${x.tp.urgente?'<span class="ex-pill urg">Urgente</span>':''}</div>
     <div class="m">${esc(x.area||'Área não informada')} · ${esc(x.origem||'')} · ${qd(x.em)}</div><div class="r">${esc(x.relato||'')}</div>
     ${s&&s!==x.area?`<div class="m">Área sugerida pelas palavras do relato: <b>${esc(s)}</b></div>`:''}
     <div class="mo">Por que ${x.tp.t}: ${esc(x.tp.mot.join(' · '))}</div>
     <div class="linha" style="margin-top:6px"><label style="margin:0;font-size:12px;color:var(--mut)">Etapa</label><select data-le="${esc(x.id)}">${ETAPAS.map(z=>`<option${z===x.et?' selected':''}>${z}</option>`).join('')}</select>${x.tel?`<button class="sec mini" data-lw="${esc(chave(x.tel))}">Abrir conversa</button>`:''}<button class="perigo mini" data-lx="${esc(x.id)}">Excluir</button></div></div>`}).join(''):''}).join(''):'<div class="vazio">Nenhum lead ainda. Faça uma triagem no Simulador.</div>');
  box.querySelectorAll('[data-lt]').forEach(b=>b.onclick=()=>{LV.temp=b.dataset.lt;desLeads()});
  box.querySelectorAll('[data-le]').forEach(s=>s.onchange=()=>{(e.leadx[s.dataset.le]=e.leadx[s.dataset.le]||{}).etapa=s.value;N.grava();desLeads()});
  box.querySelectorAll('[data-lx]').forEach(b=>b.onclick=()=>{const i=(N.C.leads||[]).findIndex(x=>x.id===b.dataset.lx);if(i>=0){N.C.leads.splice(i,1);delete e.leadx[b.dataset.lx];N.grava();desLeads()}});
  box.querySelectorAll('[data-lw]').forEach(b=>b.onclick=()=>{V.sel=b.dataset.lw;V.ver=true;abaEsc('wa')});
  const u=document.getElementById('exUrg'),a=document.getElementById('exAreas');
  if(u&&document.activeElement!==u)u.value=e.urg.join(', ');
  if(a&&document.activeElement!==a)a.value=Object.keys(e.areas).map(k=>k+': '+e.areas[k].join(', ')).join('\n')};

/* ---------- HTML fixo das abas novas ---------- */
const sec=(id,h)=>{const s=document.createElement('section');s.className='aba';s.id='a-'+id;s.innerHTML=h;document.querySelector('main').insertBefore(s,document.getElementById('a-dados'));return s};
document.getElementById('a-wa').innerHTML='<div class="card"><h2>Conversas do WhatsApp</h2><div id="exWa"></div></div>';
document.getElementById('tWa').firstChild.textContent='WhatsApp — conversas ';
document.getElementById('a-leads').innerHTML=`<div class="card"><h2>Leads — funil e temperatura</h2><div id="exLeads"></div></div>
 <div class="card ex-card"><h2>Triagem: urgência e áreas</h2><p style="font-size:13px;margin-top:0">O sistema lê o relato e marca o lead como <b>urgente</b> (palavras da lista abaixo) e sugere a <b>área</b> pelas palavras-chave. É regra simples, sem IA: confira sempre.</p>
  <label>Palavras de urgência (separe por vírgula)</label><textarea id="exUrg" rows="2"></textarea>
  <label style="margin-top:8px">Áreas e palavras-chave (uma área por linha: <i>Área: palavra, palavra</i>)</label><textarea id="exAreas" rows="6"></textarea>
  <div class="linha" style="margin-top:8px"><button id="exTriSalva">Salvar triagem</button><button class="sec" id="exTriPad">Voltar ao padrão</button></div></div>`;

const tribH=()=>{const pubs=Object.values(N.D.pubs),porT={};pubs.forEach(p=>{const t=p.tribunal||'—';(porT[t]=porT[t]||{pub:0,proc:new Set()}).pub++;if(p.cnj)porT[t].proc.add(p.cnj)});
  const l=Object.keys(porT).sort();
  return `<div class="card"><h2>Tribunais</h2>
  <div class="ex-faixa"><b>Em preparação.</b> Hoje o sistema só <b>lê o Diário (DJEN)</b>, que é público. A conexão com o PJe por certificado digital ainda <b>não existe</b> aqui. Nada abaixo envia certificado ou senha.</div>
  <table class="ex-tb"><tr><th>Tribunal</th><th>DJEN (público)</th><th>PJe com certificado</th></tr>${l.length?l.map(t=>`<tr><td><b>${esc(t)}</b></td><td>✔ lendo · ${porT[t].pub} publicações · ${porT[t].proc.size} processos</td><td><span class="ex-pill">Não conectado</span></td></tr>`).join(''):'<tr><td colspan="3" class="vazio">Nenhuma publicação capturada ainda.</td></tr>'}</table></div>
  <div class="card"><h2>O que a conexão com o PJe faria</h2><div class="ex-grade cinza"><div><b>Consultar processos</b><p>Buscar andamentos e documentos direto no tribunal, sem esperar sair no Diário.</p></div><div><b>Coletar processos</b><p>Trazer para a carteira os processos da sua OAB que ainda não estão aqui.</p></div><div><b>Protocolar petição intermediária</b><p>Assinar e enviar a peça pelo próprio sistema, com o seu certificado.</p></div></div></div>
  <div class="card"><h2>Por que ainda não foi ligado</h2><ol style="font-size:13px;margin:0;padding-left:20px;line-height:1.55"><li><b>O navegador sozinho muito provavelmente não consegue.</b> Os tribunais não liberam acesso direto de um site, e um site não consegue apresentar o seu certificado digital. É preciso um intermediário.</li>
   <li><b>O certificado é a sua assinatura de advogado.</b> Quem guarda o arquivo (.pfx) e a senha dele pode assinar em seu nome. Por isso a decisão de onde ele fica não é detalhe técnico.</li>
   <li><b>Token (A3) não dá para enviar como arquivo.</b> Só o certificado em arquivo (A1) pode ser guardado.</li></ol>
   <p style="font-size:13px;margin:10px 0 4px"><b>Caminhos possíveis (ainda não escolhido):</b></p>
   <ul style="font-size:13px;margin:0;padding-left:20px;line-height:1.55"><li><b>Programa no computador do escritório:</b> o certificado nunca sai de lá. É o mais seguro, mas só funciona com o computador ligado.</li><li><b>Servidor próprio:</b> funciona o tempo todo, mas o certificado ficaria fora do cofre criptografado.</li><li><b>Só consulta pública:</b> o que já existe (DJEN).</li></ul></div>`};
const instaH=()=>`<div class="card"><h2>Instagram <span class="ex-tag">em breve</span></h2>
  <div class="ex-faixa"><b>Ainda não funciona.</b> Esta aba só guarda a ideia para não esquecermos. Não existe ícone de Instagram no menu principal de propósito.</div>
  <div class="ex-grade cinza"><div><b>Direct na mesma caixa</b><p>As conversas do Instagram cairiam junto com as do WhatsApp. Só texto, e só até 24 h depois da última mensagem do cliente (regra da Meta).</p></div>
  <div><b>Anúncio vira lead</b><p>O formulário do anúncio entraria direto em Leads, já com campanha e respostas.</p></div>
  <div><b>Aviso ao lead no WhatsApp</b><p>Mensagem informativa, sem promessa nem preço (Provimento 205/2021), com registro de consentimento.</p></div>
  <div><b>Resultado das campanhas</b><p>Gasto, leads, clientes e custo por cliente, por período.</p></div>
  <div><b>Origem do cliente</b><p>Cadastro e lead marcariam "Anúncio" ou "Instagram".</p></div></div>
  <h2 style="margin-top:16px">O que precisa existir antes</h2><ul style="font-size:13px;margin:0;padding-left:20px;line-height:1.55"><li>Um servidor com endereço público (HTTPS) para a Meta entregar as mensagens. Site estático não recebe isso.</li><li>O token da Meta guardado só em segredo do servidor, nunca no navegador.</li><li>Os dados dos leads entram na LGPD: precisa de aviso de privacidade e consentimento.</li></ul></div>`;
const tokH=()=>{const e=ESC(),ag=Date.now(),ativos=e.tokens.filter(t=>!t.revogado&&new Date(t.expira)>ag);
  return `<div class="card ex-card"><h2>API e tokens</h2>
  <div class="ex-faixa"><b>Em preparação.</b> O token já é gerado aqui e só a <b>impressão digital</b> dele é registrada na nuvem (o valor inteiro aparece uma única vez). Mas <b>nada lê dados com ele ainda</b>: isso depende da ponte (MCP), que só vai funcionar com o sistema aberto no computador do escritório. Os dados de cliente nunca saem do cofre criptografado sem isso.</div>
  <div id="exNovo"></div>
  <div class="ex-grade" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr))"><div><label>Nome</label><input type="text" id="tkNome" maxlength="80" placeholder="Ex.: Planilha do financeiro"></div>
   <div><label>Acesso</label><select id="tkAc"><option value="leitura">Só leitura</option><option value="escrita">Leitura e escrita</option></select></div>
   <div><label>Validade (dias)</label><input type="number" id="tkDias" min="1" max="365" value="90"></div></div>
  <div class="linha" style="margin-top:8px"><button id="tkCria"${ativos.length>=10?' disabled':''}>Gerar token</button><small style="color:var(--mut)">${ativos.length} de 10 ativos · o token aparece uma única vez</small></div></div>
  <div class="card"><h2>Seus tokens</h2>${e.tokens.length?e.tokens.slice().reverse().map(t=>{const exp=new Date(t.expira)<=ag;return `<div class="ex-tok${t.revogado||exp?' exp':''}"><div class="linha"><b style="flex:1;min-width:120px">${esc(t.nome)}</b><span class="ex-pill ${t.acesso==='escrita'?'morno':''}">${t.acesso==='escrita'?'Leitura e escrita':'Só leitura'}</span>${t.revogado?'<span class="ex-pill">Revogado</span>':exp?'<span class="ex-pill vez">Expirado</span>':t.nuvem==='sim'?'<span class="ex-pill ok">Registrado na nuvem</span>':t.nuvem==='simulado'?'<span class="ex-pill">Registro simulado (demonstração)</span>':'<span class="ex-pill vez">Só neste navegador</span>'}</div>
    ${!t.revogado&&!exp&&t.nuvem==='nao'?`<div style="font-size:12px;color:var(--red);margin-top:3px">Não registrado na nuvem: ${esc(t.nuvemErro||'')}</div>`:''}
    <div class="ex-mono">alvpat_${esc(t.id)}_••••••••••••</div><div style="font-size:12px;color:var(--mut)">Criado ${new Date(t.criado).toLocaleDateString('pt-BR')} · expira ${new Date(t.expira).toLocaleDateString('pt-BR')} · último uso: nunca</div>
    ${t.revogado?'':`<div class="linha" style="margin-top:5px" data-rv="${esc(t.id)}">${!exp&&t.nuvem==='nao'?`<button class="sec mini" data-rt="${esc(t.id)}">Tentar registrar de novo</button>`:''}<button class="perigo mini" data-rv1="${esc(t.id)}">Revogar</button></div>`}</div>`}).join(''):'<div class="vazio">Nenhum token ainda.</div>'}</div>
  <div class="card"><h2>Depois <span class="ex-tag">em breve</span></h2><div class="ex-grade cinza"><div><b>Webhooks</b><p>Avisar outro sistema quando sair uma intimação nova ou houver movimentação. Só com IDs, nunca o texto.</p></div><div><b>Integrações</b><p>Chaves para ligar o WhatsApp do escritório ao sistema.</p></div></div></div>`};
async function hashAuth(seg){const s=crypto.subtle,en=new TextEncoder(),k=await s.importKey('raw',en.encode(String(seg)),'HKDF',false,['deriveBits']);
  const bits=await s.deriveBits({name:'HKDF',hash:'SHA-256',salt:new Uint8Array(32),info:en.encode('alvpat-auth-v1')},k,256);
  return Array.from(new Uint8Array(await s.digest('SHA-256',bits))).map(x=>x.toString(16).padStart(2,'0')).join('')}
const SY=()=>{try{if(window.parent!==window&&window.parent.SYNC)return window.parent.SYNC}catch(e){}return window.SYNC};
async function nuvem(corpo,rot){if(simulado()||(window.COFRE&&COFRE.demo)){await new Promise(r=>setTimeout(r,200));return{ok:true,simulado:true}}
  const S=SY();if(!S||!S.chamarFuncao)throw new Error('Atualize a página (Ctrl+F5) para usar esta função.');return S.chamarFuncao('token-api',corpo,rot)}
const diasRest=t=>Math.max(1,Math.ceil((new Date(t.expira)-Date.now())/864e5));
async function registra(t){try{const r=await nuvem({acao:'registrar',id:t.id,hash:t.hash,nome:t.nome,escopo:t.acesso==='escrita'?'escrita':'leitura',dias:t.acesso==='escrita'?Math.min(90,diasRest(t)):diasRest(t)},'registrar o token');t.nuvem=r&&r.simulado?'simulado':'sim';t.nuvemErro=''}catch(err){t.nuvem='nao';t.nuvemErro=err.message||'Falhou'}N.grava();return t}
const b64=u=>btoa(String.fromCharCode(...u)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
async function criaToken(){const nome=($('#tkNome').value||'').trim()||'Token sem nome',ac=$('#tkAc').value,dias=Math.max(1,Math.min(365,parseInt($('#tkDias').value,10)||90));
  if(!window.crypto||!crypto.subtle)return toast('Este navegador não consegue gerar o token com segurança.');
  const idb=new Uint8Array(6),sb=new Uint8Array(24);crypto.getRandomValues(idb);crypto.getRandomValues(sb);const id=b64(idb),seg=b64(sb);
  const h=await hashAuth(seg);
  const e=ESC(),tk={id,nome,acesso:ac,criado:agora(),expira:new Date(Date.now()+dias*864e5).toISOString(),hash:h,revogado:false,nuvem:'pendente'};e.tokens.push(tk);N.grava();await registra(tk);
  const val='alvpat_'+id+'_'+seg;tokNovo=val;desTok();
  const z=document.getElementById('exNovo');z.innerHTML=`<div class="ex-novo"><b>Token criado. Copie agora: ele não aparece de novo.</b><div class="ex-mono" style="margin:7px 0;user-select:all">${esc(val)}</div><div class="linha"><button id="tkCopia">Copiar</button><button class="sec" id="tkOk">Já guardei</button></div><small style="color:var(--mut)">O sistema guarda só uma impressão digital (hash) dele, não o valor.</small></div>`;
  $('#tkCopia').onclick=async()=>{try{await navigator.clipboard.writeText(val);toast('Copiado')}catch(x){const r=document.createRange();r.selectNodeContents(z.querySelector('.ex-mono'));const s=getSelection();s.removeAllRanges();s.addRange(r);toast('Selecione e copie (Ctrl+C)')}};
  $('#tkOk').onclick=()=>{tokNovo='';z.innerHTML=''}}
let tokNovo='';
function desTok(){const box=document.getElementById('exTok');if(!box)return;const pre=document.getElementById('exNovo')?document.getElementById('exNovo').innerHTML:'';box.innerHTML=tokH();if(pre&&tokNovo){document.getElementById('exNovo').innerHTML=pre;const c=$('#tkCopia'),o=$('#tkOk');if(c)c.onclick=async()=>{try{await navigator.clipboard.writeText(tokNovo);toast('Copiado')}catch(x){toast('Selecione e copie (Ctrl+C)')}};if(o)o.onclick=()=>{tokNovo='';document.getElementById('exNovo').innerHTML=''}}
  $('#tkCria').onclick=criaToken;
  box.querySelectorAll('[data-rt]').forEach(b=>b.onclick=async()=>{const t=ESC().tokens.find(x=>x.id===b.dataset.rt);if(!t)return;b.disabled=true;await registra(t);desTok();toast(t.nuvem==='nao'?'Ainda não consegui registrar.':'Registrado na nuvem')});
  box.querySelectorAll('[data-rv1]').forEach(b=>b.onclick=()=>{const l=b.parentNode;l.innerHTML='<small style="color:var(--red)">O token para de funcionar na hora e não dá para desfazer.</small><button class="perigo mini" data-rv2="'+esc(b.dataset.rv1)+'">Confirmar revogação</button><button class="sec mini" data-rv0>Cancelar</button>';
    l.querySelector('[data-rv2]').onclick=async()=>{const t=ESC().tokens.find(x=>x.id===b.dataset.rv1);if(!t)return;
      if(t.nuvem==='sim'||t.nuvem==='simulado'){try{await nuvem({acao:'revogar',id:t.id},'revogar o token')}catch(err){toast('Não consegui revogar na nuvem ('+(err.message||'erro')+'). O token continua valendo: tente de novo.');return}}
      t.revogado=true;N.grava();desTok();toast('Token revogado')};l.querySelector('[data-rv0]').onclick=desTok})}

sec('trib','<div id="exTrib"></div>');sec('insta','<div id="exInsta"></div>');sec('tok','<div id="exTok"></div>');
const nav=document.getElementById('abas'),dados=nav.querySelector('[data-a="dados"]');
[['trib','Tribunais'],['insta','Instagram <span class="eb">em breve</span>'],['tok','API e tokens']].forEach(([a,t])=>{const b=document.createElement('button');b.dataset.a=a;b.innerHTML=t;b.onclick=()=>{$$('#abas button').forEach(x=>x.classList.toggle('on',x===b));$$('.aba').forEach(x=>x.classList.toggle('on',x.id==='a-'+a));window.desenha()};nav.insertBefore(b,dados)});

/* salvar triagem */
document.getElementById('exTriSalva').onclick=()=>{const e=ESC();e.urg=document.getElementById('exUrg').value.split(',').map(s=>s.trim()).filter(Boolean);
  const a={};document.getElementById('exAreas').value.split('\n').forEach(l=>{const i=l.indexOf(':');if(i<1)return;const k=l.slice(0,i).trim(),w=l.slice(i+1).split(',').map(s=>s.trim()).filter(Boolean);if(k)a[k]=w});
  if(Object.keys(a).length)e.areas=a;N.grava();desLeads();toast('Triagem salva')};
document.getElementById('exTriPad').onclick=()=>{const e=ESC();e.urg=URG_PADRAO.slice();e.areas=JSON.parse(JSON.stringify(AREAS_PADRAO));N.grava();desLeads();toast('Voltou ao padrão')};

/* ligação com o desenha() da página */
const MAIS={trib:()=>{document.getElementById('exTrib').innerHTML=tribH()},insta:()=>{document.getElementById('exInsta').innerHTML=instaH()},tok:desTok};
const orig=window.desenha;
window.desenha=function(){const a=(document.querySelector('#abas .on')||{}).dataset.a;if(MAIS[a]){MAIS[a]();window.desLeads();window.desWa();return}orig()};
/* ---------- abas só com ícones (o nome aparece ao passar o mouse e numa legenda embaixo) ---------- */
(function(){const nav=document.getElementById('abas');if(!nav)return;
 const P=d=>'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';
 const IC={oab:[P('<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M6 16c.6-1.6 2-2.4 3-2.4s2.4.8 3 2.4M15 10h3M15 13h3"/>'),'OAB e captura do DJEN'],
  regras:[P('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),'Regras de prazo'],
  feriados:[P('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'),'Feriados'],
  avisos:[P('<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/>'),'Avisos'],
  wa:[P('<path d="M11.5 3a8.5 8.5 0 0 0-7.3 12.8L3 20.5l4.8-1.2A8.5 8.5 0 1 0 11.5 3z"/><path d="M8.6 8.4c.2 3.3 2.700 5.800 6 6l1.100-1.600-2-1-.9.800c-.8-.4-1.500-1.100-1.900-1.900l.8-.9-1-2z"/>'),'WhatsApp — conversas'],
  bot:[P('<path d="M11.5 3a8.5 8.5 0 0 0-7.3 12.8L3 20.5l4.8-1.2A8.5 8.5 0 1 0 11.5 3z"/><circle cx="18" cy="17.5" r="5.2" fill="var(--card,#fff)" stroke="none"/><rect x="14.8" y="15" width="6.4" height="5" rx="1.400"/><path d="M18 13.300v1.700M16.700 17.300h.01M19.300 17.300h.01"/>'),'WhatsApp — chatbot'],
  zap:[P('<path d="M11.5 3a8.5 8.5 0 0 0-7.3 12.8L3 20.5l4.8-1.2A8.5 8.5 0 1 0 11.5 3z"/><circle cx="18" cy="17.5" r="5.2" fill="var(--card,#fff)" stroke="none"/><path d="M16.200 13.800v1.800M19.800 13.800v1.800M15.200 15.600h5.600v1.200a2.800 2.800 0 0 1-5.600 0zM18 19.600v1.200"/>'),'WhatsApp — conexão'],
  sim:[P('<circle cx="12" cy="12" r="9"/><path d="M10 8.5l6 3.5-6 3.5z"/>'),'Simulador do chatbot'],
  msgs:[P('<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/>'),'Modelos de mensagem'],
  leads:[P('<path d="M3 5h18l-7 8v6l-4 2v-8z"/>'),'Leads'],
  trib:[P('<path d="M3 9l9-5 9 5M5 9v9M9.5 9v9M14.5 9v9M19 9v9M3 21h18"/>'),'Tribunais'],
  insta:[P('<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.6"/><path d="M16.6 7.4h.01"/>'),'Instagram (em breve)'],
  tok:[P('<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3M14 9l2 2"/>'),'API e tokens'],
  dados:[P('<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>'),'Dados']};
 const st=document.createElement('style');st.textContent=`.abas.so-ic{gap:6px}.abas.so-ic button{position:relative;width:46px;height:44px;padding:0;display:inline-flex;align-items:center;justify-content:center;border-radius:12px}
 .abas.so-ic button .n{position:absolute;top:-5px;right:-5px;margin:0;min-width:17px;line-height:17px;font-size:10.5px}.abas.so-ic button .eb{position:absolute;top:-6px;right:-8px;margin:0;font-size:9px;padding:0 4px}
 .abas.so-ic button .tx{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
 #abaNome{margin:-4px 0 12px;font-weight:700;color:var(--ouro2);font-size:15px}
 @media(max-width:700px){.abas.so-ic button{width:50px;height:48px}.abas.so-ic button svg{width:25px;height:25px}}`;document.head.appendChild(st);
 const cap=document.createElement('div');cap.id='abaNome';nav.parentNode.insertBefore(cap,nav.nextSibling);
 const mostra=()=>{const on=nav.querySelector('button.on');cap.textContent=on&&IC[on.dataset.a]?IC[on.dataset.a][1]:''};
 function faz(b){if(b.dataset.ic)return;const a=b.dataset.a,d=IC[a];if(!d)return;b.dataset.ic='1';
  const bad=[...b.querySelectorAll('.n,.eb')];bad.forEach(x=>x.parentNode.removeChild(x));
  b.innerHTML=d[0]+'<span class="tx">'+d[1]+'</span>';bad.forEach(x=>{if(!x.classList.contains('eb'))b.appendChild(x)});
  b.title=d[1];b.setAttribute('aria-label',d[1])}
 const KM='esc.abas.modo';let modo='ic';try{if(localStorage.getItem(KM)==='tx')modo='tx'}catch(e){}
 const st2=document.createElement('style');st2.textContent=`.abas.so-ic.modo-tx{gap:6px}.abas.modo-tx button{width:auto!important;height:auto!important;padding:8px 12px!important}.abas.modo-tx button svg{display:none}.abas.modo-tx button .tx{position:static!important;width:auto!important;height:auto!important;clip:auto!important;overflow:visible}.abas.modo-tx button .n{position:static!important;margin-left:6px}
 .abmod{display:flex;align-items:center;gap:8px;margin:0 0 8px;font-size:13px;color:var(--mut)}.abmod button{position:relative;width:46px;height:26px;border-radius:13px;border:1px solid var(--bd);background:var(--card);padding:0;cursor:pointer}.abmod button i{position:absolute;top:2px;left:2px;width:20px;height:20px;border-radius:50%;background:var(--ouro2,#8a6b22);transition:left .18s}.abmod button[aria-checked=true] i{left:22px}.abmod b{color:var(--tx);font-weight:600}`;document.head.appendChild(st2);
 const sw=document.createElement('div');sw.className='abmod';sw.innerHTML='<span>Abas:</span><b id="abmT">Texto</b><button type="button" role="switch" id="abmS" aria-label="Alternar abas entre texto e minimalista"><i></i></button><b id="abmI">Minimalista</b>';nav.parentNode.insertBefore(sw,nav);
 const aplicaModo=()=>{const ic=modo==='ic';nav.classList.toggle('modo-tx',!ic);cap.style.display=ic?'':'none';const bt=sw.querySelector('#abmS');bt.setAttribute('aria-checked',ic?'true':'false');sw.querySelector('#abmI').style.opacity=ic?1:.5;sw.querySelector('#abmT').style.opacity=ic?.5:1;nav.querySelectorAll('button').forEach(b=>{if(ic)b.title=(IC[b.dataset.a]||[])[1]||b.title;else b.removeAttribute('title')})};
 sw.querySelector('#abmS').onclick=()=>{modo=modo==='ic'?'tx':'ic';try{localStorage.setItem(KM,modo)}catch(e){}aplicaModo()};
 const tudo=()=>{nav.classList.add('so-ic');nav.querySelectorAll('button').forEach(faz);mostra();aplicaModo()};
 tudo();new MutationObserver(mostra).observe(nav,{attributes:true,subtree:true,attributeFilter:['class']});
})();
window.EXTRA={conversas,temperatura,areaSug,ESC,hashAuth};
})();
