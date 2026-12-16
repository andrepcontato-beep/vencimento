/* Meus casos — camada de dados (usada pelo shell e pela tela casos.html).
   Um "caso" é uma demanda do escritório: pode ter ou não processo e um cliente pode ter vários casos.
   Fica num registro próprio e criptografado do cofre ('sys-casos'), ligado ao cliente só pelo id — o cadastro do cliente não muda. */
(function(){
const FASES0=[
 {id:'prosp',n:'Prospecção',c:'#7b6bb3'},
 {id:'analise',n:'Análise e documentos',c:'#b9842e'},
 {id:'admin',n:'Extrajudicial / administrativo',c:'#2f7fa8'},
 {id:'judicial',n:'Judicial',c:'#9a3d3d'},
 {id:'recurso',n:'Recursal',c:'#a0507a'},
 {id:'cumpr',n:'Cumprimento / execução',c:'#3f7d5a'}];
const ENC={id:'enc',n:'Encerrado',c:'#6b6b66'};
const DESF=[
 {id:'exito',n:'Êxito total',t:'ok'},{id:'parcial',n:'Êxito parcial',t:'ok'},{id:'acordo',n:'Acordo',t:'ok'},
 {id:'improc',n:'Improcedente / indeferido',t:'red'},{id:'desist',n:'Desistência do cliente',t:''},{id:'arq',n:'Arquivado sem resolução',t:''}];
const AREAS0=['Previdenciário','Família e Sucessões','Consumidor','Cível','Trabalhista','Saúde','Administrativo','Imobiliário / Registral','Tributário','Criminal'];
const PRIO=[{id:'normal',n:'Normal'},{id:'alta',n:'Alta'},{id:'urgente',n:'Urgente'}];
const norm=t=>String(t==null?'':t).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().trim();
const pad=(n,t)=>String(n).padStart(t,'0');
const isoD=d=>d.getFullYear()+'-'+pad(d.getMonth()+1,2)+'-'+pad(d.getDate(),2);
const hoje=()=>isoD(new Date());
const dias=(a,b)=>Math.round((Date.parse(b+'T12:00:00')-Date.parse(a+'T12:00:00'))/864e5); /* b − a, em dias */
const uid=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-3);
const cfgPadrao=()=>({prefixo:'',seq:0,fases:JSON.parse(JSON.stringify(FASES0)),paradoDias:30});
let D={itens:[],cfg:cfgPadrao()},carregado=false;const ouvintes=[];
const avisa=()=>ouvintes.forEach(f=>{try{f()}catch(e){}});

const CASOS={
  FASES0,ENC,DESF,AREAS0,PRIO,norm,hoje,dias,uid,isoD,
  get D(){return D},get pronto(){return carregado},
  ouvir(f){ouvintes.push(f)},
  async carrega(){
    let r=null;try{r=await COFRE.casos()}catch(e){}
    D={itens:Array.isArray(r&&r.itens)?r.itens:[],cfg:Object.assign(cfgPadrao(),(r&&r.cfg)||{})};
    if(!Array.isArray(D.cfg.fases)||!D.cfg.fases.length)D.cfg.fases=JSON.parse(JSON.stringify(FASES0));
    D.itens.forEach(c=>{c.passos=c.passos||[];c.mov=c.mov||[];c.etiq=c.etiq||[];c.proc=c.proc||[]});
    carregado=true;avisa();return D},
  async salva(){await COFRE.salvarCasos(D);avisa()},
  fases(){return D.cfg.fases.concat([ENC])},
  fase(id){return CASOS.fases().find(f=>f.id===id)||D.cfg.fases[0]},
  desf(id){return DESF.find(d=>d.id===id)},
  areas(){const s=new Set(AREAS0);D.itens.forEach(c=>c.area&&s.add(c.area));return [...s].sort((a,b)=>a.localeCompare(b,'pt-BR'))},
  tipos(area){const s=new Set();D.itens.forEach(c=>{if(c.tipo&&(!area||c.area===area))s.add(c.tipo)});return [...s].sort((a,b)=>a.localeCompare(b,'pt-BR'))},
  etiquetas(){const s=new Set();D.itens.forEach(c=>(c.etiq||[]).forEach(e=>s.add(e)));return [...s].sort((a,b)=>a.localeCompare(b,'pt-BR'))},
  /* iniciais do escritório (perfil): "André Locatelli — Advocacia" → AL */
  iniciais(nome){const w=String(nome||'').split(/[—–-]/)[0].split(/\s+/).filter(x=>x.length>2||/^[A-ZÁÉÍÓÚ]/.test(x));
    const r=w.slice(0,3).map(x=>norm(x)[0]||'').join('').toUpperCase();return r||'AL'},
  prefixo(){return (D.cfg.prefixo||'AL').toUpperCase()},
  /* código do caso: INICIAIS-AAMM-NNNN (AAMM = ano e mês de abertura; NNNN = nº sequencial do escritório, nunca repete) */
  proximoCodigo(abertura){const d=(abertura||hoje()).slice(0,7).split('-');return CASOS.prefixo()+'-'+d[0].slice(2)+d[1]+'-'+pad((D.cfg.seq||0)+1,4)},
  codigoNovo(abertura){let n=(D.cfg.seq||0)+1,cod;const d=(abertura||hoje()).slice(0,7).split('-');
    do{cod=CASOS.prefixo()+'-'+d[0].slice(2)+d[1]+'-'+pad(n,4);n++}while(D.itens.some(c=>c.cod===cod));
    D.cfg.seq=n-1;return cod},
  criar(o){
    const ab=o.abertura||hoje(),c=Object.assign({
      id:uid(),titulo:'',cid:null,cn:'',area:'',tipo:'',fase:D.cfg.fases[0].id,prio:'normal',abertura:ab,valor:null,proc:[],etiq:[],notas:'',passos:[],mov:[],desf:null,criado:Date.now(),upd:Date.now()},o);
    c.abertura=ab;c.cod=CASOS.codigoNovo(ab);
    c.mov.unshift({id:uid(),ts:Date.now(),k:'sist',tx:'Caso criado em “'+CASOS.fase(c.fase).n+'”'});
    D.itens.push(c);return c},
  obter(id){return D.itens.find(c=>c.id===id)},
  remover(id){D.itens=D.itens.filter(c=>c.id!==id)},
  nota(c,tx,k){c.mov.unshift({id:uid(),ts:Date.now(),k:k||'nota',tx});c.upd=Date.now()},
  /* mudar de fase; para "Encerrado" exige o desfecho {r,d,obs} */
  mover(c,fase,desf){
    if(c.fase===fase&&!(fase==='enc'&&desf))return;const de=CASOS.fase(c.fase).n,para=CASOS.fase(fase).n;
    c.fase=fase;
    if(fase==='enc'){c.desf=Object.assign({r:'exito',d:hoje(),obs:''},desf||{});
      CASOS.nota(c,'Encerrado — '+((CASOS.desf(c.desf.r)||{}).n||'')+(c.desf.obs?': '+c.desf.obs:''),'enc')}
    else{if(c.desf){c.desf=null;CASOS.nota(c,'Caso reaberto em “'+para+'”','fase')}else CASOS.nota(c,'Fase: '+de+' → '+para,'fase')}
    c.upd=Date.now()},
  /* próximo passo = o pendente com a data mais próxima (sem data fica por último) */
  prox(c){const p=(c.passos||[]).filter(x=>!x.ok);if(!p.length)return null;
    return p.slice().sort((a,b)=>(a.d||'9999').localeCompare(b.d||'9999'))[0]},
  /* situação: flags usadas em cartões, filtros e indicadores */
  sit(c,hj){hj=hj||hoje();
    if(c.fase==='enc')return{enc:true,atraso:0,hoje:false,urg:false,sem:false,parado:0};
    const pend=(c.passos||[]).filter(x=>!x.ok&&x.d),maisAntigo=pend.map(x=>x.d).sort()[0],p=CASOS.prox(c);
    const atraso=maisAntigo&&maisAntigo<hj?dias(maisAntigo,hj):0;
    const dd=p&&p.d&&p.d>=hj?dias(hj,p.d):null;
    const ult=c.upd?isoD(new Date(c.upd)):c.abertura,par=dias(ult,hj);
    return{enc:false,atraso,hoje:dd===0,urg:dd!=null&&dd<=2,dd,sem:c.fase!=='prosp'&&!p,parado:par>=(D.cfg.paradoDias||30)?par:0}},
  ativos(){return D.itens.filter(c=>c.fase!=='enc'&&c.fase!=='prosp')},
  prosp(){return D.itens.filter(c=>c.fase==='prosp')},
  enc(){return D.itens.filter(c=>c.fase==='enc')},
  atrasados(){return D.itens.filter(c=>CASOS.sit(c).atraso>0)},
  parados(){return D.itens.filter(c=>c.fase!=='enc'&&c.fase!=='prosp'&&CASOS.sit(c).parado>0)},
  urgentes(n){n=n==null?2:n;return D.itens.filter(c=>{const s=CASOS.sit(c);return !s.enc&&(s.atraso>0||(s.dd!=null&&s.dd<=n))})},
  /* casos semelhantes: mesma área e mesmo tipo (se não tiver tipo, só a área) */
  similares(c){const t=norm(c.tipo),a=norm(c.area);
    const L=D.itens.filter(x=>x.id!==c.id&&norm(x.area)===a&&(t?norm(x.tipo)===t:true));
    const enc=L.filter(x=>x.fase==='enc'),r={total:L.length,ativos:L.filter(x=>x.fase!=='enc').length,enc:enc.length,desf:{},itens:L};
    enc.forEach(x=>{const k=x.desf&&x.desf.r||'arq';r.desf[k]=(r.desf[k]||0)+1});return r},
  /* agrupar por cliente (cadastro) ou por nome digitado, quando o caso ainda não tem cadastro */
  porCliente(){const m=new Map();
    D.itens.forEach(c=>{const k=c.cid||('p:'+norm(c.cn||'sem nome'));if(!m.has(k))m.set(k,{k,cid:c.cid||null,nome:c.cn||'(sem nome)',itens:[]});m.get(k).itens.push(c)});
    return [...m.values()].sort((a,b)=>b.itens.filter(x=>x.fase!=='enc').length-a.itens.filter(x=>x.fase!=='enc').length||a.nome.localeCompare(b.nome,'pt-BR'))},
  taxaExito(L){L=L||CASOS.enc();if(!L.length)return null;return Math.round(100*L.filter(c=>c.desf&&['exito','parcial','acordo'].includes(c.desf.r)).length/L.length)},
  diasAbertos(c){const fim=c.fase==='enc'&&c.desf&&c.desf.d?c.desf.d:hoje();return Math.max(0,dias(c.abertura,fim))}
};
window.CASOS=CASOS;
})();
