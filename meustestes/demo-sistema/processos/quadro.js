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
.qd .fx.escrito,.qd .fx.lei{border-color:#3c8d40;color:#3c8d40}.qd .fx.presumido,.qd .fx.ia{border-color:#c77a1e;color:#b3600f}
@media (prefers-color-scheme:dark){.qd .fx.presumido,.qd .fx.ia{color:#f0ad62}.qd .fx.escrito,.qd .fx.lei{color:#7fc983}}
.qdx{padding:4px 2px 2px;cursor:default}.qdx .tr{border-left:3px solid var(--ouro);padding:4px 0 4px 11px;margin:8px 0;font-size:13.5px}
.qdx p{margin:6px 0}.qdb{display:flex;gap:10px;align-items:center;flex-wrap:wrap;font-size:13px}.qdb label{margin:0;display:flex;gap:7px;align-items:center;font-size:13px;color:var(--tx)}
@media(max-width:760px){.qd thead{display:none}.qd table,.qd tbody,.qd tr,.qd td{display:block}.qd tr.l{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:2px 8px;padding:12px;border-bottom:1px solid var(--bd)}
 .qd tr.l:hover td,.qd tr.l.ab td{background:none}.qd tr.l.ab{background:var(--sel)}.qd tr.l td{border:0;padding:0}.qd td.d1,.qd td.d2{grid-column:1/-1}.qd td.d3{grid-column:1/-1;font-size:12.5px;color:var(--mut)}.qd td.d3::before{content:'Publicada em '}.qd td.d4{grid-column:1}.qd td.d5,.qd td.d6{align-self:end}.qd .qi{width:44px;height:44px}.qd td.dx{padding:8px 12px}}`;
document.head.appendChild(css);
const LAP='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3"/></svg>',
 XIS='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/></svg>';
const FT={escrito:'prazo escrito no ato',lei:'prazo da lei',ia:'lido pela IA — confira',presumido:'presumido — confira',audiencia:'audiência'};
let aberta='',desf=null;
const modo=()=>{try{return localStorage.getItem('djen.vista')||'quadro'}catch(e){return 'quadro'}};
function explica(p){const L=N.leitura(p),o=[];
  if(L.ia&&L.ia.resumo)o.push('<p>'+esc(L.ia.resumo)+' <small style="display:inline">('+(L.ia.simulado?'simulado na demonstração':'resumo da IA')+')</small></p>');
  o.push('<p><b>O que fazer:</b> '+esc(L.acao)+(L.dias?', em '+L.dias+' dias '+(L.uteis?'úteis':'corridos')+' ('+esc(L.fund)+')':'')+'.</p>');
  if(L.trecho)o.push('<div class="tr">'+esc(L.trecho)+'</div>');
  if(L.dias)o.push('<p><b>Conta:</b> publicada em '+N.br(p.pub)+', mais '+L.dias+' dias '+(L.uteis?'úteis':'corridos')+' = <b>'+N.br(L.fatal)+'</b>.'+(L.depois?' Se '+esc(L.motivo)+' for feriado no tribunal, vai até '+N.br(L.depois)+'. Uso a data mais segura.':'')+'</p>');
  if(L.minData)o.push('<p style="color:var(--red)"><b>Atenção:</b> o ato não diz o prazo. Se for o geral de 5 dias (CPC, art. 218, § 3º), vence em <b>'+N.br(L.minData)+'</b>.</p>');
  if(L.tambem)o.push('<p>'+esc(L.tambem.acao)+' ('+L.tambem.dias+' dias): até <b>'+N.br(L.tambem.fatal)+'</b>.</p>');
  L.notas.forEach(n=>o.push('<p style="color:var(--red)">'+esc(n)+'</p>'));return o.join('')}
function linha(p){const L=N.leitura(p),cli=cliSugerido(p.dest),pz=p.prazoId&&N.D.prazos.find(x=>x.id===p.prazoId),f=pz?pz.fatal:L.fatal,pt=(p.dest||[]).map(d=>d.nome).join(', '),du=f?N.diasUteisAte(f):99,ab=aberta===p.id,i=esc(p.id);
  return `<tr class="l${ab?' ab':''}" data-q="${i}"><td class="d1"><button type="button" class="np" aria-expanded="${ab}">${esc(p.cnj)}</button><small>${cli?'Cliente: '+esc(cli.nome):esc(pt||p.tribunal)}</small></td>
  <td class="d2"><span class="fz">${esc(L.tipo)}: ${esc(L.acao)}</span><small>${esc(p.tribunal)} · ${esc(p.orgao)} · no Diário em ${N.br(p.disp)}</small></td>
  <td class="d3">${N.br(p.pub)}</td>
  <td class="d4"><span class="lim${du<=2?' u':''}">${f?N.br(f):'—'}${!pz&&L.hora?' '+esc(L.hora):''}</span><br><span class="fx ${pz?'lei':L.fonte}">${pz?'marcado · '+esc(pz.status):FT[L.fonte]}</span>${!pz&&L.minData?`<small>se for 5 dias: ${N.br(L.minData)}</small>`:''}</td>
  <td class="c d5">${pz||!L.dias?'':`<button type="button" class="qi" data-qm="${i}" title="Marcar: lança o prazo" aria-label="Marcar prazo">${LAP}</button>`}</td>
  <td class="c d6">${pz||p.status!=='pendente'?'':`<button type="button" class="qi x" data-qd="${i}" title="Descartar: sem prazo para mim" aria-label="Descartar">${XIS}</button>`}</td></tr>${ab?`<tr class="ab"><td colspan="6" class="dx"><div class="qdx">${explica(p)}
  <div class="linha">${L.fonte==='presumido'&&!(p.ia)?`<button type="button" class="sec mini" data-qi="${i}">Ler com a IA</button>`:''}</div></div>${cardPub(p)}</td></tr>`:''}`}
const barra=()=>`<div class="card qdb"><span class="abas" style="margin:0"><button type="button" data-qv="quadro" class="${modo()==='quadro'?'on':''}">Quadro</button><button type="button" data-qv="cartoes" class="${modo()!=='quadro'?'on':''}">Cartões</button></span>
  <label title="Envia o texto da publicação sem nomes, CPF e número do processo. Processos de família, menores e sigilosos não são enviados."><input type="checkbox" id="qIa" ${LEITOR.iaLigada()?'checked':''}> IA gratuita lê as que vierem sem prazo</label>${desf?`<span style="margin-left:auto">${esc(desf.t)} <button type="button" class="sec mini" id="qDesf">Desfazer</button></span>`:''}</div>`;
function html(l){if(!l.length)return barra()+'<div class="card vazio">Nenhuma publicação aqui. Use “Capturar agora”.</div>';
  if(modo()!=='quadro')return barra()+l.map(cardPub).join('');
  return barra()+`<div class="card qd"><table><thead><tr><th>Processo</th><th>Movimentação</th><th>Data publicação</th><th>Possível data limite</th><th class="c">Marcar</th><th class="c">Descartar</th></tr></thead><tbody>${l.map(linha).join('')}</tbody></table><div class="rp">Quantidade: ${l.length}</div></div>`}
function liga(){const R=$('#lPub'),q=(s,f)=>R.querySelectorAll(s).forEach(b=>b.onclick=e=>{e.stopPropagation();f(b)});
  q('[data-qv]',b=>{try{localStorage.setItem('djen.vista',b.dataset.qv)}catch(e){}desPubs()});
  q('tr.l',b=>{aberta=aberta===b.dataset.q?'':b.dataset.q;desPubs()});
  q('.np',b=>{const i=b.closest('tr').dataset.q;aberta=aberta===i?'':i;desPubs()});
  q('[data-qm]',b=>{const p=N.D.pubs[b.dataset.qm],pr=N.D.procs[p.cnj],st=pr&&pr.status,z=N.marcar(p.id);if(!z)return;if(st==='carteira')assumir(p.cnj);
    desf={t:'Prazo marcado: '+N.br(z.fatal)+'.',f:()=>{N.D.prazos=N.D.prazos.filter(x=>x.id!==z.id);p.prazoId=null;p.status='pendente';if(pr)pr.status=st}};desenha()});
  q('[data-qd]',b=>{const p=N.D.pubs[b.dataset.qd];p.status='processada';N.grava();desf={t:'Publicação descartada.',f:()=>{p.status='pendente'}};desenha()});
  q('#qDesf',()=>{desf.f();desf=null;N.grava();desenha()});
  q('[data-qi]',async b=>{b.disabled=true;b.textContent='Lendo…';try{await LEITOR.lerIA(b.dataset.qi)}catch(e){toast(e.message,6000)}desPubs()});
  const c=$('#qIa');if(c)c.onchange=()=>{LEITOR.ligaIA(c.checked);if(c.checked)auto()}}
function auto(){LEITOR.lerNovas(()=>{if($('#a-pubs').classList.contains('on')&&!/INPUT|TEXTAREA|SELECT/.test((document.activeElement||{}).tagName||''))desPubs()}).catch(e=>toast('IA: '+e.message,6000))}
window.QUADRO={html,liga,explica,auto};
setTimeout(()=>{desenha();auto()},0);
})();
