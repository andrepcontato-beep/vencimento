/* Quadro de intimações — a lista já mastigada: processo, movimentação, publicação, data limite, marcar e descartar */
(()=>{
const css=document.createElement('style');css.textContent=`
.qd{padding:0;overflow:hidden}.qd table{width:100%;border-collapse:collapse;font-size:13.5px}
.qd th{background:var(--up);color:var(--mut);font-size:12px;text-align:left;padding:9px 12px;border-bottom:1px solid var(--bd);white-space:nowrap}
.qd td{padding:11px 12px;border-bottom:1px solid var(--bd);vertical-align:top}.qd .c{text-align:center}
.qd tr.l{cursor:pointer}.qd tr.l:hover td,.qd tr.ab td{background:var(--sel)}
.qd .np{background:none;border:0;padding:0;color:var(--ouro2);font-weight:700;text-align:left;font-size:13.5px;white-space:nowrap}
.qd small{display:block;color:var(--mut);font-size:12px;margin-top:2px}.qd .fz{display:block;font-weight:600}
.qd .lim{font-weight:700;font-size:15px;white-space:nowrap;font-variant-numeric:tabular-nums}.qd .lim.u{color:var(--red)}
.qd .qi{width:40px;height:40px;padding:0;border-radius:9px;background:var(--card);border:1px solid var(--bd);color:var(--ouro2);display:inline-flex;align-items:center;justify-content:center}
.qd .qi:hover{border-color:var(--ouro)}.qd .qi.x{color:var(--mut)}.qd .qi svg{width:19px;height:19px}
.qd .rp{padding:9px 12px;text-align:right;font-size:12.5px;color:var(--mut)}
.qd .fx{display:inline-block;font-size:11px;padding:1px 7px;border-radius:9px;border:1px solid var(--bd);color:var(--mut);margin-top:4px}
.qd .fx.escrito,.qd .fx.lei{border-color:#3c8d40;color:#3c8d40}.qd .fx.presumido,.qd .fx.ia{border-color:#c77a1e;color:#b3600f}.qd .fx.escolhido{border-color:#3c8d40;color:#3c8d40}.qd .fx.diverge{border-color:var(--red);color:var(--red);font-weight:700}
.qd small.ir{color:var(--tx);font-size:13px;line-height:1.4;margin-top:4px}.ip{display:inline-block;font-size:12px;font-weight:650;padding:3px 9px;border-radius:10px;background:var(--sel);color:var(--ouro2);margin:4px 5px 0 0}.ip.o{background:none;border:1px solid var(--bd);color:var(--mut)}.ip.rv{background:#3c8d4022;color:#3c8d40}.ip.rd{background:#c0392b1f;color:var(--red)}.ip.rp{background:#c77a1e22;color:#b3600f}
.qdi{border:1px solid var(--bd);border-radius:13px;padding:12px 14px;margin:8px 0;background:var(--card)}.qdi h4,.qdv h4{margin:12px 0 4px;font-size:14px}.qdv h4{margin-top:0}.qdi p{margin:4px 0;line-height:1.45}.qdi ul{margin:4px 0 8px;padding-left:20px}.qdi li{margin:4px 0}.qdi small{color:var(--mut)}
.qdc{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px}.qdc>div{border:1px solid var(--bd);border-radius:11px;padding:9px 11px}.qdc .um{border:2px solid var(--ouro)}.qdc small{display:block;margin-top:3px;line-height:1.35}
.qdv{border:2px solid var(--red);border-radius:13px;padding:12px 14px;margin:8px 0;background:var(--card)}.qdv .op{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:8px}.qdv .op>div{border:1px solid var(--bd);border-radius:11px;padding:10px}.qdv .op b{font-size:19px;display:block}.qdv .op button{margin-top:8px;width:100%}@media(max-width:560px){.qdv .op{grid-template-columns:1fr}}
.qda textarea{width:100%;min-height:104px;box-sizing:border-box}
@media (prefers-color-scheme:dark){.qd .fx.presumido,.qd .fx.ia{color:#f0ad62}.qd .fx.escrito,.qd .fx.lei{color:#7fc983}}
.qdx{padding:4px 2px 2px;cursor:default}.qdx .tr{border-left:3px solid var(--ouro);padding:4px 0 4px 11px;margin:8px 0;font-size:13.5px}
.qdx p{margin:6px 0}.qdb{display:flex;gap:10px;align-items:center;flex-wrap:wrap;font-size:13px}.qdb label{margin:0;display:flex;gap:7px;align-items:center;font-size:13px;color:var(--tx)}
@media(max-width:760px){.qd thead{display:none}.qd table,.qd tbody,.qd tr,.qd td{display:block}.qd tr.l{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:2px 8px;padding:12px;border-bottom:1px solid var(--bd)}
 .qd tr.l:hover td,.qd tr.l.ab td{background:none}.qd tr.l.ab{background:var(--sel)}.qd tr.l td{border:0;padding:0}.qd td.d1,.qd td.d2{grid-column:1/-1}.qd td.d3{grid-column:1/-1;font-size:12.5px;color:var(--mut)}.qd td.d3::before{content:'Publicada em '}.qd td.d4{grid-column:1}.qd td.d5,.qd td.d6{align-self:end}.qd .qi{width:44px;height:44px}.qd td.dx{padding:8px 12px}}`;
document.head.appendChild(css);
const LAP='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3"/></svg>',
 XIS='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/></svg>';
const FT={escrito:'prazo escrito no ato',lei:'prazo da lei',ia:'lido pela IA — confira',diverge:'dúvida no prazo — confira',escolhido:'conferido por você',presumido:'presumido — confira',audiencia:'audiência'};
let aberta='',lendo=false;
/* lista e uma por vez = layout limpo (processos/limpo.js); a versão clássica continua abrindo no quadro */
const modo=()=>{const pd=document.documentElement.dataset.ver==='nova'?'lista':'quadro';try{return localStorage.getItem('djen.vista2')||pd}catch(e){return pd}};
/* cliente do processo: o nome vira [MEU CLIENTE] antes do envio; o telefone serve para o aviso */
const cliP=p=>{const pr=N.D.procs[p.cnj];return cliDe(pr&&pr.clienteId)||cliSugerido(p.dest||(pr&&pr.partes))||null};
LEITOR.quemE=p=>{const c=cliP(p);return c?c.nome:''};
const PARA={cliente:'para o seu cliente',ambos:'para as duas partes',outra:'para a outra parte',incerto:'não ficou claro para quem'},RES={'favorável':'v','desfavorável':'d','parcial':'p'};
let avisoDe='';
const nome1=c=>{const n=String(c&&c.nome||'').trim().split(/\s+/)[0].toLowerCase();return n?n.charAt(0).toUpperCase()+n.slice(1):''};
function avisoHtml(id,txt,c){const n=nome1(c),t=(n?'Olá, '+n+'! ':'Olá! ')+String(txt).replace(/\[MEU CLIENTE\]/g,n||'você').replace(/\[[^\]]+\]/g,'a outra parte');
  return avisoDe===id?`<div class="qda"><label>Mensagem para o cliente (leia e ajuste antes)</label><textarea data-qt="${esc(id)}">${esc(t)}</textarea><div class="linha">${c&&c.tel?`<button type="button" class="mini" data-qz="${esc(id)}">Abrir no WhatsApp</button>`:'<small>Cliente sem telefone no cadastro.</small>'}<button type="button" class="sec mini" data-qc="${esc(id)}">Copiar</button></div></div>`:`<div class="linha"><button type="button" class="sec mini" data-qa="${esc(id)}">Avisar o cliente</button></div>`}
const lst=l=>`<ul>${l.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`;
function duvida(p,L){const a=p.ia||{},i=esc(p.id);let h='';const bt=(q,t,cl='sec mini')=>`<button type="button" class="${cl}" data-qe="${q}" data-id="${i}">${t}</button>`;
  if(L.div){const c=(t,x,q,b)=>`<div><small>${t}</small><b>${N.br(x.fatal)}</b>${x.dias} dias ${x.uteis?'úteis':'corridos'} · ${esc(x.acao)}${bt(q,'Usar esta',b)}</div>`;
    h+=`<div class="qdv"><h4>O sistema e a IA leram prazos diferentes</h4>Enquanto você não escolher, vale a data mais próxima.${a.trecho?`<div class="tr">${esc(a.trecho)}</div>`:''}<div class="op">${c('Leitura do sistema',L.div.sis,'regra','sec mini')}${c('Leitura da IA',L.div.ia,'ia','mini')}</div></div>`}
  else if(L.tdiv)h+=`<div class="qdv"><h4>Dúvida no tipo do ato: ${esc(L.tdiv.sis)} ou ${esc(L.tdiv.ia)}?</h4>O recurso muda conforme o tipo. A IA se baseou nesta parte:<div class="tr">${esc(a.provaAto)}</div><div class="linha">${bt('regra','É '+esc(L.tdiv.sis))}${bt('ia','É '+esc(L.tdiv.ia))}</div></div>`;
  if(L.outra&&!L.outraRegra)h+=`<div class="qdv"><h4>A IA entende que este prazo é da outra parte</h4>Se concordar, descarte. Se for seu, confirme.<div class="linha" style="margin-top:8px">${bt('regra','O prazo é meu')}<button type="button" class="mini" data-qd="${i}">Descartar</button></div></div>`;
  return h}
function painelIA(p,L){const a=p.ia;if(!a||a.v!==2)return '';
  return duvida(p,L)+`<div class="qdi"><div class="qdt"><span class="ip">${esc(L.tipo)}</span>${RES[a.resultado]?`<span class="ip r${RES[a.resultado]}">${esc(a.resultado)}</span>`:''}<span class="ip o">${PARA[a.para]||PARA.incerto}</span>${L.concorda?'<span class="ip o">confirma o prazo do sistema</span>':''}</div>
  ${a.resumo?`<h4>O que aconteceu</h4><p>${esc(a.resumo)}</p>`:''}${a.sugestao?`<h4>Sugestão para você</h4><p>${esc(a.sugestao)}</p>`:''}
  ${a.caminhos&&a.caminhos.length?`<h4>Caminhos</h4><div class="qdc">${a.caminhos.map((x,k)=>`<div class="${k?'':'um'}"><b>${esc(x.nome)}</b>${x.quando?`<small>${esc(x.quando)}</small>`:''}</div>`).join('')}</div>`:''}
  ${a.fazer&&a.fazer.length?`<h4>Passo a passo</h4>${lst(a.fazer)}`:''}${a.risco?`<p><b>Se nada for feito:</b> ${esc(a.risco)}</p>`:''}${a.aviso?avisoHtml(p.id,a.aviso,cliP(p)):''}<p><small>${a.simulado?'Exemplo simulado: na demonstração nada é enviado.':'Sugestão gerada por IA. Quem decide é você: confira nos autos.'}</small></p></div>`}
/* card do processo */
function procHtml(pr,pubs){const a=pr.ia,novo=a&&pubs[0]&&pubs[0].disp>(a.ult||''),c=cliDe(pr.clienteId);
  return `<div class="card" id="cIa"><h2>Como está este processo</h2>${a?`<div class="qdi" style="border:0;padding:0"><p>${esc(a.onde)}</p>${a.proximo?`<p><b>O que esperar:</b> ${esc(a.proximo)}</p>`:''}${a.fazer.length?`<h4>O que fazer agora</h4>${lst(a.fazer)}`:''}${a.atencao?`<p style="color:var(--red)"><b>Atenção:</b> ${esc(a.atencao)}</p>`:''}${a.aviso?avisoHtml('proc:'+pr.cnj,a.aviso,c):''}<p><small>${a.simulado?'Exemplo simulado':'Feito pela IA'} em ${N.br(a.em.slice(0,10))}.${novo?' <b style="color:var(--red)">Chegou publicação nova depois disso.</b>':''} Confira nos autos.</small></p></div>`:'<p style="color:var(--mut);margin:0 0 8px">A IA lê as publicações deste processo, sem nomes nem números, e diz onde ele está e o que fazer.</p>'}<button type="button" class="${a&&!novo?'sec ':''}mini" id="pIa">${a?'Atualizar o resumo':'Resumir com a IA'}</button></div>`}
function ligaAviso(R,ref){const q=(s,f)=>R.querySelectorAll(s).forEach(b=>b.onclick=e=>{e.stopPropagation();f(b)}),tx=k=>R.querySelector('textarea[data-qt="'+CSS.escape(k)+'"]').value;
  q('[data-qa]',b=>{avisoDe=b.dataset.qa;ref()});
  q('[data-qz]',b=>{const k=b.dataset.qz,c=k.startsWith('proc:')?cliDe(N.D.procs[k.slice(5)].clienteId):cliP(N.D.pubs[k]);const a=document.createElement('a');a.href=N.linkZap(c.tel,tx(k));a.target='_blank';a.rel='noopener';document.body.append(a);a.click();a.remove()});
  q('[data-qc]',async b=>{try{await navigator.clipboard.writeText(tx(b.dataset.qc));toast('Mensagem copiada')}catch(e){toast('Selecione o texto e copie')}})}
function procLiga(pr,ref){const c=$('#cIa');if(!c)return;ligaAviso(c,ref);const b=$('#pIa');b.onclick=async()=>{if(!LEITOR.iaTodas()&&!b.dataset.ok){b.dataset.ok='1';b.textContent='Enviar sem nomes, CPF e número?';return}b.disabled=true;b.textContent='Lendo…';try{await LEITOR.lerProcesso(pr.cnj)}catch(e){toast(e.message,6000)}ref()}}
function explica(p){const L=N.leitura(p),o=[];
  if(L.outraRegra)o.push(`<div class="qdv"><h4>O prazo de ${L.dias} dias é da outra parte</h4>O juiz mandou citar a parte contrária para contestar. Seu cliente é o autor.<div class="linha" style="margin-top:8px"><button type="button" class="sec mini" data-qe="regra" data-id="${esc(p.id)}">O prazo é meu</button>${p.status==='pendente'?`<button type="button" class="mini" data-qd="${esc(p.id)}">Descartar</button>`:''}</div></div>`);
  if(L.ia&&L.ia.v===2)o.push(painelIA(p,L));else if(L.ia&&L.ia.resumo)o.push('<p>'+esc(L.ia.resumo)+' <small style="display:inline">('+(L.ia.simulado?'simulado na demonstração':'resumo da IA')+')</small></p>');
  return o.join('')+conta(p,L)}
function conta(p,L){const o=[];
  o.push('<p><b>O que fazer:</b> '+esc(L.acao)+(L.dias?', em '+L.dias+' dias '+(L.uteis?'úteis':'corridos')+' ('+esc(L.fund)+')':'')+'.</p>');
  if(L.trecho)o.push('<div class="tr">'+esc(L.trecho)+'</div>');
  if(L.dias)o.push('<p><b>Conta:</b> publicada em '+N.br(p.pub)+', mais '+L.dias+' dias '+(L.uteis?'úteis':'corridos')+' = <b>'+N.br(L.fatal)+'</b>.'+(L.depois?' Se '+esc(L.motivo)+' for feriado no tribunal, vai até '+N.br(L.depois)+'. Uso a data mais segura.':'')+'</p>');
  if(L.minData)o.push('<p style="color:var(--red)"><b>Atenção:</b> o ato não diz o prazo. Se for o geral de 5 dias (CPC, art. 218, § 3º), vence em <b>'+N.br(L.minData)+'</b>.</p>');
  if(L.tambem)o.push('<p>'+esc(L.tambem.acao)+' ('+L.tambem.dias+' dias): até <b>'+N.br(L.tambem.fatal)+'</b>.</p>');
  if(!L.concorda&&!L.div)L.notas.forEach(n=>o.push('<p style="color:var(--red)">'+esc(n)+'</p>'));return o.join('')}
function linha(p){const L=N.leitura(p),cli=cliSugerido(p.dest),pz=p.prazoId&&N.D.prazos.find(x=>x.id===p.prazoId&&x.status!=='rejeitado'),f=pz?pz.fatal:L.fatal,pt=(p.dest||[]).map(d=>d.nome).join(', '),du=f?N.diasUteisAte(f):99,ab=aberta===p.id,i=esc(p.id);
  return `<tr class="l${ab?' ab':''}" data-q="${i}"><td class="d1"><button type="button" class="np" aria-expanded="${ab}">${esc(p.cnj)}</button><small>${cli?'Cliente: '+esc(cli.nome):esc(pt||p.tribunal)}</small></td>
  <td class="d2"><span class="fz">${esc(L.tipo)}: ${esc(L.acao)}</span>${p.ia&&p.ia.v===2&&p.ia.resumo?`<small class="ir">${esc(p.ia.resumo)}</small>`:''}<small>${esc(p.tribunal)} · ${esc(p.orgao)} · no Diário em ${N.br(p.disp)}</small></td>
  <td class="d3">${N.br(p.pub)}</td>
  <td class="d4"><span class="lim${du<=2?' u':''}">${f?N.br(f):'—'}${!pz&&L.hora?' '+esc(L.hora):''}</span><br><span class="fx ${pz?'lei':L.fonte}">${pz?'marcado · '+esc(pz.status):FT[L.fonte]}</span>${pz?'':L.outra?'<br><span class="ip o">'+(L.outraRegra?'prazo da outra parte':'IA: é da outra parte')+'</span>':L.tdiv?'<br><span class="ip rd">dúvida no tipo</span>':L.concorda?'<br><span class="ip">IA confirma</span>':''}${!pz&&L.minData?`<small>se for 5 dias: ${N.br(L.minData)}</small>`:''}</td>
  <td class="c d5">${pz||!L.dias?'':`<button type="button" class="qi" data-qm="${i}" title="Marcar: lança o prazo" aria-label="Marcar prazo">${LAP}</button>`}</td>
  <td class="c d6">${pz||p.status!=='pendente'?'':`<button type="button" class="qi x" data-qd="${i}" title="Descartar: sem prazo para mim" aria-label="Descartar">${XIS}</button>`}</td></tr>${ab?`<tr class="ab"><td colspan="6" class="dx"><div class="qdx">${explica(p)}
  <div class="linha">${p.ia&&p.ia.v===2?'':LEITOR.sigilosa(p)?'<small>Família, menor ou sigiloso: este texto não vai para a IA.</small>':`<button type="button" class="sec mini" data-qi="${i}">Conferir com a IA</button>`}</div></div>${cardPub(p)}</td></tr>`:''}`}
const barra=()=>`<div class="card qdb"><span class="abas" style="margin:0"><button type="button" data-qv="lista" class="${modo()==='lista'?'on':''}">Lista</button><button type="button" data-qv="uma" class="${modo()==='uma'?'on':''}">Uma por vez</button><button type="button" data-qv="quadro" class="${modo()==='quadro'?'on':''}">Quadro</button><button type="button" data-qv="cartoes" class="${modo()==='cartoes'?'on':''}">Cartões</button></span>
  <label title="Envia o texto da publicação sem nomes, CPF e número do processo. Processos de família, menores e sigilosos não são enviados. Usa o modelo escolhido em ⚙ → Inteligência artificial."><input type="checkbox" id="qIa" ${LEITOR.iaLigada()?'checked':''}> IA confere cada intimação nova</label>${LEITOR.iaLigada()&&!LEITOR.iaTodas()?'<button type="button" class="sec mini" id="qTd">Hoje só as sem prazo. Conferir todas</button>':''}${msgIA&&LEITOR.iaLigada()?`<small style="color:var(--red)">${esc(msgIA)}</small>`:''}${lendo?`<small style="color:var(--ouro2);font-weight:600">Lendo, faltam ${LEITOR.faltam().length}…</small>`:''}</div>`;
function html(l){document.documentElement.classList.toggle('limpo',!!window.LIMPO&&/^(lista|uma)$/.test(modo()));if(window.LIMPO&&/^(lista|uma)$/.test(modo()))return LIMPO.html(l,modo());if(!l.length)return barra()+'<div class="card vazio">Nenhuma publicação aqui. Use “Capturar agora”.</div>';
  if(modo()!=='quadro')return barra()+l.map(cardPub).join('');
  return barra()+`<div class="card qd"><table><thead><tr><th>Processo</th><th>Movimentação</th><th>Data publicação</th><th>Possível data limite</th><th class="c">Marcar</th><th class="c">Descartar</th></tr></thead><tbody>${l.map(linha).join('')}</tbody></table><div class="rp">Quantidade: ${l.length}</div></div>`}
function liga(){const R=$('#lPub'),q=(s,f)=>R.querySelectorAll(s).forEach(b=>b.onclick=e=>{e.stopPropagation();f(b)});
  q('[data-qv]',b=>{try{localStorage.setItem('djen.vista2',b.dataset.qv)}catch(e){}desPubs()});
  q('tr.l',b=>{aberta=aberta===b.dataset.q?'':b.dataset.q;desPubs()});
  q('.np',b=>{const i=b.closest('tr').dataset.q;aberta=aberta===i?'':i;desPubs()});
  q('[data-qm]',b=>{const p=N.D.pubs[b.dataset.qm],pr=N.D.procs[p.cnj],st=pr&&pr.status,z=N.marcar(p.id);if(!z)return;if(st==='carteira')assumir(p.cnj);desenha()});
  q('[data-qd]',b=>{const p=N.D.pubs[b.dataset.qd];p.status='processada';N.grava();desenha()});
  ligaAviso(R,desPubs);if(window.LIMPO)LIMPO.liga(R);
  q('[data-qe]',b=>{N.D.pubs[b.dataset.id].iaEsc=b.dataset.qe;N.grava();desenha()});
  const td=$('#qTd');if(td)td.onclick=()=>{LEITOR.ligaIA(true);auto()};
  q('[data-qi]',async b=>{b.disabled=true;b.textContent='Lendo…';try{await LEITOR.lerIA(b.dataset.qi)}catch(e){toast(e.message,6000)}desPubs()});
  const c=$('#qIa');if(c)c.onchange=()=>{LEITOR.ligaIA(c.checked);auto()}}
const redes=()=>{const a=document.activeElement||{};if($('#a-pubs').classList.contains('on')&&!(/INPUT|TEXTAREA|SELECT/.test(a.tagName||'')&&a.type!=='checkbox'))desPubs()};
let falhou=0,msgIA='';
function auto(){if(!LEITOR.iaLigada())return redes();msgIA='';lendo=LEITOR.faltam().length>0;redes();LEITOR.lerNovas(redes).catch(e=>{falhou=Date.now();msgIA=/nuvem \(/.test(e.message)?'Entre na nuvem (☁) para a IA ler as intimações.':e.message}).finally(()=>{lendo=false;redes()})}
window.QUADRO={modo,barra,duvida,conta,avisoHtml,cliP,html,liga,explica,auto,procHtml,procLiga};
setTimeout(desenha,0);setTimeout(auto,2200);   /* espera a lista de clientes: é ela que diz quem você representa */
/* chegou publicação nova (captura): a IA confere sozinha; depois de um erro, espera 5 minutos */
N.ouvir(()=>{if(!lendo&&LEITOR.iaTodas()&&Date.now()-falhou>3e5&&LEITOR.faltam().length&&LEITOR.resta())auto()});
})();
