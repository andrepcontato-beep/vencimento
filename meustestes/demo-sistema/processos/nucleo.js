/* Núcleo de Processos & DJEN (protótipo).
   - Captura publicações do DJEN direto da API pública do CNJ (comunicaapi.pje.jus.br), no navegador.
   - Monta a carteira de processos, sugere prazos por regras (sem IA) e calcula a data fatal
     com feriados, recesso forense (CPC art. 220) e memória de cálculo.
   Dados do protótipo: localStorage deste navegador (as publicações do DJEN são públicas).
   O vínculo com clientes guarda só o id do cliente do cofre. */
(function(){
/* dentro do shell (iframe ?emb=1) usa a MESMA instância do shell: um só conjunto de dados, gravado no cofre criptografado */
try{if(window.parent!==window&&window.parent.NUCLEO){window.NUCLEO=window.parent.NUCLEO;return}}catch(e){}
const DEMO=(()=>{try{return sessionStorage.getItem('demo')==='1'}catch(e){return false}})();
const KD=DEMO?'adv.proc.demo':'adv.proc.v1', KC=DEMO?'adv.cfg.demo':'adv.cfg.v1';
const API='https://comunicaapi.pje.jus.br/api/v1/comunicacao';
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const z=n=>String(n).padStart(2,'0');
const iso=d=>d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate());
const dt=s=>{const[a,m,d]=String(s).slice(0,10).split('-').map(Number);return new Date(a,m-1,d)};
const mais=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const br=s=>{if(!s)return '';const[a,m,d]=String(s).slice(0,10).split('-');return d+'/'+m+'/'+a};
const sem=['dom','seg','ter','qua','qui','sex','sáb'];

/* ---------------- configuração padrão ---------------- */
const REGRAS_PADRAO=[
 {id:'r1',ato:'Contestação',ramo:'Cível',dias:15,uteis:true,fund:'CPC, art. 335',chave:'contesta|cite-se|citad|citação'},
 {id:'r2',ato:'Apelação',ramo:'Cível',dias:15,uteis:true,fund:'CPC, art. 1.003, § 5º',chave:'sentença|julgo procedente|julgo improcedente|julgo parcialmente|extingo o processo'},
 {id:'r3',ato:'Embargos de declaração',ramo:'Cível',dias:5,uteis:true,fund:'CPC, art. 1.023',chave:'embargos de declaração'},
 {id:'r4',ato:'Agravo de instrumento',ramo:'Cível',dias:15,uteis:true,fund:'CPC, art. 1.003, § 5º',chave:'decisão interlocutória|indefiro o pedido de tutela|defiro a tutela|indefiro a liminar|defiro a liminar'},
 {id:'r5',ato:'Recurso especial / extraordinário',ramo:'Cível',dias:15,uteis:true,fund:'CPC, art. 1.003, § 5º',chave:'acórdão|acordam'},
 {id:'r6',ato:'Réplica (impugnação à contestação)',ramo:'Cível',dias:15,uteis:true,fund:'CPC, arts. 350 e 351',chave:'réplica|impugnação à contestação|impugnar a contestação'},
 {id:'r7',ato:'Pagamento voluntário (cumprimento de sentença)',ramo:'Cível',dias:15,uteis:true,fund:'CPC, art. 523',chave:'cumprimento de sentença|pagamento voluntário|art. 523'},
 {id:'r8',ato:'Recurso inominado (JEC)',ramo:'Juizado',dias:10,uteis:true,fund:'Lei 9.099/95, art. 42',chave:'recurso inominado|juizado especial'},
 {id:'r9',ato:'Recurso ordinário',ramo:'Trabalhista',dias:8,uteis:true,fund:'CLT, art. 895',chave:'#TRT sentença|#TRT julgo'},
 {id:'r10',ato:'Agravo de instrumento',ramo:'Trabalhista',dias:8,uteis:true,fund:'CLT, art. 897, "b"',chave:'#TRT denego seguimento'},
 {id:'r11',ato:'Manifestação (prazo geral)',ramo:'Cível',dias:5,uteis:true,fund:'CPC, art. 218, § 3º',chave:'*'}
];
const BOT_PADRAO={
 ativo:true,
 boasVindas:'Olá! Aqui é do escritório André Locatelli Advocacia. Como posso te ajudar hoje?',
 foraHorario:'Estamos fora do horário de atendimento. Sua mensagem será respondida no próximo dia útil.',
 frasePassar:'Deixa eu olhar isso direito e já te respondo por aqui.',
 fluxos:{triagem:{on:true,txt:'Conhecer o escritório (sou um novo cliente)'},agendar:{on:true,txt:'Agendar uma reunião'},status:{on:true,txt:'Status do meu caso'},boleto:{on:false,txt:'2ª via de boleto'},portal:{on:false,txt:'Acessar o portal do cliente'}},
 atendente:'Falar com atendente',
 triagemDireta:false,
 areas:['Previdenciário (INSS)','Família','Consumidor','Trabalhista','Cível em geral'],
 perguntas:['Você tem algum documento sobre o caso? (sim / não / não sei)','Quando isso aconteceu?','Já procurou outro advogado sobre esse assunto?'],
 linkAgenda:'',
 agenda:{dur:60,passo:60,ini:'09:00',fim:'18:00',dias:[1,2,3,4,5]},
 faq:[{p:'onde fica|endereço|endereco',r:'Atendemos na Av. Dr. José Amym Daher, Q. 5, L. 12, Setor Boa Vista, Piracanjuba/GO.'},{p:'documento|documentos',r:'Traga RG ou CNH, CPF e comprovante de endereço. Se for INSS, traga também a senha do gov.br.'}],
 precos:false,faixas:[{s:'Consulta',v:'a partir de R$ 300'}],
 soNovos:false,pausaHoras:12
};
const MODELOS_PADRAO={
 publicacao:'Olá, {{cliente}}! Saiu uma nova movimentação no seu processo {{processo}} ({{ato}}). Já estamos cuidando disso e te aviso se precisar de algo.',
 prazo:'Olá, {{cliente}}! No seu processo {{processo}} há um prazo para {{ato}} até {{data}}. Já estamos trabalhando nele.',
 audiencia:'Olá, {{cliente}}! Lembrete: audiência no processo {{processo}} em {{data}}. Leve documento com foto.',
 boasvindas:'Olá, {{cliente}}! Seja bem-vindo(a) ao escritório André Locatelli Advocacia. Qualquer dúvida, é só chamar por aqui.',
 agenda:'Olá, {{cliente}}! Aqui é do escritório André Locatelli Advocacia. Sobre "{{evento}}" (dia {{data}}): já aconteceu? Como foi? Me conta por aqui, por favor.'
};
const AVISOS_PADRAO={navegador:true,prazoD2:true,prazoD1:true,resumoDia:true,novaPub:true,soRelevantes:false,parados:true};
function cfgPadrao(){return{zap:{prov:'manual',base:'',inst:'',token:'',clientToken:'',num:''},oabs:[{num:'73211',uf:'GO',nome:'André Locatelli'}],captura:{auto:true,horas:['05:30','13:00','19:00'],janelaDias:90},regras:REGRAS_PADRAO,feriadosExtra:[],feriadosOff:[],recesso:true,avisos:AVISOS_PADRAO,bot:BOT_PADRAO,modelos:MODELOS_PADRAO,fases:['Inicial','Instrução','Sentença','Recurso','Cumprimento','Encerrado'],leads:[]}}

/* ---------------- armazenamento ---------------- */
const ler=(k,def)=>{try{const v=JSON.parse(localStorage.getItem(k));return v||def()}catch(e){return def()}};
const vazio=()=>({pubs:{},procs:{},prazos:[],compromissos:[],ultimaCaptura:null,log:[],zapIn:[]});
let D=ler(KD,vazio), C=ler(KC,cfgPadrao);
/* completa chaves que faltarem em configurações antigas */
const completa=()=>{const p=cfgPadrao();for(const k in p)if(C[k]===undefined)C[k]=p[k];for(const k in BOT_PADRAO)if(C.bot[k]===undefined)C.bot[k]=BOT_PADRAO[k];for(const k in AVISOS_PADRAO)if(C.avisos[k]===undefined)C.avisos[k]=AVISOS_PADRAO[k]};completa();
const ouvintes=[];
let COF=false,tCof=null,t0Cof=0;
const EU=uid();let canal=null;try{canal=new BroadcastChannel('loc.processos'+(DEMO?'.demo':''))}catch(e){}
if(canal)canal.onmessage=async e=>{if(!COF||!e.data||e.data.de===EU||tCof)return;
  /* não redesenha enquanto a pessoa digita */
  const a=document.activeElement;if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.nodeName)&&a.type!=='checkbox'){a.addEventListener('blur',()=>setTimeout(()=>{if(!tCof)recarrega()},50),{once:true});return}
  await recarrega()};
async function gravaCofre(){tCof=null;try{await window.COFRE.salvarProcessos({D,C});if(canal)canal.postMessage({de:EU})}catch(e){console.warn('Processos: não gravou no cofre',e)}}
function grava(){
  /* junta alterações seguidas, mas nunca espera mais de 2 s para gravar (a IA lendo várias em sequência adiava sem parar) */
  if(COF){if(!tCof)t0Cof=Date.now();clearTimeout(tCof);tCof=setTimeout(gravaCofre,Math.max(0,Math.min(600,2000-(Date.now()-t0Cof))))}
  else{try{localStorage.setItem(KD,JSON.stringify(D));localStorage.setItem(KC,JSON.stringify(C))}catch(e){alert('Não consegui salvar: '+e.message)}}
  ouvintes.forEach(f=>{try{f()}catch(e){}})}
/* chamado pelo shell depois de abrir o cofre: carrega do cofre; se não houver, migra o que estava no localStorage (protótipo) e apaga de lá */
async function iniciarCofre(){
  if(!window.COFRE||!COFRE.aberto())return false;
  const r=await COFRE.processos();
  if(r&&r.D){D=Object.assign(vazio(),r.D);C=Object.assign(cfgPadrao(),r.C||{});completa();limpaCache()}
  else{const d0=ler(KD,()=>null),c0=ler(KC,()=>null);if(d0||c0){if(d0)D=Object.assign(vazio(),d0);if(c0)C=Object.assign(cfgPadrao(),c0);completa()}COF=true;await gravaCofre()}
  COF=true;corrigeEntidades();reclassifica();limpaOabsRemovidas();arquivaAntigas();
  try{localStorage.removeItem(KD);localStorage.removeItem(KC)}catch(e){}
  ouvintes.forEach(f=>{try{f()}catch(e){}});return true}
/* recarrega do cofre (ex.: depois de baixar da nuvem) */
async function recarrega(){if(!COF)return;const r=await COFRE.processos();if(r&&r.D){D=Object.assign(vazio(),r.D);C=Object.assign(cfgPadrao(),r.C||{});completa();limpaCache();ouvintes.forEach(f=>{try{f()}catch(e){}})}}
window.addEventListener('storage',e=>{if(!COF&&(e.key===KD||e.key===KC)){D=ler(KD,vazio);C=ler(KC,cfgPadrao);ouvintes.forEach(f=>{try{f()}catch(x){}})}});

/* ---------------- feriados e dias úteis ---------------- */
function pascoa(a){const f=Math.floor,G=a%19,C=f(a/100),H=(C-f(C/4)-f((8*C+13)/25)+19*G+15)%30,I=H-f(H/28)*(1-f(29/(H+1))*f((21-G)/11)),J=(a+f(a/4)+I+2-C+f(C/4))%7,L=I-J,m=3+f((L+40)/44),d=L+28-31*f(m/4);return new Date(a,m-1,d)}
const FIXOS=[['01-01','Confraternização Universal','nacional'],['04-21','Tiradentes','nacional'],['05-01','Dia do Trabalho','nacional'],['09-07','Independência','nacional'],['10-12','N. Sra. Aparecida','nacional'],['11-02','Finados','nacional'],['11-15','Proclamação da República','nacional'],['11-20','Consciência Negra','nacional'],['12-25','Natal','nacional'],['12-08','Dia da Justiça','forense']];
const cacheF={};
function feriadosAno(a){
  if(cacheF[a])return cacheF[a];const m={};
  FIXOS.forEach(([md,n,t])=>m[a+'-'+md]={n,t,k:'fx:'+md});
  const p=pascoa(a),add=(off,n,t,k)=>{m[iso(mais(p,off))]={n,t,k}};
  add(-48,'Carnaval (segunda)','forense','mv:carn1');add(-47,'Carnaval (terça)','forense','mv:carn2');
  add(-3,'Quinta-feira Santa','forense','mv:qsanta');add(-2,'Sexta-feira Santa','nacional','mv:paixao');add(60,'Corpus Christi','forense','mv:corpus');
  (C.feriadosExtra||[]).forEach(f=>{const d=f.d.length===5?a+'-'+f.d:f.d;if(d.slice(0,4)==String(a))m[d]={n:f.n,t:f.t||'local',k:'ex:'+f.d}});
  const off=new Set(C.feriadosOff||[]);for(const d in m)if(off.has(m[d].k))delete m[d];
  return cacheF[a]=m}
const limpaCache=()=>{for(const k in cacheF)delete cacheF[k]};
function feriado(d){return feriadosAno(d.getFullYear())[iso(d)]||null}
function recesso(d){if(!C.recesso)return false;const m=d.getMonth()+1,g=d.getDate();return (m===12&&g>=20)||(m===1&&g<=20)}
function util(d){const w=d.getDay();return w!==0&&w!==6&&!feriado(d)&&!recesso(d)}
function proxUtil(d){let x=mais(d,1);while(!util(x))x=mais(x,1);return x}
function motivo(d){const w=d.getDay(),f=feriado(d);if(recesso(d))return 'recesso forense (CPC 220)';if(f)return f.n;if(w===0||w===6)return 'fim de semana';return ''}

/* Prazo: o dia do começo não conta (CPC 224). termo = data da publicação (ou da intimação).
   Em dias úteis conta só dias úteis; em dias corridos conta todos, mas o fim cai no próximo dia útil;
   durante o recesso (20/12 a 20/01) a contagem fica suspensa. */
function calcula(termo,dias,uteis){
  const mem=[];let d=dt(termo),n=0;mem.push({d:iso(d),t:'termo inicial (não conta)'});
  let guarda=0;
  while(n<dias&&guarda++<800){d=mais(d,1);const mo=motivo(d);
    if(recesso(d)){mem.push({d:iso(d),t:'suspenso — '+mo});continue}
    if(uteis&&!util(d)){mem.push({d:iso(d),t:'não conta — '+mo});continue}
    n++;mem.push({d:iso(d),t:'dia '+n+(mo?' ('+mo+')':''),c:1})}
  if(!util(d)){const o=d;d=proxUtil(d);mem.push({d:iso(d),t:'prorrogado: '+br(iso(o))+' não é dia útil (CPC 224, § 1º)',c:1})}
  return{fatal:iso(d),mem}}
/* DJEN: disponibilizada no dia D → considera-se publicada no 1º dia útil seguinte (Lei 11.419/06, art. 4º, § 3º) */
function publicacaoDe(disp){return iso(proxUtil(dt(disp)))}

/* ---------------- DJEN ---------------- */
/* O DJEN manda acentos como entidades HTML (&Ccedil; &ordf; &Aacute; &#186;…): decodifica todas (e a dupla codificação &amp;Ccedil;) */
const RE_ENT=/&(#x[0-9a-f]+|#\d+|[a-z][a-z0-9]{1,9});/i;
const ENT_BASE={nbsp:' ',amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",ordf:'ª',ordm:'º',deg:'°',sect:'§',laquo:'«',raquo:'»',ndash:'–',mdash:'—',hellip:'…',bull:'•',middot:'·',copy:'©',reg:'®',euro:'€'};
('Agrave À|Aacute Á|Acirc Â|Atilde Ã|Auml Ä|Aring Å|Ccedil Ç|Egrave È|Eacute É|Ecirc Ê|Euml Ë|Igrave Ì|Iacute Í|Icirc Î|Iuml Ï|Ntilde Ñ|Ograve Ò|Oacute Ó|Ocirc Ô|Otilde Õ|Ouml Ö|Ugrave Ù|Uacute Ú|Ucirc Û|Uuml Ü|Yacute Ý|agrave à|aacute á|acirc â|atilde ã|auml ä|aring å|ccedil ç|egrave è|eacute é|ecirc ê|euml ë|igrave ì|iacute í|icirc î|iuml ï|ntilde ñ|ograve ò|oacute ó|ocirc ô|otilde õ|ouml ö|ugrave ù|uacute ú|ucirc û|uuml ü|yacute ý|yuml ÿ').split('|').forEach(x=>{const[a,b]=x.split(' ');ENT_BASE[a]=b});
function decodifica(t){let s=String(t==null?'':t);
  for(let i=0;i<3&&RE_ENT.test(s);i++)s=s.replace(new RegExp(RE_ENT.source,'gi'),(m,e)=>{
    if(e[0]==='#'){const n=e[1]==='x'||e[1]==='X'?parseInt(e.slice(2),16):+e.slice(1);try{return n>0&&n<0x110000?String.fromCodePoint(n):m}catch(x){return m}}
    return Object.prototype.hasOwnProperty.call(ENT_BASE,e)?ENT_BASE[e]:m});
  return s}
const limpaTexto=s=>decodifica(String(s||'').replace(/<br\s*\/?>/gi,'\n').replace(/<\/p>/gi,'\n').replace(/<[^>]+>/g,'')).replace(/\n{3,}/g,'\n\n').trim();
/* publicações já gravadas com entidades: decodifica e refaz a sugestão de prazo (que não achava "sentença" em "senten&ccedil;a") */
function corrigeEntidades(){let n=0;
  const tem=x=>typeof x==='string'&&RE_ENT.test(x);
  for(const id in D.pubs){const p=D.pubs[id];let mud=false;
    for(const k of ['texto','orgao','classe','tribunal','tipoCom','tipoDoc']){if(tem(p[k])){p[k]=decodifica(p[k]);mud=true}}
    (p.dest||[]).forEach(d=>{if(d&&tem(d.nome)){d.nome=decodifica(d.nome);mud=true}});
    (p.advs||[]).forEach(d=>{if(d&&tem(d.nome)){d.nome=decodifica(d.nome);mud=true}});
    if(mud){p.sug=sugere(p.texto,p.tribunal);n++}}
  for(const c in D.procs){const q=D.procs[c];for(const k of ['classe','orgao'])if(tem(q[k]))q[k]=decodifica(q[k]);(q.partes||[]).forEach(d=>{if(d&&tem(d.nome))d.nome=decodifica(d.nome)})}
  if(n)grava();return n}
async function buscaOab(oab,ini,fim,onp){
  const itens=[];for(let pag=1;pag<=20;pag++){
    const u=`${API}?numeroOab=${encodeURIComponent(oab.num)}&ufOab=${encodeURIComponent(oab.uf)}&dataDisponibilizacaoInicio=${ini}&dataDisponibilizacaoFim=${fim}&itensPorPagina=100&pagina=${pag}`;
    const r=await fetch(u);if(!r.ok)throw new Error('DJEN respondeu '+r.status);const j=await r.json();
    const lote=j.items||[];itens.push(...lote);onp&&onp(itens.length,j.count);if(lote.length<100||itens.length>=(j.count||0))break}
  return itens}
/* Tipo do ato. Só é "Sentença" quando o texto de fato julga/extingue o processo — mencionar "sentença" (cumprimento de sentença, "intimem-se da sentença"…) não basta.
   O tipo de documento que o próprio DJEN informa (quando é um ato conhecido) vale mais que a leitura do texto. */
function classificaAto(t,tipoDoc){
  const td=String(tipoDoc||'').toLowerCase().trim();
  const DOC={'sentença':'Sentença','sentenca':'Sentença','acórdão':'Acórdão','acordao':'Acórdão','decisão':'Decisão','decisao':'Decisão','decisão interlocutória':'Decisão','despacho':'Despacho','ato ordinatório':'Ato ordinatório','ato ordinatorio':'Ato ordinatório','audiência':'Audiência'};
  if(DOC[td])return DOC[td];
  /* o tribunal manda "Despacho / Decisão" junto: é decisão quando concede ou nega algo */
  if(/despacho/.test(td)&&/decis/.test(td))return /\b(?:in)?defiro\b|\bdecido\b|\bconcedo\b|\brejeito\b|\bacolho\b|\bn[ãa]o conhe[çc]o\b|\bnego\b/.test(t)?'Decisão':'Despacho';
  if(/ac[óo]rd[ãa]o|\bacordam\b|negaram provimento|deram provimento/.test(t))return 'Acórdão';
  if(/\bjulgo\b[^.]{0,80}\b(?:im)?procedent|\bjulgo\b[^.]{0,40}\bparcialmente|\bjulgo\b[^.]{0,40}\bextint|\bdeclaro extint|\bextingo\b|\bhomologo\b[^.]{0,80}\b(?:acordo|transa[çc][ãa]o|desist[êe]ncia|reconhecimento)|^\s*senten[çc]a\b/.test(t))return 'Sentença';
  if(/\b(?:designo|redesigno)\b[^.]{0,40}audi[êe]ncia|audi[êe]ncia[^.]{0,60}\b(?:designada|marcada|redesignada)\b|pauta de audi[êe]ncia/.test(t))return 'Audiência';
  if(/ato ordinat[óo]rio|\bcertifico\b|de ordem d[oa]\s+(?:mm\.|meritíssimo|juiz)|art\. 203,? §\s*4/.test(t))return 'Ato ordinatório';
  if(/decis[ãa]o interlocut[óo]ria|\bdecido\b|\bdefiro\b|\bindefiro\b|\bdetermino\b|tutela (?:de urg[êe]ncia|provis[óo]ria|antecipada)|\bliminar\b|\br\. decis[ãa]o\b|\bdecis[ãa]o\b/.test(t))return 'Decisão';
  if(/despacho|intime-se|intimem-se|cite-se|cumpra-se|vista (?:ao|à)|manifeste-se/.test(t))return 'Despacho';
  return 'Ato'}
/* publicações já gravadas: refaz só o tipo/relevância com a regra atual (a antiga marcava "Sentença" por qualquer menção à palavra) */
const SUGV=5;
function reclassifica(){let n=0;for(const id in D.pubs){const p=D.pubs[id];if(!p||p.sugV===SUGV)continue;
  const sg=sugere(p.texto,p.tribunal,p.tipoDoc);if(!p.sug)p.sug=sg;else{p.sug.tipo=sg.tipo;p.sug.relevante=sg.relevante;p.sug.semPrazo=sg.semPrazo}
  /* prazo já lançado antes da correção, a partir de publicação sem prazo escrito (ex.: 5 dias de palpite): fica marcado como ESTIMADO até o usuário informar a data do tribunal */
  if(p.sug.semPrazo&&p.prazoId){const z=D.prazos.find(x=>x.id===p.prazoId);if(z&&!z.fatalManual&&['a aprovar','aprovado'].includes(z.status))z.estimado=true}
  p.sugV=SUGV;n++}
  if(n)grava();return n}
/* o que o ato decidiu, lido do próprio texto (vale a última menção, que é a da conclusão) */
function resultadoAto(texto){const t=String(texto||'').toLowerCase().replace(/\s+/g,' '),r={};
  const u=rx=>{let m,x=-1;rx.lastIndex=0;while((m=rx.exec(t)))x=m.index;return x};
  const ALVO='(?:tutela (?:provis[óo]ria|de urg[êe]ncia|antecipada|de evid[êe]ncia)|antecipa[çc][ãa]o d[ae] tutela|liminar)';
  const n=u(new RegExp('\\b(?:indefiro|nego|denego)\\b(?:(?!\\bdefiro\\b|\\bconcedo\\b)[^.]){0,90}'+ALVO,'g')),s=u(new RegExp('\\b(?:defiro|concedo)\\b(?:(?!\\bindefiro\\b|\\bnego\\b)[^.]){0,90}'+ALVO,'g'));
  if(/\bdefiro (?:em parte|parcialmente)[^.]{0,90}(?:tutela|liminar)/.test(t))r.liminar='parcial';else if(n>=0||s>=0)r.liminar=n>s?'negada':'concedida';
  if(/\b(?:afasto|dispenso|deixo de designar|dispensada)\b[^.]{0,90}audi[êe]ncia/.test(t))r.semAudiencia=true;
  if(/(?:cita[çc][ãa]o|cite-se|citem-se)[^.]{0,140}contest/.test(t))r.cita=true;
  return r}
function sugere(texto,tribunal,tipoDoc){
  const t=(texto||'').toLowerCase(),trt=/^TRT/i.test(tribunal||'');
  const m=t.match(/prazo\s+(?:comum\s+|sucessivo\s+)?de\s+(\d{1,3})\s*(?:\([^)]{1,30}\)\s*)?dias?(\s*(?:úteis|uteis|corridos))?/);
  let regra=null;
  const ordem=trt?[...C.regras.filter(r=>r.ramo==='Trabalhista'),...C.regras.filter(r=>r.ramo!=='Trabalhista')]:C.regras.filter(r=>r.ramo!=='Trabalhista');
  const tipoAto=classificaAto(t,tipoDoc);
  for(const r of ordem){if(!r.chave||r.chave==='*')continue;
    if(r.id==='r2'&&tipoAto!=='Sentença')continue;   /* Apelação só quando o ato é mesmo uma sentença (não basta citar a palavra) */
    const ks=r.chave.toLowerCase().split('|').map(s=>s.trim()).filter(Boolean);
    if(ks.some(k=>k.startsWith('#trt')?(trt&&t.includes(k.slice(4).trim())):t.includes(k))){regra=r;break}}
  if(!regra)regra=C.regras.find(r=>r.chave==='*')||REGRAS_PADRAO[REGRAS_PADRAO.length-1];
  let s={ato:regra.ato,dias:regra.dias,uteis:regra.uteis,fund:regra.fund,origem:'regra: '+regra.ato};
  if(m){s.dias=+m[1];s.uteis=!/corridos/.test(m[2]||'');s.fund='prazo fixado no próprio ato';s.origem='prazo escrito na publicação ("'+m[0].slice(0,40)+'")';if(regra.chave==='*')s.ato='Manifestação'}
  const tipo=tipoAto;
  const relevante=['Sentença','Acórdão','Audiência','Decisão'].includes(tipo);
  const au=t.match(/audi[êe]ncia[^.]{0,120}?(\d{2})\/(\d{2})\/(\d{4})(?:[^\d]{1,20}(\d{1,2})[:h](\d{2}))?/);
  const audiencia=au?{data:`${au[3]}-${au[2]}-${au[1]}`,hora:au[4]?z(au[4])+':'+au[5]:''}:null;
  /* prazo que a publicação NÃO traz escrito e que cai na regra genérica: é só um palpite (o tribunal fixou o verdadeiro) — a tela não pode mostrar como data firme */
  const semPrazo=!m&&regra.chave==='*';
  return{...s,tipo,relevante,audiencia,semPrazo}}
/* OAB removida de Escritório → OAB monitoradas: as publicações já carregadas dela saíam só quando se apagava tudo. Agora a captura (ou o "Capturar agora") tira o que veio SÓ de OAB que não é mais monitorada — publicações, processos da carteira e prazos ainda "a aprovar". Fica o que já tem trabalho do usuário (cliente, processo assumido, observação, andamento manual, prazo aprovado/protocolado) e o que também aparece em outra OAB monitorada. Nada é apagado se não houver nenhuma OAB monitorada. */
const okOab=(n,u)=>String(n||'').replace(/\D+/g,'').replace(/^0+/,'')+'/'+String(u||'').trim().toUpperCase();
/* publicação que só veio de OAB que não está mais na lista */
function orfasOab(){const mon=new Set((C.oabs||[]).map(o=>okOab(o.num,o.uf)).filter(k=>k!=='/')),ks=x=>{const a=String(x||'').split('/');return okOab(a[0],a[1])};
  return{mon,ks,l:Object.values(D.pubs).filter(p=>p.oab&&!mon.has(ks(p.oab))&&!(p.advs||[]).some(a=>mon.has(ks(a.oab))))}}
/* op.vazio: pode limpar mesmo sem nenhuma OAB na lista (o usuário acabou de remover a última); op.tudo: tira também o que já tinha trabalho dele.
   Rejeitar um prazo ou ignorar o processo não conta como trabalho. */
function limpaOabsRemovidas(op={}){
  const o=orfasOab(),nada=m=>({pubs:0,procs:0,prazos:0,mantidos:m||0});if(!o.mon.size&&!op.vazio)return nada();
  const foraIds=new Set(o.l.map(p=>p.id)),porCnj=new Map();
  Object.values(D.pubs).forEach(p=>{if(p.cnj)(porCnj.get(p.cnj)||porCnj.set(p.cnj,[]).get(p.cnj)).push(p)});
  const vale=z=>z.status!=='a aprovar'&&z.status!=='rejeitado';
  const tocado=pr=>pr.status==='assumido'||pr.clienteId||pr.obs||(pr.eventos||[]).length||pr.oabResp&&o.mon.has(pr.oabResp)||D.prazos.some(z=>z.cnj===pr.cnj&&vale(z));
  const rmProc=new Set(),rmPub=new Set();let mantidos=0;
  o.l.forEach(p=>{const pr=p.cnj&&D.procs[p.cnj],so=!p.cnj||porCnj.get(p.cnj).every(x=>foraIds.has(x.id)),pz=D.prazos.some(z=>z.pubId===p.id&&vale(z));
    if(!op.tudo&&(pz||so&&pr&&tocado(pr))){mantidos++;return}
    rmPub.add(p.id);if(so&&p.cnj)rmProc.add(p.cnj)});
  if(!op.tudo)rmProc.forEach(c=>{if(porCnj.get(c).some(p=>!rmPub.has(p.id)))rmProc.delete(c)});
  let mudou=rmPub.size>0;
  /* "OAB responsável" escolhida à mão que já não existe mais */
  if(o.mon.size||op.vazio)[...Object.values(D.procs),...D.prazos].forEach(x=>{if(x.oabResp&&!o.mon.has(x.oabResp)){x.oabResp=null;mudou=true}});
  if(!mudou)return nada(mantidos);
  const antes=D.prazos.length;
  D.prazos=D.prazos.filter(z=>!((z.pubId&&rmPub.has(z.pubId)||z.cnj&&rmProc.has(z.cnj))&&(op.tudo||!vale(z))));
  rmPub.forEach(id=>{const c=D.pubs[id].cnj;delete D.pubs[id];const pr=c&&!rmProc.has(c)&&D.procs[c];if(pr&&pr.ultimaPub){const r=porCnj.get(c).filter(x=>!rmPub.has(x.id)).map(x=>x.disp).sort().pop();if(r)pr.ultimaPub=r}});
  rmProc.forEach(c=>{delete D.procs[c]});limpaCache();grava();
  return{pubs:rmPub.size,procs:rmProc.size,prazos:antes-D.prazos.length,mantidos}}
/* o que ficou de OAB removida por já ter trabalho do usuário */
function restoOabs(){const l=orfasOab().l;return{pubs:l.length,cnjs:[...new Set(l.map(p=>p.cnj).filter(Boolean))]}}
/* só pede revisão do que saiu nos últimos 60 dias; o mais antigo vai direto para o histórico do processo.
   Exceção: audiência que ainda vai acontecer ou prazo que ainda está correndo. "Voltar para revisar" (p.fixa) é respeitado. */
const REVISA=60;
function antiga(p){const h=iso(new Date());if(!p.disp||p.disp>=iso(mais(new Date(),-REVISA)))return false;
  const s=p.sug||{};if(s.audiencia&&s.audiencia.data>=h)return false;
  if(!s.semPrazo&&s.dias&&p.pub&&calcula(p.pub,s.dias,s.uteis).fatal>=h)return false;return true}
function arquivaAntigas(){let n=0;for(const id in D.pubs){const p=D.pubs[id];if(p.status==='pendente'&&!p.fixa&&antiga(p)){p.status='processada';p.antiga=true;n++}}if(n)grava();return n}
async function capturar(op={}){
  const lim=limpaOabsRemovidas();
  if(DEMO)throw new Error('Na demonstração a captura do DJEN fica desligada (os dados são fictícios).');
  const fim=iso(new Date());let ini;
  if(op.desde)ini=op.desde;else if(D.ultimaCaptura&&!op.completo)ini=iso(mais(dt(D.ultimaCaptura),-3));else ini=iso(mais(new Date(),-(C.captura.janelaDias||90)));
  let novas=0,total=0,antigas=0;const erros=[];
  for(const oab of C.oabs){
    try{const it=await buscaOab(oab,ini,fim,op.progresso);total+=it.length;
      for(const p of it){const id=String(p.id||p.hash);if(D.pubs[id])continue;
        const texto=limpaTexto(p.texto);const sg=sugere(texto,p.siglaTribunal,p.tipoDocumento);
        D.pubs[id]={sugV:SUGV,id,disp:p.data_disponibilizacao,pub:publicacaoDe(p.data_disponibilizacao),tribunal:p.siglaTribunal,tipoCom:p.tipoComunicacao,orgao:decodifica(p.nomeOrgao),classe:decodifica(p.nomeClasse||'').toLowerCase().replace(/(^|\s)\S/g,s=>s.toUpperCase()),cnj:p.numeroprocessocommascara||p.numero_processo,tipoDoc:p.tipoDocumento,link:p.link,texto,dest:(p.destinatarios||[]).map(d=>({nome:decodifica(d.nome),polo:d.polo})),advs:(p.destinatarioadvogados||[]).map(a=>a.advogado?{nome:decodifica(a.advogado.nome),oab:a.advogado.numero_oab+'/'+a.advogado.uf_oab}:null).filter(Boolean),oab:oab.num+'/'+oab.uf,status:'pendente',sug:sg,chegou:new Date().toISOString()};
        if(antiga(D.pubs[id])){D.pubs[id].status='processada';D.pubs[id].antiga=true;antigas++}else novas++;
        const cnj=D.pubs[id].cnj;if(cnj&&!D.procs[cnj])D.procs[cnj]={cnj,tribunal:p.siglaTribunal,classe:D.pubs[id].classe,orgao:decodifica(p.nomeOrgao),status:'carteira',partes:D.pubs[id].dest,criado:new Date().toISOString(),fase:'Inicial',clienteId:null,obs:''};
        if(cnj&&D.procs[cnj]){const pr=D.procs[cnj];if(!pr.ultimaPub||pr.ultimaPub<p.data_disponibilizacao)pr.ultimaPub=p.data_disponibilizacao}
      }}catch(e){erros.push(oab.num+'/'+oab.uf+': '+e.message)}}
  D.ultimaCaptura=new Date().toISOString();D.log.unshift({em:D.ultimaCaptura,novas,total,de:ini,ate:fim,erros});D.log=D.log.slice(0,30);grava();
  if(novas&&C.avisos.navegador&&C.avisos.novaPub)notifica('DJEN: '+novas+' publicação(ões) nova(s)','Abra Processos para revisar e lançar os prazos.');
  arquivaAntigas();return{novas,antigas,total,erros,ini,fim,limpou:lim}}
function precisaCapturar(){
  if(DEMO)return false;
  if(!C.captura.auto||!C.oabs.length)return false;if(!D.ultimaCaptura)return true;
  const ult=new Date(D.ultimaCaptura),ag=new Date();
  return C.captura.horas.some(h=>{const[a,b]=h.split(':').map(Number);const m=new Date(ag.getFullYear(),ag.getMonth(),ag.getDate(),a,b);return m<=ag&&m>ult})||ag-ult>12*3600e3}
async function autoCaptura(){if(!precisaCapturar())return null;try{return await capturar()}catch(e){return null}}

/* ---------------- prazos ---------------- */
function criaPrazo(o){const r=calcula(o.termo,o.dias,o.uteis);const p={id:uid(),cnj:o.cnj||'',pubId:o.pubId||null,ato:o.ato,fund:o.fund||'',termo:o.termo,dias:+o.dias,uteis:!!o.uteis,fatal:o.fatalManual||r.fatal,fatalCalc:r.fatal,fatalManual:o.fatalManual||'',status:'a aprovar',obs:o.obs||'',criado:new Date().toISOString(),resp:o.resp||C.oabs[0]?.nome||''};D.prazos.push(p);if(o.pubId&&D.pubs[o.pubId]){D.pubs[o.pubId].prazoId=p.id;D.pubs[o.pubId].status='processada'}grava();return p}
/* prazo da outra parte (processos/leitor.js) nunca é vencido nem urgente */
const N_VEZ=p=>{const n=window.NUCLEO;return n&&n.vez?n.vez(p):null};
function situacao(p){if(['protocolado','rejeitado','cancelado'].includes(p.status))return p.status;if(N_VEZ(p))return 'esperando';const h=iso(new Date());if(p.fatal<h)return 'vencido';if(p.fatal===h)return 'hoje';const d=diasUteisAte(p.fatal);return d<=2?'urgente':'em aberto'}
function diasUteisAte(f){let d=new Date();d=new Date(d.getFullYear(),d.getMonth(),d.getDate());const fim=dt(f);let n=0,g=0;while(d<fim&&g++<400){d=mais(d,1);if(util(d))n++}return n}

/* ---------------- avisos do navegador ---------------- */
function notifica(t,b){try{if(!('Notification'in window))return;if(Notification.permission==='granted')new Notification(t,{body:b,icon:'perfis/andrelocatelli/logo.png'})}catch(e){}}
function avisosDoDia(){
  const chave='adv.avisos.'+iso(new Date());try{if(localStorage.getItem(chave))return}catch(e){return}
  if(!C.avisos.navegador)return;const lista=D.prazos.filter(p=>(p.status==='aprovado'||p.status==='a aprovar')&&!N_VEZ(p));
  const d1=lista.filter(p=>C.avisos.prazoD1&&diasUteisAte(p.fatal)===1),d2=lista.filter(p=>C.avisos.prazoD2&&diasUteisAte(p.fatal)===2),hj=lista.filter(p=>p.fatal===iso(new Date()));
  const pend=Object.values(D.pubs).filter(p=>p.status==='pendente').length;
  const partes=[];if(hj.length)partes.push(hj.length+' prazo(s) vencem HOJE');if(d1.length)partes.push(d1.length+' vence(m) amanhã (D-1)');if(d2.length)partes.push(d2.length+' em 2 dias úteis (D-2)');if(C.avisos.resumoDia&&pend)partes.push(pend+' publicação(ões) para revisar');
  if(partes.length)notifica('Resumo do dia — André Locatelli',partes.join(' · '));
  try{localStorage.setItem(chave,'1')}catch(e){}}

/* ---------------- mensagens ---------------- */
function preenche(tpl,v){return String(tpl||'').replace(/\{\{\s*(\w+)\s*\}\}/g,(_,k)=>v[k]!=null?v[k]:'')}
function linkZap(tel,txt){const n=String(tel||'').replace(/\D/g,'');const num=n?(n.length<=11?'55'+n:n):'';return 'https://wa.me/'+num+'?text='+encodeURIComponent(txt)}

/* ---------------- WhatsApp: envio pelo provedor (Evolution API / Z-API) ou pelo link wa.me ---------------- */
const soNum=t=>{const n=String(t||'').replace(/\D/g,'');return n&&n.length<=11?'55'+n:n};
const zapPronto=()=>{const z=C.zap||{};return (z.prov==='evolution'&&z.base&&z.inst&&z.token)||(z.prov==='zapi'&&z.inst&&z.token)};
function zapReq(tipo,ph,txt){const z=C.zap,b=(z.base||'').replace(/\/+$/,'');
  if(z.prov==='evolution'){
    if(tipo==='status')return{u:`${b}/instance/connectionState/${encodeURIComponent(z.inst)}`,o:{headers:{apikey:z.token}}};
    return{u:`${b}/message/sendText/${encodeURIComponent(z.inst)}`,o:{method:'POST',headers:{apikey:z.token,'Content-Type':'application/json'},body:JSON.stringify({number:ph,text:txt})}}}
  const zb=`${(b||'https://api.z-api.io')}/instances/${encodeURIComponent(z.inst)}/token/${encodeURIComponent(z.token)}`,h={'Content-Type':'application/json'};if(z.clientToken)h['Client-Token']=z.clientToken;
  if(tipo==='status')return{u:zb+'/status',o:{headers:h}};
  return{u:zb+'/send-text',o:{method:'POST',headers:h,body:JSON.stringify({phone:ph,message:txt})}}}
async function zapChama(tipo,ph,txt){if(!zapPronto())throw new Error('Preencha a conexão do WhatsApp (provedor, instância e chave).');
  const q=zapReq(tipo,ph,txt);let r;try{r=await fetch(q.u,q.o)}catch(e){throw new Error('Não consegui falar com o provedor ('+e.message+'). Confira a URL e se o servidor aceita chamadas deste site (CORS).')}
  const t=await r.text();let j=null;try{j=JSON.parse(t)}catch(e){}
  if(!r.ok)throw new Error('Provedor respondeu '+r.status+(t?': '+t.slice(0,160):''));return j||t}
const zapStatus=()=>zapChama('status');
/* mensagens recebidas no WhatsApp ainda sem resposta (o número vermelho do menu). Receber de verdade exige a ponte do provedor (webhook → cofre);
   enquanto ela não existe a lista fica vazia e nenhum número aparece. Cada item: {id,de,nome,txt,em,respondida}. Na demonstração a conexão é simulada. */
const zapConectado=()=>!!zapPronto()||!!(DEMO&&C.zap&&C.zap.simulado);
const zapSemResposta=()=>zapConectado()?(D.zapIn||[]).filter(m=>!m.respondida):[];
function zapRecebe(m){(D.zapIn=D.zapIn||[]).unshift(Object.assign({id:uid(),em:new Date().toISOString(),respondida:false},m));grava()}
function zapRespondida(id,v){const m=(D.zapIn||[]).find(x=>x.id===id);if(m){m.respondida=v!==false;m.emResp=m.respondida?new Date().toISOString():null;grava()}}
/* envia pelo provedor se estiver configurado; senão devolve o link wa.me para abrir manualmente */
async function zapEnviar(tel,txt){const ph=soNum(tel);if(!ph)throw new Error('Cliente sem telefone.');
  if(!zapPronto()){return{via:'link',url:linkZap(tel,txt)}}
  await zapChama('envio',ph,txt);return{via:'api'}}

/* Demonstração: publicações, processos e prazos FICTÍCIOS (a demo não consulta o DJEN) */
async function semeiaDemo(clientes){
  /* exemplos novos: quem já tinha aberto a demonstração recebe os dados atualizados */
  const VD=4;if(!DEMO||D.demoV===VD||(!D.demoSemeado&&(Object.keys(D.pubs).length||D.prazos.length)))return false;
  if(D.demoSemeado)D=vazio();
  const h=new Date(),dia=n=>iso(mais(h,n)),cl=clientes||[],cid=i=>cl[i]?cl[i].id:null,nm=i=>cl[i]?cl[i].nome:'Parte autora';
  const P=[
   {n:'5001234-56.2026.8.09.0123',t:'TJGO',cls:'Procedimento Do Juizado Especial Cível',org:'1ª Vara Cível de Piracanjuba',d:-1,txt:'Vistos. Julgo procedente o pedido formulado na inicial para condenar a requerida ao pagamento de indenização. Intimem-se as partes da sentença.',i:0,tc:'Intimação'},
   {n:'5002345-67.2026.4.01.3500',t:'TRF1',cls:'Procedimento Comum Cível',org:'2ª Vara Federal Cível da SJGO',d:-3,txt:'Cite-se o INSS para, querendo, apresentar contestação no prazo de 30 (trinta) dias.',i:1,tc:'Citação'},
   {n:'5003456-78.2026.8.09.0123',t:'TJGO',cls:'Cumprimento De Sentença',org:'Vara de Família e Sucessões de Piracanjuba',d:-2,txt:'Designo audiência de conciliação para o dia '+dia(6).split('-').reverse().join('/')+', às 14:30 horas. Intimem-se.',i:2,tc:'Intimação'},
   {n:'5004567-89.2026.8.09.0123',t:'TJGO',cls:'Mandado De Segurança Cível',org:'Vara da Fazenda Pública de Piracanjuba',d:0,txt:'Intime-se o impetrante para manifestar-se sobre as informações prestadas pela autoridade coatora.',i:3,tc:'Intimação'},
   {n:'5006789-01.2026.8.09.0123',t:'TJGO',cls:'Procedimento Comum Cível',org:'2ª Vara Cível de Piracanjuba',d:-4,txt:'ATO ORDINATÓRIO. Nos termos do art. 203, § 4º, do CPC, intime-se a parte autora para dar andamento ao feito.',i:0,tc:'Intimação'},
   {n:'5007890-12.2026.8.09.0123',t:'TJGO',cls:'Procedimento Comum Cível',org:'1ª Vara Cível de Piracanjuba',d:-4,txt:'ATO ORDINATÓRIO. Certifico que a contestação é tempestiva. Fica a parte autora intimada para se manifestar sobre a contestação e documentos.',i:1,tc:'Intimação'},
   {n:'5008901-23.2026.4.01.3500',t:'TRF1',cls:'Procedimento Comum Cível',org:'2ª Vara Federal Cível da SJGO',d:-1,txt:'Laudo pericial juntado. Intime-se a parte autora para se manifestar sobre o laudo em 15 (quinze) dias e, sucessivamente, a parte ré para se manifestar em 5 (cinco) dias.',i:3,tc:'Intimação'},
   {n:'5010112-34.2026.8.09.0123',t:'TJGO',cls:'Procedimento Comum Cível',org:'2ª Vara Cível de Piracanjuba',d:0,txt:'SENTENÇA. O contrato previa os juros de forma clara e a taxa está próxima da média do mercado. Ante o exposto, julgo improcedente o pedido de revisão do contrato bancário. Condeno a parte autora ao pagamento das custas, suspensa a cobrança pela gratuidade. Intimem-se.',i:4,tc:'Intimação'},
   {n:'5011223-45.2026.8.09.0123',t:'TJGO',cls:'Procedimento Comum Cível',org:'1ª Vara Cível de Piracanjuba',d:0,txt:'Extingo a controvérsia sobre a gratuidade e defiro o benefício. Quanto à tutela de urgência para suspender a cobrança, indefiro, por ora, porque não há prova do perigo de dano. Intimem-se.',i:5,tc:'Intimação'},
   {n:'5012334-56.2026.8.09.0123',t:'TJGO',cls:'Procedimento Comum Cível',org:'2ª Vara Cível de Piracanjuba',d:-1,txt:'Recebo a inicial da ação de rescisão de compra e venda de imóvel. Cite-se a parte requerida para apresentar contestação no prazo de 15 (quinze) dias.',i:6,tc:'Intimação'},
   {n:'0010456-78.2026.5.18.0128',t:'TRT18',cls:'Recurso Ordinário Trabalhista',org:'1ª Turma',d:-1,txt:'ACORDAM os magistrados da 1ª Turma, por unanimidade, em conhecer do recurso ordinário do reclamante e dar-lhe parcial provimento para deferir as horas extras, mantida a sentença quanto ao dano moral.',i:7,tc:'Intimação'}];
  /* a demo tem duas OAB fictícias para mostrar a visão "Ver por OAB" (a 2ª publicação consta nas duas) */
  if(!C.oabs.some(o=>o.num==='99999'))C.oabs.push({num:'99999',uf:'GO',nome:'Colega Exemplo'});
  const OABD=[['73211/GO'],['73211/GO','99999/GO'],['99999/GO'],['99999/GO'],['73211/GO'],['73211/GO'],['73211/GO'],['73211/GO'],['73211/GO'],['73211/GO'],['73211/GO']],NOMES={'73211/GO':'André Locatelli','99999/GO':'Colega Exemplo'};
  P.forEach((x,k)=>{const id='demo'+k,disp=dia(x.d),sg=sugere(x.txt,x.t);
    D.pubs[id]={id,disp,pub:publicacaoDe(disp),tribunal:x.t,tipoCom:x.tc,orgao:x.org,classe:x.cls,cnj:x.n,tipoDoc:'Intimação',link:'',texto:x.txt,dest:[{nome:nm(x.i),polo:'A'}],advs:OABD[k].map(o=>({nome:NOMES[o],oab:o})),oab:OABD[k][0],status:'pendente',sug:sg,chegou:new Date().toISOString()};
    D.procs[x.n]={cnj:x.n,tribunal:x.t,classe:x.cls,orgao:x.org,status:'carteira',partes:D.pubs[id].dest,criado:new Date().toISOString(),fase:'Inicial',clienteId:cid(x.i),obs:'',ultimaPub:disp}});
  /* dois prazos já lançados: um vencido e um que vence amanhã */
  const a=criaPrazo({cnj:P[0].n,pubId:'demo0',ato:'Apelação',termo:dia(-28),dias:15,uteis:true,fund:'CPC, art. 1.003, § 5º'});a.status='aprovado';
  const b=criaPrazo({cnj:P[1].n,pubId:'demo1',ato:'Contestação (INSS)',termo:dia(-1),dias:3,uteis:true,fund:'prazo fixado no ato',fatalManual:dia(1)});b.status='aprovado';
  /* um processo já assumido, com histórico: 3 publicações do DJEN (já tratadas, menos a mais recente) + 2 andamentos lançados à mão, para mostrar o bloco Andamentos */
  const pa=P[1],oab=['73211/GO'];
  [{k:'demo1a',d:-41,tc:'Intimação',txt:'PODER JUDICIÁRIO JUSTIÇA FEDERAL SEÇÃO JUDICIÁRIA DO ESTADO DE GOIÁS 2ª VARA FEDERAL CÍVEL Processo nº '+pa.n+' PROCEDIMENTO COMUM CÍVEL AUTOR: '+nm(pa.i).toUpperCase()+' RÉU: INSTITUTO NACIONAL DO SEGURO SOCIAL DECISÃO Cuida-se de ação previdenciária em que a parte autora pleiteia a revisão do benefício. Defiro os benefícios da gratuidade da justiça. Por cautela, intime-se a parte autora para emendar a inicial, juntando comprovante de residência atualizado, no prazo de 15 (quinze) dias. Intimem-se. Cumpra-se. Goiânia, datado e assinado digitalmente. Fulano de Tal JUIZ FEDERAL'},
   {k:'demo1b',d:-18,tc:'Intimação',txt:'Recebo a emenda à inicial. Prossiga-se com o feito.'}].forEach(x=>{const disp=dia(x.d);
    D.pubs[x.k]={id:x.k,disp,pub:publicacaoDe(disp),tribunal:pa.t,tipoCom:x.tc,orgao:pa.org,classe:pa.cls,cnj:pa.n,tipoDoc:'Intimação',link:'',texto:x.txt,dest:D.pubs.demo1.dest,advs:[{nome:'André Locatelli',oab:oab[0]}],oab:oab[0],status:'processada',sug:sugere(x.txt,pa.t),chegou:new Date().toISOString()}});
  const pr=D.procs[pa.n];pr.status='assumido';pr.fase='Instrução';pr.eventos=[{d:dia(-25),tipo:'Comunicação com o cliente',txt:'Cliente trouxe o comprovante de residência atualizado.'},{d:dia(-20),tipo:'Protocolo',txt:'Emenda à inicial protocolada no PJe.'}];
  /* a vez é da outra parte: uma espera correndo (com liminar negada, em que o prazo do agravo é seu) e uma em que a previsão já passou */
  [{n:'5013445-67.2026.8.09.0123',d:-6,i:2,org:'2ª Vara Cível de Piracanjuba',txt:'DECISÃO. Indefiro o pedido de liminar, porque não há prova do perigo de dano. Cite-se a parte requerida para apresentar contestação no prazo de 15 (quinze) dias. Intimem-se.',ato:'Liminar negada. Aguardar a contestação da outra parte',f:32},
   {n:'5014556-78.2026.8.09.0123',d:-45,i:4,org:'1ª Vara Cível de Piracanjuba',txt:'Recebo a inicial da ação de cobrança. Cite-se a parte requerida para apresentar contestação no prazo de 15 (quinze) dias.',ato:'Aguardar a contestação da outra parte',f:-3}].forEach((x,k)=>{const id='demoV'+k,disp=dia(x.d);
    D.pubs[id]={id,disp,pub:publicacaoDe(disp),tribunal:'TJGO',tipoCom:'Intimação',orgao:x.org,classe:'Procedimento Comum Cível',cnj:x.n,tipoDoc:'Intimação',link:'',texto:x.txt,dest:[{nome:nm(x.i),polo:'A'}],advs:[{nome:'André Locatelli',oab:oab[0]}],oab:oab[0],status:'processada',sug:sugere(x.txt,'TJGO'),chegou:new Date().toISOString()};
    D.procs[x.n]={cnj:x.n,tribunal:'TJGO',classe:'Procedimento Comum Cível',orgao:x.org,status:'assumido',partes:D.pubs[id].dest,criado:new Date().toISOString(),fase:'Inicial',clienteId:cid(x.i),obs:'',ultimaPub:disp};
    const z=criaPrazo({cnj:x.n,pubId:id,ato:x.ato,termo:D.pubs[id].pub,dias:15,uteis:true,fund:'prazo fixado no próprio ato',fatalManual:dia(x.f)});z.vez='outra';z.status='aprovado'});
  /* WhatsApp "conectado" (simulado) com 3 mensagens sem resposta e 1 respondida, para mostrar o número vermelho */
  C.zap.simulado=true;const ha=m=>new Date(Date.now()-m*60000).toISOString();
  D.zapIn=[{id:'wa1',de:'64999990003',nome:'',txt:'Olá, vi o site de vocês e queria saber como funciona a primeira consulta.',em:ha(28),respondida:false},
   {id:'wa2',de:'64999990002',nome:nm(P[1].i),txt:'Bom dia, doutor! Saiu alguma novidade do meu processo?',em:ha(130),respondida:false},
   {id:'wa3',de:'64999990004',nome:nm(P[3].i),txt:'Posso mandar por aqui os documentos que faltam?',em:ha(60*20),respondida:false},
   {id:'wa4',de:'64999990001',nome:nm(P[0].i),txt:'Obrigada, doutor! Recebi o documento.',em:ha(60*30),respondida:true}];
  D.ultimaCaptura=new Date().toISOString();D.demoSemeado=true;D.demoV=VD;if(window.LEITOR&&LEITOR.demoLidas)LEITOR.demoLidas();grava();return true}
if(!COF)try{corrigeEntidades();reclassifica()}catch(e){}
window.NUCLEO={sugere,classificaAto,reclassifica,decodifica,corrigeEntidades,get D(){return D},get C(){return C},grava,iniciarCofre,recarrega,semeiaDemo,get noCofre(){return COF},ouvir:f=>ouvintes.push(f),uid,iso,dt,br,mais,sem,
  calcula,publicacaoDe,util,feriado,feriadosAno,limpaCache,motivo,recesso,proxUtil,diasUteisAte,
  capturar,limpaOabsRemovidas,restoOabs,arquivaAntigas,autoCaptura,precisaCapturar,sugere,criaPrazo,situacao,notifica,avisosDoDia,preenche,linkZap,zapPronto,zapStatus,zapEnviar,zapConectado,zapSemResposta,zapRecebe,zapRespondida,
  resultadoAto,cfgPadrao,REGRAS_PADRAO,BOT_PADRAO,MODELOS_PADRAO,
  apagarTudo(){D=vazio();grava()},
  substituir(d,c){D=Object.assign(vazio(),d);C=Object.assign(cfgPadrao(),c);limpaCache();grava()}};
})();
