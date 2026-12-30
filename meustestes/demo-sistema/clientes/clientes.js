(function(){
const $=s=>document.querySelector(s),esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const DOCS=[['procuracao','Procuração'],['hipossuficiencia','Declaração de hipossuficiência'],['salario-maternidade','Contrato salário-maternidade'],['previdenciario','Contrato serviços previdenciários (50% / mín. 5 mil)'],['previdenciario-generico','Contrato genérico previdenciário (30%)'],['previdenciario-incapaz','Contrato PREV incapaz (50% / mín. 5 mil)']];
const IC={docx:'<svg class="ic" viewBox="0 0 24 24"><path fill="#2B579A" d="M6 2h8l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z"/><path fill="#fff" fill-opacity=".45" d="M14 2l5 5h-4a1 1 0 0 1-1-1z"/><path fill="#fff" d="M7.2 9.5h1.4l1.2 5 1.3-5h1.1l1.3 5 1.2-5h1.4l-1.9 7h-1.2l-1.2-4.6-1.2 4.6H9.1z"/></svg>',
 pdf:'<svg class="ic" viewBox="0 0 24 24"><path fill="#D32F2F" d="M6 2h8l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z"/><path fill="#fff" fill-opacity=".45" d="M14 2l5 5h-4a1 1 0 0 1-1-1z"/><text x="12" y="17.5" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="6.2" fill="#fff">PDF</text></svg>',
 img:'<svg class="ic" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2" fill="#5b8a5b"/><circle cx="9" cy="10" r="2" fill="#fff"/><path d="M4 18l5-5 3 3 3-4 5 6z" fill="#fff" fill-opacity=".85"/></svg>',
 outro:'<svg class="ic" viewBox="0 0 24 24"><path fill="#888" d="M6 2h8l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z"/><path fill="#fff" fill-opacity=".45" d="M14 2l5 5h-4a1 1 0 0 1-1-1z"/></svg>'};
const icone=n=>/\.docx?$/i.test(n)?IC.docx:/\.pdf$/i.test(n)?IC.pdf:/\.(jpe?g|png|webp|heic|gif)$/i.test(n)?IC.img:IC.outro;
const fmtCpf=s=>{const d=String(s||'').replace(/\D/g,'');return d.length===11?`${d.slice(0,3)}.${d.slice(3,6)}.${d.slice(6,9)}-${d.slice(9)}`:String(s||'')};
const fmtData=t=>new Date(t).toLocaleDateString('pt-BR');
const fmtTam=n=>n>1048576?(n/1048576).toFixed(1)+' MB':Math.max(1,Math.round(n/1024))+' KB';
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('on'),2600)};
const copia=async(txt,rot)=>{try{await navigator.clipboard.writeText(txt);toast(rot+' copiado')}catch(e){toast('Não consegui copiar — selecione e copie manualmente')}};

/* ---------- matérias (pastas) ---------- */
const MATERIAS=[['prev','Previdenciário'],['fam','Família'],['suc','Sucessões'],['pen','Penal'],['trib','Tributário'],['trab','Trabalhista'],['civ','Cível'],['emp','Empresarial'],['ext','Extrajudicial']];
const MAT_NOME=Object.fromEntries(MATERIAS);
const CATALOGO={
 fam:['Divórcio','Pensão alimentícia','Guarda e convivência','União estável'],
 suc:['Inventário extrajudicial','Inventário judicial','Alvará judicial','Testamento'],
 pen:['Defesa criminal','Habeas corpus','Execução penal'],
 trib:['Execução fiscal','Restituição de imposto'],
 trab:['Reclamação trabalhista','Verbas rescisórias','Reconhecimento de vínculo empregatício','Horas extras'],
 civ:['Ação de cobrança','Indenização por danos morais','Ação de despejo','Revisão ou rescisão de contrato','Usucapião judicial'],
 emp:['Abertura de empresa','Alteração contratual','Contratos empresariais','Dissolução de sociedade'],
 ext:['Usucapião extrajudicial','Retificação de registro','Adjudicação compulsória','Regularização de imóvel','Negociação extrajudicial de dívida','Notificação extrajudicial']};
const servDe=m=>m==='prev'?BENEFICIOS:(CATALOGO[m]||[]);
/* a matéria de cada serviço fica em c.bmat[serviço]; serviço antigo (sem registro) cai na do catálogo e, se não estiver nele, em Previdenciário */
const matDe=(c,sv)=>{const m=c.bmat&&c.bmat[sv];if(m&&MAT_NOME[m])return m;for(const k in CATALOGO)if(CATALOGO[k].includes(sv))return k;return 'prev'};
const matsDe=c=>[...new Set((c.beneficios||[]).map(x=>matDe(c,x)))];
const opcoesSrv=m=>`<option value="">Escolha o serviço…</option><optgroup label="${esc(MAT_NOME[m]||'')}">${servDe(m).map(b=>`<option>${esc(b)}</option>`).join('')}</optgroup><option value="__outro">Outro serviço (digitar)…</option>`;
let abaM='todas',fSrvAberto=false,fSrv=new Set(),matSel='prev',centraAba=false;
let chAberta=null,hnAberta=null,fAberto=false,fMk=new Set(),clientes=[],sel=null,mostraSenha=false,verExcl=false,histAberto=false,andAberto=false,srvAberto=false;
const pn=s=>{const p=String(s||'').trim().split(/\s+/);return `<span class="pn1">${esc(p[0]||'(sem nome)')}</span>${p.length>1?`<span class="pnr"> ${esc(p.slice(1).join(' '))}</span>`:''}`};
const visiveis=()=>clientes.filter(c=>!c.excluido);

/* ---------- senha mestra ---------- */
async function inicia(){
  $('#barraCofre').hidden=true;$('#app').hidden=true;
  if(await COFRE.retomar())return entra();
  const novo=!(await COFRE.configurado());
  $('#trava').hidden=false;$('#bNuvem0').hidden=!novo;$('#travaNovo').hidden=!novo;$('#travaAbrir').hidden=novo;$('#lbImp0').hidden=!novo;
  $('#travaT').textContent=novo?'Criar senha mestra':'Desbloquear clientes';
  setTimeout(()=>(novo?$('#s1'):$('#s0')).focus(),50);
  $('#bTrava').onclick=async()=>{
    const er=$('#erroTrava');er.textContent='';
    try{
      if(novo){if($('#s1').value!==$('#s2').value)throw new Error('As senhas não conferem.');await COFRE.criar($('#s1').value)}
      else await COFRE.abrir($('#s0').value);
      $('#trava').hidden=true;entra();
    }catch(e){er.textContent=e.message}};
  $('#bNuvem0').onclick=async()=>{const er=$('#erroTrava');er.textContent='';
    try{if(!SYNC.configurado())throw new Error('A nuvem ainda não está configurada neste site (falta o projeto Supabase).');
      er.textContent='Entrando e baixando…';const st=await SYNC.executar(true);
      if(st&&st.novoAparelho){er.textContent='';return inicia()}
      throw new Error(st&&st.vazio?'Não há cofre na nuvem para esta conta (envie primeiro a partir do aparelho que já tem os clientes).':'Não foi possível baixar.')}
    catch(e){er.textContent=e.message==='SEM_CONFIG'?'A nuvem ainda não está configurada neste site.':e.message}};
  ['#s0','#s2'].forEach(s=>$(s).onkeydown=e=>{if(e.key==='Enter')$('#bTrava').click()});
}
/* ---- sincronização com a nuvem ---- */
function statusNuvem(t,cor,tip){const e=$('#stNuvem');if(e){e.textContent=t;e.style.color=cor||'';e.title=tip||''}}
const hhmm=t=>new Date(t).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});
/* embaçador: dados dos clientes ficam borrados até clicar no olho */
const EYE_ON='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>',EYE_OFF='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.9 17.9A10.9 10.9 0 0 1 12 19C5 19 1 12 1 12a18.5 18.5 0 0 1 5.1-5.9M9.9 5.1A10.4 10.4 0 0 1 12 5c7 0 11 7 11 7a18.6 18.6 0 0 1-2.2 3.2M1 1l22 22"/></svg>';
let embaca=true;try{embaca=sessionStorage.getItem('cofre.olho')!=='0'}catch(e){}
function aplicaOlho(){document.body.classList.remove('blur');if(window.OLHO)OLHO.set(embaca);const b=$('#bOlho');if(b){const t=embaca?'Dados ocultos (CPF, R$ e telefones) — clique para mostrar':'Dados visíveis — clique para ocultar CPF, R$ e telefones';b.innerHTML=embaca?EYE_OFF:EYE_ON;b.removeAttribute('title');b.setAttribute('aria-label',t);b.setAttribute('data-tip',t);b.setAttribute('aria-pressed',embaca?'true':'false')}}
function ligaOlho(){aplicaOlho();$('#bOlho').onclick=()=>{embaca=!embaca;try{sessionStorage.setItem('cofre.olho',embaca?'1':'0')}catch(e){}aplicaOlho()}}
const ehBenef=r=>r==='Certidão de nascimento'||r==='Documento do(a) beneficiário(a)';
const autoSync=()=>{try{return localStorage.getItem('sync.auto')!=='0'}catch(e){return true}};
function ligaNuvem(){ligaOlho();
  if(ligaNuvem.ok)return;ligaNuvem.ok=true;
  COFRE.aoMudar=()=>{if(autoSync())SYNC.agendar()};
  /* o que foi gravado numa tela interna (Financeiro, casos…) ou em outra aba também sobe para a nuvem e aparece aqui na hora */
  let tFora;COFRE.ouvirFora(t=>{if(t==='nuvem'&&window.LOGOX)LOGOX.doCofre();if(t==='mudou'&&autoSync()&&!document.hidden)SYNC.agendar();
    clearTimeout(tFora);tFora=setTimeout(async()=>{if(!COFRE.aberto())return;clientes=await lerCli();const a=document.activeElement;lista();if(!a||!/INPUT|TEXTAREA|SELECT/.test(a.tagName))painel()},200)});
  SYNC.aoMudarEstado(async(tipo,x)=>{
    if(tipo==='inicio')statusNuvem('Sincronizando…');
    else if(tipo==='prog')statusNuvem('Sincronizando… '+x);
    else if(tipo==='erro'){const lim=x&&/MAIOR que o limite|plano da nuvem encheu/.test(x.message||'');statusNuvem('⚠ '+(x&&x.message==='SEM_CONFIG'?'nuvem não configurada':lim?'limite da nuvem atingido':'falha ao sincronizar'),'#ff8a80',x&&x.message);if(lim&&!window.__avL){window.__avL=1;toast('Nuvem: '+x.message)}}
    else if(tipo==='fim'){
      if(x&&x.precisaEntrar)return statusNuvem('Nuvem: não conectado');
      if(x&&x.falhas&&x.falhas.length){const F=x.falhas,big=F.reduce((m,f)=>Math.max(m,f.mb),0);
        /* diz QUAL arquivo a nuvem recusou (cliente, nome e tamanho), para você saber o que reduzir */
        let L=[];try{for(const f of F){let nome='(arquivo)',cli='';try{const a=(await COFRE.arquivos(f.cid,true)).find(z=>z.id===f.id);if(a)nome=a.nome}catch(e){}const cc=clientes.find(z=>z.id===f.cid);if(cc)cli=cc.nome||'';L.push((cli?cli+' — ':'')+nome+' ('+f.mb+' MB)')}}catch(e){}
        window.__nuvemFalhas=L;
        statusNuvem('⚠ '+F.length+' arquivo(s) não subiram (maior: '+big+' MB) — clique aqui','#ff8a80',L.join('\n')+'\n\n'+F[0].msg);
        console.warn('Arquivos que a nuvem recusou:',F,L);if(!window.__avF){window.__avF=1;toast('A nuvem recusou '+F.length+' arquivo(s): '+(L[0]||'')+'. O restante foi sincronizado. Clique no aviso vermelho para ver a lista.')}}
      else statusNuvem('☁ Sincronizado às '+hhmm(Date.now())+(x&&(x.subiu||x.baixou)?` (↑${x.subiu} ↓${x.baixou})`:'')+(x&&x.locais&&x.locais.length?' · '+x.locais.length+' arquivo(s) só neste aparelho':''),'',x&&x.locais&&x.locais.length?'Arquivos que você mandou manter só neste aparelho não estão na nuvem. Veja em ⚙ → Problemas de sincronização e arquivos.':'');
      if(x&&x.baixou&&window.LOGOX)LOGOX.doCofre();
      if(x&&x.baixou){clientes=await lerCli();try{if(window.NUCLEO)await NUCLEO.recarrega()}catch(e){}const a=document.activeElement;lista();if(!a||!/INPUT|TEXTAREA|SELECT/.test(a.tagName))painel()}
    }});
  /* clicar no aviso vermelho abre a tela de sincronização (resolver erros e arquivos que não sobem) */
  {const e=$('#stNuvem');if(e){e.style.cursor='pointer';e.onclick=()=>{if(/^⚠/.test(e.textContent)&&window.abreSinc)window.abreSinc()}}}
  $('#bNuvem').onclick=async()=>{
    if(!SYNC.configurado()){toast('A nuvem ainda não está configurada neste site (falta o projeto Supabase)');return}
    try{await SYNC.executar(true)}catch(e){if(e&&e.message!=='SEM_CONFIG')toast('Erro: '+(e.message||e))}};
  if(SYNC.configurado()&&autoSync())SYNC.executar(false).catch(()=>{});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&SYNC.configurado()&&autoSync()&&Date.now()-SYNC.ultima()>60000)SYNC.executar(false).catch(()=>{})});
}
async function entra(){
  $('#trava').hidden=true;$('#barraCofre').hidden=false;$('#app').hidden=false;ligaNuvem();if(window.LOGOX)LOGOX.doCofre();
  clientes=await lerCli();
  for(const c of clientes){if(!c.repr&&(c.fnome||c.fcpf)){   /* cadastros antigos: passa o cadastro para o nome do(a) representado(a) */
    const r={};['nome','cpf','rg','tel','nac','ec','prof','sexo','end','cep','cid'].forEach(k=>{if(c[k])r[k]=c[k];delete c[k]});
    Object.assign(c,{repr:true,rep:r,nome:c.fnome||'',cpf:c.fcpf||'',nasc:c.fnasc||'',sexo:c.fsexo||'',cond:c.fcond||'menor'});['fnome','fcpf','fnasc','fsexo','fcond'].forEach(k=>delete c[k]);await COFRE.salvar(c,{semHistorico:true})}}
  for(const c of clientes){if(c.etapa!==undefined){if(c.etapa&&!(c.andamento||[]).length)c.andamento=[{e:c.etapa,t:c.atualizado||Date.now()}];delete c.etapa;delete c.fluxo;await COFRE.salvar(c,{semHistorico:true})}}
  /* juntada de documento não é andamento: tira dos andamentos já gravados (fica no histórico de alterações) */
  for(const c of clientes){if((c.andamento||[]).some(x=>ehJuntada(x.e))){c.andamento=c.andamento.filter(x=>!ehJuntada(x.e));await COFRE.salvar(c)}}
  for(const c of clientes){let mud=false;(c.andamento||[]).forEach(x=>{const pd=padronizaAnd(x.e);if(pd.mapped&&pd.e!==x.e){x.e=pd.e;mud=true}});if(mud)await COFRE.salvar(c,{semHistorico:true})}
  clientes=await lerCli();
  const q=new URLSearchParams(location.search).get('id');
  sel=q&&clientes.find(c=>c.id===q)?q:null;
  lista();painel();notificaDpp();popupDpp();
}

/* ---------- lista ---------- */
/* o gerador espera: dados de quem assina (representante) + dados do(a) beneficiário(a) em f* */
function paraGerador(c){if(!c.repr)return c;return Object.assign({id:c.id},c.rep||{},{fnome:c.nome,fcpf:c.cpf,fnasc:c.nasc,fsexo:c.sexo,fcond:c.cond})}
const zapDe=c=>{let d=String((c.repr&&c.rep?c.rep.tel:c.tel)||'').replace(/\D/g,'');if(d.length<10)return '';if(!d.startsWith('55')||d.length<12)d='55'+d;return d};
/* idade pela data de nascimento (c.nasc, AAAA-MM-DD ou DD/MM/AAAA); 65 anos ou mais = Idoso automático, sem gravar nada no cadastro:
   acompanha o tempo (quem completa 65 anos passa a aparecer sozinho) e vale para clientes já cadastrados */
const IDOSO_ANOS=65;
const idadeDe=c=>{const t=String(c.nasc||'').trim();let a,m,d,x;if(x=/^(\d{4})-(\d{2})-(\d{2})/.exec(t)){a=+x[1];m=+x[2];d=+x[3]}else if(x=/^(\d{2})\/(\d{2})\/(\d{4})$/.exec(t)){d=+x[1];m=+x[2];a=+x[3]}else return null;const h=new Date();let i=h.getFullYear()-a;if(h.getMonth()+1<m||(h.getMonth()+1===m&&h.getDate()<d))i--;return i>=0&&i<130?i:null};
const idosoAuto=c=>{const i=idadeDe(c);return i!==null&&i>=IDOSO_ANOS};
const mkDe=c=>{const l=(c.marcas||[]).filter(k=>window.MARCAS&&MARCAS[k]);if(window.MARCAS&&MARCAS.idoso&&!l.includes('idoso')&&idosoAuto(c))l.push('idoso');
  /* salário-maternidade rural tem ícone próprio (grávida de chapéu): entra sozinho e substitui a dupla Gestante + Rural */
  const mr=x=>/maternidade\s+rural/i.test(x),b=c.beneficios||[];
  if(window.MARCAS&&MARCAS.gestante_rural&&b.some(mr)){const r=l.filter(k=>k!=='gestante'&&k!=='gestante_rural'&&!(k==='rural'&&!b.some(x=>/rural/i.test(x)&&!mr(x))));return ['gestante_rural',...r]}
  return l};
const mkTit=(c,k)=>k==='idoso'&&idosoAuto(c)&&!(c.marcas||[]).includes('idoso')?'Idoso — '+idadeDe(c)+' anos (automático, pela data de nascimento)':MARCAS[k].nome;
const ZAP_SVG='<svg viewBox="0 0 24 24" width="14" height="14"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.5 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.2-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6-.3.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.8-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.8-.1 1.4z"/></svg>';
/* lista sem abas: 1º andamento (todo Protocolo junto), 2º ícone (tipo), 3º nome */
const andDe=c=>{const a=atualDe(c);return a?a.e:''};
function agrupa(f,itemH){
  const ordM=Object.keys(window.MARCAS||{}),ordE=[];(typeof ETAPAS!=='undefined'?ETAPAS:[]).forEach(([g,L])=>L.forEach(n=>ordE.push(n)));
  const kM=c=>{const m=mkDe(c).map(k=>ordM.indexOf(k)).filter(i=>i>=0).sort((x,y)=>x-y);return m.length?m:[999]};
  const cmpM=(x,y)=>{for(let i=0;i<Math.max(x.length,y.length);i++){const a=x[i]===undefined?-1:x[i],b=y[i]===undefined?-1:y[i];if(a!==b)return a-b}return 0};
  const protoL=((ETAPAS.find(g=>g[0]==='Protocolo')||[0,[]])[1]),protoI=ordE.indexOf(protoL[0]);
  const kE=c=>{const e=andDe(c),i=ordE.indexOf(e);return e?(i<0?998:i):999};
  const kG=c=>protoL.includes(andDe(c))?protoI:kE(c);   /* tudo que é Protocolo fica junto, num bloco só */
  return [...f].sort((a,b)=>kG(a)-kG(b)||cmpM(kM(a),kM(b))||kE(a)-kE(b)||(a.nome||'').localeCompare(b.nome||'','pt-BR')).map(itemH).join('')}
function lista(){
  const t=$('#busca').value.trim().toLowerCase(),d=t.replace(/\D/g,'');
  const base=clientes.filter(c=>verExcl?!!c.excluido:!c.excluido),nExcl=clientes.filter(c=>c.excluido).length;
  const cntM=m=>base.filter(c=>matsDe(c).includes(m)).length;
  if(abaM!=='todas'&&!cntM(abaM)){abaM='todas';fSrv.clear()}
  const baseM=abaM==='todas'?base:base.filter(c=>matsDe(c).includes(abaM));
  const disp=[...new Set(baseM.flatMap(c=>mkDe(c)))].filter(k=>MARCAS[k]);fMk.forEach(k=>{if(!disp.includes(k))fMk.delete(k)});
  const svCnt={};baseM.forEach(c=>(c.beneficios||[]).forEach(x=>{const m=matDe(c,x);if(abaM==='todas'||m===abaM){const k=m+'::'+x;svCnt[k]=(svCnt[k]||0)+1}}));fSrv.forEach(k=>{if(!svCnt[k])fSrv.delete(k)});
  if($('#bFiltro')){const bf=$('#bFiltro');bf.hidden=!disp.length&&!fMk.size;bf.textContent='Ícone '+(fAberto?'▴':'▾')+(fMk.size?' · '+fMk.size:'');bf.classList.toggle('fon',fMk.size>0);bf.onclick=()=>{fAberto=!fAberto;lista()};$('#fMks').classList.toggle('fechado',!fAberto)}
  if($('#fMks')){$('#fMks').innerHTML=disp.length?disp.map(k=>`<button type="button" class="mkf${fMk.has(k)?' on':''}" data-fmk="${k}" title="Filtrar: ${esc(MARCAS[k].nome)}" aria-label="${esc(MARCAS[k].nome)}" aria-pressed="${fMk.has(k)}">${MARCAS[k].svg}</button>`).join('')+(fMk.size?'<button type="button" class="mkf lim" id="fMkLimpa" title="Limpar filtro">×</button>':''):'';
    $('#fMks').querySelectorAll('[data-fmk]').forEach(b=>b.onclick=()=>{const k=b.dataset.fmk,tinha=fMk.has(k);fMk.clear();if(!tinha)fMk.add(k);sel=null;lista();painel()});if($('#fMkLimpa'))$('#fMkLimpa').onclick=()=>{fMk.clear();sel=null;lista();painel()}}
  {const bs=$('#bFiltroS');if(bs){bs.hidden=!Object.keys(svCnt).length&&!fSrv.size;bs.textContent='Serviço '+(fSrvAberto?'▴':'▾')+(fSrv.size?' · '+fSrv.size:'');bs.classList.toggle('fon',fSrv.size>0);bs.onclick=()=>{fSrvAberto=!fSrvAberto;lista()};
    $('#fSrv').classList.toggle('fechado',!fSrvAberto||bs.hidden);
    $('#fSrv').innerHTML=MATERIAS.map(([m,n])=>{const ks=Object.keys(svCnt).filter(k=>k.startsWith(m+'::'));return ks.length?`<div class="gs">${abaM==='todas'?`<b>${esc(n)}</b>`:''}<div class="cw">${ks.map(k=>`<button type="button" class="chipf${fSrv.has(k)?' on':''}" data-fsv="${esc(k)}" aria-pressed="${fSrv.has(k)}">${esc(k.slice(m.length+2))} (${svCnt[k]})</button>`).join('')}</div></div>`:''}).join('')||'<div class="vazio">Nenhum serviço cadastrado nesta pasta.</div>';
    $('#fSrv').querySelectorAll('[data-fsv]').forEach(b=>b.onclick=()=>{const k=b.dataset.fsv;fSrv.has(k)?fSrv.delete(k):fSrv.add(k);sel=null;lista();painel()});
    const fr=$('#fpRow');if(fr)fr.style.display=($('#bFiltro').hidden&&bs.hidden)?'none':'flex'}}
  {const ab=$('#abasM');if(ab){const sl=ab.scrollLeft;const comCli=MATERIAS.filter(([m])=>cntM(m));ab.style.display=comCli.length?'flex':'none';$('#lista').classList.toggle('listam',comCli.length>0);ab.innerHTML=comCli.length?[['todas','Todos'],...comCli].map(([m,n])=>{const q=m==='todas'?base.length:cntM(m);return `<button type="button" class="tabm${abaM===m?' on':''}" data-mt="${m}" role="tab" aria-selected="${abaM===m}">${esc(n)}<i>${q}</i></button>`}).join(''):'';ab.scrollLeft=sl;
    if(centraAba){centraAba=false;const on=ab.querySelector('.on');if(on)ab.scrollLeft=on.offsetLeft-(ab.clientWidth-on.offsetWidth)/2}
    ab.querySelectorAll('[data-mt]').forEach(b=>b.onclick=()=>{abaM=b.dataset.mt;if(abaM!=='todas')matSel=abaM;fSrv.clear();sel=null;centraAba=true;lista();painel()})}}
  const passaSrv=c=>!fSrv.size||(c.beneficios||[]).some(x=>{const m=matDe(c,x);return (abaM==='todas'||m===abaM)&&fSrv.has(m+'::'+x)});
  const f=baseM.filter(c=>[...fMk].every(k=>mkDe(c).includes(k))).filter(passaSrv).filter(c=>!t||(c.nome||'').toLowerCase().includes(t)||((c.rep&&c.rep.nome)||'').toLowerCase().includes(t)||(d&&(String(c.cpf||'')+String((c.rep&&c.rep.cpf)||'')).replace(/\D/g,'').includes(d)));
  const itemH=c=>`<div class="itemw"><button class="item ${c.id===sel?'on':''}${zapDe(c)||mkDe(c).length?' cz':''}" style="--pl:${(zapDe(c)?30.3:0)+mkDe(c).length*30.3+(zapDe(c)||mkDe(c).length?1:0)}px" data-id="${c.id}"><b>${pn(c.nome)}</b>${atualDe(c)?`<span style="display:block;color:var(--ouro2)">● ${esc(atualDe(c).e)}</span>`:''}${abaM!=='todas'?`<span style="display:block;color:var(--mut);font-size:12px">${esc((c.beneficios||[]).filter(x=>matDe(c,x)===abaM).join(' · '))}</span>`:''}</button>${zapDe(c)||mkDe(c).length?`<div class="mk">${zapDe(c)?`<a class="zap" href="https://wa.me/${zapDe(c)}" target="_blank" rel="noopener" title="Falar com ${c.repr?'o(a) representante':'este cliente'} no WhatsApp" aria-label="WhatsApp">${ZAP_SVG}</a>`:''}${mkDe(c).map(k=>`<span class="mki" title="${esc(mkTit(c,k))}">${MARCAS[k].svg}</span>`).join('')}</div>`:''}</div>`;
  $('#lista').innerHTML=(f.length?agrupa(f,itemH):`<div class="vazio">${base.length?(abaM!=='todas'&&!baseM.length?'Nenhum cliente nesta matéria ainda.':'Nenhum cliente encontrado.'):'Nenhum cliente ainda.<br>Eles entram aqui quando você gerar um contrato e escolher “Salvar cliente”, ou pelo botão “+ Novo”.'}</div>`)+(nExcl||verExcl?`<div style="margin-top:8px;font-size:12px"><a href="#" id="lnkExcl" style="color:var(--ouro2)">${verExcl?'← Voltar à lista':'Ver excluídos ('+nExcl+')'}</a></div>`:'');
  if($('#lnkExcl'))$('#lnkExcl').onclick=e=>{e.preventDefault();verExcl=!verExcl;sel=null;lista();painel()};
  $('#lista').querySelectorAll('.item').forEach(b=>b.onclick=()=>{if(mod&&b.dataset.id!==sel&&!confirm('Há alterações não salvas neste cliente. Descartar e trocar?'))return;sel=b.dataset.id;mostraSenha=false;novoSel();lista();painel()});
  calendario();
}

/* ---------- calendário de datas prováveis de parto (DPP) + avisos ---------- */
let calMes=(()=>{const d=new Date();return new Date(d.getFullYear(),d.getMonth(),1)})(),calDia=null;
const isoD=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const dppLista=()=>clientes.filter(c=>!c.excluido&&/^\d{4}-\d{2}-\d{2}$/.test(c.dpp||''));
const diasAte=iso=>{const[a,m,d]=iso.split('-').map(Number),t=new Date();return Math.round((new Date(a,m-1,d)-new Date(t.getFullYear(),t.getMonth(),t.getDate()))/864e5)};
/* pagamento com data à frente ainda não caiu: não conta como pago até o dia chegar */
const caiu=x=>!x.d||x.d<=isoD(new Date()),pagosDe=H=>((H||{}).pagamentos||[]).filter(caiu);
const brDia=iso=>iso.split('-').reverse().join('/');
const somaDias=(iso,k)=>{const[a,m,d]=iso.split('-').map(Number);return isoD(new Date(a,m-1,d+k))};
/* lembrete: 30 dias antes do parto, conferir a qualidade de segurada e decidir se pede o salário-maternidade (permitido a partir de 28 dias antes) */
function lembretes30(){return dppLista().map(c=>({c,n:diasAte(c.dpp)})).filter(x=>x.n>=0&&x.n<=30).sort((a,b)=>a.n-b.n)}
function avisosDpp(){return dppLista().map(c=>({c,n:diasAte(c.dpp)})).filter(x=>x.n<=14&&x.n>=-30&&!(x.n<0&&x.c.dppVisto===x.c.dpp)).sort((a,b)=>a.n-b.n)}
/* lembretes agendados por cliente (perícia, visita…): c.lembretes=[{id,t,d,ok}] */
const lembAtivos=()=>{const o=[];clientes.filter(c=>!c.excluido).forEach(c=>(c.lembretes||[]).forEach(l=>{if(/^\d{4}-\d{2}-\d{2}$/.test(l.d||''))o.push({c,l})}));return o};
const lembAvisos=()=>lembAtivos().filter(x=>!x.l.ok).map(x=>({...x,n:diasAte(x.l.d)})).filter(x=>x.n<=3&&x.n>=-7).sort((a,b)=>a.n-b.n);
/* "Já aconteceu?": no dia seguinte, os itens da agenda que são EVENTOS com o cliente (perícia, audiência, reunião…) perguntam se foram feitos, com botão "Sim, foi feita" e o ícone do WhatsApp com a pergunta já escrita. Tarefas do escritório (cobrar documento, protocolar…) seguem com o "feito" de sempre. */
const EVT=/^\s*(per[ií]cia|avalia[çc][ãa]o|audi[êe]ncia|reuni[ãa]o|consulta|visita|vistoria|atendimento|entrevista|exame)/i;
const ehEvento=l=>EVT.test(l.t||'');
const agendaPassada=()=>lembAvisos().filter(x=>x.n<0&&ehEvento(x.l));
const primeiroNome=c=>String((c.repr&&c.rep?c.rep.nome:c.nome)||'').trim().split(/\s+/)[0]||'';
const zapAgenda=(c,l)=>{const num=zapDe(c);if(!num)return '';const N=window.NUCLEO,tpl=(N&&N.C&&N.C.modelos&&N.C.modelos.agenda)||(N&&N.MODELOS_PADRAO&&N.MODELOS_PADRAO.agenda)||'Olá, {{cliente}}! Sobre "{{evento}}" (dia {{data}}): já aconteceu? Como foi?',v={cliente:primeiroNome(c),evento:l.t,data:brDia(l.d)};
  const msg=N&&N.preenche?N.preenche(tpl,v):tpl.replace(/\{\{\s*(\w+)\s*\}\}/g,(_,k)=>v[k]||'');return 'https://wa.me/'+num+'?text='+encodeURIComponent(msg)};
const zapBtnAg=(c,l,px)=>{const u=zapAgenda(c,l);return u?`<a class="zap" href="${esc(u)}" target="_blank" rel="noopener" title="Perguntar ao cliente pelo WhatsApp" aria-label="Perguntar ao cliente pelo WhatsApp" style="width:${px}px;height:${px}px">${ZAP_SVG}</a>`:''};
const avSync=()=>{try{window.dispatchEvent(new Event('av:sync'))}catch(e){}};
const achaLemb=id=>{for(const c of clientes){const l=(c.lembretes||[]).find(z=>z.id===id);if(l)return{c,l}}return null};
const estLemb=l=>l.ok?'sim':l.nao?'nao':'';
/* resposta do lembrete: 'sim' (feito) · 'nao' (ainda não) · '' (volta a perguntar) */
async function lembResp(id,est){const x=achaLemb(id);if(!x)return null;const c=clientes.find(z=>z.id===x.c.id),l=c&&(c.lembretes||[]).find(z=>z.id===id);if(!l)return null;
  if(est==='sim'){l.ok=true;l.feitoEm=Date.now();delete l.nao}else if(est==='nao'){l.ok=false;delete l.feitoEm;l.nao=Date.now()}else{l.ok=false;delete l.feitoEm;delete l.nao}
  await COFRE.salvar(c,{semHistorico:true});clientes=await lerCli();try{calendario()}catch(e){}avSync();return c}
const agendaFeita=id=>lembResp(id,'sim');
async function dppResp(id,est){const c=clientes.find(x=>x.id===id);if(!c)return null;
  if(est==='sim'){c.dppVisto=c.dpp;c.dppVistoEm=Date.now();delete c.dppNao}else if(est==='nao'){delete c.dppVisto;delete c.dppVistoEm;c.dppNao=c.dpp}else{delete c.dppVisto;delete c.dppVistoEm;delete c.dppNao}
  await COFRE.salvar(c,{semHistorico:true});clientes=await lerCli();try{calendario()}catch(e){}avSync();return c}
/* controle (Sim) (Não): depois de responder vira um botão colorido (verde = feito); clicar nele desfaz e volta a perguntar */
const RSP_F="-apple-system,BlinkMacSystemFont,'SF Pro Text','Helvetica Neue',Arial,sans-serif";
const RSP_B="display:inline-flex;align-items:center;gap:6px;border:0;border-radius:14px;font:600 13px "+RSP_F+";padding:7px 12px;cursor:pointer;";
function ctlInner(k,id,est){const b=(a,t,st,tt)=>`<button type="button" class="nolock" data-rsp="${a}" data-rk="${k}" data-rid="${id}"${tt?` title="${tt}"`:''} style="${RSP_B}${st}">${t}</button>`,cz='background:rgba(120,120,128,.18);color:inherit;padding:7px 18px';
  if(est==='sim')return b('undo','✔ Sim','background:rgba(31,138,59,.16);color:#1f8a3b;padding:7px 18px','Clique para desfazer');
  if(est==='nao')return b('undo','✖ Não','background:rgba(190,60,40,.14);color:#b3261e;padding:7px 18px','Clique para desfazer');
  return b('sim','Sim',cz)+b('nao','Não',cz)}
const ctlResp=(k,id,est,rl,re)=>`<span data-rbox="${k}:${id}" data-rl="${rl}"${re?' data-rre="1"':''} style="display:inline-flex;gap:8px;align-items:center;flex-wrap:wrap">${ctlInner(k,id,est,rl)}</span>`;
function ligaResp(root,depois,antes){root.querySelectorAll('[data-rsp]').forEach(b=>b.onclick=async ev=>{ev.preventDefault();const a=b.dataset.rsp,est=a==='undo'?'':a,k=b.dataset.rk,id=b.dataset.rid,box=b.closest('[data-rbox]');b.disabled=true;
  try{if(antes)antes()}catch(e){}
  const c=k==='dpp'?await dppResp(id,est):await lembResp(id,est);if(!c){b.disabled=false;return}
  if(box){box.innerHTML=ctlInner(k,id,est);const nb=box.querySelector('button[data-rsp=undo]');if(nb)nb.classList.add('rspa');ligaResp(box,depois,antes)}
  if(depois)depois(c,est,box)})}
/* anotações da linha do tempo com data futura = agendamentos (n.ag marca as que já nasceram agendadas, para continuarem aparecendo no próprio dia) */
const notasAg=hj=>{const o=[];clientes.filter(c=>!c.excluido).forEach(c=>(c.tlNotas||[]).forEach(n=>{if(/^\d{4}-\d{2}-\d{2}$/.test(n.d||'')&&(n.d>hj||n.ag))o.push({c,n})}));return o};
const FINAIS=['Arquivado','Deferido','Indeferido','Benefício implantado'];
/* nome mostrado ao lado do processo: o cliente vinculado ou, se não houver, a 1ª parte da publicação */
function procCli(cnj,b){const N=window.NUCLEO,p=N&&N.D.procs[cnj],c=p&&p.clienteId?clientes.find(x=>x.id===p.clienteId):null;if(c)return c.nome||'(sem nome)';const d=(b&&b.dest&&b.dest[0])||(p&&p.partes&&p.partes[0]);return d?String(d.nome||''):''}
/* publicações do DJEN ainda não revisadas (status "pendente") com prazo SUGERIDO. Nada disso está lançado: só aparece no Painel como aviso. */
function procSug(){
  const N=window.NUCLEO,r={sug:[],venc:[],semPrazo:0,novas:0};if(!N||!N.D)return r;const hj=isoD(new Date());
  Object.values(N.D.pubs).forEach(b=>{
    if(b.status!=='pendente')return;r.novas++;
    let L;try{L=N.leitura(b)}catch(e){return}if(!L.dias)return;
    if(!L.firme){r.semPrazo++;return}
    const f=L.fatal;
    (f<hj?r.venc:r.sug).push({k:'sug',d:f,t:'Prazo sugerido: '+L.acao,cnj:b.cnj,cli:procCli(b.cnj,b),sit:'sug',pubId:b.id})});
  r.sug.sort((a,b)=>a.d.localeCompare(b.d));return r}
/* prazos e audiências do módulo Processos (NUCLEO) para o Painel e o calendário; op.sug inclui os prazos sugeridos pelo DJEN */
function procAgenda(op){
  op=op||{};const N=window.NUCLEO;if(!N)return[];const hj=isoD(new Date()),o=[];
  N.D.prazos.filter(p=>(p.status==='a aprovar'||p.status==='aprovado')&&!(N.vez&&N.vez(p))).forEach(p=>o.push({k:'prazo',d:p.fatal,t:'Prazo: '+p.ato,cnj:p.cnj,cli:procCli(p.cnj,N.D.pubs[p.pubId]),sit:N.situacao(p),apr:p.status==='aprovado'}));
  Object.values(N.D.pubs).forEach(b=>{const a=b.sug&&b.sug.audiencia;if(a&&a.data&&a.data>=hj&&b.status!=='descartada')o.push({k:'aud',d:a.data,h:a.hora||'',t:'Audiência',cnj:b.cnj,cli:procCli(b.cnj,b),sit:'aud'})});
  (N.D.compromissos||[]).forEach(c=>{if(c.d&&!c.feito)o.push({k:'aud',d:c.d,h:c.h||'',t:c.t||'Compromisso',cnj:c.cnj||'',cli:procCli(c.cnj),sit:'aud'})});
  if(op.sug)procSug().sug.forEach(x=>o.push(x));
  return o.sort((a,b)=>a.d.localeCompare(b.d)||(a.h||'').localeCompare(b.h||''))}
/* processos assumidos sem publicação no DJEN há mais de 30 dias, sem prazo aberto nem audiência marcada */
function procParados(){
  const N=window.NUCLEO;if(!N||!N.D)return[];
  const ab=new Set(N.D.prazos.filter(p=>p.status==='a aprovar'||p.status==='aprovado').map(p=>p.cnj)),au=new Set(procAgenda().filter(x=>x.k==='aud'&&x.cnj).map(x=>x.cnj));
  return Object.values(N.D.procs).filter(p=>p.status==='assumido'&&p.ultimaPub&&!ab.has(p.cnj)&&!au.has(p.cnj)).map(p=>({p,d:-diasAte(String(p.ultimaPub).slice(0,10))})).filter(x=>x.d>30).sort((a,b)=>b.d-a.d)}
/* inadimplentes = parcela com data vencida há mais de 30 dias. Combinado sem data é previsão: ninguém deve o que não tem vencimento */
function inadimplentes(V){
  const venc=c=>parcelasDe(c).filter(x=>x.d&&x.falta>0&&-diasAte(x.d)>30).reduce((a,x)=>a+x.falta,0),ina=V.filter(c=>venc(c)>0.004);
  return{ina,tot:ina.reduce((a,c)=>a+venc(c),0)}}
const procTxt=x=>esc(x.t)+(x.cnj?' — '+esc(x.cnj):'')+(x.cli?' · '+esc(x.cli):'');
/* Resumo do topo do Painel: lista só o que importa, do mais urgente ao menos, com nome e data (sem zeros); cada item é clicável.
   Publicações do DJEN, prazos (3 dias) e honorários só entram se o widget correspondente NÃO estiver no painel; prazo vencido/hoje/amanhã e compromissos de hoje ficam sempre. */
let AVS=null;
const plu=(n,a,b)=>n+' '+(n===1?a:b);
const dRel=n=>n<0?'atrasado':n===0?'hoje':n===1?'amanhã':'em '+n+' dias';
function avisoHoje(){const x=AVS,el=$('#hAvTxt');if(!x||!el)return;
  const vis=id=>{const w=document.querySelector('.w[data-w="'+id+'"]');return !!(w&&w.closest('#colK,#colL,#colR'))};
  const it=[],nb=t=>`<b>${esc(t)}</b>`,ato=t=>String(t||'').replace(/^Prazo:\s*/,'');
  /* 1. prazos judiciais */
  const venc=x.pz.filter(p=>p.d<x.hj),hoje=x.pz.filter(p=>p.d===x.hj),am=x.pz.filter(p=>p.d===somaDias(x.hj,1)),perto=x.pz.filter(p=>p.d>somaDias(x.hj,1));
  const urg=venc.length+hoje.length+am.length;
  if(urg||(perto.length&&!(vis('k-prazos')||vis('k-urg')))){
    /* "1 prazo vencido (Apelação — Fulano), 1 vence amanhã": só o primeiro grupo leva a palavra "prazo(s)" e, se for um só, o nome */
    const gr=[[venc,'vencido','vencidos'],[hoje,'vence hoje','vencem hoje'],[am,'vence amanhã','vencem amanhã'],[perto,'em até 3 dias','em até 3 dias']].filter(g=>g[0].length);
    const e0=gr[0][0][0],det=gr[0][0].length===1?` (${esc(ato(e0.t))}${e0.cli?' — '+nb(e0.cli):''})`:'';
    const R=t=>`<b style="color:var(--red)">${t}</b>`;
    const h=gr.map((g,i)=>{const n=g[0].length;return R(n+' '+(i===0?(n===1?'prazo ':'prazos '):'')+(n===1?g[1]:g[2]))+(i===0?det:'')}).join(', ');
    it.push({s:urg?3:2,go:'proc',h})}
  /* 2. compromissos de hoje (com horário e cliente) */
  if(x.hj_.length){const L=x.hj_.slice(0,3).map(p=>`${esc(p.t)}${p.h?' às '+esc(p.h):''}${p.q?' — '+nb(p.q):''}`),mais=x.hj_.length-3;
    it.push({s:2,go:'agenda',h:`<b>Hoje:</b> ${L.join('; ')}${mais>0?` (+${mais})`:''}`})}
  /* 3. "Já aconteceu?" sem resposta */
  if(x.resp)it.push({s:2,go:'avisos',h:`<b>${plu(x.resp,'compromisso passado aguarda','compromissos passados aguardam')} resposta</b> (Já aconteceu?)`});
  /* 4. publicações do DJEN */
  if(x.novas&&!vis('k-intim'))it.push({s:1,go:'proc',h:`<b>${plu(x.novas,'publicação do DJEN','publicações do DJEN')}</b> para revisar`});
  /* 5. honorários */
  if(x.ina.n&&!vis('k-inad'))it.push({s:1,go:'fin',h:`<b>${brl(x.ina.tot)}</b> em atraso (${plu(x.ina.n,'cliente sem pagar','clientes sem pagar')} há mais de 30 dias)`});
  else if(!x.ina.n&&x.aberto>0&&!vis('resumo'))it.push({s:0,go:'fin',h:`<b>${brl(x.aberto)}</b> a receber, nada em atraso`});
  /* 6. casos parados */
  if(x.par)it.push({s:1,go:'parados',h:`<b>${plu(x.par,'caso parado','casos parados')}</b> há mais de 30 dias`+(x.parNome?` (o mais antigo: ${nb(x.parNome)}, ${x.parD} dias)`:'')});
  /* 7. próximo compromisso, quando hoje está livre */
  if(!x.hj_.length&&!urg&&x.nx){const n=diasAte(x.nx.d),dt=new Date(x.nx.d+'T12:00:00').toLocaleDateString('pt-BR',{weekday:'long'});
    it.push({s:0,go:'',h:`Próximo: <b>${esc(x.nx.t)}</b>${x.nx.q?' — '+nb(x.nx.q):''}, ${n===1?'amanhã':dt+' ('+brDia(x.nx.d).slice(0,5)+')'}${x.nx.h?' às '+esc(x.nx.h):''}`})}
  const ordem=it.map((e,i)=>[e,i]).sort((a,b)=>b[0].s-a[0].s||a[1]-b[1]).map(a=>a[0]);
  const forte=ordem.some(e=>e.s>=3),ico=new Date().getHours()>=18||new Date().getHours()<5?'🌙':'☀';
  const alvo=g=>g==='agenda'?!!$('#hAgenda'):g==='parados'?!!$('#hParados'):g==='avisos'||g==='proc'||g==='fin'?!!window.SHELLAPI:false;
  const lk=e=>e.go&&alvo(e.go)?`<a class="avc" data-go="${e.go}" tabindex="0" role="link" style="cursor:pointer;text-decoration:underline dotted;text-underline-offset:3px">${e.h}</a>`:e.h;
  el.innerHTML=`${ico} ${x.sd}, André. `+(ordem.length?(forte?'<b style="color:var(--red)">Atenção:</b> ':'')+ordem.map(lk).join(' · '):'Sem pendências para hoje ✔')+(ordem.length?'.':'');
  el.querySelectorAll('[data-go]').forEach(a=>{const go=()=>{const g=a.dataset.go;
    if(g==='avisos')popupDpp(true);else if(g==='agenda'||g==='parados'){const t=$(g==='agenda'?'#hAgenda':'#hParados');if(t)t.scrollIntoView({behavior:'smooth',block:'center'})}else if(window.SHELLAPI)SHELLAPI.ir(g)};
    a.onclick=go;a.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}}})}

/* widgets KPI do Painel: intimações não lidas, prazos pendentes e próximas audiências (mesmas fontes das listas) */
function kpisRender(){
  if(!document.getElementById('kIntN'))return;
  const N=window.NUCLEO,hj=isoD(new Date()),set=(id,t,red)=>{const e=document.getElementById(id);if(!e)return;e.textContent=t;e.classList.toggle('red',!!red)};
  const pl=(n,a,b)=>n+' '+(n===1?a:b);
  /* intimações não lidas = publicações do DJEN que ainda não foram revisadas (status "pendente") */
  const pend=(N&&N.D)?Object.values(N.D.pubs).filter(b=>b.status==='pendente'):[];
  const hoje=pend.filter(b=>String(b.disp||'').slice(0,10)===hj).length;
  set('kIntN',pend.length);set('kIntL','Pendentes');
  set('kIntS',!pend.length?'tudo em dia':hoje?(hoje===1?'1 chegou hoje':hoje+' chegaram hoje'):'nenhuma chegou hoje');
  /* prazos pendentes = lançados (a aprovar / aprovado) + sugeridos pelo DJEN ainda não lançados; vencidos = data fatal já passou */
  const PA=procAgenda().filter(x=>x.k==='prazo'),PS=procSug(),tot=PA.length+PS.sug.length+PS.venc.length,ven=PA.filter(x=>x.d<hj).length+PS.venc.length;
  set('kPrzN',tot);set('kPrzL','Pendentes');
  set('kPrzS',ven?pl(ven,'vencido','vencidos'):(tot?'nenhum vencido':'tudo em dia'),ven>0);
  /* próximas audiências = agendadas (hoje em diante); vencidas = já passaram e ficaram sem baixa */
  const lemb=lembAtivos().filter(x=>!x.l.ok&&/audi[eê]ncia/i.test(x.l.t||'')).map(x=>({d:x.l.d,h:''})),
        AU=[...procAgenda().filter(x=>x.k==='aud').map(x=>({d:x.d,h:x.h||''})),...lemb],
        fut=AU.filter(x=>x.d>=hj).sort((a,b)=>a.d.localeCompare(b.d)||a.h.localeCompare(b.h)),venA=AU.filter(x=>x.d<hj).length;
  set('kAudN',fut.length);set('kAudL','Agendadas');
  const prox=fut[0],pd=prox?diasAte(prox.d):0;
  set('kAudS',venA?pl(venA,'vencida','vencidas'):prox?('próxima '+(pd===0?'hoje':pd===1?'amanhã':'em '+pd+' dias')+(prox.h?' às '+prox.h:'')):'nenhuma agendada',venA>0);
  /* widgets extras (ficam fora do Painel até você adicionar em 🔓): casos, inadimplentes, prazos urgentes e clientes */
  try{
    const C=window.CASOS,pr=C&&C.pronto,V=visiveis(),brl2=v=>'R$ '+Number(v||0).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
    if(pr){const at=C.ativos(),atr=C.atrasados().length,enc=C.enc(),tx=C.taxaExito();
      set('kCasN',at.length);set('kCasL','Em andamento');set('kCasS',atr?pl(atr,'em atraso','em atraso'):(at.length?'nenhum em atraso':'tudo em dia'),atr>0);
      set('kEncN',enc.length);set('kEncL','Encerrados');set('kEncS',tx==null?'nenhum encerrado ainda':tx+'% com êxito ou acordo');
      const pp=C.prosp();set('kProN',pp.length);set('kProL','Prospecção');set('kProS',pp.length?'ainda sem contrato':'nenhum em prospecção')}
    else{['kCasN','kEncN','kProN'].forEach(i=>set(i,'–'))}
    /* inadimplentes = parcela com data vencida há mais de 30 dias */
    const {ina,tot}=inadimplentes(V);
    set('kInaN',ina.length);set('kInaL','Honorários em aberto');set('kInaS',ina.length?brl2(tot)+' a receber':'nenhum atrasado',ina.length>0);
    /* prazos urgentes = data fatal em até 2 dias (inclui vencidos) */
    const lim=somaDias(hj,2),PU=procAgenda().filter(x=>x.k==='prazo'&&x.d<=lim),ap=(N&&N.D&&N.D.prazos||[]).filter(p=>p.status==='a aprovar'&&!(N.vez&&N.vez(p))).length;
    set('kUrgN',PU.length);set('kUrgL','Fatal em até 2 dias');set('kUrgS',ap?pl(ap,'aguardando aprovação','aguardando aprovação'):(PU.length?'todos aprovados':'nenhum urgente'),PU.some(x=>x.d<hj));
    /* clientes */
    const ativC=V.filter(c=>{const a=atualDe(c);return !a||!FINAIS.includes(a.e)}),aguard=ativC.filter(c=>{const a=atualDe(c);return a&&a.e==='Aguardando docs do cliente'}),mes=hj.slice(0,7),ant=addMes(mes,-1);
    const comCaso=pr?new Set(C.ativos().map(c=>c.cid).filter(Boolean)).size:0;
    set('kCliN',V.length);set('kCliL','Cadastrados');set('kCliS',pr?(comCaso?pl(comCaso,'com caso em andamento','com caso em andamento'):'nenhum com caso em andamento'):'');
    set('kAtvN',ativC.length);set('kAtvL','Em andamento');set('kAtvS',aguard.length?pl(aguard.length,'aguardando documentos','aguardando documentos'):'nenhum aguardando docs');
    const nm=V.filter(c=>c.criado&&isoDe(c.criado).slice(0,7)===mes).length,na=V.filter(c=>c.criado&&isoDe(c.criado).slice(0,7)===ant).length;
    set('kNovN',nm);set('kNovL','Cadastros neste mês');set('kNovS',na?pl(na,'no mês passado','no mês passado'):'nenhum no mês passado')
  }catch(e){console.warn('widgets extras',e)}
}
async function homeRender(){
  if(!$('#hKpis'))return;
  const V=visiveis(),hj=isoD(new Date()),mes=hj.slice(0,7),nm=c=>esc(c.nome||'(sem nome)');
  const at=c=>{const a=atualDe(c);return !a||!FINAIS.includes(a.e)};
  const ativos=V.filter(at),aguard=V.filter(c=>{const a=atualDe(c);return a&&a.e==='Aguardando docs do cliente'});
  let rec=0,aberto=0,prevT=0;V.forEach(c=>{const P=pagosDe(c.honorarios);P.forEach(x=>{if((x.d||'').startsWith(mes))rec+=Number(x.v)||0});const q=aReceber(c);aberto+=q.conf;prevT+=q.prev});
  try{(await COFRE.avulsos()).forEach(x=>{if((x.d||'').startsWith(mes))rec+=Number(x.v)||0})}catch(e){}
  $('#hKpis').innerHTML=`<div class="card kpi"><b>${ativos.length}</b><span>casos ativos</span></div><div class="card kpi warn"><b>${aguard.length}</b><span>aguardando documentos</span></div><div class="card kpi ok"><b>${brl(rec)}</b><span>recebido neste mês</span></div><div class="card kpi red" id="kAberto" style="cursor:pointer" title="Clique para ver por cliente e a projeção por mês"><b>${brl(aberto)}</b><span>a receber, o mais próximo${prevT>0.004?` · previsão: ${brl(prevT)}`:''} ›</span></div>`;
  $('#kAberto').onclick=()=>abreReceber(V);
  const ag=[];dppLista().filter(c=>c.dpp===hj).forEach(c=>ag.push({c,t:'Parto previsto hoje',cor:'d-r'}));lembAtivos().filter(x=>!x.l.ok&&x.l.d===hj).forEach(x=>ag.push({c:x.c,t:x.l.t,cor:'d-w'}));
  lembAtivos().filter(x=>!x.l.ok&&x.l.d&&x.l.d<hj).forEach(x=>ag.push({c:x.c,t:x.l.t+' (atrasado)',cor:'d-r'}));
  notasAg(hj).filter(x=>x.n.d===hj).forEach(x=>ag.push({c:x.c,t:'📝 '+x.n.t,cor:'d-w'}));
  const lim7=somaDias(hj,7),prox=[...lembAtivos().filter(x=>!x.l.ok&&x.l.d>hj&&x.l.d<=lim7).map(x=>({d:x.l.d,c:x.c,t:x.l.t})),...notasAg(hj).filter(x=>x.n.d>hj&&x.n.d<=lim7).map(x=>({d:x.n.d,c:x.c,t:'📝 '+x.n.t}))].sort((a,b)=>a.d.localeCompare(b.d));
  const PS=procSug();
  PS.sug.filter(x=>x.d===hj).forEach(x=>ag.push({c:null,t:procTxt(x)+' (vence HOJE)',cor:'d-r',raw:1}));
  procAgenda().filter(x=>x.d===hj||(x.k==='prazo'&&x.d<hj)).forEach(x=>ag.push({c:null,t:procTxt(x)+(x.d<hj?' (VENCIDO)':''),cor:x.d<hj||x.sit==='hoje'?'d-r':'d-w',raw:1}));
  if(PS.novas)ag.push({c:null,t:'📥 '+PS.novas+' publicação(ões) do DJEN para revisar',cor:'d-w',raw:1});
  const lk=c=>`<a data-hc="${c.id}" style="text-decoration:underline">${nm(c)}</a>`;
  $('#hHoje').textContent=brDia(hj).slice(0,5);
  const hrAg=x=>`<div class="hrow"><span class="dot ${x.cor}"></span><div class="t"><b>${x.raw?x.t:esc(x.t)}</b><small>${x.c?lk(x.c):'<a data-hproc="1" style="text-decoration:underline;cursor:pointer">ver em Processos</a>'}</small></div></div>`;
  $('#hAgenda').innerHTML=(ag.length?ag.map(hrAg).join(''):'<div class="vazio" style="padding:10px">Nada agendado para hoje.</div>')+(prox.length?'<div class="vazio" style="padding:8px 10px 2px;text-align:left"><b>Próximos 7 dias</b> <span style="font-weight:400">(o que você agendou na pasta do cliente)</span></div>'+prox.slice(0,10).map(x=>{const n=diasAte(x.d);return `<div class="hrow"><span class="dot ${n<=1?'d-r':'d-w'}"></span><div class="t"><b>${esc(x.t)}</b><small>${lk(x.c)} · ${brDia(x.d)} · ${n===1?'amanhã':'em '+n+' dias'}</small></div></div>`}).join('')+(prox.length>10?`<div class="vazio" style="padding:6px">+ ${prox.length-10} agendamento(s)</div>`:''):'');
  const pr=dppLista().map(c=>({c,n:diasAte(c.dpp)})).filter(x=>(x.n>=0&&x.n<=30)||(x.n<0&&x.n>=-30&&x.c.dppVisto!==x.c.dpp)).sort((a,b)=>a.n-b.n);
  $('#hPartos').innerHTML=pr.length?pr.map(x=>`<div class="hrow"><span class="dot ${x.n<=7?'d-r':'d-w'}"></span><div class="t"><b>${lk(x.c)}</b><small>${x.n===0?'parto previsto HOJE':x.n>0?'parto em '+x.n+' dia(s) · '+brDia(x.c.dpp):'parto previsto há '+(-x.n)+' dia(s)'}${x.n>=0&&x.n<=30?' · pedido liberado desde '+brDia(somaDias(x.c.dpp,-28)):''}</small></div></div>`).join(''):'<div class="vazio" style="padding:10px">Nenhum parto previsto nos próximos 30 dias.</div>';
  const pa=V.filter(at).map(c=>{const a=atualDe(c);return a?{c,a,d:Math.floor((Date.now()-a.t)/864e5)}:null}).filter(x=>x&&x.d>30).sort((a,b)=>b.d-a.d);
  const PP2=procParados();
  const hPa=pa.slice(0,12).map(x=>`<div class="hrow"><span class="dot ${x.d>60?'d-r':'d-w'}"></span><div class="t"><b>${lk(x.c)}</b><small>${esc(x.a.e)} · há ${x.d} dias</small></div>${zapDe(x.c)?`<a class="zap" href="https://wa.me/${zapDe(x.c)}" target="_blank" rel="noopener" title="WhatsApp" style="width:26px;height:26px">${ZAP_SVG}</a>`:''}</div>`).join('')+(pa.length>12?`<div class="vazio" style="padding:6px">+ ${pa.length-12} outros</div>`:'');
  const hPr=PP2.slice(0,8).map(x=>`<div class="hrow" data-hproc="1" style="cursor:pointer" title="Abrir Processos"><span class="dot ${x.d>60?'d-r':'d-w'}"></span><div class="t"><b>⚖️ ${esc(x.p.cnj)}${procCli(x.p.cnj)?' · '+esc(procCli(x.p.cnj)):''}</b><small>sem publicação no DJEN há ${x.d} dias${x.p.fase?' · '+esc(x.p.fase):''}</small></div></div>`).join('')+(PP2.length>8?`<div class="vazio" style="padding:6px">+ ${PP2.length-8} processo(s)</div>`:'');
  $('#hParados').innerHTML=(pa.length||PP2.length)?hPa+hPr:'<div class="vazio" style="padding:10px">Nenhum caso parado.</div>';
  const h=new Date().getHours(),sd=h<12?'Bom dia':h<18?'Boa tarde':'Boa noite';
  /* dados do resumo do topo */
  const nome1=c=>c&&c.nome||'';
  const HJ=[...dppLista().filter(c=>c.dpp===hj).map(c=>({h:'',t:'Parto previsto',q:nome1(c)})),
    ...lembAtivos().filter(x=>!x.l.ok&&x.l.d===hj).map(x=>({h:'',t:x.l.t,q:nome1(x.c)})),
    ...notasAg(hj).filter(x=>x.n.d===hj).map(x=>({h:'',t:x.n.t,q:nome1(x.c)})),
    ...procAgenda().filter(x=>x.k==='aud'&&x.d===hj).map(x=>({h:x.h||'',t:x.t,q:x.cli||''}))].sort((a,b)=>(a.h||'99').localeCompare(b.h||'99'));
  const lim30=somaDias(hj,30),NXs=[...lembAtivos().filter(x=>!x.l.ok&&x.l.d>hj&&x.l.d<=lim30).map(x=>({d:x.l.d,h:'',t:x.l.t,q:nome1(x.c)})),
    ...procAgenda().filter(x=>x.d>hj&&x.d<=lim30).map(x=>({d:x.d,h:x.h||'',t:x.t,q:x.cli||''})),
    ...dppLista().filter(c=>c.dpp>hj&&c.dpp<=lim30).map(c=>({d:c.dpp,h:'',t:'Parto previsto',q:nome1(c)}))].sort((a,b)=>a.d.localeCompare(b.d)||(a.h||'').localeCompare(b.h||''));
  const resp=agendaPassada().filter(x=>!estLemb(x.l)).length+avisosDpp().filter(x=>x.n<0&&x.c.dppNao!==x.c.dpp).length;
  const pOld=[...pa.map(x=>({n:x.c.nome,d:x.d})),...PP2.map(x=>({n:procCli(x.p.cnj)||x.p.cnj,d:x.d}))].sort((a,b)=>b.d-a.d)[0];
  const INA=inadimplentes(V);
  AVS={sd,ag:ag.length,par:pa.length+PP2.length,parNome:pOld&&pOld.n,parD:pOld&&pOld.d,aberto,hj,novas:PS.novas,pz:procAgenda().filter(x=>x.k==='prazo'&&x.d<=somaDias(hj,3)),hj_:HJ,nx:NXs[0]||null,resp,ina:{n:INA.ina.length,tot:INA.tot}};avisoHoje();
  const aud=lembAtivos().filter(x=>!x.l.ok&&/audi[eê]ncia/i.test(x.l.t||'')).map(x=>({...x,n:diasAte(x.l.d)})).filter(x=>x.n>=0&&x.n<=60).sort((a,b)=>a.n-b.n);
  const AUD=[...aud.map(x=>({d:x.l.d,h:'',t:x.l.t,sub:lk(x.c)})),...procAgenda().filter(x=>x.k==='aud'&&x.d<=somaDias(hj,60)).map(x=>({d:x.d,h:x.h,t:x.t,sub:'⚖️ '+(x.cnj?esc(x.cnj):'')+(x.cli?(x.cnj?' · ':'')+esc(x.cli):''),proc:1}))].sort((a,b)=>a.d.localeCompare(b.d)||(a.h||'').localeCompare(b.h||''));
  if($('#hAudi'))$('#hAudi').innerHTML=AUD.length?AUD.map(x=>{const n=diasAte(x.d);return `<div class="hrow"${x.proc?' data-hproc="1" style="cursor:pointer" title="Abrir Processos"':''}><span class="dot ${n<=7?'d-r':'d-w'}"></span><div class="t"><b>${esc(x.t)}</b><small>${x.sub} · ${brDia(x.d)}${x.h?' '+esc(x.h):''} · ${n===0?'HOJE':'em '+n+' dia(s)'}</small></div></div>`}).join(''):'<div class="vazio" style="padding:10px">Nenhuma audiência prevista. (Elas entram sozinhas quando uma publicação do DJEN cita data de audiência, ou como lembrete com "audiência" no título.)</div>';
  const lb=lembAtivos().filter(x=>!x.l.ok).map(x=>({...x,n:diasAte(x.l.d)})).filter(x=>x.n>=0&&x.n<=30).sort((a,b)=>a.n-b.n);
  if($('#hLemb'))$('#hLemb').innerHTML=lb.length?lb.slice(0,15).map(x=>`<div class="hrow"><span class="dot ${x.n<=3?'d-r':'d-w'}"></span><div class="t"><b>${esc(x.l.t)}</b><small>${lk(x.c)} · ${brDia(x.l.d)} · ${x.n===0?'HOJE':'em '+x.n+' dia(s)'}</small></div></div>`).join(''):'<div class="vazio" style="padding:10px">Nenhum lembrete nos próximos 30 dias.</div>';
  const PA=procAgenda(),PV=PA.filter(x=>x.k==='prazo'&&x.d<hj),PP=PA.filter(x=>x.k==='prazo'&&x.d>=hj&&x.d<=somaDias(hj,30)),PG=PS.sug.filter(x=>x.d<=somaDias(hj,30));
  const nota=[PS.venc.length?`<div class="vazio" style="padding:6px 10px;color:var(--red)" data-hproc="1" title="Abrir Processos">⚠ ${PS.venc.length} publicação(ões) pendente(s) com prazo sugerido <b>já vencido</b> — conferir em Processos</div>`:'',PS.semPrazo?`<div class="vazio" style="padding:6px 10px">${PS.semPrazo} publicação(ões) sem prazo identificado (despachos, juntadas…)</div>`:''].join('');
  const linhaPz=x=>{const n=diasAte(x.d);return `<div class="hrow"${x.k==='sug'?' data-hproc="1" style="cursor:pointer" title="Revisar e lançar em Processos"':''}><span class="dot ${x.d<hj||n<=2?'d-r':'d-w'}"></span><div class="t"><b>${procTxt(x)}</b><small>${brDia(x.d)}${x.h?' '+x.h:''} · ${x.d<hj?'VENCIDO há '+(-n)+' dia(s)':n===0?'HOJE':'em '+n+' dia(s)'}${x.k==='prazo'&&!x.apr?' · a aprovar':''}${x.k==='sug'?' · sugerido pelo DJEN, ainda não lançado':''}</small></div></div>`};
  if($('#hPrazos'))$('#hPrazos').innerHTML=((PV.length||PP.length||PG.length)?[...PV,...PP,...PG].slice(0,15).map(linhaPz).join(''):(PS.novas&&!nota?'':'<div class="vazio" style="padding:10px">Nenhum prazo nos próximos 30 dias.'+(PS.novas?' Há '+PS.novas+' publicação(ões) do DJEN esperando revisão em Processos.':'')+'</div>'))+nota+((!PV.length&&!PP.length&&!PG.length&&!nota&&PS.novas)?'<div class="vazio" style="padding:10px">Há '+PS.novas+' publicação(ões) do DJEN esperando revisão em Processos.</div>':'');
  try{kpisRender()}catch(e){console.warn('kpis',e)}
  try{window.dispatchEvent(new Event('cli:mudou'))}catch(e){}
  document.querySelectorAll('[data-hproc],#hPrzTodos').forEach(a=>a.onclick=()=>{if(window.SHELLAPI)SHELLAPI.ir('proc')});
  document.querySelectorAll('[data-hc]').forEach(a=>a.onclick=()=>window.CLI.abre(a.dataset.hc));
}
function calendario(){
  const E=$('#cal');if(!E)return;
  const L=dppLista(),LM=lembAtivos().filter(x=>!x.l.ok),agd={};L.forEach(c=>(agd[c.dpp]=agd[c.dpp]||[]).push({c}));LM.forEach(x=>(agd[x.l.d]=agd[x.l.d]||[]).push(x));notasAg(isoD(new Date())).forEach(x=>(agd[x.n.d]=agd[x.n.d]||[]).push({c:x.c,l:{t:'📝 '+x.n.t}}));const PAg=procAgenda({sug:true});PAg.forEach(x=>(agd[x.d]=agd[x.d]||[]).push({c:null,pr:x}));const PAi=PAg.filter(x=>x.k!=='sug');
  const av=avisosDpp(),y=calMes.getFullYear(),m=calMes.getMonth(),prim=new Date(y,m,1).getDay(),nd=new Date(y,m+1,0).getDate(),hj=isoD(new Date());
  const l30=lembretes30();
  const txt=n=>n===0?'<b>é HOJE</b>':n>0?'em '+n+(n===1?' dia':' dias'):'há '+(-n)+(n===-1?' dia':' dias');
  let h=`<h2>Calendário</h2>`;
  h+=`<div class="calh"><button class="sec mini" id="calAnt" aria-label="Mês anterior">‹</button><span>${(t=>t.charAt(0).toUpperCase()+t.slice(1))(calMes.toLocaleDateString('pt-BR',{month:'long',year:'numeric'}))}</span><button class="sec mini" id="calPro" aria-label="Próximo mês">›</button></div><div class="cal">${['D','S','T','Q','Q','S','S'].map(x=>`<div class="dw">${x}</div>`).join('')}${'<div></div>'.repeat(prim)}`;
  for(let d=1;d<=nd;d++){const iso=isoD(new Date(y,m,d)),q=(agd[iso]||[]).length;
    h+=`<button data-dia="${iso}" class="${q?'tem ':''}${iso===hj?'hj ':''}${iso===calDia?'sel':''}" title="${q?q+' compromisso(s): parto previsto / lembretes / prazos':''}">${d}${q?`<sup>${q}</sup>`:''}</button>`}
  h+='</div>';
  if(calDia&&agd[calDia])h+=`<div style="margin-top:10px;font-size:13px"><b>${brDia(calDia)}</b>${agd[calDia].map(x=>x.pr?`<div class="dppn">⚖️ ${procTxt(x.pr)}${x.pr.h?' às '+x.pr.h:''}</div>`:`<div class="dppn">${x.l?esc(x.l.t)+' — ':'Parto previsto — '}<a data-calc="${x.c.id}" style="cursor:pointer;text-decoration:underline">${esc(x.c.nome||'(sem nome)')}</a></div>`).join('')}</div>`;
  h+=`<div class="linha" style="margin-top:10px;gap:8px;flex-wrap:wrap">${(L.length||LM.length||PAi.length)?'<button class="sec mini" id="calIcs" title="Baixa um arquivo para a agenda do celular, com lembrete 30 dias antes (qualidade de segurada) e alarme do parto 7 dias antes, 1 dia antes e no dia">📅 Levar para a agenda</button>':''}${(av.length||l30.length||lembAvisos().length)?'<button class="sec mini" id="calAvs">🔔 Ver avisos</button>':''}${histAvisos().length?'<button class="sec mini" id="calHist" title="O que você já respondeu com Sim">🕘 Histórico de avisos</button>':''}${('Notification' in window&&Notification.permission==='default')?'<button class="sec mini" id="calNot">🔔 Ativar avisos</button>':''}</div>`;
  E.innerHTML=h;
  $('#calAnt').onclick=()=>{calMes=new Date(y,m-1,1);calendario()};$('#calPro').onclick=()=>{calMes=new Date(y,m+1,1);calendario()};
  E.querySelectorAll('[data-dia]').forEach(b=>b.onclick=()=>{calDia=calDia===b.dataset.dia?null:b.dataset.dia;calendario()});
  E.querySelectorAll('[data-calc]').forEach(a=>a.onclick=()=>{sel=a.dataset.calc;mostraSenha=false;novoSel();lista();painel();irCli()});
  if($('#calAvs'))$('#calAvs').onclick=()=>popupDpp(true);if($('#calHist'))$('#calHist').onclick=()=>popupHist();
  if($('#calNot'))$('#calNot').onclick=async()=>{try{await Notification.requestPermission()}catch(e){}calendario();notificaDpp()};
  if($('#calIcs'))$('#calIcs').onclick=()=>{
    const z=n=>String(n).padStart(2,'0'),ts=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
    const ev=L.map(c=>{const d=c.dpp.replace(/-/g,''),n=new Date(+c.dpp.slice(0,4),+c.dpp.slice(5,7)-1,+c.dpp.slice(8,10)+1),f=n.getFullYear()+z(n.getMonth()+1)+z(n.getDate());
      const al=t=>`BEGIN:VALARM\r\nACTION:DISPLAY\r\nDESCRIPTION:Parto previsto\r\nTRIGGER:${t}\r\nEND:VALARM`;
      return `BEGIN:VEVENT\r\nUID:dpp-${c.id}@locatelli\r\nDTSTAMP:${ts}\r\nDTSTART;VALUE=DATE:${d}\r\nDTEND;VALUE=DATE:${f}\r\nSUMMARY:Parto previsto - ${String(c.nome||'cliente').replace(/[,;\\\n]/g,' ')}\r\n${al('-P7D')}\r\n${al('-P1D')}\r\n${al('PT9H')}\r\nEND:VEVENT`}).join('\r\n');
    const ev30=L.map(c=>{const i=somaDias(c.dpp,-30),d=i.replace(/-/g,''),f=somaDias(c.dpp,-29).replace(/-/g,''),pd=brDia(somaDias(c.dpp,-28));
      return `BEGIN:VEVENT\r\nUID:dpp30-${c.id}@locatelli\r\nDTSTAMP:${ts}\r\nDTSTART;VALUE=DATE:${d}\r\nDTEND;VALUE=DATE:${f}\r\nSUMMARY:Conferir qualidade de segurada e decidir pedido - ${String(c.nome||'cliente').replace(/[,;\\\n]/g,' ')}\r\nDESCRIPTION:Parto previsto em ${brDia(c.dpp)}. Pedido do salario-maternidade permitido a partir de ${pd} (28 dias antes).\r\nBEGIN:VALARM\r\nACTION:DISPLAY\r\nDESCRIPTION:Conferir qualidade de segurada\r\nTRIGGER:PT9H\r\nEND:VALARM\r\nEND:VEVENT`}).join('\r\n');
    const evL=LM.map(x=>{const d=x.l.d.replace(/-/g,''),f=somaDias(x.l.d,1).replace(/-/g,''),cl=s=>String(s||'').replace(/[,;\\\n]/g,' ');
      return `BEGIN:VEVENT\r\nUID:lem-${x.l.id}@locatelli\r\nDTSTAMP:${ts}\r\nDTSTART;VALUE=DATE:${d}\r\nDTEND;VALUE=DATE:${f}\r\nSUMMARY:${cl(x.l.t)} - ${cl(x.c.nome||'cliente')}\r\nBEGIN:VALARM\r\nACTION:DISPLAY\r\nDESCRIPTION:Lembrete\r\nTRIGGER:-P1D\r\nEND:VALARM\r\nBEGIN:VALARM\r\nACTION:DISPLAY\r\nDESCRIPTION:Lembrete\r\nTRIGGER:PT8H\r\nEND:VALARM\r\nEND:VEVENT`}).join('\r\n');
    const evP=PAi.map((x,i)=>{const d=x.d.replace(/-/g,''),f=somaDias(x.d,1).replace(/-/g,''),cl=t=>String(t||'').replace(/[,;\\\n]/g,' ');return `BEGIN:VEVENT\r\nUID:proc-${x.k}-${x.cnj||i}-${d}@locatelli\r\nDTSTAMP:${ts}\r\nDTSTART;VALUE=DATE:${d}\r\nDTEND;VALUE=DATE:${f}\r\nSUMMARY:${cl(x.t)} ${cl(x.cnj)} ${cl(x.cli)}\r\nBEGIN:VALARM\r\nACTION:DISPLAY\r\nDESCRIPTION:Prazo\r\nTRIGGER:-P2D\r\nEND:VALARM\r\nBEGIN:VALARM\r\nACTION:DISPLAY\r\nDESCRIPTION:Prazo\r\nTRIGGER:-P1D\r\nEND:VALARM\r\nEND:VEVENT`}).join('\r\n');
    const b=new Blob(['BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Locatelli//DPP//PT\r\nCALSCALE:GREGORIAN\r\n'+[ev,ev30,evL,evP].filter(Boolean).join('\r\n')+'\r\nEND:VCALENDAR\r\n'],{type:'text/calendar'});
    const u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download='agenda-clientes.ics';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);toast('Arquivo baixado: abra-o no celular para entrar na agenda')}
  homeRender();
  avSync();
}

/* popup de avisos: abre uma vez por dia ao entrar (ou pelo botão "Ver avisos") */
/* ---- visual dos avisos (balões estilo notificação) ---- */
const AV_FF="-apple-system,BlinkMacSystemFont,'SF Pro Text','Helvetica Neue',Arial,sans-serif";
const AV_ICO='<div style="flex:none;width:38px;height:38px;border-radius:9px;background:#1f1d17 url(perfis/andrelocatelli/logo.png) center/72% no-repeat;box-shadow:0 0 0 .5px rgba(0,0,0,.25)"></div>';
const avQuando=n=>n===0?'hoje':n===-1?'ontem':n>0?'em '+n+(n===1?' dia':' dias'):'há '+(-n)+' dias';
const avBol=(ic,titulo,corpo,t,extra,attr)=>{const fx=!extra;return `<div data-bol ${attr||''} class="bl" style="position:relative;display:flex;gap:10px;align-items:flex-start;background:rgba(255,255,255,.86);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);border-radius:22px;padding:12px 14px;box-shadow:0 2px 10px rgba(0,0,0,.18);color:#111;margin-bottom:8px">${fx?`<button type="button" data-bx aria-label="Fechar aviso" title="Fechar este aviso" style="position:absolute;top:8px;right:9px;width:22px;height:22px;border:0;border-radius:50%;background:rgba(120,120,128,.2);color:#3c3c43;font:600 12px/22px ${AV_FF};padding:0;cursor:pointer;text-align:center">✕</button>`:''}${ic||AV_ICO}<div style="flex:1;min-width:0"><div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline${fx?';padding-right:26px':''}"><b style="font-size:15px;line-height:1.25;font-weight:600">${titulo}</b><span style="flex:none;font-size:12px;color:#6b6b70">${t}</span></div><div style="font-size:15px;line-height:1.3;color:#2c2c2e;margin-top:1px">${corpo}</div>${extra||''}</div></div>`};
const avNome=c=>`<a data-pc="${c.id}" style="cursor:pointer;font-weight:600;text-transform:none;text-decoration:none;color:inherit">${esc(c.nome||'(sem nome)')}</a>`;
const avSec=(txt,corpo)=>`<div data-sec><div style="margin:14px 4px 8px;font:600 13px ${AV_FF};color:rgba(255,255,255,.78);letter-spacing:.2px">${txt}</div>${corpo}</div>`;
const avPill='display:inline-flex;align-items:center;gap:6px;border:0;border-radius:14px;background:rgba(120,120,128,.18);color:#111;font:600 13px '+AV_FF+';padding:7px 12px;cursor:pointer';
const avPerg=(q,k,id,est,rl)=>`<div style="font-size:12px;color:#8e8e93;margin-top:7px">${q}</div><div style="margin-top:5px">${ctlResp(k,id,est,rl)}</div>`;
/* ícone da esquerda: a logo do escritório; só se o aviso for respondido com NÃO ele troca pelo WhatsApp do cliente (eventos já passados levam a pergunta pronta). Sem telefone cadastrado, fica sempre a logo. */
const avIc=(c,l,ev,est)=>{const num=zapDe(c);if(!num)return AV_ICO;const u=ev&&l?zapAgenda(c,l):'https://wa.me/'+num,nao=est==='nao';
  const z=`<a class="zap" href="${esc(u)}" target="_blank" rel="noopener" title="${ev?'Perguntar ao cliente pelo WhatsApp':'Abrir conversa no WhatsApp'}" aria-label="WhatsApp do cliente" style="width:38px;height:38px;border-radius:50%;background:#25D366;color:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 1px 4px rgba(0,0,0,.25)">${ZAP_SVG.replace('width="14" height="14"','width="22" height="22"')}</a>`;
  return `<span style="flex:none;width:38px;height:38px;position:relative;display:block"><span data-iclogo style="position:absolute;inset:0;${nao?'display:none':''}">${AV_ICO}</span><span data-iczap style="position:absolute;inset:0;${nao?'':'display:none'}">${z}</span></span>`};
const avTela=(titulo,sub,corpo)=>`<div style="width:100%;max-width:400px;max-height:88vh;overflow:auto;border-radius:34px;padding:22px 14px 16px;background:linear-gradient(165deg,#1d2f4f 0%,#47306a 55%,#7a4a5c 100%);box-shadow:0 14px 50px rgba(0,0,0,.55);font-family:${AV_FF}"><div style="position:sticky;top:0;height:0;z-index:3"><button type="button" id="pdX" aria-label="Fechar avisos" title="Fechar (os avisos continuam em Ver avisos, no painel)" style="position:absolute;top:-8px;right:-2px;width:30px;height:30px;border:0;border-radius:50%;background:rgba(255,255,255,.22);color:#fff;font:600 15px/30px ${AV_FF};padding:0;cursor:pointer;text-align:center">✕</button></div><div style="color:#fff;font:700 28px ${AV_FF};margin:2px 6px ${sub?'2':'10'}px">${titulo}</div>${sub?`<div style="color:rgba(255,255,255,.7);font:500 13px ${AV_FF};margin:0 6px 4px">${sub}</div>`:''}${corpo}<div style="text-align:center;margin-top:10px"><button id="pdOk" style="${avPill};background:rgba(255,255,255,.22);color:#fff;padding:9px 26px">Fechar</button></div></div>`;
const avVazio=(d,msg)=>{if(d.querySelector('[data-bol]')||d.querySelector('[data-vazio]'))return;const e=document.createElement('div');e.dataset.vazio='1';e.style.cssText='text-align:center;color:rgba(255,255,255,.85);font:600 15px '+AV_FF+';padding:26px 8px 10px';e.textContent=msg;const f=d.querySelector('#pdOk').parentElement;f.parentElement.insertBefore(e,f)};
/* balão some se desfazendo; some a seção quando fica vazia */
const avLigaX=(d,msg)=>{const x=d.querySelector('#pdX');if(x)x.onclick=()=>d.remove();
  /* tocar fora do cartão (no fundo escuro) fecha, igual ao ✕ — não fecha se o toque começou dentro (ex.: selecionar texto) */
  let dentro=false;d.addEventListener('pointerdown',e=>{dentro=e.target!==d});d.addEventListener('click',e=>{if(e.target===d&&!dentro)d.remove()});
  d.querySelectorAll('[data-bx]').forEach(b=>b.onclick=e=>{e.stopPropagation();const bl=b.closest('[data-bol]');if(bl)avDissolve(bl,d,msg||'Nada mais por aqui. Para rever, use Ver avisos no painel.')})};
const avDissolve=(bl,d,msg)=>{bl.classList.add('sai');setTimeout(()=>{const sec=bl.closest('[data-sec]');bl.remove();if(sec&&!sec.querySelector('[data-bol]'))sec.remove();avVazio(d,msg)},390)};
function popupDpp(forca){
  const av=avisosDpp(),l30=lembretes30(),la=lembAvisos();if(!av.length&&!l30.length&&!la.length){if(forca)toast('Nenhum aviso agora');return}
  const hj=isoD(new Date()),sig=hj+'|'+av.map(x=>x.c.id).join(',')+'|'+l30.map(x=>x.c.id).join(',')+'|'+la.map(x=>x.l.id).join(',');
  if(!forca){try{if(localStorage.getItem('dpp.popup')===sig)return;localStorage.setItem('dpp.popup',sig)}catch(e){}}
  const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:99998;display:flex;align-items:center;justify-content:center;padding:16px';
  const dppE=x=>x.c.dppNao===x.c.dpp?'nao':'';
  d.innerHTML=avTela('Avisos','',
    (av.length?avSec('Partos previstos',av.map(x=>avBol(x.n<0?avIc(x.c,null,false,dppE(x)):'',avNome(x.c),`Parto previsto em ${brDia(x.c.dpp)}`,avQuando(x.n),x.n<0?avPerg('O parto já ocorreu?','dpp',x.c.id,dppE(x),'dpp'):'')).join('')):'')+
    (l30.length?avSec('Conferir a qualidade de segurada',l30.map(x=>{const pd=somaDias(x.c.dpp,-28),ja=diasAte(pd)<=0;return avBol('',avNome(x.c),`Parto ${brDia(x.c.dpp)}; ${ja?'já pode pedir desde ':'pode pedir a partir de '}${brDia(pd)}`,avQuando(x.n))}).join('')):'')+
    (la.length?avSec('Agenda',la.map(x=>{const ev=x.n<0&&ehEvento(x.l),e=estLemb(x.l);return ev?avBol(avIc(x.c,x.l,true,e),avNome(x.c),`${esc(x.l.t)} · ${brDia(x.l.d)}`,avQuando(x.n),avPerg('Já aconteceu?','lem',x.l.id,e,'ev'),`data-agbox="${x.l.id}"`):avBol(avIc(x.c,x.l,false,e),avNome(x.c),`${esc(x.l.t)} · ${brDia(x.l.d)}`,avQuando(x.n),avPerg('Já foi feito?','lem',x.l.id,e,'tk'))}).join('')):''));
  document.body.appendChild(d);d.querySelector('#pdOk').onclick=()=>d.remove();avLigaX(d);
  /* Sim: o botão fica verde e o balão se desfaz (vai para o histórico); Não: a logo vira o WhatsApp do cliente */
  ligaResp(d,(c,est,box)=>{const bl=box&&box.closest('[data-bol]');
    if(bl){const lg=bl.querySelector('[data-iclogo]'),zp=bl.querySelector('[data-iczap]');
      if(lg&&zp){if(est==='nao'){lg.style.display='none';zp.style.display='';zp.classList.remove('pop');void zp.offsetWidth;zp.classList.add('pop')}else{zp.style.display='none';lg.style.display=''}}
      clearTimeout(bl._t);bl.classList.remove('sai');
      if(est==='sim')bl._t=setTimeout(()=>avDissolve(bl,d,'Tudo respondido ✔ As respostas ficam no histórico de avisos.'),975)}
    if(c&&sel===c.id)painel()});
  d.querySelectorAll('[data-pc]').forEach(a=>a.onclick=()=>{d.remove();sel=a.dataset.pc;mostraSenha=false;novoSel();lista();painel();irCli()});
}
/* histórico de avisos: o que foi respondido com "Sim". Tocar no verde desfaz e o aviso volta. */
const histAvisos=()=>{const o=[];clientes.filter(c=>!c.excluido).forEach(c=>{(c.lembretes||[]).forEach(l=>{if(l.ok)o.push({k:'lem',c,l,id:l.id,t:l.feitoEm||(l.d?new Date(l.d+'T12:00:00').getTime():0)})});if(c.dpp&&c.dppVisto===c.dpp)o.push({k:'dpp',c,id:c.id,t:c.dppVistoEm||new Date(c.dpp+'T12:00:00').getTime()})});return o.sort((a,b)=>b.t-a.t).slice(0,60)};
function popupHist(){
  const H=histAvisos(),d=document.createElement('div');d.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:99998;display:flex;align-items:center;justify-content:center;padding:16px';
  const quandoT=t=>{if(!t)return '';const x=new Date(t),hj=new Date(),z=n=>String(n).padStart(2,'0'),dia=Math.round((new Date(hj.getFullYear(),hj.getMonth(),hj.getDate())-new Date(x.getFullYear(),x.getMonth(),x.getDate()))/864e5),h=z(x.getHours())+':'+z(x.getMinutes());return dia===0?'hoje '+h:dia===1?'ontem '+h:z(x.getDate())+'/'+z(x.getMonth()+1)+' '+h};
  d.innerHTML=avTela('Histórico de avisos',H.length?'Respondidos com “Sim”. Toque no verde para voltar aos avisos.':'',
    H.length?H.map(x=>x.k==='dpp'?avBol('',avNome(x.c),`Parto previsto em ${brDia(x.c.dpp)}`,quandoT(x.t),avPerg('O parto já ocorreu?','dpp',x.c.id,'sim','dpp')):
      avBol('',avNome(x.c),`${esc(x.l.t)}${x.l.d?' · '+brDia(x.l.d):''}`,quandoT(x.t),avPerg(ehEvento(x.l)?'Já aconteceu?':'Já foi feito?','lem',x.l.id,'sim',ehEvento(x.l)?'ev':'tk'))).join(''):'<div style="text-align:center;color:rgba(255,255,255,.85);font:600 15px '+AV_FF+';padding:26px 8px 10px">Nenhum aviso respondido ainda.</div>');
  document.body.appendChild(d);d.querySelector('#pdOk').onclick=()=>d.remove();avLigaX(d);
  ligaResp(d,(c,est,box)=>{const bl=box&&box.closest('[data-bol]');if(bl)avDissolve(bl,d,'Histórico vazio.');toast('Voltou para os avisos');if(c&&sel===c.id)painel()});
  d.querySelectorAll('[data-pc]').forEach(a=>a.onclick=()=>{d.remove();sel=a.dataset.pc;mostraSenha=false;novoSel();lista();painel();irCli()});
}
/* notificação do navegador (só funciona com o site aberto): no máximo uma vez por dia por cliente */
function notificaDpp(){
  try{if(!('Notification' in window)||Notification.permission!=='granted')return;
    const hj=isoD(new Date()),ja=JSON.parse(localStorage.getItem('dpp.avisado')||'{}');
    avisosDpp().filter(x=>x.n<=3&&x.n>=-7).forEach(x=>{const k=x.c.id+'|'+hj;if(ja[k])return;ja[k]=1;
      new Notification('Parto previsto '+(x.n===0?'HOJE':x.n>0?'em '+x.n+' dia(s)':'há '+(-x.n)+' dia(s)'),{body:'Cliente do cofre — abra os clientes para ver ('+brDia(x.c.dpp)+')'})});
    lembAvisos().filter(x=>x.n<=1).forEach(x=>{const k='L'+x.l.id+'|'+hj;if(ja[k])return;ja[k]=1;new Notification(x.n<=0?'Lembrete de hoje':'Lembrete para amanhã',{body:x.l.t+' — abra os clientes ('+brDia(x.l.d)+')'})});
    const l3=JSON.parse(localStorage.getItem('dpp.l30')||'{}');
    lembretes30().forEach(x=>{const k=x.c.id+'|'+x.c.dpp;if(l3[k])return;l3[k]=1;new Notification('Conferir qualidade de segurada',{body:'Parto previsto em '+brDia(x.c.dpp)+' ('+x.n+' dias). Pedido permitido a partir de '+brDia(somaDias(x.c.dpp,-28))+'. Abra os clientes.'})});localStorage.setItem('dpp.l30',JSON.stringify(l3));
    const r={};Object.keys(ja).filter(k=>k.endsWith('|'+hj)).forEach(k=>r[k]=1);localStorage.setItem('dpp.avisado',JSON.stringify(r))}catch(e){}}
$('#busca').oninput=lista;

/* ---------- painel do cliente ---------- */
const CAMPOS=[['nome','Nome completo'],['cpf','CPF (é o login do gov.br)'],['rg','RG nº (+ órgão)'],['tel','Telefone / WhatsApp'],['nac','Nacionalidade'],['ec','Estado civil'],['prof','Profissão'],['sexo','Sexo'],['end','Endereço'],['cep','CEP'],['cid','Cidade/UF']];
/* andamentos possíveis (nem sempre acontecem em ordem: você adiciona conforme vão ocorrendo; dá para repetir e digitar outros) */
const ETAPAS=[['Contrato',['Assinar contrato','Contrato assinado']],['Documentos',['Aguardando docs do cliente','Documentos recebidos','Atualizar dados cadastrais','Aguardando atualização cadastral','Refazer senha']],['Gestação',['Aguardando parto','Guia paga']],['Protocolo',['Aguardando protocolar','Protocolado','Cumprimento de exigência','Aguardando análise do INSS']],['Perícia',['Aguardando agendamento médico','Perícia agendada','Aguardando perícia','Aguardando laudo médico']],['Decisão',['Deferido','Indeferido','Recurso protocolado','Aguardando recurso']],['Outros',['Entrar em contato com o cliente','Benefício implantado','Arquivado']]];
const ANDAMENTOS=ETAPAS.flatMap(x=>x[1]);
const ORIGENS=['Orgânico','Indicação','Escritório','Captação'];   /* lista fácil de parametrizar no futuro */
/* padroniza o texto digitado para o andamento padrão mais próximo (sem acento/maiúscula; sinônimos). Se não reconhecer, mantém o texto. */
const semAc=t=>String(t||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9 ]+/g,' ').replace(/\s+/g,' ').trim();
const SINON=[[/^(assinar|colher assinatura|enviar contrato)|contrato.*(para|pra) assinar|falta assinar/,'Assinar contrato'],[/contrato.*(assinad|firmad)|assinou.*contrato/,'Contrato assinado'],
 [/refaz.*senha|redefin.*senha|nova senha|recuperar senha|senha gov/,'Refazer senha'],[/aguard.*atualiz.*cadastr|atualiz.*cadastr.*aguard/,'Aguardando atualização cadastral'],[/atualiz.*(cadastr|dados)/,'Atualizar dados cadastrais'],
 [/aguard.*(doc|document)|falta.*(doc|document)|pendente.*(doc|document)/,'Aguardando docs do cliente'],[/(doc|document).*(receb|entreg|ok)/,'Documentos recebidos'],
 [/aguard.*laudo|laudo.*aguard/,'Aguardando laudo médico'],[/aguard.*agend|agendar.*(pericia|medic)|marcar.*(pericia|medic)/,'Aguardando agendamento médico'],
 [/(pericia|consulta|medic).*(agendad|marcad)|agendou.*(pericia|medic)/,'Perícia agendada'],[/aguard.*pericia|pericia.*aguard/,'Aguardando perícia'],
 [/guia.*pag|pag.*guia|gps.*pag|pag.*gps|guia quitad/,'Guia paga'],[/aguard.*parto|esperando.*(parto|bebe|nascimento)|gestante.*aguard|aguard.*nascimento/,'Aguardando parto'],[/aguard.*protoc|falta protoc|para protocolar/,'Aguardando protocolar'],[/exigencia/,'Cumprimento de exigência'],
 [/aguard.*(analise|inss|resposta|resultado|decisao)/,'Aguardando análise do INSS'],[/recurso.*(protoc|interpost|apresent)|recorreu/,'Recurso protocolado'],[/aguard.*recurso/,'Aguardando recurso'],
 [/protocolad|protocolou|deu entrada/,'Protocolado'],[/indeferid|negad|nao concedid/,'Indeferido'],[/deferid|aprovad|concedid/,'Deferido'],
 [/implantad|pagamento liberad|beneficio liberad|comecou a receber/,'Benefício implantado'],[/arquiv|encerrad|concluid|finalizad/,'Arquivado'],[/contato|ligar|retornar|falar com/,'Entrar em contato com o cliente']];
function padronizaAnd(txt){const o=String(txt||'').trim(),n=semAc(o);if(!n)return{e:'',mapped:false};
  const ex=ANDAMENTOS.find(x=>semAc(x)===n);if(ex)return{e:ex,mapped:true};
  for(const [re,v] of SINON)if(re.test(n))return{e:v,mapped:true};
  return{e:o.charAt(0).toUpperCase()+o.slice(1),mapped:false}}
const ehJuntada=t=>/juntad/.test(semAc(t||''));
const atualDe=c=>{const a=c.andamento||[];return a.length?a[a.length-1]:null};
/* salário mínimo nacional por vigência (usado nos honorários adicionais) */
const SM_TAB=[['2016-01-01',880],['2017-01-01',937],['2018-01-01',954],['2019-01-01',998],['2020-01-01',1039],['2020-02-01',1045],['2021-01-01',1100],['2022-01-01',1212],['2023-01-01',1302],['2023-05-01',1320],['2024-01-01',1412],['2025-01-01',1518],['2026-01-01',1621],['2027-01-01',1743]];
const isoDe=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const smEm=t=>{const i=isoDe(t);let v=SM_TAB[0][1];for(const [d,x] of SM_TAB)if(d<=i)v=x;return v};
/* regra: salário-maternidade URBANO com andamento "Protocolado", "Aguardando parto" ou "Guia paga" → soma 30% de TODO o benefício (todas as parcelas: padrão 4 × salário mínimo vigente na data do protocolo / da guia paga; parcelas e valor da parcela editáveis na ficha) aos honorários a receber. */
const temUrb=c=>(c.beneficios||[]).some(b=>/^salario maternidade urbano/.test(semAc(b)));
/* honorários = valor fixo + % do benefício (opcional) + % dos atrasados (opcional).
   % do benefício: vem marcada no salário-maternidade urbano (30%) e lá só entra na conta com a data do parto ou depois de Protocolado, Aguardando parto ou Guia paga; nos outros benefícios, só se marcar.
   Base: valor mensal digitado ou, vazio, o salário mínimo do mês da 1ª parcela do benefício (sem mês, o da data do protocolo).
   % dos atrasados: o maior entre o percentual e o mínimo combinado; só entra na conta quando o valor dos atrasados for informado. */
/* é salário-maternidade: pelo serviço ou, sem outro benefício do INSS marcado, pela data do parto na ficha */
const ehMat=c=>{const L=c.beneficios||[],m=b=>/\bmaternidade\b/.test(semAc(b));return L.some(m)||/^\d{4}-\d{2}-\d{2}$/.test(c.dpp||'')&&!L.some(b=>BENEFICIOS.includes(b))};
const benLig=c=>{const o=(c.honorarios||{}).benOn;return o===undefined?temUrb(c):!!o};
const pctNum=(v,d)=>{const n=Number(v);return n>0&&n<=100?n:d};
const pcT=p=>String(p).replace('.',',')+'%';
/* base do benefício: data que manda no salário mínimo e mês da 1ª parcela (serve ao percentual e às parcelas inteiras) */
const baseBen=c=>{const H=c.honorarios||{},ini=/^\d{4}-\d{2}$/.test(H.smInicio||'')?H.smInicio:'';
  const G=(c.andamento||[]).filter(x=>/^(protocolad|aguardando parto|guia paga)/.test(semAc(x.e))).sort((a,b)=>a.t-b.t)[0],pt=ehMat(c)&&/^\d{4}-\d{2}-\d{2}$/.test(c.dpp||'')?new Date(c.dpp+'T12:00').getTime():0,t=pt?Math.max(G?G.t:0,pt):G?G.t:Date.now();
  /* salário-maternidade: vale o salário mínimo da data do parto; sem a data, o do mês informado ou o do protocolo */
  const ref=pt||(ini?new Date(ini+'-01T12:00').getTime():t);return{G,pt,ref,sm:smEm(ref),ini:ini||isoDe(t+60*86400000).slice(0,7)}};
/* honorário em parcelas inteiras do benefício: X parcelas × valor (digitado ou, vazio, o mensal da ficha ou o salário mínimo) */
const pbDe=c=>{const H=c.honorarios||{};if(!H.pbOn)return null;const b=baseBen(c),n=Math.min(120,Math.max(1,Math.floor(Number(H.pbN)||1))),dig=Number(H.pbVal)>0?Number(H.pbVal):0,men=Number(H.smVal)>0&&benLig(c)?Number(H.smVal):0,base=dig||men||b.sm;
  return{n,base,dig,men,sm:b.sm,ref:b.ref,ini:b.ini,parto:b.pt?c.dpp:'',v:Math.round(base*n*100)/100}};
const benDe=c=>{if(!benLig(c))return null;
  const H=c.honorarios||{},p=pctNum(H.benP,30),parc=Number(H.smParc)>0?Number(H.smParc):ehMat(c)?4:0,{G,pt,ref,sm,ini}=baseBen(c),dig=Number(H.smVal)>0?Number(H.smVal):0,base=dig||sm;
  return{p,parc,base,sm,dig,ref,ini,v:Math.round(base*parc*p)/100,parto:pt?c.dpp:'',conta:parc>0&&(!!G||!!pt||!temUrb(c))}};
const atrDe=c=>{const H=c.honorarios||{};if(!H.atrOn)return null;const p=pctNum(H.atrP,50),min=H.atrMin===undefined?5000:Math.max(0,Number(H.atrMin)||0),val=Number(H.atrVal)||0,q=Math.round(val*p)/100;return{p,min,val,q,v:val>0?Math.max(q,min):0,conta:val>0}};
const honExtra=c=>{const b=benDe(c),a=atrDe(c),par=pbDe(c),ben=b&&b.conta?b:null,atr=a&&a.conta?a:null;return ben||atr||par?{v:Math.round(((ben?ben.v:0)+(atr?atr.v:0)+(par?par.v:0))*100)/100,ben,atr,par}:null};
const honTotal=c=>{const x=honExtra(c);return (Number((c.honorarios||{}).valor)||0)+(x?x.v:0)};

/* entradas com data marcada em Financeiro → Lançamentos, por cliente. x = marcada a partir da Previsão (além das parcelas do contrato) */
let PVK={};
const poePV=l=>{PVK={};(l||[]).forEach(x=>{if(x.t==='e'&&x.cid&&x.d)(PVK[x.cid]=PVK[x.cid]||[]).push({d:x.d,v:Number(x.v)||0,x:!!x.pv})})};
async function lerCli(){try{poePV((await COFRE.previstos()).itens)}catch(e){}return COFRE.listar()}
/* "a receber" = só o mais próximo: o que já venceu e o que cai no mês do próximo vencimento. Parcela de mês mais à frente e combinado sem data são previsão */
const aReceber=c=>{const H=c.honorarios||{},pago=pagosDe(H).reduce((a,x)=>a+(Number(x.v)||0),0),val=Number(H.valor)||0,hx=honExtra(c),falta=Math.max(0,honTotal(c)-pago),r2=v=>Math.round(v*100)/100,som=l=>r2(l.reduce((a,x)=>a+x.v,0));
  const pcs=parcelasDe(c),mar=[...(PVK[c.id]||[]),...(H.pagamentos||[]).filter(x=>!caiu(x)).map(x=>({d:x.d,v:Number(x.v)||0,x:false}))];
  /* o que já foi lançado com data ocupa as parcelas na ordem: a mesma parcela não aparece duas vezes */
  let cobre=mar.filter(x=>!x.x).reduce((a,x)=>a+x.v,0);const its=mar.map(x=>({d:x.d,v:x.v}));
  if(pcs.length&&pcs[0].d)pcs.forEach(p=>{const t=Math.min(p.falta,cobre);cobre-=t;const v=r2(p.falta-t);if(v>0)its.push({d:p.d,v,n:p.n,de:pcs.length})});
  its.sort((a,b)=>a.d.localeCompare(b.d));let sobra=falta;const dat=its.map(x=>{const v=r2(Math.min(x.v,sobra));sobra-=v;return{...x,v}}).filter(x=>x.v>0.004);
  const hj=hoje(),px=dat.find(x=>x.d>=hj),mes=px?px.d.slice(0,7):'',agora=dat.filter(x=>x.d<hj||x.d.slice(0,7)===mes),fut=dat.filter(x=>!agora.includes(x));
  const conf=som(agora),sd=r2(falta-som(dat)),semData=sd>0.004?sd:0,fixo=r2(Math.min(semData,Math.max(0,val-Math.min(pago,val)-som(dat)))),b=benDe(c),a=atrDe(c),sem=[];
  /* percentual do benefício ainda sem data: estimativa por mês (mês informado na ficha ou 60 dias depois do protocolo), só para a tela "Por mês" da Previsão */
  const est=[],pct=r2(semData-fixo);if(hx&&(hx.ben||hx.par)&&pct>0.004){const B=hx.ben,Q=hx.par,l=[...(B?Array.from({length:B.parc},(_,i)=>({m:addMes(B.ini,i),v:B.base*B.p/100})):[]),...(Q?Array.from({length:Q.n},(_,i)=>({m:addMes(Q.ini,i),v:Q.base})):[])].sort((a,b)=>a.m.localeCompare(b.m));let tira=Math.max(0,l.reduce((s,x)=>s+x.v,0)-pct);l.forEach(x=>{const t=Math.min(x.v,tira);tira-=t;const v=r2(x.v-t);if(v>0&&x.m>=hj.slice(0,7))est.push({m:x.m,v})})}
  if(b&&!b.conta)sem.push(pcT(b.p)+' do benefício'+(!b.parc?', falta o número de parcelas':ehMat(c)?', falta a data do parto':''));if(a&&!a.conta)sem.push(pcT(a.p)+' dos atrasados'+(a.min?', mínimo de '+brl(a.min):''));
  return{falta:r2(falta),conf,prev:r2(falta-conf),agora,fut,semData,fixo,pct,est,ate:agora.length?agora[agora.length-1].d:'',sem,hx,semIni:pcs.length&&!pcs[0].d?pcs.length:0}};

/* valor combinado dividido em parcelas mensais; os pagamentos quitam da primeira para a última; a última leva os centavos da divisão */
const parcelasDe=c=>{const H=c.honorarios||{},n=Math.min(120,Math.floor(Number(H.parcN)||0)),val=Number(H.valor)||0;if(n<2||!(val>0))return[];
  const cent=Math.round(val*100),um=Math.floor(cent/n),m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(H.parcIni||'');let pg=Math.round(pagosDe(H).reduce((a,x)=>a+(Number(x.v)||0),0)*100);
  return Array.from({length:n},(_,i)=>{const v=i===n-1?cent-um*(n-1):um,p=Math.min(v,Math.max(0,pg));pg-=p;let d='';if(m){const y=+m[1],k=+m[2]-1+i,ult=new Date(y,k+1,0).getDate();d=isoD(new Date(y,k,Math.min(+m[3],ult)))}return{n:i+1,v:v/100,falta:(v-p)/100,d}})};
/* projeção do que falta receber: o valor combinado fica "sem data"; o percentual do benefício vira N parcelas mensais, começando no mês informado na ficha ou, se vazio, 60 dias depois do gatilho (estimativa) */
const addMes=(ym,n)=>{let [y,m]=ym.split('-').map(Number);m+=n;y+=Math.floor((m-1)/12);m=((m-1)%12)+1;return y+'-'+String(m).padStart(2,'0')};
const projecaoCli=c=>{
  const H=c.honorarios||{},pago=pagosDe(H).reduce((a,x)=>a+(Number(x.v)||0),0),val=Number(H.valor)||0,hx=honExtra(c);
  const pagoCombinado=Math.min(pago,val),sobra=Math.max(0,pago-val);
  const meses={};let extraFalta=0,semData=Math.max(0,val-pagoCombinado);
  const pc=parcelasDe(c);if(pc.length&&pc[0].d){semData=0;pc.forEach(x=>{if(x.falta>0){const k=x.d.slice(0,7);meses[k]=(meses[k]||0)+x.falta;extraFalta+=x.falta}})}
  let abate=sobra;if(hx&&hx.ben){const B=hx.ben;for(let i=0;i<B.parc;i++){let v=B.base*B.p/100;const d=Math.min(v,abate);v-=d;abate-=d;v=Math.round(v*100)/100;if(v>0){const k=addMes(B.ini,i);meses[k]=(meses[k]||0)+v;extraFalta+=v}}}
  if(hx&&hx.par){const Q=hx.par;for(let i=0;i<Q.n;i++){const d=Math.min(Q.base,abate),v=Math.round((Q.base-d)*100)/100;abate-=d;if(v>0){const k=addMes(Q.ini,i);meses[k]=(meses[k]||0)+v;extraFalta+=v}}}
  if(hx&&hx.atr)semData+=Math.max(0,Math.round((hx.atr.v-abate)*100)/100);
  return{c,val,pago,hx,semData,meses,falta:semData+extraFalta}};
function abreReceber(V){
  const L=V.map(projecaoCli).filter(x=>x.falta>0.004).sort((a,b)=>b.falta-a.falta),cf=V.reduce((a,c)=>a+aReceber(c).conf,0);
  const tot=L.reduce((a,x)=>a+x.falta,0),M={};let sd=0;L.forEach(x=>{sd+=x.semData;for(const k in x.meses)M[k]=(M[k]||0)+x.meses[k]});
  const ks=Object.keys(M).sort(),mn=k=>{const [y,m]=k.split('-');return new Date(+y,+m-1,1).toLocaleDateString('pt-BR',{month:'long',year:'numeric'})};
  const m=document.createElement('div');m.className='hmod';m.style.cssText='position:fixed;inset:0;z-index:50;background:rgba(0,0,0,.55);display:flex;align-items:flex-start;justify-content:center;padding:20px;overflow:auto';
  m.innerHTML=`<div class="card" style="max-width:760px;width:100%;background:var(--card,#fff)"><div style="display:flex;gap:10px;align-items:center"><h2 style="flex:1;margin:0">Honorários combinados que faltam</h2><button id="rcFecha">Fechar ✕</button></div>
   <p style="margin:8px 0 0"><b>${brl(cf)}</b> a receber, o mais próximo · <b>${brl(Math.max(0,tot-cf))}</b> de previsão (meses seguintes ou sem data)</p>
   <div class="tabs" style="margin-top:10px"><button class="tab on" data-rc="cli">Por cliente</button><button class="tab" data-rc="mes">Projeção por mês</button></div>
   <div data-rcp="cli">${L.length?`<table class="ent" style="width:100%"><tr><th>Cliente</th><th class="v">Combinado</th><th class="v">Percentual</th><th class="v">Pago</th><th class="v">Falta</th></tr>${L.map(x=>`<tr><td class="sens" style="text-transform:uppercase">${esc(x.c.nome||'(sem nome)')}</td><td class="v sens">${brl(x.val)}</td><td class="v sens">${x.hx?brl(x.hx.v):'—'}</td><td class="v sens">${brl(x.pago)}</td><td class="v sens"><b>${brl(x.falta)}</b></td></tr>`).join('')}<tr><td colspan="4"><b>Total</b></td><td class="v sens"><b>${brl(tot)}</b></td></tr></table>`:'<div class="vazio">Nada a receber.</div>'}</div>
   <div data-rcp="mes" hidden><table class="ent" style="width:100%"><tr><th>Mês</th><th class="v">Previsto</th></tr>${ks.map(k=>`<tr><td>${mn(k)}</td><td class="v sens">${brl(M[k])}</td></tr>`).join('')}${sd>0.004?`<tr><td>Sem data prevista (valor fixo sem parcelas e atrasados)</td><td class="v sens">${brl(sd)}</td></tr>`:''}<tr><td><b>Total</b></td><td class="v sens"><b>${brl(tot)}</b></td></tr></table>
   <div style="font-size:12px;color:var(--mut);margin-top:8px">Estimativa: o percentual do benefício é distribuído em parcelas mensais, começando 60 dias depois do protocolo / guia paga — dá para ajustar o mês de início na aba Honorários de cada cliente. O valor combinado dividido em parcelas entra no mês de cada uma; sem parcelas, fica sem data prevista.</div></div></div>`;
  document.body.appendChild(m);const f=()=>m.remove();m.querySelector('#rcFecha').onclick=f;m.onclick=e=>{if(e.target===m)f()};
  m.querySelectorAll('[data-rc]').forEach(b=>b.onclick=()=>{m.querySelectorAll('[data-rc]').forEach(x=>x.classList.toggle('on',x===b));m.querySelectorAll('[data-rcp]').forEach(x=>x.hidden=x.dataset.rcp!==b.dataset.rc)})}
const brl=v=>'R$ '+Number(v||0).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
const numBR=t=>{t=String(t||'').replace(/[R$\s]/g,'');if(!t)return NaN;if(t.includes(','))t=t.replace(/\./g,'').replace(',','.');else if(/^\d{1,3}(\.\d{3})+$/.test(t))t=t.replace(/\./g,'');return Number(t)};
const hoje=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const BENEFICIOS=['Aposentadoria por idade urbana','Regras de transição (antiga aposentadoria por tempo de contribuição)','Aposentadoria por idade rural','Aposentadoria por idade híbrida','Aposentadoria por idade da pessoa com deficiência','Aposentadoria por tempo de contribuição da pessoa com deficiência','Aposentadoria especial','Aposentadoria do professor','Auxílio-doença (incapacidade temporária)','Aposentadoria por invalidez (incapacidade permanente)','Auxílio-acidente','BPC/LOAS da pessoa com deficiência','BPC/LOAS do idoso','Salário-maternidade urbano','Salário-maternidade rural (segurada especial)','Pensão por morte urbana','Pensão por morte rural','Auxílio-reclusão'];
const REP=CAMPOS.map(([k,r])=>[k,k==='nome'?'Nome completo do(a) representante':k==='cpf'?'CPF do(a) representante':r]);
const BEN=[['fnome','Nome do(a) beneficiário(a)'],['fcpf','CPF do(a) beneficiário(a)'],['fnasc','Data de nascimento'],['fsexo','Sexo'],['fcond','Condição']];
function campo(k,r,c,pre){pre=pre||'';const dk=pre+k;
  if(k==='sexo')return `<div><label>${r}</label><select data-k="${dk}"><option value="">—</option><option value="F" ${c[k]==='F'?'selected':''}>Feminino</option><option value="M" ${c[k]==='M'?'selected':''}>Masculino</option></select></div>`;
  if(k==='fsexo')return `<div><label>${r}</label><select data-k="${dk}"><option value="F" ${c[k]!=='M'?'selected':''}>Filha</option><option value="M" ${c[k]==='M'?'selected':''}>Filho</option></select></div>`;
  if(k==='cond')return `<div><label>${r}</label><select data-k="${dk}"><option value="menor" ${c[k]!=='incapaz'?'selected':''}>Menor de idade</option><option value="incapaz" ${c[k]==='incapaz'?'selected':''}>Incapaz (maior)</option></select></div>`;
  if(k==='fcond')return `<div><label>${r}</label><select data-k="${dk}"><option value="menor" ${c[k]!=='incapaz'?'selected':''}>Menor de idade</option><option value="incapaz" ${c[k]==='incapaz'?'selected':''}>Incapaz (maior)</option></select></div>`;
  return `<div><label>${r}</label><input type="${k==='fnasc'||k==='nasc'?'date':'text'}" data-k="${dk}" value="${esc(c[k])}"></div>`;
}
const TESTE=document.documentElement.classList.contains('alltabs');
/* ---------- agente de IA (conversa por cliente; histórico criptografado em 'sys-chat-<id>') ---------- */
const chAnx=new Map();   /* anexos ainda não enviados, por cliente: o texto lido fica só na memória até o envio */
let chApagada=null;   /* última mensagem apagada, para o Desfazer */
const chFull=new Set();   /* clientes com "incluir dados do cliente" marcado (vale só enquanto a tela está aberta) */
const chFmt=t=>esc(t).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/^(\s*)[-*] /gm,'$1• ').replace(/\n/g,'<br>');
const chQuando=t=>{try{return new Date(t).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})}catch(e){return''}};
const chBolhas=m=>m.map((x,i)=>`<div class="chb ${x.r==='u'?'u':'a'}"><button type="button" class="chx" data-chx="${i}" title="Apagar esta mensagem" aria-label="Apagar ${x.r==='u'?'esta pergunta':'esta resposta'}">×</button>${x.x&&x.x.length?'<span class="axN">'+x.x.map(d=>'<i>📎 '+esc(d.n)+'</i>').join('')+'</span>':''}${x.r==='u'?esc(x.t).replace(/\n/g,'<br>'):chFmt(x.t)}<small>${chQuando(x.d)}${x.r==='a'&&x.m?' · '+esc(String(x.m).split('/').pop()):''}</small></div>`).join('');
/* O que sai do navegador: por padrão SÓ serviço, andamentos e datas (sem nome, CPF, RG, endereço, telefone). Com a caixa marcada, entram também dados pessoais e as anotações — mas nunca CPF, RG, endereço ou telefone. */
function ctxIa(c,full){
  const L=[],dt=t=>new Date(t).toLocaleDateString('pt-BR');
  L.push('Data de hoje: '+dt(Date.now()));
  L.push('Serviço(s): '+((c.beneficios||[]).join('; ')||'não definido'));
  L.push('Cliente representado (menor ou incapaz): '+(c.repr?'sim':'não'));
  if(c.dpp)L.push('Data provável do parto: '+brDia(c.dpp));
  const A=c.andamento||[];
  if(A.length){L.push('Andamentos (do mais antigo ao mais recente):');A.slice(-15).forEach(x=>L.push('- '+dt(x.t)+': '+x.e))}else L.push('Andamentos: nenhum registrado');
  if(full){
    L.push('--- Dados do cliente (incluídos por escolha do advogado) ---');
    [['nome','Nome'],['sexo','Sexo'],['nasc','Nascimento'],['nac','Nacionalidade'],['ec','Estado civil'],['prof','Profissão'],['cid','Cidade/UF'],['cond','Condição']].forEach(([k,r])=>{if(c[k])L.push(r+': '+c[k])});
    const N=(c.tlNotas||[]).slice(-10);if(N.length){L.push('Anotações do advogado:');N.forEach(n=>L.push('- '+(n.d||'')+': '+String(n.t||'').slice(0,300)))}
    const Lm=(c.lembretes||[]).filter(l=>!l.ok).slice(0,8);if(Lm.length){L.push('Lembretes pendentes:');Lm.forEach(l=>L.push('- '+(l.d||'')+': '+String(l.t||'').slice(0,120)))}
  }
  return L.join('\n').slice(0,5900)}
let aba='resumo',ed=new Set(),mod=false,dadosAb=false,andSel='';
function novoSel(){srvAberto=false;aba='resumo';ed.clear();mod=false;dadosAb=false;andSel=''}
const ABAS=[['resumo','Resumo'],['servicos','Serviços'],['andamento','Andamento'],['documentos','Documentos'],['honorarios','Honorários'],['agenda','Agenda'],['historico','Histórico']];
async function painel(){
  const P=$('#painel');
  if(!sel){P.innerHTML=`<div class="marca"><div class="vazio" style="position:relative;padding:40px 10px;font-size:15px">Selecione um cliente na lista ou clique em “+ Novo cliente”.</div></div>`;return}
  const c=clientes.find(x=>x.id===sel);if(!c){P.innerHTML='';return}
  const arqs=await COFRE.arquivos(c.id),hist=await COFRE.historico(c.id);
  const chMsgs=await COFRE.chat(c.id),chOn=!!(window.IAX?IAX.agenteLigado():(window.IA_LIGADA&&IA_LIGADA())),chGr=!!(window.IAX&&IAX.ehGratis()),chRot=window.IAX?IAX.rotulo():'';
  const docs=c.repr?DOCS.filter(d=>d[0]==='previdenciario-incapaz'):DOCS;
  const EC=(k,tit,corpo,cls)=>`<div class="card ec${cls?' '+cls:''}${ed.has(k)?'':' lock'}" data-ec="${k}"><h2>${tit}<span class="esp"></span><button type="button" class="sec mini nolock" data-edit="${k}"${k==='serv'?' id="bSrvEd"':''}>${ed.has(k)?'▴ Fechar':'✎ Editar'}</button></h2>${corpo}</div>`;
  const A=c.andamento||[],atual=A.length?A[A.length-1]:null;
  const Hn=c.honorarios||{},Pg=Hn.pagamentos||[],pago=pagosDe(Hn).reduce((a,x)=>a+(Number(x.v)||0),0),hx=honExtra(c),tot=honTotal(c),falta=tot-pago;
  const zap=zapDe(c),mks=mkDe(c);
  /* entradas deste cliente guardadas em Financeiro → Lançamentos */
  const PVc=(await COFRE.previstos()).itens.filter(x=>x.t==='e'&&x.cid===c.id&&x.d);
  const resHon=c=>{const Hn=c.honorarios||{},pago=pagosDe(Hn).reduce((a,x)=>a+(Number(x.v)||0),0),fu=[...(Hn.pagamentos||[]).filter(x=>!caiu(x)),...PVc].sort((a,b)=>a.d.localeCompare(b.d)),hx=honExtra(c),tot=honTotal(c),falta=tot-pago,pcs=parcelasDe(c);const B=benDe(c),X=atrDe(c),mesN=t=>new Date(t).toLocaleDateString('pt-BR',{month:'long',year:'numeric'}),nota=[];
    if(B)nota.push(!B.parc?'<b>% do benefício:</b> informe quantas parcelas do benefício entram na conta.':`<b>${pcT(B.p)} do benefício:</b> ${B.parc} × ${brl(B.base)} = ${brl(B.base*B.parc)}; ${pcT(B.p)} disso = <b>${brl(B.v)}</b>. ${B.dig?'Base: o valor mensal digitado.':B.parto?'Base: salário mínimo da data do parto ('+brDia(B.parto)+').':'Base: salário mínimo de '+mesN(B.ref)+'.'}${B.dig&&B.dig<B.sm?` <span class="hal">O valor digitado é menor que o salário mínimo (${brl(B.sm)}).</span> <button type="button" class="hlk nolock" data-usasm>Usar o salário mínimo</button>`:''}${B.conta?'':' Entra na conta quando você informar a data do parto, ou quando o andamento tiver Protocolado, Aguardando parto ou Guia paga.'}`);
    const Q=pbDe(c);if(Q)nota.push(`<b>${Q.n===1?'1 parcela':Q.n+' parcelas'} do benefício:</b> ${Q.n} × ${brl(Q.base)} = <b>${brl(Q.v)}</b>. ${Q.dig?'Valor digitado.':Q.men?'Base: o valor mensal digitado acima.':Q.parto?'Base: salário mínimo da data do parto ('+brDia(Q.parto)+').':'Base: salário mínimo de '+mesN(Q.ref)+'.'}`);
    if(X)nota.push(X.conta?`<b>${pcT(X.p)} dos atrasados:</b> ${pcT(X.p)} de ${brl(X.val)} = ${brl(X.q)}${X.q<X.min?`; vale o mínimo de <b>${brl(X.min)}</b>`:''}.`:`<b>${pcT(X.p)} dos atrasados</b>${X.min?', mínimo de '+brl(X.min):''}: entra na conta quando você informar o valor dos atrasados.`);
    return `<div class="hsm"><span>Valor fixo: <b>${brl(Hn.valor)}</b></span>${hx&&hx.ben?`<span>+ ${hx.par?pcT(hx.ben.p)+' do benefício':'Benefício'}: <b>${brl(hx.ben.v)}</b></span>`:''}${hx&&hx.par?`<span>+ ${hx.par.n===1?'1 parcela':hx.par.n+' parcelas'} do benefício: <b>${brl(hx.par.v)}</b></span>`:''}${hx&&hx.atr?`<span>+ Atrasados: <b>${brl(hx.atr.v)}</b></span>`:''}${hx?`<span>Total: <b>${brl(tot)}</b></span>`:''}<span>Pago: <b>${brl(pago)}</b></span><span style="color:${tot&&falta<=0?'#2e7d32':'var(--ouro2)'}">${tot?(falta<=0?'<b>Quitado</b>'+(falta<0?' (pago a mais: '+brl(-falta)+')':''):'Falta: <b>'+brl(falta)+'</b>'):''}</span>${aReceber(c).semData>0.004?`<span title="Fica em Financeiro, na aba Previsão, até ter data">Sem data, só previsão: <b>${brl(aReceber(c).semData)}</b></span>`:''}${fu.map(x=>`<span class="arec">A receber em ${brDia(x.d)}: <b>${brl(x.v)}</b></span>`).join('')}</div>${nota.map(t=>`<div class="hnt">${t}</div>`).join('')}${pcs.length?`<div class="hpc">${pcs.map(x=>`<div class="${x.falta<=0?'ok':x.d&&diasAte(x.d)<0?'at':''}"><span>${x.n}ª parcela${x.d?' · '+brDia(x.d):''}</span><b>${brl(x.v)}</b><small${x.falta<=0||x.falta<x.v||(x.d&&diasAte(x.d)<0)?'':' class="arec"'}>${x.falta<=0?'paga':x.falta<x.v?'falta '+brl(x.falta):x.d&&diasAte(x.d)<0?'atrasada':'a receber'}</small></div>`).join('')}</div>`:''}`};
  const sumHon=resHon(c),bOn=benLig(c),nBR=v=>Number(v).toLocaleString('pt-BR',{minimumFractionDigits:2});
  if(hnAberta!==c.id)hnAberta=null;const hnAb=hnAberta===c.id;
  /* Informações contratuais: cada campo mostra "do contrato" (veio do contrato gerado) ou "a preencher", e continua editável */
  const Kc=c.contrato||null,DC=Hn.doContrato||{},Tc=Kc?COFRE.deContrato(Kc):null;
  const tgCt='<span class="tag">do contrato</span>',tgPre='<span class="tag pre">a preencher</span>';
  const vH=Number(Hn.valor)>0,oH=!!String(Hn.obs||'').trim();
  const chipVal=vH?(DC.valor!=null&&Number(Hn.valor)===DC.valor?tgCt:''):(Tc&&!Tc.valor?'<span class="tag">sem valor fixo (por êxito)</span>':tgPre);
  const chipObs=oH?(DC.obs&&Hn.obs===DC.obs?tgCt:''):tgPre;
  const podePuxar=!!Tc&&((Tc.valor>0&&!vH)||(!!Tc.obs&&!oH));
  const linhaCt=Tc?`<div class="rod" style="margin:0 0 8px">📄 Contrato gerado em ${brDia(Kc.d)} — ${esc(Kc.nome)}: ${esc(Tc.resumo)}.${podePuxar?' <button type="button" class="sec mini nolock" id="bPuxaCt">Puxar do contrato</button>':''}</div>`:'';
  const dica=(t,chip)=>(chip||t)?`<div style="font-size:11px;color:var(--mut);margin-top:4px;line-height:1.7">${chip||''}${chip&&t?' ':''}${t||''}</div>`:'';
  const pagLista=Pg.length||PVc.length?Pg.map((x,i)=>`<div class="arq"><div class="t"><b${caiu(x)?'':' class="arec"'}>${brl(x.v)}</b><span>${caiu(x)?'':'<span class="arec">A receber</span> · '}${x.d?new Date(x.d+'T12:00:00').toLocaleDateString('pt-BR'):''}${x.o?' · '+esc(x.o):''}</span></div><button class="perigo mini" data-pagx="${i}" title="Remover pagamento">−</button></div>`).join('')+PVc.map(x=>`<div class="arq"><div class="t"><b class="arec">${brl(x.v)}</b><span><span class="arec">A receber</span> · ${brDia(x.d)} · em Lançamentos</span></div></div>`).join(''):'<div class="vazio" style="padding:6px">Nenhum pagamento registrado.</div>';
  /* a conversa é confidencial: começa sempre fechada e só abre com um clique; trocar de cliente ou sair da tela fecha de novo */
  if(chAberta!==c.id)chAberta=null;const chAb=chAberta===c.id;
  const chatCard=`<div class="card${chAb?'':' fch'}" id="cChat"><h2><button type="button" id="chAbre" aria-expanded="${chAb}" aria-controls="chCorpo"><span>Agente de IA</span><small>${chMsgs.length?'conversa guardada':''}</small><i aria-hidden="true"></i></button>${chMsgs.length?'<button type="button" class="sec mini" id="chLimpa" title="Apagar esta conversa">Limpar</button>':''}</h2><div id="chCorpo"${chAb?'':' hidden'}>
    ${chOn?`<div class="chIa">✦ IA em uso: <b id="chRot">${esc(chRot)}</b><button type="button" class="sec mini" id="chTroca" title="Trocar a IA do agente">Trocar</button></div>`:''}
    <div class="chm" id="chMsgs">${chMsgs.length?chBolhas(chMsgs):`<div class="vazio" style="padding:14px 6px">${chOn?'Tire dúvidas ou peça ajuda sobre este caso. A conversa fica salva neste cliente.':'Conecte a sua IA no botão ✦ do topo, ou ligue a IA padrão em ⚙ → “Inteligência artificial”, para conversar com o agente sobre este caso.'}</div>`}</div>
    ${chOn?`<label style="display:flex;gap:8px;align-items:center;font-size:12px;cursor:pointer;margin:0 0 6px"><input type="checkbox" id="chDados" ${chFull.has(c.id)?'checked':''}> Incluir dados do cliente (nome, sexo, profissão, cidade, anotações)</label>
    <div id="chAnx"></div>
    <div class="linha"><button type="button" class="sec" id="chClip" title="Anexar foto ou PDF" aria-label="Anexar foto ou PDF"><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21.4 11.1-9.2 9.2a6 6 0 0 1-8.5-8.5l9.2-9.2a4 4 0 0 1 5.7 5.7l-9.2 9.2a2 2 0 0 1-2.8-2.8l8.5-8.5"/></svg></button><input type="file" id="chArq" accept="image/*,application/pdf" multiple hidden><textarea id="chTxt" maxlength="4000" placeholder="Pergunte sobre este caso… (Enter envia · Shift+Enter quebra a linha)"></textarea><button type="button" id="chEnv">Enviar</button></div>
    <div class="rod" style="margin:6px 0 0">${chGr?'<b id="chAv" style="color:var(--red,#b3261e)">⚠ IA gratuita da NVIDIA:</b> tudo o que for enviado fica registrado pela NVIDIA e pode ser usado para melhorar os produtos dela. Se marcar “Incluir dados do cliente”, nome, sexo, profissão, cidade e anotações vão junto. Não escreva CPF/RG na pergunta. Para dados do cliente, prefira conectar a sua IA (botão ✦ do topo). ':'Sem a caixa marcada, só vão o serviço, os andamentos e as datas — sem nome, CPF ou endereço. Não digite CPF/RG na pergunta. '}A IA pode errar: confira na fonte oficial.</div>`:''}</div></div>`;
  const Ls=[...(c.lembretes||[])].sort((a,b)=>(a.d||'')<(b.d||'')?-1:1);
  const prazos=[];Ls.filter(l=>!l.ok&&l.d).slice(0,6).forEach(l=>{const n=diasAte(l.d),q=n<0&&ehEvento(l);prazos.push(`<div class="arq"><div class="t"><b>${esc(l.t)}</b><span style="${n<0?'color:var(--red)':''}">${brDia(l.d)}${n===0?' · hoje':n<0?' · atrasado':' · em '+n+' dia(s)'}</span>${q?`<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:6px;font-size:12px">Já aconteceu? ${ctlResp('lem',l.id,estLemb(l),'ev')}${zapBtnAg(c,l,28)}</div>`:''}</div></div>`)});
  if(c.dpp){const n=diasAte(c.dpp);prazos.unshift(`<div class="arq"><div class="t"><b>🤰 Parto previsto</b><span>${brDia(c.dpp)}${n===0?' · hoje':n>0?' · em '+n+' dia(s)':' · há '+(-n)+' dia(s)'}${n>=0&&n<=30?' · pedido liberado desde '+brDia(somaDias(c.dpp,-28)):''}</span></div></div>`)}
  const diasAt=atual?Math.floor((Date.now()-atual.t)/864e5):0;
  const dadosCard=`<div class="card ec${ed.has('dados')?'':' lock'}" data-ec="dados" id="pDados" ${dadosAb||TESTE?'':'hidden'}><h2>Dados do cliente<span class="esp"></span><button type="button" class="sec mini nolock" data-edit="dados">${ed.has('dados')?'▴ Fechar':'✎ Editar'}</button></h2>
    ${c.repr?`<div class="g2">${[['nome','Nome do(a) beneficiário(a) (representado(a))'],['cpf','CPF do(a) beneficiário(a) (é o login do gov.br)'],['nasc','Data de nascimento'],['sexo','Sexo'],['cond','Condição']].map(([k,r])=>campo(k,r,c)).join('')}</div>`
    :`<div class="g2">${CAMPOS.map(([k,r])=>campo(k,r,c)).join('')}<div><label>Data provável do parto (DPP) — só gestante</label><input type="date" data-k="dpp" value="${esc(c.dpp||'')}"></div></div>`}
    <label class="ck" style="display:flex;gap:8px;align-items:center;margin-top:12px;cursor:pointer"><input type="checkbox" id="ckRep" ${c.repr?'checked':''}> Dados do representante <span style="font-weight:400;color:var(--mut)">(cliente menor ou incapaz)</span></label>
    ${c.repr?`<h2 style="margin:12px 0 0">Representante legal</h2><div class="g2">${REP.map(([k,r])=>campo(k,r,c.rep||{},'rep.')).join('')}</div>`:''}
    <div class="g2"><div><label>Origem do cliente</label><select data-k="origem"><option value="">—</option>${[...ORIGENS,...(c.origem&&!ORIGENS.includes(c.origem)?[c.origem]:[])].map(o=>`<option ${c.origem===o?'selected':''}>${esc(o)}</option>`).join('')}</select></div></div>
    <label>Observações</label><textarea data-k="notas">${esc(c.notas)}</textarea>
    <div class="linha" style="justify-content:flex-end;margin-top:12px"><button class="perigo nolock" id="bExcluir">Excluir cliente</button></div>
  </div>`;
  const tlItens=(()=>{const T=[];
    const tD=d=>d===hoje()?Date.now()-1:new Date(d+'T12:00:00').getTime();
    A.forEach(x=>T.push({t:x.t,i:'📌',x:x.e}));
    Pg.forEach(x=>{if(x.d)T.push({t:tD(x.d),i:'💰',x:(caiu(x)?'Pagamento recebido: ':'A receber: ')+brl(x.v)+(x.o?' ('+x.o+')':'')})});
    (c.lembretes||[]).forEach(l=>{if(l.d)T.push({t:tD(l.d),i:l.ok?'✅':'🗓',x:l.t+(l.ok?' (feito)':'')})});
    if(c.dpp)T.push({t:tD(c.dpp),i:'🤰',x:'Parto previsto'});
    (c.tlNotas||[]).forEach(n=>T.push({t:tD(n.d||hoje()),i:'📝',x:n.t,nid:n.id}));
    if(c.criado)T.push({t:c.criado,i:'👤',x:'Cadastro criado'});
    T.sort((a,b)=>b.t-a.t);const ag=Date.now();
    return T.length?`<div class="tlv">${T.slice(0,60).map(x=>`<div class="tli"><b>${x.i} ${esc(x.x)}</b><small>${new Date(x.t).toLocaleDateString('pt-BR')}${x.t>ag+43200000?' · agendado':''}</small>${x.nid?`<button class="x" data-tlx="${x.nid}" title="Remover anotação">×</button>`:''}</div>`).join('')}</div>`:'<div class="vazio" style="padding:8px">Nada ainda.</div>'})();
  P.innerHTML=`
  ${c.excluido?`<div class="aviso" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><span style="flex:1"><b>Cliente excluído</b> em ${new Date(c.excluido).toLocaleString('pt-BR')}. Os dados continuam guardados.</span><button id="bRestCli">Restaurar cliente</button><button class="btn" id="bApagaCli" style="border-color:#b03a2e;color:#b03a2e">Apagar definitivamente</button></div>`:''}
  <div class="card fh"><div class="fh1">
    <div style="flex:1;min-width:0"><h1 id="fNome" class="fnome" title="Clique para ver e editar os dados do cliente" tabindex="0">${pn(c.nome)} <span class="fseta">▾</span></h1>
      <div class="fsub"><span class="pnr">${esc(fmtCpf(c.cpf))||'sem CPF'}</span>${mks.length?'<span class="fmkh">'+mks.map(k=>`<span title="${esc(mkTit(c,k))}">${MARCAS[k].svg}</span>`).join('')+'</span>':''}<span class="fsv2">${(c.beneficios||[]).length?esc((c.beneficios||[]).join(' · ')):'serviço não definido'}</span></div></div>
    <div class="fbt">${zap?`<a class="zap" href="https://wa.me/${zap}" target="_blank" rel="noopener" title="WhatsApp" style="width:34px;height:34px">${ZAP_SVG}</a>`:''}<button type="button" class="sec" id="bGovTop" ${c.cpf?'':'disabled'}>🔗 Abrir Meu INSS</button><button type="button" class="sec" id="bContrTop">Gerar contrato</button></div>
    <div class="fsv"><button type="button" id="bSalvar" disabled>Salvar</button><button type="button" class="sec mini" id="bDescarta" hidden>Descartar</button></div>
  </div>
  <div class="tabs">${ABAS.map(([k,n])=>`<button type="button" class="${aba===k?'on':''}" data-aba="${k}">${n}</button>`).join('')}</div></div>
  ${dadosCard}

  <div class="tabp${aba==='resumo'?' on':''}" data-tab="resumo">
   <div class="duo">
    <div><div class="card"><h2>Situação</h2>${atual?`<div style="font-size:16px"><b>${esc(atual.e)}</b></div><div style="color:var(--mut);font-size:13px;margin-top:2px">desde ${new Date(atual.t).toLocaleDateString('pt-BR')} · ${diasAt>0?'há '+diasAt+' dia(s)':'hoje'}${diasAt>30&&!FINAIS.includes(atual.e)?' <b style="color:var(--red)">· parado</b>':''}</div>`:'<div class="vazio" style="padding:8px">Nenhum andamento registrado.</div>'}</div>
      <div class="card"><h2>Prazos e agenda</h2>${prazos.length?prazos.join(''):'<div class="vazio" style="padding:8px">Nada agendado.</div>'}</div>
      ${chatCard}</div>
    <div><div class="card${hnAb?'':' fch'}" id="cHonR"><h2><button type="button" id="hnAbre" aria-expanded="${hnAb}" aria-controls="hnCorpo"><span>Honorários</span><i aria-hidden="true"></i></button></h2><div id="hnCorpo"${hnAb?'':' hidden'}>
      ${Hn.valor||Hn.obs||hx?`<div style="font-size:13px">${Hn.obs?esc(Hn.obs):''}</div>`:''}${pagLista}${sumHon}</div></div>
      <div class="card"><h2>Linha do tempo <span class="esp"></span></h2>${tlItens}
        <div class="linha" style="margin-top:10px"><input type="text" id="tlTxt" placeholder="Anotar na linha do tempo (ligação, visita, observação…)" style="flex:2 1 200px;min-width:0"><input type="date" id="tlData" value="${hoje()}" style="flex:1 1 130px;min-width:0"><button class="mini" id="bTlAdd" title="Adicionar anotação">+</button></div></div></div>
   </div>
  </div>

  <div class="tabp${aba==='servicos'?' on':''}" data-tab="servicos"><div class="duo">
   ${EC('serv','Serviços contratados',`<div id="bens">${(c.beneficios||[]).length?(c.beneficios||[]).map((b,i)=>`<div class="arq"><div class="t"><b>${esc(b)}</b><span>${esc(MAT_NOME[matDe(c,b)])}</span></div><button class="perigo mini ed" data-menos="${i}" title="Remover">−</button></div>`).join(''):'<div class="vazio" style="padding:8px">Nenhum serviço contratado.</div>'}</div>
    <div class="mkw" style="margin-top:12px"><label class="ed" style="margin-top:0">Marcadores <span style="font-weight:400;color:var(--mut)">— aparecem na lista, ao lado do WhatsApp</span></label>
      <div class="linha${mkDe(c).length?'':' ed'}" style="gap:8px;flex-wrap:wrap;margin-bottom:8px">${(c.marcas||[]).filter(k=>window.MARCAS&&MARCAS[k]).map(k=>`<span class="mkc" title="${esc(MARCAS[k].nome)}">${MARCAS[k].svg}<button type="button" class="mkx" data-marcax="${k}" title="Remover ${esc(MARCAS[k].nome)}" aria-label="Remover">×</button></span>`).join('')+(mkDe(c).includes('idoso')&&!(c.marcas||[]).includes('idoso')?`<span class="mkc" title="${esc(mkTit(c,'idoso'))}">${MARCAS.idoso.svg}</span>`:'')||'<span style="color:var(--mut);font-size:13px">Nenhum marcador.</span>'}</div>
      <div class="ed" style="position:relative"><button type="button" class="sec" id="bMkAbre" style="width:100%;text-align:left;display:flex;justify-content:space-between;align-items:center">Escolha o marcador… <span>▾</span></button>
        <div id="mkMenu" hidden>${Object.keys(window.MARCAS||{}).filter(k=>!(c.marcas||[]).includes(k)&&!(k==='idoso'&&idosoAuto(c))).map(k=>`<button type="button" class="mkop" data-marcaadd="${k}" title="${esc(MARCAS[k].nome)}" aria-label="${esc(MARCAS[k].nome)}">${MARCAS[k].svg}</button>`).join('')||'<span style="color:var(--mut);font-size:13px;padding:4px 8px">Todos já escolhidos.</span>'}</div></div></div>
    <div class="ed" style="margin-top:10px"><label style="margin-top:0">Matéria do serviço</label><div class="cw" id="matChips" style="margin-bottom:8px">${MATERIAS.map(([m,n])=>`<button type="button" class="chipf${matSel===m?' on':''}" data-smat="${m}">${esc(n)}</button>`).join('')}</div>
    <div class="linha"><select id="selBen" style="flex:1;min-width:220px">${opcoesSrv(matSel)}</select><input type="text" id="outroBen" placeholder="Nome do serviço" hidden style="flex:1;min-width:200px"><button class="mini" id="bMais" title="Adicionar">+</button></div></div>`,'srvc'+(ed.has('serv')?' aberto':''))}
   <div>${EC('gov','Acesso gov.br / Meu INSS',`<div class="gov">
      <span class="k">Login</span><span class="v">${esc(fmtCpf(c.cpf))||'<i>informe o CPF acima</i>'}</span><button class="sec mini nolock" id="bCopLogin" ${c.cpf?'':'disabled'}>Copiar</button>
      <span class="k">Senha</span><span class="v">${c.govSenha?(mostraSenha?esc(c.govSenha):'••••••••••'):'<i style="color:var(--mut)">não cadastrada</i>'}</span>
      <span class="linha">${c.govSenha?`<button class="sec mini nolock" id="bVer">${mostraSenha?'Ocultar':'Mostrar'}</button><button class="sec mini nolock" id="bCopSenha">Copiar</button>`:''}</span>
    </div>
    <div class="linha" style="margin-top:10px;gap:8px"><button class="sec nolock" id="bGovAbre" ${c.cpf?'':'disabled'} title="Abre o Meu INSS (com a extensão instalada, já entra com CPF e senha)">🔗 Abrir Meu INSS</button></div>
    <div class="linha" style="margin-top:10px"><input type="password" id="novaSenha" placeholder="${c.govSenha?'Nova senha (substitui a atual)':'Digite a senha do gov.br'}" style="flex:1;min-width:200px" autocomplete="off"><button class="sec" id="bSenha">${c.govSenha?'Alterar':'Guardar'}</button>${c.govSenha?'<button class="perigo mini" id="bApagaSenha">Apagar senha</button>':''}</div>
    <div class="aviso" style="margin-bottom:0">A senha fica criptografada junto com os demais dados (cofre protegido pela sua senha mestra).</div>`)}</div>
  </div></div>

  <div class="tabp${aba==='andamento'?' on':''}" data-tab="andamento"><div class="duo">
   ${EC('and','Histórico de andamentos',A.length?`<div class="tlv">${A.map((x,i)=>[x,i]).reverse().map(([x,i])=>`<div class="tli${i===A.length-1?' atual':''}"><b>${esc(x.e)}</b><small>${i===A.length-1?'atual · ':''}${new Date(x.t).toLocaleDateString('pt-BR')}</small>${x.x?`<small style="display:block;color:var(--tx)">${esc(x.x)}</small>`:''}<button class="x" data-andx="${i}" title="Remover este andamento">×</button></div>`).join('')}</div>`:'<div class="vazio" style="padding:8px">Nenhum andamento registrado.</div>')}
   <div class="card"><h2>Novo andamento</h2>
    <label style="margin-top:0">O que aconteceu <span style="font-weight:400;color:var(--mut)">(texto livre)</span></label>
    <input type="text" id="outroAnd" placeholder="ex.: perícia remarcada para dia 12, INSS pediu exigência…">
    <div id="andSug" style="font-size:13px;color:var(--mut);margin:6px 0">A etapa padronizada é sugerida conforme o texto.</div>
    <label>Etapa padronizada</label>
    <select id="andEtapa"><option value="">(automática, pela sugestão)</option>${ETAPAS.map(([g,L])=>`<optgroup label="${g}">${L.map(n=>`<option>${esc(n)}</option>`).join('')}</optgroup>`).join('')}</select>
    <div class="linha" style="margin-top:10px;justify-content:flex-end"><button class="mini" id="bOutroAnd" title="Registrar">Registrar andamento</button></div>
    <details id="detAnd" ${andAberto?'open':''} style="margin-top:12px"><summary style="cursor:pointer;color:var(--ouro2);font-weight:600;font-size:13px">Atalhos: registrar só a etapa</summary>
    ${ETAPAS.map(([g,L])=>`<div style="margin-top:8px"><small style="color:var(--mut);font-weight:700">${g}</small><div class="cats" style="margin-top:3px">${L.map(n=>`<button class="cat" data-andadd="${esc(n)}">+ ${esc(n)}</button>`).join('')}</div></div>`).join('')}
    </details>
   </div>
  </div></div>

  <div class="tabp${aba==='documentos'?' on':''}" data-tab="documentos"><div class="duo">
   <div class="card" id="cGerar"><h2>Gerar documentos</h2>
    <div class="linha"><select id="selDoc" style="flex:1;min-width:220px">${docs.map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select><button id="bGerar">Abrir no gerador →</button></div>
    <div class="rod" style="margin:8px 0 0">Os dados do cliente entram preenchidos; você só escolhe a data.</div></div>
  <div class="card"><div id="cLido"></div><h2>Arquivos <span class="esp"></span><label class="btn mini" style="margin:0;cursor:pointer">+ Adicionar<input type="file" id="fAdd" multiple hidden></label></h2>
    ${arqs.length?arqs.map(a=>`<div class="arq">${icone(a.nome)}<div class="t"><b>${esc(a.nome)}</b><span>${a.origem?`<span class="tag">${esc(a.origem)}</span>`:''}${fmtData(a.data)} · ${fmtTam(a.tamanho)}</span></div>${/\.(pdf|jpe?g|png|webp|gif)$/i.test(a.nome)?`<button class="sec mini" data-ver="${a.id}">Ver</button>`:''}<button class="sec mini" data-baixar="${a.id}">Baixar</button><button class="perigo mini" data-del="${a.id}">Excluir</button></div>`).join(''):'<div class="vazio">Nenhum arquivo guardado.</div>'}
  </div></div></div>

  <div class="tabp${aba==='honorarios'?' on':''}" data-tab="honorarios"><div class="duo">
   ${EC('hon','Informações contratuais',`${linhaCt}<div class="linha"><div style="flex:1;min-width:130px"><label style="margin-top:0">Valor fixo combinado (R$)</label><input type="text" id="honVal" inputmode="decimal" placeholder="${Tc&&!Tc.valor?'sem valor fixo':'a preencher'}" value="${Hn.valor?esc(Number(Hn.valor).toLocaleString('pt-BR',{minimumFractionDigits:2})):''}">${dica('',chipVal)}</div>
      <div style="flex:2;min-width:170px"><label style="margin-top:0">Observação / forma de pagamento</label><input type="text" id="honObs" placeholder="a preencher" value="${esc(Hn.obs)}">${dica(oH?'':'ex.: 30% do êxito, entrada + parcelas',chipObs)}</div></div>
      <div class="linha"><div style="flex:1;min-width:120px"><label for="honN">Dividir em quantas parcelas</label><input type="text" id="honN" inputmode="numeric" placeholder="à vista" value="${Hn.parcN>1?esc(Hn.parcN):''}">${dica('vazio = à vista')}</div><div style="flex:1;min-width:150px"><label for="honIni">Vencimento da 1ª parcela</label><input type="date" id="honIni" value="${esc(Hn.parcIni||'')}">${dica('as outras vencem no mesmo dia dos meses seguintes')}</div></div>
      <div class="hop"><div class="hol"><input type="checkbox" id="honBenOn" aria-label="Cobrar percentual do benefício"${bOn?' checked':''}><input type="text" id="honBenP" class="pc" inputmode="decimal" aria-label="Percentual do benefício" value="${String(pctNum(Hn.benP,30)).replace('.',',')}"><label for="honBenOn">% do benefício</label></div>
       <div class="linha" id="honBen"${bOn?'':' hidden'}><div style="flex:1;min-width:120px"><label for="honParc">Quantas parcelas do benefício</label><input type="text" id="honParc" inputmode="numeric" placeholder="${ehMat(c)?'4':'ex.: 12'}" value="${Hn.smParc?esc(Hn.smParc):ehMat(c)?'4':''}">${dica(ehMat(c)?'padrão do salário-maternidade: 4. Pode mudar.':'')}</div><div style="flex:1;min-width:150px"><label for="honInicio">Mês da 1ª parcela do benefício</label><input type="month" id="honInicio" value="${esc(Hn.smInicio||'')}">${dica(ehMat(c)?'vazio = 60 dias após o parto ou o protocolo':'vazio = 60 dias após o protocolo/guia')}</div><div style="flex:1;min-width:150px"><label for="honParcVal">Quanto o cliente recebe por mês do benefício (R$)</label><input type="text" id="honParcVal" inputmode="decimal" placeholder="salário mínimo" value="${Hn.smVal?esc(nBR(Hn.smVal)):''}">${dica('vazio = salário mínimo')}</div></div></div>
      <div class="hop"><div class="hol"><input type="checkbox" id="honPbOn" aria-label="Cobrar parcelas inteiras do benefício"${Hn.pbOn?' checked':''}><input type="text" id="honPbN" class="pc" inputmode="numeric" aria-label="Quantas parcelas do benefício são o honorário" value="${esc(Hn.pbN||1)}"><label for="honPbOn">parcela(s) do benefício</label><span class="hpv"><label for="honPbV">R$</label><input type="text" id="honPbV" inputmode="decimal" aria-label="Valor de cada parcela do benefício" placeholder="${esc(nBR((pbDe({...c,honorarios:{...Hn,pbOn:true,pbVal:0}})||{}).base||0))}" value="${Hn.pbVal?esc(nBR(Hn.pbVal)):''}"><small>cada</small></span></div></div>
      <div class="hop"><div class="hol"><input type="checkbox" id="honAtrOn" aria-label="Cobrar percentual dos atrasados"${Hn.atrOn?' checked':''}><input type="text" id="honAtrP" class="pc" inputmode="decimal" aria-label="Percentual dos atrasados" value="${String(pctNum(Hn.atrP,50)).replace('.',',')}"><label for="honAtrOn">% dos atrasados</label></div>
       <div class="linha" id="honAtr"${Hn.atrOn?'':' hidden'}><div style="flex:1;min-width:120px"><label for="honAtrMin">Mínimo (R$)</label><input type="text" id="honAtrMin" inputmode="decimal" value="${esc(nBR(Hn.atrMin===undefined?5000:Hn.atrMin))}"></div><div style="flex:1;min-width:150px"><label for="honAtrVal">Valor dos atrasados (R$)</label><input type="text" id="honAtrVal" inputmode="decimal" placeholder="quando souber" value="${Hn.atrVal?esc(nBR(Hn.atrVal)):''}"></div></div></div><div id="honRes">${sumHon}</div>`)}
   ${EC('pag','Pagamentos',`<label style="margin-top:0">Pagamentos (os com data futura ficam em azul e só abatem no dia)</label>${pagLista}
      <div class="linha" style="margin-top:6px"><input type="text" id="pagVal" inputmode="decimal" placeholder="Valor (R$)" style="flex:1 1 90px;min-width:0"><input type="date" id="pagData" value="${hoje()}" style="flex:1 1 130px;min-width:0"><input type="text" id="pagObs" placeholder="Forma/local (Pix…)" style="flex:2 1 110px;min-width:0"><button class="mini" id="bPagMais" title="Registrar pagamento">+</button></div>`)}
  </div></div>

  <div class="tabp${aba==='agenda'?' on':''}" data-tab="agenda"><div class="duo">
   ${EC('lemb','Lembretes',Ls.length?Ls.map(l=>{const n=/^\d{4}-\d{2}-\d{2}$/.test(l.d||'')?diasAte(l.d):null,atras=!l.ok&&n!==null&&n<0;return `<div class="arq"><div class="t"><b style="${l.ok?'text-decoration:line-through;color:var(--mut)':''}">${esc(l.t)}</b><span style="${atras?'color:var(--red)':''}">${l.d?brDia(l.d):''}${n===0&&!l.ok?' · hoje':atras?' · atrasado':''}</span></div><span style="display:inline-flex;gap:8px;align-items:center;white-space:nowrap"><small style="color:var(--mut)">Feito?</small>${ctlResp('lem',l.id,estLemb(l),'tk',1)}</span><button class="perigo mini" data-lemx="${l.id}" title="Remover">−</button></div>`}).join(''):'<div class="vazio" style="padding:8px">Nenhum lembrete.</div>')}
   <div class="card"><h2>Agendar lembrete</h2>
    <div class="linha"><input type="text" id="lemTxt" placeholder="O que lembrar (ex.: perícia médica, audiência, visita…)" style="flex:2 1 180px;min-width:0"><input type="date" id="lemData" style="flex:1 1 130px;min-width:0"><button class="mini" id="bLemAdd" title="Agendar">+</button></div>
    <div style="font-size:12px;color:var(--mut);margin-top:6px">Aparece marcado no calendário (junto com os partos) e no popup de avisos. Com “audiência” no texto, entra em Audiências previstas no Painel.</div></div>
  </div></div>

  <div class="tabp${aba==='historico'?' on':''}" data-tab="historico"><div class="card"><details id="detHist" ${histAberto?'open':''}><summary style="cursor:pointer;color:var(--ouro2);font-weight:700;text-transform:uppercase;letter-spacing:.06em;font-size:13px">Histórico de alterações (${hist.length})</summary>
    <div style="margin-top:8px">${hist.length?hist.slice(0,80).map(h=>{const r=h.resumo||[];return `<div class="hist"><div class="quando">${new Date(h.t).toLocaleString('pt-BR')}</div><div>${r.slice(0,6).map(esc).join('<br>')}${r.length>6?`<br><i>+ ${r.length-6} alteração(ões)</i>`:''}</div>${h.antes||(h.arq&&!arqs.some(a=>a.id===h.arq))?`<button class="sec mini" data-rest="${h.id}" style="margin-top:5px">${h.arq?'Restaurar arquivo':'Voltar a antes desta alteração'}</button>`:''}</div>`}).join(''):'<div class="vazio">Nenhuma alteração registrada ainda.</div>'}${hist.length>80?'<div class="vazio">Mostrando as 80 mais recentes.</div>':''}</div>
  </details><div style="font-size:12px;color:var(--mut);margin-top:6px">Toda alteração fica registrada. Quem tem a senha mestra pode restaurar a versão anterior; a restauração também fica no histórico.</div></div></div>`;

  /* campos de cards fechados ficam travados até clicar em Editar */
  if(!TESTE)P.querySelectorAll('.ec.lock').forEach(k=>k.querySelectorAll('input,select,textarea,button').forEach(e=>{if(!e.classList.contains('nolock'))e.disabled=true}));
  const atualizaSv=()=>{const on=ed.size>0||mod;$('#bSalvar').disabled=!on;$('#bDescarta').hidden=!on};atualizaSv();
  P.oninput=P.onchange=e=>{if(e.target.closest&&e.target.closest('[data-k],#honVal,#honObs,#honParc,#honParcVal,#honInicio,[id^=honBen],[id^=honPb],[id^=honAtr],#honN,#honIni')){mod=true;atualizaSv();if(/^hon/.test(e.target.id)){const t={...c,honorarios:{...(c.honorarios||{})}};leHon(t);const r=$('#honRes'),b=$('#honBen'),x=$('#honAtr');if(r)r.innerHTML=resHon(t);if(b)b.hidden=!$('#honBenOn').checked;if(x)x.hidden=!$('#honAtrOn').checked;const pv=$('#honPbV'),pq=pbDe({...t,honorarios:{...t.honorarios,pbOn:true,pbVal:0}});if(pv&&pq)pv.placeholder=nBR(pq.base);if(/^honPb[NV]$/.test(e.target.id)&&e.type==='input'&&e.target.value.trim()&&!$('#honPbOn').checked){$('#honPbOn').checked=true;leHon(t);if(r)r.innerHTML=resHon(t)}}}};
  const leHon=c=>{const hv=P.querySelector('#honVal'),ho=P.querySelector('#honObs');if(hv){const v=numBR(hv.value);c.honorarios=c.honorarios||{};if(!hv.value.trim())c.honorarios.valor=0;else if(v>=0)c.honorarios.valor=v;if(ho)c.honorarios.obs=ho.value.trim();const hp=P.querySelector('#honParc'),hq=P.querySelector('#honParcVal');if(hp){const n=parseInt(hp.value,10);c.honorarios.smParc=n>0&&!(n===4&&ehMat(c)&&!c.honorarios.smParc)?n:0}   /* o 4 padrão não fica gravado: se o serviço mudar, ele sai junto */
   if(hq){const v=numBR(hq.value);c.honorarios.smVal=v>0?v:0}const hi=P.querySelector('#honInicio');if(hi)c.honorarios.smInicio=hi.value||'';const hn=P.querySelector('#honN'),hd=P.querySelector('#honIni'),bo=P.querySelector('#honBenOn'),ao=P.querySelector('#honAtrOn'),nv=k=>numBR(P.querySelector(k).value);if(bo){const H=c.honorarios;if(H.benOn!==undefined||bo.checked!==temUrb(c))H.benOn=bo.checked;H.benP=pctNum(nv('#honBenP'),30);const po=P.querySelector('#honPbOn');if(po&&(po.checked||H.pbOn)){H.pbOn=po.checked;const n=parseInt(P.querySelector('#honPbN').value,10);H.pbN=n>0?Math.min(n,120):1;H.pbVal=nv('#honPbV')>0?nv('#honPbV'):0}if(ao.checked||H.atrOn){H.atrOn=ao.checked;H.atrP=pctNum(nv('#honAtrP'),50);H.atrMin=nv('#honAtrMin')>=0?nv('#honAtrMin'):0;H.atrVal=nv('#honAtrVal')>0?nv('#honAtrVal'):0}}if(hn){const n=parseInt(hn.value,10);c.honorarios.parcN=n>1?Math.min(n,120):0}if(hd)c.honorarios.parcIni=hd.value||''}};
  const dados=()=>{P.querySelectorAll('[data-k]').forEach(e=>{const k=e.dataset.k;if(k.startsWith('rep.')){(c.rep=c.rep||{})[k.slice(4)]=e.value}else c[k]=e.value});c.cpf=fmtCpf(c.cpf);if(c.rep&&c.rep.cpf)c.rep.cpf=fmtCpf(c.rep.cpf);
    leHon(c)};
  P.querySelectorAll('[data-aba]').forEach(b=>b.onclick=()=>{aba=b.dataset.aba;P.querySelectorAll('[data-aba]').forEach(x=>x.classList.toggle('on',x===b));P.querySelectorAll('.tabp').forEach(t=>t.classList.toggle('on',t.dataset.tab===aba))});
  const abreAba=k=>{const b=P.querySelector(`[data-aba="${k}"]`);if(b)b.click()};
  $('#fNome').onclick=()=>{dadosAb=!dadosAb;$('#pDados').hidden=!dadosAb};$('#fNome').onkeydown=e=>{if(e.key==='Enter')$('#fNome').click()};
  P.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>{dados();const k=b.dataset.edit;ed.has(k)?ed.delete(k):ed.add(k);if(k==='serv')srvAberto=ed.has('serv');painel()});
  $('#bSalvar').onclick=async()=>{const hv=$('#honVal');if(hv&&hv.value.trim()&&!(numBR(hv.value)>=0))return toast('Valor inválido nos honorários');dados();await COFRE.salvar(c);clientes=await lerCli();ed.clear();mod=false;lista();painel();toast('Cliente salvo')};
  $('#bDescarta').onclick=async()=>{ed.clear();mod=false;clientes=await lerCli();painel();toast('Alterações descartadas')};
  $('#bGovTop').onclick=()=>{const b=$('#bGovAbre');if(b)b.click()};
  $('#bContrTop').onclick=()=>{abreAba('documentos');const s=$('#selDoc');if(s){const i=[...s.options].findIndex(o=>/contrato/i.test(o.text));if(i>=0)s.selectedIndex=i;s.focus()}};
  const ckr=$('#ckRep');if(ckr)ckr.onchange=()=>{dados();c.repr=ckr.checked;if(c.repr){c.rep=c.rep||{};c.cond=c.cond||'menor'}ed.add('dados');mod=true;painel()};
  P.querySelectorAll('[data-smat]').forEach(b=>b.onclick=()=>{matSel=b.dataset.smat;P.querySelectorAll('[data-smat]').forEach(x=>x.classList.toggle('on',x===b));$('#selBen').innerHTML=opcoesSrv(matSel);$('#outroBen').hidden=true;$('#outroBen').value=''});
  $('#selBen').onchange=e=>{$('#outroBen').hidden=e.target.value!=='__outro';if(!$('#outroBen').hidden)$('#outroBen').focus()};
  $('#bMais').onclick=async()=>{let v=$('#selBen').value;if(v==='__outro')v=$('#outroBen').value.trim();if(!v)return toast('Escolha o serviço');dados();c.beneficios=c.beneficios||[];if(c.beneficios.includes(v))return toast('Já está na lista');c.beneficios.push(v);(c.bmat=c.bmat||{})[v]=matSel;await COFRE.salvar(c);clientes=await lerCli();lista();painel()};
  const mkSalva=async f=>{dados();c.marcas=c.marcas||[];f();await COFRE.salvar(c);clientes=await lerCli();lista();painel()};
  if($('#bMkAbre')){$('#bMkAbre').onclick=e=>{e.stopPropagation();$('#mkMenu').hidden=!$('#mkMenu').hidden};document.addEventListener('click',()=>{const m=$('#mkMenu');if(m)m.hidden=true},{once:true});
    P.querySelectorAll('[data-marcaadd]').forEach(b=>b.onclick=()=>mkSalva(()=>{if(!c.marcas.includes(b.dataset.marcaadd))c.marcas.push(b.dataset.marcaadd)}))}
  P.querySelectorAll('[data-marcax]').forEach(b=>b.onclick=()=>mkSalva(()=>{c.marcas=c.marcas.filter(x=>x!==b.dataset.marcax)}));
  P.querySelectorAll('[data-menos]').forEach(b=>b.onclick=async()=>{dados();const rm=c.beneficios.splice(+b.dataset.menos,1)[0];if(c.bmat)delete c.bmat[rm];await COFRE.salvar(c);clientes=await lerCli();lista();painel()});
  const salvaHon=async(f)=>{dados();c.honorarios=c.honorarios||{};f(c.honorarios);await COFRE.salvar(c);clientes=await lerCli();painel()};
  {const bp=$('#bPuxaCt');if(bp)bp.onclick=()=>{const t=COFRE.deContrato(c.contrato);if(!t)return;salvaHon(h=>{const D=h.doContrato=h.doContrato||{};if(t.valor>0&&!(Number(h.valor)>0)){h.valor=t.valor;D.valor=t.valor}if(t.obs&&!String(h.obs||'').trim()){h.obs=t.obs;D.obs=t.obs}});toast('Puxado do contrato')}}
  $('#bPagMais').onclick=()=>{const v=numBR($('#pagVal').value);if(!(v>0))return toast('Informe o valor pago');const d=$('#pagData').value||hoje(),o=$('#pagObs').value.trim();salvaHon(h=>{(h.pagamentos=h.pagamentos||[]).push({id:COFRE.uid(),v,d,o})});toast(d>hoje()?'Lançado como a receber em '+brDia(d):'Pagamento registrado')};
  P.querySelectorAll('[data-pagx]').forEach(b=>b.onclick=()=>{if(!confirm('Remover este pagamento?'))return;salvaHon(h=>{h.pagamentos.splice(+b.dataset.pagx,1)})});
  const addAnd=async(n,txt)=>{const pd=padronizaAnd(n);if(!pd.e)return toast('Escreva o andamento ou escolha a etapa');if(ehJuntada(n)||ehJuntada(txt))return toast('Juntada de documento não entra como andamento');dados();const it={e:pd.e,t:Date.now()};if(txt&&semAc(txt)!==semAc(pd.e))it.x=txt;(c.andamento=c.andamento||[]).push(it);await COFRE.salvar(c);clientes=await lerCli();lista();painel();toast(pd.mapped&&semAc(n)!==semAc(pd.e)?'Padronizado como: '+pd.e:'Andamento: '+pd.e)};
  $('#detAnd').ontoggle=e=>{andAberto=e.target.open};
  P.querySelectorAll('[data-andadd]').forEach(b=>b.onclick=()=>addAnd(b.dataset.andadd));
  const sug=()=>{const v=$('#outroAnd').value,pd=padronizaAnd(v);$('#andSug').innerHTML=!v.trim()?'A etapa padronizada é sugerida conforme o texto.':pd.mapped?`Etapa sugerida: <b style="color:var(--tx)">${esc(pd.e)}</b>`:'Sem etapa correspondente — será registrado como digitado (ou escolha a etapa abaixo).'};
  $('#outroAnd').oninput=sug;
  const regAnd=()=>{const t=$('#outroAnd').value.trim(),et=$('#andEtapa').value;addAnd(et||t,t)};
  $('#bOutroAnd').onclick=regAnd;$('#outroAnd').onkeydown=e=>{if(e.key==='Enter')regAnd()};
  P.querySelectorAll('[data-andx]').forEach(b=>b.onclick=async()=>{dados();c.andamento.splice(+b.dataset.andx,1);await COFRE.salvar(c);clientes=await lerCli();lista();painel()});
  $('#bGovAbre').onclick=()=>{const cpf=String(c.cpf).replace(/\D/g,'');if(document.documentElement.dataset.locGovbr==='1'&&c.govSenha){window.postMessage({loc:'govbr-entrar',cpf,senha:c.govSenha,alvo:'inss'},location.origin);toast('Abrindo o Meu INSS e preenchendo…')}else{window.open('https://meu.inss.gov.br/','_blank','noopener');copia(cpf,'CPF (cole no login; a senha está no botão Copiar)')}};
  const salvaCl=async()=>{await COFRE.salvar(c,{semHistorico:true});clientes=await lerCli();lista();painel()};
  $('#bTlAdd').onclick=async()=>{const t=$('#tlTxt').value.trim();if(!t)return toast('Escreva a anotação');dados();const dN=$('#tlData').value||hoje();(c.tlNotas=c.tlNotas||[]).push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,5),t,d:dN,...(dN>hoje()?{ag:1}:{})});await salvaCl()};
  $('#tlTxt').onkeydown=e=>{if(e.key==='Enter')$('#bTlAdd').click()};
  P.querySelectorAll('[data-tlx]').forEach(b=>b.onclick=async()=>{dados();c.tlNotas=(c.tlNotas||[]).filter(n=>n.id!==b.dataset.tlx);await salvaCl()});
  {const h=$('#hnAbre');if(h)h.onclick=()=>poeHon(hnAberta!==c.id?c.id:null)}
  P.querySelectorAll('#hnCorpo [data-usasm]').forEach(b=>b.remove());
  {const R=$('#honRes');if(R)R.onclick=e=>{if(!e.target.closest('[data-usasm]'))return;const q=$('#honParcVal');if(q.disabled){ed.add('hon');dados();c.honorarios.smVal=0;mod=true;painel();return}q.value='';q.dispatchEvent(new Event('input',{bubbles:true}))}}
  {const ab=$('#chAbre');if(ab)ab.onclick=()=>poeChat(chAberta!==c.id?c.id:null,true)}
  {const box=$('#chMsgs');if(box)box.scrollTop=box.scrollHeight;
   if(box)box.onclick=async e=>{const b=e.target.closest('[data-chx],[data-chd]');if(!b||$('#chPens'))return;const cid=c.id,y=box.scrollTop,l=await COFRE.chat(cid);
     const mostra=(m,av)=>{const b2=$('#chMsgs');if(sel!==cid||!b2)return;b2.innerHTML=(m.length?chBolhas(m):'<div class="vazio" style="padding:14px 6px">Conversa vazia.</div>')+(av?'<div class="chd" role="status">'+av+' <button type="button" class="sec mini" data-chd="1">Desfazer</button></div>':'');b2.scrollTop=y;const lp=$('#chLimpa');if(lp)lp.hidden=!m.length};
     if(b.dataset.chd){if(!chApagada||chApagada.cid!==cid)return;const m=[...l];m.splice(Math.min(chApagada.i,m.length),0,chApagada.x);chApagada=null;await COFRE.salvarChat(cid,m);return mostra(m)}
     const i=+b.dataset.chx,x=l[i];if(!x)return;chApagada={cid,i,x};const m=l.filter((_,k)=>k!==i);if(m.length)await COFRE.salvarChat(cid,m);else await COFRE.limparChat(cid);mostra(m,x.r==='u'?'Pergunta apagada.':'Resposta apagada.')};
   const lim=$('#chLimpa');if(lim)lim.onclick=async()=>{if(!confirm('Apagar toda a conversa deste cliente com o agente de IA?'))return;await COFRE.limparChat(c.id);painel()};
   const bEnv=$('#chEnv'),tx=$('#chTxt');
   const bTr=$('#chTroca');if(bTr)bTr.onclick=()=>IAX.abrir();
   if(bEnv&&tx){
    $('#chDados').onchange=e=>{if(e.target.checked){chFull.add(c.id);if(chGr)toast('Atenção: os dados deste cliente vão para a IA gratuita (a NVIDIA registra o que recebe)')}else chFull.delete(c.id);desAnx()};
    const cidA=c.id,anx=()=>{let a=chAnx.get(cidA);if(!a)chAnx.set(cidA,a=[]);return a},desAnx=()=>{const b=$('#chAnx');if(!b||sel!==cidA)return;const L=anx(),P=ANEXO.prepara(L.filter(x=>x.raw),c,chFull.has(cidA));let i=0;
      b.innerHTML=L.map((x,k)=>{const p=x.raw?P[i++]:null;return '<div class="axL'+(x.erro?' er':'')+'"><b>📎 '+esc(x.n)+'</b><small>'+esc(x.erro||x.st||(x.pags>1?(x.lidas<x.pags?'li '+x.lidas+' de '+x.pags+' páginas':x.pags+' páginas'):'pronto')+(p&&p.cort&&x.lidas>=x.pags?' · parte não coube':''))+'</small>'+(p?'<button type="button" class="sec mini" data-axv="'+k+'">'+(x.ver?'Fechar':'Ver o que vai')+'</button>':'')+'<button type="button" class="chx2" data-axx="'+k+'" aria-label="Tirar o anexo '+esc(x.n)+'">×</button>'+(p&&x.ver?'<pre>'+esc(p.t)+'</pre>':'')+'</div>'}).join('')};
    desAnx();$('#chAnx').onclick=e=>{const v=e.target.closest('[data-axv]'),x=e.target.closest('[data-axx]');if(v){const a=anx()[+v.dataset.axv];a.ver=!a.ver;desAnx()}else if(x){anx().splice(+x.dataset.axx,1);desAnx()}};
    $('#chClip').onclick=async()=>{if(!(await ANEXO.aceito()))return IAX.abrir('docs');const a=$('#chArq');if(a)a.click()};
    $('#chArq').onchange=async e=>{const F=[...e.target.files];e.target.value='';for(const f of F){if(anx().length>=5){toast('Até 5 documentos por vez.');break}const a={n:f.name,st:'Na fila…'};anx().push(a);desAnx();
      try{Object.assign(a,await ANEXO.ler(f,t=>{a.st=t;const s=$('#chAnx');if(s)desAnx()}));a.st=''}catch(er){a.st='';a.erro=er.message||'Não consegui ler.'}desAnx()}};
    const envia=async()=>{
      if(anx().some(x=>x.st))return toast('Espere terminar de ler o documento.');
      const docs=ANEXO.prepara(anx().filter(x=>x.raw),c,chFull.has(c.id)).map(d=>({n:d.n,t:d.t})),q=tx.value.trim()||(docs.length?'Analise o documento anexado: resuma, aponte o que ajuda e o que atrapalha o pedido e diga o que falta.':'');if(!q||bEnv.disabled)return;
      const cid=c.id,completo=chFull.has(cid);bEnv.disabled=true;tx.disabled=true;
      const cx=$('#chMsgs');const vz=cx.querySelector('.vazio');if(vz)vz.remove();
      cx.insertAdjacentHTML('beforeend',`<div class="chb u" id="chPend">${docs.length?'<span class="axN">'+docs.map(d=>'<i>📎 '+esc(d.n)+'</i>').join('')+'</span>':''}${esc(q).replace(/\n/g,'<br>')}</div><div class="chb a" id="chPens"><i>Pensando…</i></div>`);cx.scrollTop=cx.scrollHeight;
      try{
        const hist=await COFRE.chat(cid);
        const minha={r:'u',t:q,...(docs.length?{x:docs}:{})},env=ANEXO.monta([...hist,minha]);
        const r=window.IAX?await IAX.conversar({mensagens:env,contexto:ctxIa(c,completo)}):await SYNC.chamarFuncao('ler-documento',{acao:'chat',mensagens:env,contexto:ctxIa(c,completo)});
        chAnx.delete(cid);const novo=[...hist,{...minha,d:Date.now()},{r:'a',t:r.resposta,d:Date.now(),m:r.modelo}];
        await COFRE.salvarChat(cid,novo);
        const c2=$('#chMsgs');if(sel===cid&&c2){desAnx();c2.innerHTML=chBolhas(novo);c2.scrollTop=c2.scrollHeight;const t2=$('#chTxt');if(t2){t2.value='';t2.disabled=false;t2.focus()}const b2=$('#chEnv');if(b2)b2.disabled=false;
          if(!$('#chLimpa')){const h2=$('#cChat h2');if(h2)h2.insertAdjacentHTML('beforeend','<button type="button" class="sec mini" id="chLimpa" title="Apagar esta conversa">Limpar</button>');const l2=$('#chLimpa');if(l2)l2.onclick=async()=>{if(!confirm('Apagar toda a conversa deste cliente com o agente de IA?'))return;await COFRE.limparChat(cid);painel()}}}
      }catch(e){
        const c2=$('#chMsgs');if(sel===cid&&c2){const p1=$('#chPend'),p2=$('#chPens');if(p1)p1.remove();if(p2)p2.remove();
          c2.insertAdjacentHTML('beforeend',`<div class="chb e">${esc(e.message||'Não consegui falar com a IA.')}</div>`);c2.scrollTop=c2.scrollHeight;
          const t2=$('#chTxt');if(t2){t2.disabled=false;t2.value=q;t2.focus()}const b2=$('#chEnv');if(b2)b2.disabled=false}
      }};
    bEnv.onclick=envia;tx.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();envia()}};
   }}
  $('#bLemAdd').onclick=async()=>{const t=$('#lemTxt').value.trim(),d=$('#lemData').value;if(!t)return toast('Escreva o lembrete');if(!d)return toast('Escolha a data');dados();(c.lembretes=c.lembretes||[]).push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),t,d});await COFRE.salvar(c,{semHistorico:true});clientes=await lerCli();lista();painel();toast('Lembrete agendado')};
  $('#lemTxt').onkeydown=e=>{if(e.key==='Enter')$('#bLemAdd').click()};
  ligaResp(P,(c2,est,box)=>{lista();if(box&&box.dataset.rre)painel();toast(est==='sim'?'Marcado como feito':est==='nao'?'Marcado: ainda não':'Desfeito')},dados);
  P.querySelectorAll('[data-lemx]').forEach(b=>b.onclick=async()=>{if(!confirm('Remover este lembrete?'))return;dados();c.lembretes=(c.lembretes||[]).filter(z=>z.id!==b.dataset.lemx);await COFRE.salvar(c,{semHistorico:true});clientes=await lerCli();lista();painel()});
  $('#bCopLogin').onclick=()=>copia(String(c.cpf).replace(/\D/g,''),'Login');
  if($('#bVer'))$('#bVer').onclick=()=>{mostraSenha=!mostraSenha;painel()};
  if($('#bCopSenha'))$('#bCopSenha').onclick=()=>copia(c.govSenha,'Senha');
  $('#bSenha').onclick=async()=>{const v=$('#novaSenha').value;if(!v)return toast('Digite a senha primeiro');dados();c.govSenha=v;await COFRE.salvar(c);clientes=await lerCli();mostraSenha=false;painel();toast('Senha guardada')};
  if($('#bApagaSenha'))$('#bApagaSenha').onclick=async()=>{if(!confirm('Apagar a senha do gov.br deste cliente?'))return;dados();delete c.govSenha;await COFRE.salvar(c);clientes=await lerCli();painel();toast('Senha apagada')};
  $('#fAdd').onchange=async e=>{const fs=[...e.target.files];for(const f of fs)await COFRE.addArquivo(c.id,{nome:f.name,tipo:f.type,origem:'Adicionado',blob:f});painel();toast('Arquivo(s) guardado(s)');leArquivos(c.id,fs)};
  desLido(c);
  P.querySelectorAll('[data-baixar]').forEach(b=>b.onclick=async()=>{const a=arqs.find(x=>x.id===b.dataset.baixar),bl=await COFRE.lerArquivo(a.id),u=document.createElement('a');u.href=URL.createObjectURL(bl);u.download=a.nome;document.body.appendChild(u);u.click();setTimeout(()=>{URL.revokeObjectURL(u.href);u.remove()},4000)});
  P.querySelectorAll('[data-ver]').forEach(b=>b.onclick=async()=>{const a=arqs.find(x=>x.id===b.dataset.ver);let bl=await COFRE.lerArquivo(a.id);const pdf=/\.pdf$/i.test(a.nome);bl=new Blob([bl],{type:pdf?'application/pdf':(bl.type&&bl.type.startsWith('image/')?bl.type:'image/'+(a.nome.split('.').pop().toLowerCase().replace('jpg','jpeg')))});const url=URL.createObjectURL(bl),m=document.createElement('div');m.style.cssText='position:fixed;inset:0;z-index:50;background:rgba(0,0,0,.75);display:flex;flex-direction:column;padding:12px;gap:8px';m.innerHTML=`<div style="display:flex;gap:10px;align-items:center;color:#fff"><b style="flex:1;overflow-wrap:anywhere">${esc(a.nome)}</b><button id="mFecha">Fechar ✕</button></div>`+(pdf?`<iframe src="${url}" style="flex:1;border:0;background:#fff;border-radius:6px"></iframe>`:`<div style="flex:1;overflow:auto;text-align:center"><img src="${url}" style="max-width:100%;border-radius:6px"></div>`);document.body.appendChild(m);const f=()=>{m.remove();URL.revokeObjectURL(url)};m.querySelector('#mFecha').onclick=f;m.onclick=e=>{if(e.target===m)f()}});
  P.querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{if(!confirm('Excluir este arquivo? Ele fica registrado no histórico e pode ser restaurado.'))return;await COFRE.arquivoParaLixeira(b.dataset.del);histAberto=true;painel()});
  $('#detHist').ontoggle=e=>{histAberto=e.target.open};
  P.querySelectorAll('[data-rest]').forEach(b=>b.onclick=async()=>{if(!confirm('Restaurar? O cadastro volta ao estado de antes dessa alteração, desfazendo também o que foi alterado depois dela. A restauração fica registrada no histórico, então dá para desfazer.'))return;try{const r=await COFRE.restaurar(b.dataset.rest);clientes=await lerCli();histAberto=true;lista();painel();toast(r==='arquivo'?'Arquivo restaurado':'Versão restaurada')}catch(e){alert(e.message)}});
  if($('#bApagaCli'))$('#bApagaCli').onclick=async()=>{if(!confirm('APAGAR DEFINITIVAMENTE '+(c.nome||'este cliente')+'?\n\nOs dados, os arquivos e o histórico dele serão destruídos, aqui e na nuvem. Isso NÃO pode ser desfeito.'))return;await COFRE.apagarDefinitivo(c.id);clientes=await lerCli();sel=null;if(!clientes.some(x=>x.excluido))verExcl=false;lista();painel();toast('Cliente apagado definitivamente')};
  if($('#bRestCli'))$('#bRestCli').onclick=async()=>{delete c.excluido;await COFRE.salvar(c);clientes=await lerCli();verExcl=false;lista();painel();toast('Cliente restaurado')};
  $('#bGerar').onclick=()=>{dados();try{sessionStorage.setItem('prefill',JSON.stringify(paraGerador(c)))}catch(e){}const u='gerador.html?doc='+$('#selDoc').value+'&cliente='+c.id;if(window.SHELLAPI&&SHELLAPI.gerador)SHELLAPI.gerador(u);else location.href=u};
  $('#bExcluir').onclick=async()=>{if(!confirm('Excluir '+(c.nome||'este cliente')+'? Ele vai para “Excluídos” e pode ser restaurado.'))return;dados();c.excluido=Date.now();await COFRE.salvar(c);clientes=await lerCli();sel=visiveis()[0]?visiveis()[0].id:null;lista();painel();toast('Cliente excluído (pode ser restaurado em “Ver excluídos”)')};
}
/* ---------- arquivos adicionados na ficha: a IA lê e oferece preencher só o que está vazio ---------- */
const LIDO=new Map();   /* cliente → {lendo, itens:[{arq,titulo,resumo,campos:{k:v},dif:{k:v}}]} */
const CN={nome:'Nome',cpf:'CPF',rg:'RG',nasc:'Nascimento',end:'Endereço',cep:'CEP',cid:'Cidade'};
async function leArquivos(cid,fs){
  fs=fs.filter(f=>/^image\//.test(f.type)||f.type==='application/pdf');
  if(!fs.length||!window.OCR_AUTO||!(window.IA_LEITURA&&await IA_LEITURA()))return;
  const L=LIDO.get(cid)||{lendo:0,itens:[]};LIDO.set(cid,L);L.lendo+=fs.length;const mostra=()=>{const c=clientes.find(x=>x.id===cid);if(c&&sel===cid)desLido(c)};mostra();
  const naFila=fn=>{const p=fila.then(fn);fila=p.catch(()=>{});return p};
  await Promise.all(fs.map(async f=>{try{const r=await OCR_AUTO(f,()=>{},naFila),o=r.o,d=r.tipo==='benef'?{nome:o.fnome,cpf:o.fcpf,nasc:o.fnasc}:{...o,nasc:r.extra&&r.extra.nasc};
    const v={};for(const k in CN)if(d[k])v[k]=d[k];L.itens.push({arq:f.name,tipo:r.tipo,titulo:r.titulo,resumo:r.resumo,v,duv:Object.keys(o._duv||{}).map(k=>({fnome:'nome',fcpf:'cpf',fnasc:'nasc'}[k]||k))})}catch(e){console.warn(e)}L.lendo--;mostra()}))}
function desLido(c){const el=$('#cLido');if(!el)return;const L=LIDO.get(c.id);if(!L||(!L.lendo&&!L.itens.length)){el.innerHTML='';return}
  const lim=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^A-Za-z0-9]/g,'').toLowerCase();
  /* representado: o documento pode ser dele ou do representante. Decide pelo CPF ou nome; sem certeza, não oferece preencher */
  const alvo=it=>{if(!c.repr)return[c,''];if(it.tipo==='benef')return[c,''];const r=c.rep||{},b=(p)=>it.v.cpf&&lim(p.cpf)===lim(it.v.cpf)||it.v.nome&&lim(p.nome)===lim(it.v.nome);return b(r)?[r,'rep.']:b(c)?[c,'']:it.tipo==='end'?[r,'rep.']:null};
  const de=(p,it)=>it.tipo!=='end'&&it.v.cpf&&p.cpf&&lim(p.cpf)!==lim(it.v.cpf);
  let algum=false;
  el.innerHTML='<div class="nLido"><b>🤖 '+(L.lendo?'Lendo '+(L.lendo===1?'o documento':L.lendo+' documentos')+'…':'O que eu li')+'</b>'+L.itens.map((it,i)=>{const A=alvo(it),p=A&&A[0],outro=p&&de(p,it),vaz=p&&!outro?Object.keys(it.v).filter(k=>!String(p[k]||'').trim()):[],dif=p&&!outro&&it.tipo!=='outro'?Object.keys(it.v).filter(k=>String(p[k]||'').trim()&&lim(p[k])!==lim(it.v[k])&&k!=='end'):[];if(vaz.length)algum=true;it._v=vaz;it._a=A;
    const mv=(k,v)=>k==='nasc'?String(v).split('-').reverse().join('/'):v;
    return `<div class="nLi"><b>${esc(it.titulo)}</b> <small>${esc(it.arq)}</small>${it.resumo?`<div class="nRs">${esc(it.resumo)}</div>`:''}${outro?'<div class="nAv">⚠ O CPF deste documento é de outra pessoa.</div>':!A?'<div class="nAv">Não sei se é do(a) cliente ou do(a) representante. Confira.</div>':''}${vaz.map(k=>`<div>${CN[k]}: <b>${esc(mv(k,it.v[k]))}</b>${it.duv.includes(k)?' <span class="nAv">confira com o documento</span>':''}</div>`).join('')}${dif.map(k=>`<div class="nAv">⚠ ${CN[k]} diferente da ficha: no documento está <b>${esc(mv(k,it.v[k]))}</b></div>`).join('')}</div>`}).join('')+
    (L.lendo?'':`<div class="linha" style="margin-top:8px">${algum?'<button type="button" class="mini" id="ldP">Preencher o que está vazio na ficha</button>':''}<button type="button" class="sec mini" id="ldX">Fechar</button></div>`)+'</div>';
  if($('#ldX'))$('#ldX').onclick=()=>{LIDO.delete(c.id);desLido(c)};
  if($('#ldP'))$('#ldP').onclick=async()=>{let n=0;for(const it of L.itens){const A=it._a;if(!A)continue;const p=A[1]?(c.rep=c.rep||{}):c;for(const k of it._v)if(!String(p[k]||'').trim()){p[k]=k==='cpf'?fmtCpf(it.v[k]):it.v[k];n++}}
    await COFRE.salvar(c);clientes=await lerCli();LIDO.delete(c.id);lista();painel();toast(n+(n===1?' campo preenchido':' campos preenchidos'))}}
/* ---------- novo cliente: documentos (lidos por OCR) ou digitação manual ---------- */
let fila=Promise.resolve(),ocupado=0;
function novoFluxo(){
  sel=null;lista();
  const nd={o:{},arq:[]};  /* arq: {f,rot,origem} */
  const P=$('#painel');
  const slot=(id,tit,sub,mult)=>`<label class="up" style="display:block;border:2px dashed var(--ouro);background:var(--up);border-radius:10px;padding:12px;margin-bottom:10px;cursor:pointer"><b id="t_${id}">${tit}</b><div style="font-size:12px;color:var(--mut)">${sub}</div><input type="file" id="${id}" accept="image/*,application/pdf" ${mult?'multiple':''} hidden><div class="st" id="st_${id}" style="font-size:12px;margin-top:6px"></div></label>`;
  P.innerHTML=`<div class="card"><h2>Novo cliente <span class="esp"></span><button class="sec mini" id="nCancela">Cancelar</button></h2>
    <label class="up nTudo" id="nTudoL"><b>Enviar todos os documentos</b><div style="font-size:12.5px;color:var(--mut)">Identidade ou CNH, comprovante de endereço, certidão, laudo… Escolha tudo de uma vez: eu separo e leio cada um.</div><input type="file" id="nTudo" accept="image/*,application/pdf" multiple hidden></label>
    <div id="nIaSt" class="nIaSt"></div>
    <div id="nRes" aria-live="polite"></div>
    ${COFRE.demo?'<button type="button" class="sec mini" id="nEx" style="margin-bottom:10px">Ver com documentos de exemplo (leitura simulada)</button>':''}
    <details class="nSep"><summary>Prefiro enviar um por um</summary>
    ${slot('nIdent','Identidade / CNH / documento com foto','foto, PDF ou imagem — frente (e verso, se precisar)',true)}
    ${slot('nEnd','Comprovante de endereço','conta de luz/água/telefone etc.')}
    ${slot('nCert','Certidão de nascimento, identidade ou CNH do(a) beneficiário(a)','da filha/do filho/incapaz representado(a). Ao enviar, o cadastro fica no nome do(a) representado(a), e a identidade e o comprovante acima passam a ser do(a) representante. Sem esse documento, o cliente é o próprio beneficiário.')}
    <label class="up" style="display:block;border:2px dashed var(--bd);border-radius:10px;padding:12px;margin-bottom:10px;cursor:pointer"><b>Outros documentos</b><div style="font-size:12px;color:var(--mut)">um por vez — só vai para os arquivos do cliente (não é lido)</div><input type="file" id="nOut" hidden><div id="nOutLista" style="margin-top:6px"></div></label></details>
    <div class="linha" style="margin-top:6px"><button id="nVai" disabled>Continuar →</button><button class="sec" id="nManual">Digitar manualmente</button><button class="sec" id="nManualRep">Digitar manualmente — cliente representado(a)</button></div>
  </div>`;
  const status=(id,t)=>{$('#st_'+id).innerHTML=t};
  /* ---- envio de tudo de uma vez ---- */
  const NMS={nome:'Nome',cpf:'CPF',rg:'RG',end:'Endereço',cep:'CEP',cid:'Cidade',fnome:'Nome',fcpf:'CPF',fnasc:'Nascimento',fsexo:'Sexo'};
  const naFila=fn=>{const p=fila.then(fn);fila=p.catch(()=>{});return p};
  const vmost=(k,v)=>k==='fnasc'?String(v).split('-').reverse().join('/'):k==='fsexo'?(v==='F'?'Feminino':'Masculino'):v;
  const desRes=()=>{const L=nd.arq.filter(a=>a.auto);$('#nRes').innerHTML=L.map(a=>{const i=nd.arq.indexOf(a),r=a.r,o=r&&r.o||{},dv=o._duv||{};
    return `<div class="nDoc${r?'':' lendo'}"><div class="nDt"><b>${esc(r?r.titulo:a.f.name)}</b>${r?`<small>${esc(a.f.name)}</small>`:''}<button type="button" class="nDx" data-nx="${i}" aria-label="Tirar ${esc(a.f.name)}">×</button></div>${!r?`<small class="nSt">${esc(a.st||'Na fila…')}</small>`:a.erro?`<small class="nSt">⚠ ${esc(a.erro)}. O arquivo vai para a pasta do cliente do mesmo jeito.</small>`:
     (r.resumo?`<div class="nRs">${esc(r.resumo)}</div>`:'')+(r.keys.length?`<dl>${r.keys.filter(k=>o[k]).map(k=>`<div${k in dv?' class="dv"':''}><dt>${NMS[k]}</dt><dd>${esc(vmost(k,o[k]))}${(o._conf||[]).includes(k)?' <i title="As duas leituras deram igual">✔ conferido</i>':(o._ia||[]).includes(k)?' <i class="ia" title="Só a IA leu este campo">🤖 lido pela IA</i>':''}${k in dv?`<span class="nDv">${dv[k]?`As leituras discordaram. Qual está no documento?<span><button type="button" class="mini" data-nk="${i}|${k}|a">${esc(vmost(k,o[k]))}</button><button type="button" class="sec mini" data-nk="${i}|${k}|b">${esc(vmost(k,dv[k]))}</button></span>`:'Leitura incerta: confira com o documento.'}</span>`:''}</dd></div>`).join('')}</dl>${r.keys.some(k=>!o[k])?`<small class="nSt">Não achei: ${r.keys.filter(k=>!o[k]).map(k=>NMS[k]).join(', ')}</small>`:''}`:(r.resumo?'':'<small class="nSt">Vai para os arquivos do cliente.</small>'))+(o._iaErro?`<small class="nSt">IA indisponível agora: ${esc(o._iaErro)}. Usei só o leitor do aparelho.</small>`:'')}</div>`}).join('');
    $('#nRes').querySelectorAll('[data-nx]').forEach(b=>b.onclick=()=>{nd.arq.splice(+b.dataset.nx,1);atualiza()});
    $('#nRes').querySelectorAll('[data-nk]').forEach(b=>b.onclick=()=>{const [i,k,q]=b.dataset.nk.split('|'),o=nd.arq[+i].r.o;if(q==='b')o[k]=o._duv[k];delete o._duv[k];desRes()})};
  const recebe=(fs,ler)=>{for(const f of fs){const a={f,rot:'Outro',origem:'Enviado',auto:true};nd.arq.push(a);ocupado++;
    ler(f,t=>{a.st=t;const el=$('#nRes');if(el&&!a.r)desRes()}).then(r=>{a.r=r;a.rot=r.tipo==='ident'?'Identidade':r.tipo==='end'?'Comprovante de endereço':r.tipo==='benef'?(/certid/i.test(r.titulo)?'Certidão de nascimento':'Documento do(a) beneficiário(a)'):'Outro'})
     .catch(e=>{console.warn(e);a.erro=e.message||'Não consegui ler';a.r={tipo:'outro',titulo:'Outro',o:{},keys:[]}}).then(()=>{ocupado--;if($('#nRes'))atualiza()})}atualiza()};
  /* duas identidades de pessoas diferentes: a do menor de 18 é do(a) beneficiário(a) */
  const separa=()=>{const I=nd.arq.filter(a=>a.auto&&a.r&&a.r.tipo==='ident'),id=x=>String(x.r.o.cpf||'').replace(/\D/g,'')||String(x.r.o.nome||'').toLowerCase();
    if(nd.arq.some(a=>ehBenef(a.rot)))return;if(new Set(I.map(id).filter(Boolean)).size<2)return;
    const lim=new Date();lim.setFullYear(lim.getFullYear()-18);const men=I.filter(a=>a.r.extra&&a.r.extra.nasc&&new Date(a.r.extra.nasc)>lim);if(!men.length||men.length===I.length)return;
    men.forEach(a=>{a.rot='Documento do(a) beneficiário(a)';const o=a.r.o;a.r.o={fnome:o.nome,fcpf:o.cpf,fnasc:a.r.extra.nasc,fsexo:a.r.extra.sexo};a.r.tipo='benef';a.r.titulo='Documento do(a) beneficiário(a)';a.r.keys=['fnome','fcpf','fnasc','fsexo']})};
  const junta=()=>{let pri='';for(const a of nd.arq){if(!a.auto||!a.r)continue;const o=a.r.o;
    if(a.r.tipo==='ident'){const q=String(o.cpf||o.nome||'').replace(/[.\-]/g,'').toLowerCase();if(pri&&q&&q!==pri&&o.cpf)continue;if(!pri)pri=q}
    a.r.keys.forEach(k=>{if(o[k]&&!nd.o[k])nd.o[k]=o[k]});if(a.r.extra){if(a.r.extra.nasc&&!nd.o.nasc)nd.o.nasc=a.r.extra.nasc;if(a.r.extra.sexo&&!nd.o.sexo)nd.o.sexo=a.r.extra.sexo}}};
  const atualiza=()=>{separa();desRes();const rp=nd.arq.some(a=>ehBenef(a.rot));$('#t_nIdent').textContent=rp?'Identidade / CNH do representante':'Identidade / CNH / documento com foto';$('#t_nEnd').textContent=rp?'Comprovante de endereço do representante':'Comprovante de endereço';$('#nVai').disabled=ocupado>0||!nd.arq.length;$('#nOutLista').innerHTML=nd.arq.filter(a=>a.rot==='Outro'&&!a.auto).map(a=>`<div style="font-size:13px">${esc(a.f.name)} <a href="#" data-x="${nd.arq.indexOf(a)}" style="color:var(--red)">remover</a></div>`).join('');
    P.querySelectorAll('[data-x]').forEach(x=>x.onclick=e=>{e.preventDefault();nd.arq.splice(+x.dataset.x,1);atualiza()})};
  const ocr=(id,rot,ext,keys,NOMES)=>{$('#'+id).onchange=e=>{
    const fs=[...e.target.files];e.target.value='';if(!fs.length)return;
    fs.forEach(f=>nd.arq.push({f,rot,origem:'Enviado'}));ocupado++;atualiza();status(id,'Na fila…');
    const iaH=window.OCR_IA_INICIA?OCR_IA_INICIA(fs,ext):undefined;   /* a IA começa já, sem esperar a fila */
    fila=fila.then(async()=>{
      try{if(!window.Tesseract||!window.OCR_LER)throw new Error('motor de leitura não carregou — recarregue a página');
        const o=await OCR_LER(fs,OCR_EXTRATORES[ext],keys,t=>status(id,t),iaH);
        keys.forEach(k=>{if(o[k]&&!nd.o[k])nd.o[k]=o[k]});
        if(o._tipo==='id')nd.arq.forEach(a=>{if(fs.includes(a.f)&&a.rot==='Certidão de nascimento')a.rot='Documento do(a) beneficiário(a)'});
        const ia=o._ia||[],achou=keys.filter(k=>o[k]&&!ia.includes(k)),falta=keys.filter(k=>!o[k]);
        status(id,((achou.length?'✔ Li: '+achou.map(k=>NOMES[k]).join(', '):'')+(falta.length?(achou.length?'<br>':'')+'⚠ Não consegui ler: '+falta.map(k=>NOMES[k]).join(', ')+' — complete na ficha':'')+(window.OCR_IA_NOTA?OCR_IA_NOTA(o,NOMES):'')).replace(/^<br>/,''));
      }catch(err){status(id,'⚠ '+esc(err.message));console.error(err)}
      ocupado--;atualiza()})}};
  ocr('nIdent','Identidade','ident',['nome','cpf','rg'],{nome:'nome',cpf:'CPF',rg:'RG'});
  ocr('nEnd','Comprovante de endereço','end',['end','cep','cid'],{end:'endereço',cep:'CEP',cid:'cidade/UF'});
  ocr('nCert','Certidão de nascimento','cert',['fnome','fcpf','fnasc','fsexo'],{fnome:'nome do(a) beneficiário(a)',fcpf:'CPF do(a) beneficiário(a)',fnasc:'data de nascimento',fsexo:'sexo'});
  $('#nTudo').onchange=e=>{const fs=[...e.target.files];e.target.value='';if(!fs.length)return;if(!window.OCR_AUTO||!window.Tesseract)return toast('O leitor não carregou. Recarregue a página.');recebe(fs,(f,st)=>OCR_AUTO(f,st,naFila))};
  {const z=$('#nTudoL');['dragover','dragenter'].forEach(v=>z.addEventListener(v,e=>{e.preventDefault();z.classList.add('sobre')}));['dragleave','drop'].forEach(v=>z.addEventListener(v,()=>z.classList.remove('sobre')));z.addEventListener('drop',e=>{e.preventDefault();const fs=[...e.dataTransfer.files].filter(f=>/^image\/|pdf$/i.test(f.type)||/\.pdf$/i.test(f.name));if(fs.length)recebe(fs,(f,st)=>OCR_AUTO(f,st,naFila))})}
  (async()=>{const on=window.IA_LEITURA&&await IA_LEITURA(),el=$('#nIaSt');if(!el)return;
    el.innerHTML=COFRE.demo?'':on?'🤖 <b>Leitura com IA ligada.</b> Ela lê junto com o leitor do aparelho e um confere o outro.':'Leitura só pelo aparelho. <button type="button" class="sec mini" id="nIaLiga">Ligar a leitura com IA</button>';
    if($('#nIaLiga'))$('#nIaLiga').onclick=()=>{try{if(localStorage.getItem('ia.on')==='0')localStorage.removeItem('ia.on')}catch(e){}IAX.abrir('docs');const m=$('#mIa');if(m){const ob=new MutationObserver(async()=>{if(!m.hidden)return;ob.disconnect();if($('#nIaSt')&&await IA_LEITURA())$('#nIaSt').innerHTML='🤖 <b>Leitura com IA ligada.</b> Ela lê junto com o leitor do aparelho e um confere o outro.'});ob.observe(m,{attributes:true,attributeFilter:['hidden']})}}})();
  if($('#nEx'))$('#nEx').onclick=()=>{$('#nEx').hidden=true;
    const E=[[1500,'IMG_2041.jpg',{tipo:'ident',titulo:'Carteira de identidade',keys:['nome','cpf','rg'],extra:{nasc:'1987-05-14',sexo:'M'},o:{nome:'ROGÉRIO VALÉRIO ANTÔNIO BRANDÃO',cpf:'731.286.450-35',rg:'4821937 SSP/GO',_conf:['cpf','rg'],_duv:{nome:'ROGÉRIO VALERO ANTONIO BRANDAO'}}}],
     [2300,'conta-de-luz.pdf',{tipo:'end',titulo:'Conta de energia',keys:['end','cep','cid'],o:{end:'Rua das Acácias, Nr. 120, Qd. 8 Lt. 4, Setor Central',cep:'75640-000',cid:'Piracanjuba/GO',_conf:['cep','cid'],_ia:['end']}}],
     [3000,'digitalizacao3.pdf',{tipo:'outro',titulo:'Laudo médico ortopédico',resumo:'Laudo de 10/12/2026: lesão no joelho direito, com indicação de 90 dias de afastamento do trabalho.',keys:[],o:{}}]];
    let i=0;recebe(E.map(x=>new File(['exemplo'],x[1],{type:/pdf$/.test(x[1])?'application/pdf':'image/jpeg'})),(f,st)=>{const [ms,,r]=E[i++];setTimeout(()=>st('🤖 Lendo e conferindo…'),250);return new Promise(ok=>setTimeout(()=>ok(JSON.parse(JSON.stringify(r))),ms))})};
  $('#nOut').onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f)return;nd.arq.push({f,rot:'Outro',origem:'Adicionado'});atualiza()};
  $('#nCancela').onclick=()=>{sel=visiveis()[0]?visiveis()[0].id:null;lista();painel()};
  $('#nManual').onclick=async()=>{const c=await COFRE.salvar({nome:'Novo cliente'});clientes=await lerCli();sel=c.id;novoSel();dadosAb=true;ed.add('dados');mod=true;$('#busca').value='';lista();painel();setTimeout(()=>{const i=document.querySelector('[data-k=nome]');if(i){i.focus();i.select()}},50)};
  $('#nManualRep').onclick=async()=>{const c=await COFRE.salvar({nome:'Novo cliente',repr:true,rep:{},cond:'menor'});clientes=await lerCli();sel=c.id;novoSel();dadosAb=true;ed.add('dados');mod=true;$('#busca').value='';lista();painel();setTimeout(()=>{const i=document.querySelector('[data-k=nome]');if(i){i.focus();i.select()}},50)};
  $('#nVai').onclick=async()=>{
    $('#nVai').disabled=true;junta();const o=nd.o,pes={};
    ['nome','cpf','rg','end','cep','cid'].forEach(k=>{if(o[k])pes[k]=o[k]});
    if(pes.cpf)pes.cpf=fmtCpf(pes.cpf);
    if(o.nasc)pes.nasc=o.nasc;
    if(o.sexo)pes.sexo=o.sexo;else if(pes.nome&&window.SEXO){const r=SEXO.por(pes.nome);if(r&&r.sexo)pes.sexo=r.sexo}
    const repr=nd.arq.some(a=>ehBenef(a.rot));   /* com certidão: o cadastro é do(a) representado(a) */
    let novo=pes;
    if(repr){novo={repr:true,rep:pes,cond:'menor'};if(o.fnome)novo.nome=o.fnome;if(o.fcpf)novo.cpf=fmtCpf(o.fcpf);if(o.fnasc)novo.nasc=o.fnasc;if(o.fsexo)novo.sexo=o.fsexo}
    const todos=await COFRE.listar(),nm=x=>String(x||'').trim().toLowerCase();
    const ex=(novo.cpf&&await COFRE.porCpf(novo.cpf))||(repr&&novo.nome&&todos.find(x=>x.repr&&nm(x.nome)===nm(novo.nome)))||null;
    const c=ex||novo;
    if(ex){for(const k in novo){if(k==='rep'){ex.rep=Object.assign({},novo.rep,ex.rep)}else if(!ex[k])ex[k]=novo[k]}}
    if(!c.nome)c.nome='Novo cliente';
    const sv=await COFRE.salvar(c),ja=await COFRE.arquivos(sv.id);
    for(const a of nd.arq){const nmA=a.rot==='Outro'?(a.auto&&a.r&&a.r.titulo&&a.r.titulo!=='Outro'?a.r.titulo.replace(/[\\/:*?"<>|]/g,' ')+' - ':'')+a.f.name:a.rot+(repr&&!ehBenef(a.rot)?' do representante':'')+' - '+a.f.name;if(!ja.some(x=>x.nome===nmA&&x.tamanho===a.f.size))await COFRE.addArquivo(sv.id,{nome:nmA,tipo:a.f.type,origem:a.origem,blob:a.f})}
    clientes=await lerCli();sel=sv.id;$('#busca').value='';lista();painel();
    toast(ex?'Cliente já existia — dados e arquivos acrescentados':'Cliente criado — confira os dados');
  };
}
$('#bNovo').onclick=novoFluxo;

/* ---------- backup ---------- */
$('#bExp').onclick=async()=>{const b=await COFRE.exportar(),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='backup-clientes-'+new Date().toISOString().slice(0,10)+'.json';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000);toast('Backup criptografado baixado')};
const importa=async f=>{if(!f)return;try{const r=await COFRE.importar(f);toast(`Restaurado: ${r.clientes} cliente(s), ${r.arquivos} arquivo(s)`);if(r.precisaAbrir||!COFRE.aberto()){COFRE.bloquear();inicia()}else entra()}catch(e){alert(e.message)}};
$('#fImp').onchange=e=>importa(e.target.files[0]);$('#fImp0').onchange=e=>importa(e.target.files[0]);
$('#bLock').onclick=()=>{COFRE.bloquear();if(window.SHELLAPI)SHELLAPI.sair();else location.href='index.html'};

/* ---- ligação com a casca (index.html) ---- */
function poeHon(id){hnAberta=id;const k=$('#cHonR'),b=$('#hnAbre'),q=$('#hnCorpo');if(!k||!b||!q)return;k.classList.toggle('fch',!id);b.setAttribute('aria-expanded',String(!!id));q.hidden=!id}
function poeChat(id,foco){chAberta=id;const k=$('#cChat'),b=$('#chAbre'),q=$('#chCorpo');if(!k||!b||!q)return;k.classList.toggle('fch',!id);b.setAttribute('aria-expanded',String(!!id));q.hidden=!id;if(id){const m=$('#chMsgs');if(m)m.scrollTop=m.scrollHeight;if(foco){const t=$('#chTxt');if(t&&!matchMedia('(pointer:coarse)').matches)t.focus({preventScroll:true})}}}
const irCli=()=>{try{window.SHELLAPI&&SHELLAPI.abreFicha()}catch(e){}};
window.CLI={histAvisos,fechaIA:()=>{poeChat(null);poeHon(null)},atualizaChat:()=>{try{if(sel)painel()}catch(e){}},agendaPassada,aviso:d=>{try{if(d&&d.sd)AVS=d;avisoHoje()}catch(e){}},cal:()=>{try{calendario()}catch(e){}},honExtra,honTotal,parcelasDe,aReceber,pv:poePV,base:()=>({V:visiveis(),sel,zapDe,mkDe,matsDe,matDe,MAT_NOME,atualDe,honTotal,aReceber,procAgenda,procSug,procParados,procCli,lembAtivos,notasAg,dppLista,agendaPassada,avisosDpp,estLemb,ehEvento,diasAte,somaDias,FINAIS,fmtCpf,primeiroNome,zapAgenda,brDia,isoD,isoDe,inad:inadimplentes(visiveis())}),lembResp,dppResp,novo:()=>novoFluxo(),entra,inicia,abre:id=>{sel=id;mostraSenha=false;novoSel();lista();painel();irCli()},recarrega:async()=>{clientes=await lerCli();lista();painel();calendario()},avisos:()=>popupDpp(true)};
window.addEventListener('message',e=>{if(e.data&&e.data.loc==='recarregar')window.CLI.recarrega()});
if(!window.SHELL)inicia();
})();
