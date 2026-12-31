/* Tela do gerador: documentos do cliente → dados → local/data → prévia paginada com a identidade do escritório */
(function(){
'use strict';
const MESES=DOCS.MESES;
const TIPOS={
  procuracao:{nome:'Procuração',arq:'procuracao',extras:[{k:'pmodo',custom:true,r:'Poderes'}]},
  hipossuficiencia:{nome:'Declaração de hipossuficiência',arq:'hipossuficiencia',extras:[]},
  'salario-maternidade':{nome:'Contrato de honorários — salário-maternidade',arq:'contrato-salario-maternidade',sexoFixo:true,extras:[
    {k:'tel',r:'Telefone / WhatsApp',ph:'64-99999-9999',need:true},
    {k:'dpp',r:'Data provável do parto (DPP)',t:'date'},
    {k:'honor',r:'Honorários (R$)',v:'2.000,00',need:true},
    {k:'smin',r:'Salário mínimo vigente (R$)',v:'1.621,00',need:true},
    {k:'parc',r:'Nº de parcelas (descontadas do benefício)',v:'2'},
    {k:'pix',r:'Chave PIX',v:'032.195.131-07'},
    {k:'resc',r:'Honorários proporcionais em caso de rescisão (%)',v:'50'},
    {k:'foro',r:'Foro (comarca)',v:'Piracanjuba/GO'}]},
  previdenciario:{nome:'Contrato de serviços previdenciários (50% / mínimo R$ 5 mil)',arq:'contrato-previdenciario',extras:[
    {k:'tel',r:'Telefone / WhatsApp',ph:'64-99999-9999',need:true},
    {k:'pct',r:'Percentual dos honorários (%)',v:'50'},
    {k:'minimo',r:'Valor mínimo dos honorários (R$)',v:'5.000,00',need:true},
    {k:'foro',r:'Foro (comarca)',v:'Piracanjuba'}]},
  'previdenciario-incapaz':{nome:'Contrato PREV incapaz | 50% - 5k',arq:'contrato-prev-incapaz',cert:true,extras:[
    {k:'tel',r:'Telefone / WhatsApp',ph:'64-99999-9999',need:true},
    {k:'fnome',r:'Beneficiário(a) representado(a) — nome completo',need:true},
    {k:'fsexo',r:'Beneficiário(a) é',sel:[['F','Filha'],['M','Filho']]},
    {k:'fnasc',r:'Data de nascimento do(a) beneficiário(a)',t:'date'},
    {k:'fcpf',r:'CPF do(a) beneficiário(a)'},
    {k:'fcond',r:'Condição do(a) beneficiário(a)',sel:[['menor','Menor de idade'],['incapaz','Incapaz (maior de idade)']]},
    {k:'pct',r:'Percentual dos honorários (%)',v:'50'},
    {k:'minimo',r:'Valor mínimo dos honorários (R$)',v:'5.000,00',need:true},
    {k:'foro',r:'Foro (comarca)',v:'Piracanjuba'}]},
  'previdenciario-generico':{nome:'Contrato genérico previdenciário',arq:'contrato-previdenciario-generico',extras:[
    {k:'tel',r:'Telefone / WhatsApp',ph:'64-99999-9999',need:true},
    {k:'obj',r:'Objeto do contrato',sel:[['','Benefícios previdenciários (genérico)'],['smr-gest','Salário-maternidade rural — gestante (informar a DPP)'],['smr-nasc','Salário-maternidade rural — criança já nascida']]},
    {k:'dpp',r:'Data provável do parto (DPP)',t:'date'},
    {k:'nasc',r:'Data do nascimento da criança',t:'date'},
    {k:'pct',r:'Percentual dos honorários (%)',v:'30'},
    {k:'msmv',r:'Valor mensal do benefício (R$)',v:''},
    {k:'foro',r:'Foro (comarca)',v:'Piracanjuba'}]}
};
const tipo=(new URLSearchParams(location.search).get('doc'))||'procuracao';
const T=TIPOS[tipo]||TIPOS.procuracao;
$('#h1').textContent=tipo==='procuracao'?'Gerador de Procurações':T.nome;document.title=T.nome+' · André Locatelli';

/* ---------- campos ---------- */
const BASE=[
 {k:'nome',r:'Nome completo',need:true},
 {k:'sexo',r:'Sexo (para concordância)',sel:[['','(a) — neutro'],['M','Masculino'],['F','Feminino']]},
 {k:'nac',r:'Nacionalidade',v:'brasileiro'},
 {k:'ec',r:'Estado civil',need:true,sel:[['','— escolher —'],'solteiro','casado','divorciado','viúvo','separado judicialmente','em união estável']},
 {k:'prof',r:'Profissão',need:true},
 {k:'rg',r:'RG nº (+ órgão)',ph:'1234567 SSP/GO',need:true},
 {k:'cpf',r:'CPF',ph:'000.000.000-00',need:true},
 {k:'end',r:'Endereço (rua, nº, bairro)',need:true},
 {k:'cid',r:'Cidade/UF',need:true},
 {k:'cep',r:'CEP'}
].filter(f=>!(T.sexoFixo&&f.k==='sexo')).concat(T.extras);
$('#campos').innerHTML=BASE.map(f=>{
  if(f.custom)return `<div class="fld" data-k="pmodo"><label>Poderes</label>
   <label style="display:block;margin:4px 0;color:var(--tx);font-size:13px"><input type="radio" name="pmodo" value="prev" checked> Modelo previdenciário (padrão)</label>
   <label style="display:block;margin:4px 0;color:var(--tx);font-size:13px"><input type="radio" name="pmodo" value="digitar"> Digitar</label>
   <div id="boxPtxt" hidden style="margin-top:6px"><div class="st" style="color:var(--mut)">O rótulo <b>PODERES:</b> já vem em negrito; o que você digitar entra logo depois dele.</div><textarea id="ptxt" rows="6" style="width:100%;padding:7px 8px;border:1px solid var(--bd);border-radius:6px;font:inherit;background:var(--card);color:var(--tx)" placeholder="pelo presente instrumento o outorgante confere aos outorgados poderes para…"></textarea></div></div>`;
  const ctl=f.sel?`<select id="${f.k}">${f.sel.map(o=>Array.isArray(o)?`<option value="${o[0]}">${o[1]}</option>`:`<option>${o}</option>`).join('')}</select>`
   :`<input type="${f.t||'text'}" id="${f.k}" value="${f.v||''}" placeholder="${f.ph||''}">`;
  return `<div class="fld" data-k="${f.k}"><label>${f.r}</label>${ctl}${f.k==='sexo'?'<div class="st" id="dicaSexo" style="color:var(--mut)"></div>':''}</div>`}).join('');
if(tipo==='previdenciario-generico'){const ajusta=()=>{const o=$('#obj').value;document.querySelector('.fld[data-k=dpp]').hidden=o!=='smr-gest';document.querySelector('.fld[data-k=nasc]').hidden=o!=='smr-nasc';document.querySelector('.fld[data-k=msmv]').hidden=!/^smr-/.test(o);const m=$('#msmv'); /* salário mínimo da data do parto, a não ser que o valor tenha sido digitado */
  if(!m.dataset.mao){const a=+String((o==='smr-nasc'?$('#nasc'):$('#dpp')).value||'').slice(0,4)||new Date().getFullYear();m.value=a>=2027?'1.743,00':a===2026?'1.621,00':a===2025?'1.518,00':''}};$('#obj').addEventListener('change',ajusta);['dpp','nasc'].forEach(k=>$('#'+k).addEventListener('change',ajusta));$('#msmv').addEventListener('input',e=>{e.target.dataset.mao=e.target.value?'1':''});ajusta()}
if(T.cert){$('#u3').hidden=false;$('#fnasc').addEventListener('change',()=>{const v=$('#fnasc').value;if(!v)return;const[y,m,d]=v.split('-').map(Number),n=new Date();let i=n.getFullYear()-y;if(n.getMonth()+1<m||(n.getMonth()+1===m&&n.getDate()<d))i--;$('#fcond').value=i<18?'menor':'incapaz';render()})}
const IDS=BASE.map(f=>f.k),PRECISA=BASE.filter(f=>f.need).map(f=>f.k);
const vazio=k=>!$('#'+k).value.trim();
const valores=()=>{const o={};IDS.forEach(k=>{if(k==='pmodo'){const r=document.querySelector('[name=pmodo]:checked');o.pmodo=r?r.value:'prev';o.ptxt=$('#ptxt').value}else o[k]=$('#'+k).value});o.local=$('#local').value;if(T.sexoFixo)o.sexo='F';return o};

/* ---------- data ---------- */
function proxUtil(d){const x=new Date(d);do{x.setDate(x.getDate()+1)}while([0,6].includes(x.getDay()));return x}
const fmtL=d=>d.toLocaleDateString('pt-BR',{weekday:'long',day:'2-digit',month:'2-digit',year:'numeric'});
const agora=new Date(),hoje=new Date(agora.getFullYear(),agora.getMonth(),agora.getDate()),prox=proxUtil(hoje);
let dataSel=null;
function montaData(){
  const noite=agora.getHours()>=18||agora.getHours()<5,fds=[0,6].includes(hoje.getDay());
  $('#alertaData').innerHTML='Agora são <b>'+agora.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})+'</b>'+(noite?' — você costuma trabalhar à noite.':'.')+(fds?' Hoje é fim de semana.':'')+' <b>Qual data vai no documento?</b>';
  $('#dias').innerHTML=`<label><input type="radio" name="dt" value="hoje">Hoje<br><small>${fmtL(hoje)}</small></label>
   <label><input type="radio" name="dt" value="prox">Próximo dia útil<br><small>${fmtL(prox)}</small></label>
   <label><input type="radio" name="dt" value="outra">Outra<br><input type="date" id="dtOutra" style="margin-top:4px"></label>`;
  document.querySelectorAll('[name=dt]').forEach(r=>r.onchange=()=>{dataSel=r.value;document.querySelectorAll('#dias label').forEach(l=>l.classList.toggle('sel',l.contains(r)&&r.checked));render()});
  $('#dtOutra').onchange=()=>{dataSel='outra';document.querySelector('[name=dt][value=outra]').checked=true;render()};
}
function dataEscolhida(){
  if(dataSel==='hoje')return hoje;if(dataSel==='prox')return prox;
  if(dataSel==='outra'&&$('#dtOutra').value){const[y,m,d]=$('#dtOutra').value.split('-').map(Number);return new Date(y,m-1,d)}
  return null;
}

/* ---------- identidade + prévia ---------- */
let perfil=null,imgs=null,blobFinal=null,tok=0,timer=null,base=null;
const PESSOA=t=>t==='procuracao'||t==='hipossuficiencia';
const variantes={};
async function carregaBase(){
  if(base)return base;
  const url=new URL('perfis/andrelocatelli/perfil.json',location.href),p=await (await fetch(url)).json();
  p.logoUrl=new URL(p.logo,url).href;base=p;return p;
}
/* identidade por tipo: procuração e declaração seguem o modelo (logo maior, margens 2,5 cm); contratos, a identidade padrão */
async function identidade(tp){
  const chave=PESSOA(tp)?'pessoa':'padrao';
  if(variantes[chave])return variantes[chave];
  const p0=await carregaBase(),pf=IDV.normalizarPerfil(JSON.parse(JSON.stringify(p0)));pf.logoUrl=p0.logoUrl;
  pf.assinatura=Object.assign({},pf.assinatura,{ativa:false}); // os modelos já trazem a assinatura própria
  if(chave==='pessoa'){
    pf.cabecalho=Object.assign({},pf.cabecalho,{logoLarguraCm:1.75});
    pf.margensCm=Object.assign({},pf.margensCm,{topo:4.6,esquerda:2.5,direita:2.5,rodapeCm:0.9});
    pf.fileteExtEsquerdaCm=0.3;
    pf.rodape=Object.assign({},pf.rodape,{tamanhoPt:7});
    pf.marcaDagua=Object.assign({},pf.marcaDagua,{posicao:'centro',larguraCm:12,opacidade:0.07});
  }
  return variantes[chave]={perfil:pf,imgs:await IDV.prepararImagens(pf)};
}
async function carregaPerfil(){const v=await identidade(tipo);perfil=v.perfil;imgs=v.imgs}
async function montaDocumento(tp){
  tp=tp||tipo;const v=await identidade(tp);
  const vals=valores();if(tp!==tipo){vals.pmodo='prev'} // documentos extras usam o texto padrão
  if(T.sexoFixo&&tp!==tipo)vals.sexo='F';
  const buf=await DOCS.gerar(tp,vals,dataEscolhida());
  return IDV.aplicarIdentidade(buf,v.perfil,v.imgs);
}
let sexoManual=false,sexoAuto='';
function inferirSexo(){
  const sel=document.getElementById('sexo');if(!sel||sexoManual)return;
  const r=SEXO.por($('#nome').value),dica=$('#dicaSexo');
  if(r.sexo){sel.value=r.sexo;sel.classList.add('auto');sexoAuto=r.sexo;
    if(dica)dica.textContent='Detectado pelo nome ('+(r.sexo==='F'?'feminino':'masculino')+(r.base==='terminação'?', menos certo':'')+') — confira.'}
  else{if(sexoAuto){sel.value='';sexoAuto=''}sel.classList.remove('auto');
    if(dica)dica.textContent=$('#nome').value.trim()?'Não consegui saber pelo nome: sai como "brasileiro(a)", "casado(a)"… Escolha para ajustar.':''}
}
function render(){
  inferirSexo();
  const f=PRECISA.filter(vazio).map(k=>BASE.find(b=>b.k===k).r);if(!dataEscolhida())f.push('data');
  $('#falta').textContent=f.length?'Falta: '+f.join(', '):'';
  clearTimeout(timer);timer=setTimeout(previa,400);
}
async function previa(){
  if(pag<2)return;
  const meu=++tok,m=$('#msgP');
  try{
    m.textContent='Montando prévia…';
    const b=await montaDocumento();if(meu!==tok)return;
    blobFinal=b;await PAGINAR.montar(b,imgs,perfil);if(meu!==tok)return;
    m.textContent='';
  }catch(e){if(meu!==tok)return;blobFinal=null;$('#paginas').innerHTML='';m.textContent='⚠ '+(e.message||e)}
}
window.render=render;

/* ---------- ações ---------- */
const slug=t=>t.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const nomeArq=()=>T.arq+($('#nome').value.trim()?'-'+slug($('#nome').value):'');
$('#baixar').onclick=async()=>{
  const m=$('#msgBaixar');
  if(!dataEscolhida()){vai(3);$('#falta').textContent='Escolha a data para baixar.';return}
  try{
    m.textContent='Gerando…';const b=await montaDocumento(),a=document.createElement('a');
    a.href=URL.createObjectURL(b);a.download=nomeArq()+'.docx';document.body.appendChild(a);a.click();
    setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},5000);m.textContent='✔ '+nomeArq()+'.docx';registra(b,nomeArq()+'.docx');
  }catch(e){m.textContent='⚠ '+(e.message||'erro ao gerar')}
};
const IC_W='<svg class="ic" viewBox="0 0 24 24"><path fill="#2B579A" d="M6 2h8l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z"/><path fill="#fff" fill-opacity=".45" d="M14 2l5 5h-4a1 1 0 0 1-1-1z"/><path fill="#fff" d="M7.2 9.5h1.4l1.2 5 1.3-5h1.1l1.3 5 1.2-5h1.4l-1.9 7h-1.2l-1.2-4.6-1.2 4.6H9.1z"/></svg>';
const IC_P='<svg class="ic" viewBox="0 0 24 24"><path fill="#D32F2F" d="M6 2h8l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z"/><path fill="#fff" fill-opacity=".45" d="M14 2l5 5h-4a1 1 0 0 1-1-1z"/><text x="12" y="17.5" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="6.2" fill="#fff">PDF</text></svg>';
const setBtn=(b,ic,t)=>{b.innerHTML=ic+'<span>'+t+'</span>'};
function salva(blob,n){registra(blob,n);const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=n;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},5000)}
async function baixaPdf(tp,arq){
  const m=$('#msgBaixar');
  if(!dataEscolhida()){vai(3);$('#falta').textContent='Escolha a data para baixar.';return}
  const n=arq+($('#nome').value.trim()?'-'+slug($('#nome').value):'')+'.pdf';
  try{
    m.textContent='Gerando PDF…';
    if(tp!==tipo){const v=await identidade(tp),b=await montaDocumento(tp);await PAGINAR.montar(b,v.imgs,v.perfil)}
    else{await previa();if(!document.querySelector('#paginas .pagina'))throw new Error('Prévia indisponível.')}
    const pdf=await PAGINAR.gerarPdf();salva(pdf,n);m.textContent='✔ '+n;
  }catch(e){m.textContent='⚠ '+(e.message||'erro ao gerar PDF')}
  finally{if(tp!==tipo)previa()}
}
async function baixaExtra(tp,arq){
  const m=$('#msgBaixar');
  if(!dataEscolhida()){vai(3);$('#falta').textContent='Escolha a data para baixar.';return}
  try{
    m.textContent='Gerando…';const b=await montaDocumento(tp),n=arq+($('#nome').value.trim()?'-'+slug($('#nome').value):'')+'.docx';
    salva(b,n);m.textContent='✔ '+n;
  }catch(e){m.textContent='⚠ '+(e.message||'erro ao gerar')}
}
setBtn($('#baixar'),IC_W,'Baixar .docx');setBtn($('#pdf'),IC_P,'Baixar PDF');
$('#pdf').onclick=()=>baixaPdf(tipo,T.arq);
if(!PESSOA(tipo)){
  const barra=document.querySelector('.barra'),mk=(id,ic,t,fn)=>{const b=document.createElement('button');b.id=id;b.className='sec';setBtn(b,ic,t);b.onclick=fn;barra.insertBefore(b,$('#msgBaixar'))};
  mk('baixaProc',IC_W,'Procuração',()=>baixaExtra('procuracao','procuracao'));
  mk('baixaProcPdf',IC_P,'Procuração',()=>baixaPdf('procuracao','procuracao'));
  mk('baixaHipo',IC_W,'Dec. de hipossuficiência',()=>baixaExtra('hipossuficiencia','hipossuficiencia'));
  mk('baixaHipoPdf',IC_P,'Dec. de hipossuficiência',()=>baixaPdf('hipossuficiencia','hipossuficiencia'));
}
$('#limpar').onclick=()=>location.reload();
$('#cpf').addEventListener('blur',()=>{const d=$('#cpf').value.replace(/\D/g,'');if(d.length===11){$('#cpf').value=`${d.slice(0,3)}.${d.slice(3,6)}.${d.slice(6,9)}-${d.slice(9)}`;render()}});
if($('#sexo'))$('#sexo').addEventListener('change',()=>{sexoManual=true;$('#sexo').classList.remove('auto');$('#dicaSexo').textContent=''});
document.querySelectorAll('[name=pmodo]').forEach(r=>r.addEventListener('change',()=>{$('#boxPtxt').hidden=document.querySelector('[name=pmodo]:checked').value!=='digitar'}));
document.querySelectorAll('#campos input,#campos select,#campos textarea,#local').forEach(el=>{el.addEventListener('input',()=>{el.classList.remove('auto');render()});el.addEventListener('change',render)});

/* ---------- navegação ---------- */
let pag=1,lidos=false,manualMode=false;
function organiza(manual){
  inferirSexo();
  const F=$('#boxFalta'),L=$('#boxLido');
  IDS.forEach(k=>{const w=document.querySelector('.fld[data-k='+k+']');
    const falta=k==='pmodo'?false:manual?true:(PRECISA.includes(k)?vazio(k):k==='sexo'?!$('#sexo').value:false);
    (falta?F:L).appendChild(w)});
  $('#nadaFalta').hidden=!!F.children.length;$('#gLido').hidden=!L.children.length;
}
function vai(n){
  pag=n;document.body.className='p'+n;
  document.querySelectorAll('section[data-p]').forEach(x=>x.hidden=x.dataset.p!=n);
  document.querySelectorAll('.abas button').forEach(b=>b.classList.toggle('on',b.dataset.p==n));
  if(n===2)organiza(manualMode);
  render();
}
window.vai=vai;window.liberaSeguir=()=>{$('#seguir').disabled=false;lidos=true};
document.querySelectorAll('.abas button').forEach(b=>b.onclick=()=>{manualMode=!lidos;vai(+b.dataset.p)});
document.querySelectorAll('[data-vai]').forEach(b=>b.onclick=()=>vai(+b.dataset.vai));
$('#manual').onclick=()=>{manualMode=true;vai(2)};
$('#seguir').onclick=()=>{manualMode=false;vai(2)};
$('#seguir2').onclick=()=>vai(3);

/* ---------- lista de clientes (cofre local criptografado) ---------- */
const GERADOS=[];let cliId=null,ofertaFeita={},ofertaRecusada={};
/* termos do contrato gerado ficam no cliente (c.contrato) para as Informações contratuais puxarem de lá */
const TIPOS_CONTRATO=['salario-maternidade','previdenciario','previdenciario-incapaz','previdenciario-generico'];
let CONTRATO_ULT=null;
function termosContrato(){if(!TIPOS_CONTRATO.includes(tipo))return null;const v=valores(),n=x=>{const r=DOCS.numBR(x);return isFinite(r)&&r>0?r:0},p=x=>{const r=parseFloat(String(x).replace(',','.'));return isFinite(r)&&r>0?r:0},dd=new Date();
  const o={tipo,nome:T.nome,d:dd.getFullYear()+'-'+String(dd.getMonth()+1).padStart(2,'0')+'-'+String(dd.getDate()).padStart(2,'0')};
  if(tipo==='salario-maternidade'){o.honor=n(v.honor);o.parc=Math.max(1,parseInt(v.parc,10)||1)}
  else{o.pct=p(v.pct)||(tipo==='previdenciario-generico'?30:50);if(v.minimo!==undefined)o.minimo=n(v.minimo)}
  return o}
function registra(blob,n){GERADOS.push({blob,nome:n,salvo:false});try{CONTRATO_ULT=termosContrato()||CONTRATO_ULT}catch(e){}setTimeout(oferece,600)}
const CH_REP=['nome','sexo','nac','ec','prof','rg','cpf','end','cid','cep','tel'];
/* com beneficiário(a) representado(a) (fnome), o cadastro é dele(a) e quem assina vira "representante" */
function dadosCliente(){const v=valores(),g=k=>String(v[k]===undefined?'':v[k]).trim();
  if(g('fnome')){const rep={};CH_REP.forEach(k=>{if(g(k))rep[k]=g(k)});
    const o={repr:true,rep,nome:g('fnome'),cpf:g('fcpf'),nasc:g('fnasc'),sexo:g('fsexo'),cond:g('fcond')};Object.keys(o).forEach(k=>{if(o[k]==='')delete o[k]});if(CONTRATO_ULT)o.contrato=CONTRATO_ULT;return o}
  const o={};CH_REP.forEach(k=>{if(g(k))o[k]=g(k)});if(g('dpp')&&v.obj==='smr-gest')o.dpp=g('dpp');if(CONTRATO_ULT)o.contrato=CONTRATO_ULT;return o}
async function sincroniza(){
  const novo=dadosCliente(),nm=x=>String(x||'').trim().toLowerCase();
  let ex=cliId?await COFRE.obter(cliId):null;
  if(!ex)ex=(novo.cpf&&await COFRE.porCpf(novo.cpf))||(novo.repr&&novo.nome&&(await COFRE.listar()).find(x=>x.repr&&nm(x.nome)===nm(novo.nome)))||null;
  const c=ex||{};
  if(novo.repr){c.repr=true;c.rep=Object.assign(c.rep||{},novo.rep);delete novo.rep}
  Object.assign(c,novo);
  /* puxa do contrato o valor e a forma de pagamento, sem pisar no que o usuário já preencheu à mão (só entra em campo vazio ou que ainda é o do contrato anterior) */
  if(c.contrato){const t=COFRE.deContrato(c.contrato),H=c.honorarios=c.honorarios||{},D=H.doContrato=H.doContrato||{};
    if(t.valor>0&&(!(Number(H.valor)>0)||Number(H.valor)===D.valor)){H.valor=t.valor;D.valor=t.valor}
    if(t.obs&&(!String(H.obs||'').trim()||H.obs===D.obs)){H.obs=t.obs;D.obs=t.obs}}
  const sal=await COFRE.salvar(c);cliId=sal.id;
  const ja=await COFRE.arquivos(sal.id);
  for(const g of GERADOS)if(!g.salvo&&!ja.some(a=>a.nome===g.nome&&a.tamanho===g.blob.size)){await COFRE.addArquivo(sal.id,{nome:g.nome,origem:'Gerado',blob:g.blob})}
  GERADOS.forEach(g=>g.salvo=true);
  for(const u of (window.__uploads||[]))if(!u.salvo){{const nmU=u.rot+(c.repr&&u.rot!=='Certidão de nascimento'&&u.rot!=='Documento do(a) beneficiário(a)'?' do representante':'')+' - '+u.f.name;if(!ja.some(a=>a.nome===nmU&&a.tamanho===u.f.size))await COFRE.addArquivo(sal.id,{nome:nmU,tipo:u.f.type,origem:'Enviado',blob:u.f})};u.salvo=true}
  try{if(window.parent!==window)window.parent.postMessage({loc:'recarregar'},'*')}catch(e){}   /* a lista de clientes do sistema recarrega: a ficha já mostra o que o contrato guardou */
  return sal}
function faixa(html){let f=document.getElementById('faixaCli');if(!f){f=document.createElement('div');f.id='faixaCli';f.style.cssText='position:fixed;left:0;right:0;bottom:0;z-index:20;background:var(--card);border-top:2px solid var(--ouro);padding:12px max(16px,env(safe-area-inset-left,0px));box-shadow:0 -4px 18px rgba(0,0,0,.12);display:flex;gap:12px;align-items:center;flex-wrap:wrap';document.body.appendChild(f)}f.innerHTML=html;f.hidden=false;return f}
const fecha=()=>{const f=document.getElementById('faixaCli');if(f)f.hidden=true};
async function oferece(){
  const cpf=($('#cpf').value||'').replace(/\D/g,'');if(cpf.length!==11||!window.COFRE)return;
  if(cliId&&await COFRE.retomar()){try{await sincroniza()}catch(e){}return}          /* já salvo nesta sessão: só acrescenta os novos arquivos */
  if(ofertaRecusada[cpf])return;
  faixa(`<div style="flex:1;min-width:240px"><b>Salvar ${(()=>{const n=$('#nome').value.trim().toUpperCase(),f=($('#fnome')||{value:''}).value.trim().toUpperCase();return f?f+' (representado(a) por '+(n||'—')+')':(n||'este cliente')})()} na lista de clientes?</b><div style="font-size:12px;color:var(--mut)">Guarda os dados, os documentos enviados e os gerados, e permite anotar a senha do gov.br. Fica só neste navegador, criptografado.</div></div><button id="cliSim">Salvar cliente</button><button class="sec" id="cliNao">Agora não</button>`);
  $('#cliNao').onclick=()=>{ofertaRecusada[cpf]=true;fecha()};
  $('#cliSim').onclick=async()=>{
    if(await COFRE.retomar())return conclui();
    const novo=!(await COFRE.configurado());
    faixa(`<div style="flex:1;min-width:260px"><b>${novo?'Crie a senha mestra do cofre':'Digite a senha mestra'}</b><div style="font-size:12px;color:var(--mut)">${novo?'Ela protege todos os clientes salvos neste navegador. <b>Não há como recuperá-la se for esquecida.</b> Mínimo 8 caracteres.':'Para abrir o cofre de clientes.'}</div></div><input type="password" id="cs1" placeholder="Senha mestra" style="max-width:200px" autocomplete="${novo?'new-password':'current-password'}">${novo?'<input type="password" id="cs2" placeholder="Repita a senha" style="max-width:200px" autocomplete="new-password">':''}<button id="csOk">${novo?'Criar e salvar':'Abrir e salvar'}</button><button class="sec" id="cliNao2">Cancelar</button><span id="csErr" class="falta" style="flex-basis:100%;margin:0"></span>`);
    $('#cliNao2').onclick=()=>{ofertaRecusada[cpf]=true;fecha()};$('#cs1').focus();
    $('#csOk').onclick=async()=>{try{if(novo){if($('#cs1').value!==$('#cs2').value)throw new Error('As senhas não conferem.');await COFRE.criar($('#cs1').value)}else await COFRE.abrir($('#cs1').value);await conclui()}catch(e){$('#csErr').textContent=e.message}};
    $('#cs1').onkeydown=e=>{if(e.key==='Enter')$('#csOk').click()};
  };
  async function conclui(){try{const c=await sincroniza();faixa(`<div style="flex:1"><b>✔ Cliente salvo.</b> <span style="color:var(--mut)">Dados e arquivos guardados no cofre.</span></div><a class="btn sec" style="text-decoration:none;display:inline-block;padding:9px 14px;border-radius:7px" href="index.html?id=${c.id}#clientes" target="_top" target="_blank">Abrir ficha (senha gov.br…)</a><button class="sec" id="cliFecha">Fechar</button>`);$('#cliFecha').onclick=fecha}catch(e){faixa(`<div style="flex:1;color:#b3261e">⚠ ${e.message||'Não consegui salvar'}</div><button class="sec" id="cliFecha">Fechar</button>`);$('#cliFecha').onclick=fecha}}
}
/* abrir o gerador a partir da ficha do cliente: preenche os dados */
(function(){let pf=null;try{pf=JSON.parse(sessionStorage.getItem('prefill')||'null');sessionStorage.removeItem('prefill')}catch(e){}
  if(!pf||!new URLSearchParams(location.search).get('cliente'))return;
  IDS.forEach(k=>{if(k==='pmodo'||pf[k]===undefined||pf[k]==='')return;const e=$('#'+k);if(e)e.value=pf[k]});
  const fn=$('#fnasc');if(fn)fn.dispatchEvent(new Event('change'));
  cliId=pf.id;manualMode=true;setTimeout(()=>vai(2),0)})();

montaData();vai(1);carregaPerfil().catch(()=>{});
})();
