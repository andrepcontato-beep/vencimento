/* Cofre de clientes — tudo fica NO NAVEGADOR deste computador (IndexedDB), criptografado com a senha mestra.
   Nada é enviado a servidor nem ao GitHub. AES-256-GCM, chave derivada por PBKDF2 (SHA-256, 250 mil iterações).
   Se a senha mestra for esquecida, os dados NÃO podem ser recuperados (por isso existe o backup criptografado). */
(function(){
/* modo demonstração (index.html?demo=1): cofre próprio, separado do real; a marca vale só nesta aba */
const DEMO=(()=>{try{if(window===window.top){if(/[?&]demo=1/.test(location.search))sessionStorage.setItem('demo','1');else sessionStorage.removeItem('demo')}return sessionStorage.getItem('demo')==='1'}catch(e){return false}})();
const DB=DEMO?'locatelli-demo':'locatelli-clientes',ITER=250000,SK=DEMO?'cofre.chave.demo':'cofre.chave';
let chave=null,db=null;
const enc=new TextEncoder(),dec=new TextDecoder();
const b64=b=>{let s='';new Uint8Array(b).forEach(x=>s+=String.fromCharCode(x));return btoa(s)};
const deb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);

function abreDB(){return db?Promise.resolve(db):new Promise((ok,err)=>{
  const r=indexedDB.open(DB,2);
  r.onupgradeneeded=()=>{const d=r.result;if(!d.objectStoreNames.contains('meta'))d.createObjectStore('meta',{keyPath:'k'});if(!d.objectStoreNames.contains('clientes'))d.createObjectStore('clientes',{keyPath:'id'});if(!d.objectStoreNames.contains('arquivos')){const a=d.createObjectStore('arquivos',{keyPath:'id'});a.createIndex('cid','cid')}if(!d.objectStoreNames.contains('historico')){const h=d.createObjectStore('historico',{keyPath:'id'});h.createIndex('cid','cid')}};
  r.onsuccess=()=>{db=r.result;ok(db)};r.onerror=()=>err(r.error)})}
const tx=async(st,modo,fn)=>{const d=await abreDB();return new Promise((ok,err)=>{const t=d.transaction(st,modo),s=t.objectStore(st),r=fn(s);t.oncomplete=()=>ok(r&&r.result!==undefined?r.result:undefined);t.onerror=()=>err(t.error);t.onabort=()=>err(t.error)})};
/* índice leve dos arquivos: 'meta' guarda uma linha por arquivo (k:'arq:'+id) só com o cabeçalho cifrado, sem o conteúdo.
   Sem ele, listar ou sincronizar punha TODOS os PDFs e fotos na memória de uma vez, e o Safari do iPhone derrubava a página. */
const AQ='arq:',leve=a=>({k:AQ+a.id,id:a.id,cid:a.cid,u:a.u,h:a.h,div:a.d&&a.d.iv,tam:(a.d&&a.d.ct&&a.d.ct.byteLength)||0});
const txArq=async fn=>{const d=await abreDB();return new Promise((ok,err)=>{const t=d.transaction(['arquivos','meta'],'readwrite');fn(t.objectStore('arquivos'),t.objectStore('meta'));t.oncomplete=()=>ok();t.onerror=()=>err(t.error);t.onabort=()=>err(t.error)})};
const get=(st,k)=>tx(st,'readonly',s=>s.get(k)),todos=st=>tx(st,'readonly',s=>s.getAll()),
 put=(st,v)=>st==='arquivos'?txArq((a,m)=>{a.put(v);m.put(leve(v))}):tx(st,'readwrite',s=>s.put(v)),
 del=(st,k)=>st==='arquivos'?txArq((a,m)=>{a.delete(k);m.delete(AQ+k)}):tx(st,'readwrite',s=>s.delete(k));
/* lista leve; quem ainda não está no índice é lido um por vez (só acontece na primeira abertura depois da atualização) */
let levesJa=null;
const leves=()=>levesJa||(levesJa=(async()=>{
  const ids=await tx('arquivos','readonly',s=>s.getAllKeys()),m=new Map((await tx('meta','readonly',s=>s.getAll(IDBKeyRange.bound(AQ,AQ+'\uffff')))).map(x=>[x.id,x])),o=[];
  for(const id of ids){let x=m.get(id);m.delete(id);
    if(!x){const a=await get('arquivos',id);if(!a)continue;x=leve(a);await txArq((s,mt)=>{const q=s.getKey(id);q.onsuccess=()=>{if(q.result!==undefined)mt.put(x)}})}
    o.push(x)}
  for(const id of m.keys())await txArq((s,mt)=>{const q=s.getKey(id);q.onsuccess=()=>{if(q.result===undefined)mt.delete(AQ+id)}});
  return o})().finally(()=>{levesJa=null}));

async function derivar(senha,sal){const m=await crypto.subtle.importKey('raw',enc.encode(senha),'PBKDF2',false,['deriveKey']);
  return crypto.subtle.deriveKey({name:'PBKDF2',salt:sal,iterations:ITER,hash:'SHA-256'},m,{name:'AES-GCM',length:256},true,['encrypt','decrypt'])}
async function cifra(buf){const iv=crypto.getRandomValues(new Uint8Array(12));return{iv:b64(iv),ct:await crypto.subtle.encrypt({name:'AES-GCM',iv},chave,buf)}}
async function decifra(r){return crypto.subtle.decrypt({name:'AES-GCM',iv:deb64(r.iv)},chave,r.ct)}
const cifraJSON=async o=>cifra(enc.encode(JSON.stringify(o)));
const decifraJSON=async r=>JSON.parse(dec.decode(await decifra(r)));

async function lembra(){const raw=await crypto.subtle.exportKey('raw',chave);try{sessionStorage.setItem(SK,b64(raw))}catch(e){}}

/* ----- histórico de alterações: resumo legível do que mudou ----- */
const ROT={origem:'Origem',dpp:'Data provável do parto',nome:'Nome',cpf:'CPF',rg:'RG',tel:'Telefone',nac:'Nacionalidade',ec:'Estado civil',prof:'Profissão',sexo:'Sexo',end:'Endereço',cep:'CEP',cid:'Cidade/UF',nasc:'Nascimento',cond:'Condição',notas:'Observações'};
const vz=v=>{v=v==null?'':String(v);return v.length>70?v.slice(0,70)+'…':(v||'—')};
function diff(a,b){
  const r=[],g=(o,k)=>{const v=o&&o[k];return v==null?'':String(v)};
  for(const k in ROT){if(g(a,k)!==g(b,k))r.push(ROT[k]+': '+vz(g(a,k))+' → '+vz(g(b,k)))}
  for(const k in ROT){if(k==='notas'||k==='nasc'||k==='cond')continue;if(g(a.rep,k)!==g(b.rep,k)&&(g(a.rep,k)||g(b.rep,k)))r.push('Representante · '+ROT[k]+': '+vz(g(a.rep,k))+' → '+vz(g(b.rep,k)))}
  if(!!a.repr!==!!b.repr)r.push(b.repr?'Cadastro passou a ser de representado(a)':'Cadastro deixou de ser de representado(a)');
  if(g(a,'govSenha')!==g(b,'govSenha'))r.push(!g(a,'govSenha')?'Senha do gov.br cadastrada':!g(b,'govSenha')?'Senha do gov.br apagada':'Senha do gov.br alterada');
  const nomeMk=k=>window.MARCAS&&MARCAS[k]?MARCAS[k].nome:k;
  {const A3=a.marcas||[],B3=b.marcas||[];B3.filter(x=>!A3.includes(x)).forEach(x=>r.push('Marcador adicionado: '+nomeMk(x)));A3.filter(x=>!B3.includes(x)).forEach(x=>r.push('Marcador removido: '+nomeMk(x)))}
  const A=a.beneficios||[],B=b.beneficios||[];B.filter(x=>!A.includes(x)).forEach(x=>r.push('Serviço adicionado: '+x));A.filter(x=>!B.includes(x)).forEach(x=>r.push('Serviço removido: '+x));
  {const ch=x=>(x.andamento||[]).map(y=>y.e+'|'+y.t),A2=ch(a),B2=ch(b);(b.andamento||[]).filter(y=>!A2.includes(y.e+'|'+y.t)).forEach(y=>r.push('Andamento adicionado: '+y.e));(a.andamento||[]).filter(y=>!B2.includes(y.e+'|'+y.t)).forEach(y=>r.push('Andamento removido: '+y.e))}
  {const ha=a.honorarios||{},hb=b.honorarios||{},m=v=>'R$ '+Number(v||0).toLocaleString('pt-BR',{minimumFractionDigits:2});
   if((Number(ha.valor)||0)!==(Number(hb.valor)||0))r.push('Honorários: '+m(ha.valor)+' → '+m(hb.valor));
   if((ha.obs||'')!==(hb.obs||''))r.push('Honorários · observação: '+vz(ha.obs)+' → '+vz(hb.obs));
   const PA=ha.pagamentos||[],PB=hb.pagamentos||[];PB.filter(x=>!PA.some(y=>y.id===x.id)).forEach(x=>r.push('Pagamento registrado: '+m(x.v)+(x.o?' ('+x.o+')':'')));PB.forEach(x=>{const y=PA.find(z=>z.id===x.id);if(y&&(Number(y.v)!==Number(x.v)||y.d!==x.d||(y.o||'')!==(x.o||'')))r.push('Pagamento alterado: '+m(y.v)+' em '+dtP(y.d)+' → '+m(x.v)+' em '+dtP(x.d)+(x.o?' ('+x.o+')':''))});PA.filter(x=>!PB.some(y=>y.id===x.id)).forEach(x=>r.push('Pagamento removido: '+m(x.v)))}
  if(!a.excluido!==!b.excluido)r.push(b.excluido?'Cliente excluído':'Cliente restaurado');
  return r}

/* cada tela interna (Financeiro, Meus casos…) e cada aba do navegador tem o seu cofre: o canal conta às outras que algo mudou.
   'mudou' = gravado aqui (alguém precisa sincronizar) · 'nuvem' = chegou da nuvem (só reler) */
const fora=[];let canal=null;try{canal=new BroadcastChannel('cofre:'+DB);canal.onmessage=e=>{const t=e.data&&e.data.t;if(t)fora.forEach(f=>{try{f(t)}catch(x){}})}}catch(e){}
const diz=t=>{try{canal&&canal.postMessage({t})}catch(e){}};
const dtP=d=>String(d||'').split('-').reverse().join('/');
const avisa=()=>{try{COFRE.aoMudar&&COFRE.aoMudar()}catch(e){}diz('mudou')};
const COFRE={
  ouvirFora:f=>{fora.push(f)},
  avisaNuvem:()=>diz('nuvem'),
  demo:DEMO,
  async configurado(){return !!(await get('meta','verif'))},
  /* primeira vez: cria a senha mestra */
  async criar(senha){
    if(!senha||senha.length<8)throw new Error('A senha mestra precisa ter pelo menos 8 caracteres.');
    const sal=crypto.getRandomValues(new Uint8Array(16));chave=await derivar(senha,sal);
    const v=await cifra(enc.encode('cofre-locatelli-ok'));
    await put('meta',{k:'sal',v:b64(sal)});await put('meta',{k:'verif',v});await lembra();return true},
  async abrir(senha){
    const sal=await get('meta','sal'),ver=await get('meta','verif');if(!sal||!ver)throw new Error('Cofre ainda não foi criado.');
    const k=await derivar(senha,deb64(sal.v));chave=k;
    try{if(dec.decode(await decifra(ver.v))!=='cofre-locatelli-ok')throw 0}catch(e){chave=null;throw new Error('Senha mestra incorreta.')}
    await lembra();return true},
  /* reabre sem pedir senha de novo enquanto a aba estiver aberta (entre o gerador e a lista de clientes) */
  async retomar(){
    if(chave)return true;let s=null;try{s=sessionStorage.getItem(SK)}catch(e){}
    if(s){try{chave=await crypto.subtle.importKey('raw',deb64(s),'AES-GCM',true,['encrypt','decrypt']);
      const ver=await get('meta','verif');if(!ver){chave=null;return false}
      await decifra(ver.v);return true}catch(e){chave=null;try{sessionStorage.removeItem(SK)}catch(x){}}}
    /* "lembrar neste dispositivo": chave guardada como CryptoKey NÃO exportável (a senha nunca é guardada) */
    try{const d=await get('meta','dev');if(d&&d.v){chave=d.v;const ver=await get('meta','verif');if(!ver){chave=null;return false}await decifra(ver.v);return true}}catch(e){chave=null}
    return false},
  /* troca a senha mestra: recifra tudo (clientes, arquivos, histórico) com a nova chave; a nuvem é atualizada na próxima sincronização */
  async trocarSenha(atual,nova){
    if(!nova||nova.length<8)throw new Error('A nova senha precisa ter pelo menos 8 caracteres.');
    const sal0=await get('meta','sal'),ver=await get('meta','verif');if(!sal0||!ver)throw new Error('Cofre ainda não foi criado.');
    const k0=await derivar(atual||'',deb64(sal0.v));
    try{if(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:deb64(ver.v.iv)},k0,ver.v.ct))!=='cofre-locatelli-ok')throw 0}catch(e){throw new Error('Senha atual incorreta.')}
    const sal=crypto.getRandomValues(new Uint8Array(16)),k1=await derivar(nova,sal);
    const re=async r=>{const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:deb64(r.iv)},k0,r.ct),iv=crypto.getRandomValues(new Uint8Array(12));return{iv:b64(iv),ct:await crypto.subtle.encrypt({name:'AES-GCM',iv},k1,pt)}};
    const agora=Date.now(),cs=[],as=[],hs=[];
    for(const x of await todos('clientes'))cs.push(x.apagado||!x.ct?x:{...x,...await re(x),u:agora});
    for(const a of await todos('arquivos'))as.push({...a,h:await re(a.h),d:await re(a.d),u:agora});
    for(const h of await todos('historico'))hs.push({...h,...await re(h)});
    const iv=crypto.getRandomValues(new Uint8Array(12)),vv={iv:b64(iv),ct:await crypto.subtle.encrypt({name:'AES-GCM',iv},k1,enc.encode('cofre-locatelli-ok'))};
    for(const x of cs)await put('clientes',x);for(const x of as)await put('arquivos',x);for(const x of hs)await put('historico',x);
    await put('meta',{k:'sal',v:b64(sal),trocada:agora});await put('meta',{k:'verif',v:vv});
    chave=k1;await lembra();if(await COFRE.temDispositivo())await COFRE.lembrarDispositivo();
    avisa();return true},
  /* confere a senha mestra SEM alterar nada (para confirmar ações perigosas) */
  async confirmarSenha(senha){
    const sal=await get('meta','sal'),ver=await get('meta','verif');if(!sal||!ver)throw new Error('Cofre ainda não foi criado.');
    const k=await derivar(senha||'',deb64(sal.v));
    try{if(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:deb64(ver.v.iv)},k,ver.v.ct))!=='cofre-locatelli-ok')throw 0}catch(e){throw new Error('Senha mestra incorreta.')}
    return true},
  async lembrarDispositivo(){if(!chave)return false;try{const raw=await crypto.subtle.exportKey('raw',chave);const k=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt']);await put('meta',{k:'dev',v:k});return true}catch(e){return false}},
  async esquecerDispositivo(){try{await del('meta','dev')}catch(e){}},
  async temDispositivo(){try{const d=await get('meta','dev');return !!(d&&d.v)}catch(e){return false}},
  aberto(){return !!chave},
  bloquear(){chave=null;try{sessionStorage.removeItem(SK)}catch(e){}},

  /* ----- clientes ----- */
  async listar(){const r=await todos('clientes'),o=[];for(const x of r){if(x.apagado||String(x.id).startsWith('sys-'))continue;try{o.push(await decifraJSON(x))}catch(e){}}
    return o.sort((a,b)=>(a.nome||'').localeCompare(b.nome||'','pt-BR'))},
  /* entradas financeiras avulsas (não ligadas a cliente): registro especial 'sys-avulsos' (sincroniza e entra no backup junto com os clientes) */
  async avulsos(){const x=await get('clientes','sys-avulsos');if(!x||x.apagado)return[];try{return(await decifraJSON(x)).itens||[]}catch(e){return[]}},
  async salvarAvulsos(itens){await put('clientes',{id:'sys-avulsos',u:Date.now(),...await cifraJSON({id:'sys-avulsos',itens})});avisa()},
  /* despesas do escritório (custas, cartório, deslocamento…): registro especial 'sys-despesas' (criptografado, sincroniza e entra no backup) */
  async despesas(){const x=await get('clientes','sys-despesas');if(!x||x.apagado)return[];try{return(await decifraJSON(x)).itens||[]}catch(e){return[]}},
  async salvarDespesas(itens){await put('clientes',{id:'sys-despesas',u:Date.now(),...await cifraJSON({id:'sys-despesas',itens})});avisa()},
  /* lançamentos previstos (dinheiro certo que ainda vai entrar ou sair) e categorias pessoais criadas pelo usuário: 'sys-previstos' */
  async previstos(){const x=await get('clientes','sys-previstos');if(!x||x.apagado)return{itens:[],cats:{e:[],s:[]}};try{const j=await decifraJSON(x);return{itens:j.itens||[],cats:Object.assign({e:[],s:[]},j.cats)}}catch(e){return{itens:[],cats:{e:[],s:[]}}}},
  async salvarPrevistos(o){await put('clientes',{id:'sys-previstos',u:Date.now(),...await cifraJSON({id:'sys-previstos',itens:o.itens,cats:o.cats})});avisa()},
  /* financeiro pessoal do titular, separado do escritório: registro especial 'sys-pessoal' (criptografado, sincroniza e entra no backup). Item: {id,t:'e' entrada|'s' gasto,d,o,v,cat,f,ret} */
  async pessoal(){const x=await get('clientes','sys-pessoal');if(!x||x.apagado)return[];try{return(await decifraJSON(x)).itens||[]}catch(e){return[]}},
  async salvarPessoal(itens){await put('clientes',{id:'sys-pessoal',u:Date.now(),...await cifraJSON({id:'sys-pessoal',itens})});avisa()},
  /* Processos & DJEN + configurações do escritório: registro especial 'sys-processos' (criptografado, sincroniza e entra no backup como os clientes) */
  async processos(){const x=await get('clientes','sys-processos');if(!x||x.apagado)return null;try{return await decifraJSON(x)}catch(e){return null}},
  async salvarProcessos(o){await put('clientes',{id:'sys-processos',u:Date.now(),...await cifraJSON({id:'sys-processos',D:o.D,C:o.C})});avisa()},
  /* Meus casos (demandas do escritório, ligadas ao cliente só pelo id): registro especial 'sys-casos' (criptografado, sincroniza e entra no backup) */
  async casos(){const x=await get('clientes','sys-casos');if(!x||x.apagado)return null;try{return await decifraJSON(x)}catch(e){return null}},
  async salvarCasos(o){await put('clientes',{id:'sys-casos',u:Date.now(),...await cifraJSON({id:'sys-casos',itens:o.itens,cfg:o.cfg})});avisa()},
  /* Site do escritório (rascunho do editor da aba Site): registro especial 'sys-site' (criptografado, sincroniza e entra no backup) */
  async apagarSite(){await put('clientes',{id:'sys-site',u:Date.now(),apagado:true});avisa()},
  async site(){const x=await get('clientes','sys-site');if(!x||x.apagado)return null;try{return await decifraJSON(x)}catch(e){return null}},
  async salvarSite(o){await put('clientes',{id:'sys-site',u:Date.now(),...await cifraJSON({id:'sys-site',S:o.S,em:o.em})});avisa()},
  /* conversa com o agente de IA de cada cliente: registro especial 'sys-chat-<id>' (criptografado, sincroniza e entra no backup) */
  /* ciência dada pelo escritório (ex.: enviar documentos à IA): guarda o texto exato e a data */
  async aceites(){const x=await get('clientes','sys-aceites');if(!x||x.apagado)return[];try{return(await decifraJSON(x)).itens||[]}catch(e){return[]}},
  async salvarAceites(itens){await put('clientes',{id:'sys-aceites',u:Date.now(),...await cifraJSON({id:'sys-aceites',itens})});avisa()},
  async chat(cid){const x=await get('clientes','sys-chat-'+cid);if(!x||x.apagado)return[];try{return(await decifraJSON(x)).m||[]}catch(e){return[]}},
  async salvarChat(cid,m){await put('clientes',{id:'sys-chat-'+cid,u:Date.now(),...await cifraJSON({id:'sys-chat-'+cid,cid,m:(m||[]).slice(-200)})});avisa()},
  async limparChat(cid){await put('clientes',{id:'sys-chat-'+cid,u:Date.now(),apagado:true});avisa()},
  /* IA própria do escritório (chave de API do próprio cliente): registro especial 'sys-ia' (criptografado, sincroniza e entra no backup) */
  async iaPropria(){const x=await get('clientes','sys-ia');if(!x||x.apagado)return null;try{return await decifraJSON(x)}catch(e){return null}},
  async salvarIaPropria(o){await put('clientes',{id:'sys-ia',u:Date.now(),...await cifraJSON({id:'sys-ia',prov:o.prov,url:o.url,modelo:o.modelo,chave:o.chave,em:o.em})});avisa()},
  async apagarIaPropria(){await put('clientes',{id:'sys-ia',u:Date.now(),apagado:true});avisa()},
  async obter(id){const x=await get('clientes',id);return x?decifraJSON(x):null},
  async salvar(c,o){o=o||{};if(!c.id)c.id=uid();
    const prev=await COFRE.obter(c.id);c.atualizado=Date.now();if(!c.criado)c.criado=c.atualizado;
    if(prev&&!o.semHistorico){const r=diff(prev,c);if(r.length)await put('historico',{id:uid(),cid:c.id,t:Date.now(),...await cifraJSON({antes:prev,resumo:o.restauracao?['Versão restaurada',...r]:r})})}
    await put('clientes',{id:c.id,u:Date.now(),...await cifraJSON(c)});avisa();return c},
  /* histórico do cliente (mais recente primeiro) */
  async historico(cid){const d=await abreDB(),r=await new Promise((ok,err)=>{const q=d.transaction('historico','readonly').objectStore('historico').index('cid').getAll(cid);q.onsuccess=()=>ok(q.result);q.onerror=()=>err(q.error)}),o=[];
    for(const x of r){try{o.push({id:x.id,t:x.t,...await decifraJSON(x)})}catch(e){}}return o.sort((a,b)=>b.t-a.t)},
  /* volta o cadastro ao estado em que estava ANTES daquela alteração (a restauração também fica no histórico, então dá para desfazer) */
  async restaurar(hid){const x=await get('historico',hid);if(!x)throw new Error('Entrada não encontrada.');const e=await decifraJSON(x);
    if(e.arq){await COFRE.marcarArquivo(e.arq,false);await put('historico',{id:uid(),cid:x.cid,t:Date.now(),...await cifraJSON({resumo:['Arquivo restaurado: '+(e.arqNome||'')]})});return 'arquivo'}
    const atual=await COFRE.obter(x.cid)||{};const c=Object.assign({},e.antes);c.criado=atual.criado||c.criado;await COFRE.salvar(c,{restauracao:true});return 'cliente'},
  async apagarDefinitivo(id){await put('clientes',{id:'sys-chat-'+id,u:Date.now(),apagado:true});for(const a of await COFRE.arquivos(id,true))await del('arquivos',a.id);for(const h of await COFRE.historico(id))await del('historico',h.id);await put('clientes',{id,u:Date.now(),apagado:true});avisa()},
  async excluir(id){await put('clientes',{id:'sys-chat-'+id,u:Date.now(),apagado:true});for(const a of await COFRE.arquivos(id,true))await del('arquivos',a.id);for(const h of await COFRE.historico(id))await del('historico',h.id);await del('clientes',id)},
  /* procura por CPF (só dígitos) */
  async porCpf(cpf){const d=String(cpf||'').replace(/\D/g,'');if(d.length!==11)return null;return(await COFRE.listar()).find(c=>!c.excluido&&String(c.cpf||'').replace(/\D/g,'')===d)||null},

  /* ----- arquivos ----- */
  async addArquivo(cid,{nome,tipo,origem,blob}){
    const buf=await blob.arrayBuffer(),id=uid(),h=await cifraJSON({nome,tipo:tipo||blob.type||'',origem:origem||'',data:Date.now(),tamanho:buf.byteLength}),d=await cifra(buf);
    await put('arquivos',{id,cid,u:Date.now(),h,d});avisa();return id},
  async arquivos(cid,todos){const r=(await leves()).filter(x=>x.cid===cid),o=[];
    for(const x of r){try{const m=await decifraJSON(x.h);if(todos||!m.del)o.push({id:x.id,cid:x.cid,...m})}catch(e){}}return o.sort((a,b)=>b.data-a.data)},
  /* exclusão de arquivo vai para a lixeira (continua no cofre) e fica registrada no histórico, onde pode ser restaurada */
  async marcarArquivo(id,del){const x=await get('arquivos',id);if(!x)return;const m=await decifraJSON(x.h);if(del)m.del=Date.now();else delete m.del;await put('arquivos',{...x,u:Date.now(),h:await cifraJSON(m)});avisa()},
  async arquivoParaLixeira(id){const x=await get('arquivos',id);if(!x)return;const m=await decifraJSON(x.h);await COFRE.marcarArquivo(id,true);await put('historico',{id:uid(),cid:x.cid,t:Date.now(),...await cifraJSON({arq:id,arqNome:m.nome,resumo:['Arquivo excluído: '+m.nome]})})},
  async lerArquivo(id){const x=await get('arquivos',id);if(!x)return null;const m=await decifraJSON(x.h);return new Blob([await decifra(x.d)],{type:m.tipo||'application/octet-stream'})},
  async excluirArquivo(id){await del('arquivos',id)},
  /* resumo de TODOS os arquivos (inclusive os da lixeira), só com o cabeçalho decifrado: nome, tamanho, lixeira — para a tela de sincronização */
  async resumoArquivos(){const r=await leves(),o=[];
    for(const x of r){let m={};try{m=await decifraJSON(x.h)}catch(e){}
      o.push({id:x.id,cid:x.cid,u:x.u,nome:m.nome||'(arquivo)',tamanho:m.tamanho||x.tam||0,lixeira:!!m.del})}
    return o},
  /* apaga o arquivo DE VEZ deste aparelho (sem lixeira). Deixa uma linha no histórico (sem opção de restaurar). A nuvem é tratada por SYNC.apagarArquivo. */
  async apagarArquivoDefinitivo(id){const x=await get('arquivos',id);if(!x)return false;let m={};try{m=await decifraJSON(x.h)}catch(e){}
    await del('arquivos',id);await put('historico',{id:uid(),cid:x.cid,t:Date.now(),...await cifraJSON({resumo:['Arquivo apagado definitivamente: '+(m.nome||'(arquivo)')]})});avisa();return true},

  /* ----- backup (já sai criptografado; só abre com a mesma senha mestra) ----- */
  async exportar(){
    const o={versao:1,meta:(await todos('meta')).filter(m=>m.k!=='dev'&&!String(m.k).startsWith(AQ)),clientes:await todos('clientes'),arquivos:await todos('arquivos'),historico:await todos('historico')};
    const cv=r=>({...r,ct:r.ct?b64(r.ct):undefined});
    const j=JSON.stringify({versao:1,meta:o.meta.map(m=>m.k==='verif'?{k:m.k,v:{iv:m.v.iv,ct:b64(m.v.ct)}}:m),
      clientes:o.clientes.filter(c=>!c.apagado).map(c=>({id:c.id,u:c.u,iv:c.iv,ct:b64(c.ct)})),
      arquivos:o.arquivos.map(a=>({id:a.id,cid:a.cid,u:a.u,h:{iv:a.h.iv,ct:b64(a.h.ct)},d:{iv:a.d.iv,ct:b64(a.d.ct)}})),
      historico:o.historico.map(h=>({id:h.id,cid:h.cid,t:h.t,iv:h.iv,ct:b64(h.ct)}))});
    return new Blob([j],{type:'application/json'})},
  async importar(file){
    const j=JSON.parse(await file.text());if(j.versao!==1)throw new Error('Arquivo de backup inválido.');
    const sal=j.meta.find(m=>m.k==='sal'),atual=await get('meta','sal');
    if(atual&&atual.v!==sal.v)throw new Error('Este backup foi feito com outra senha mestra. Importe-o num navegador ainda sem cofre.');
    if(!atual){for(const m of j.meta.filter(m=>m.k!=='dev'))await put('meta',m.k==='verif'?{k:m.k,v:{iv:m.v.iv,ct:deb64(m.v.ct).buffer}}:m)}
    for(const c of j.clientes)await put('clientes',{id:c.id,u:c.u,iv:c.iv,ct:deb64(c.ct).buffer});
    for(const a of j.arquivos)await put('arquivos',{id:a.id,cid:a.cid,u:a.u,h:{iv:a.h.iv,ct:deb64(a.h.ct).buffer},d:{iv:a.d.iv,ct:deb64(a.d.ct).buffer}});
    for(const h of (j.historico||[]))await put('historico',{id:h.id,cid:h.cid,t:h.t,iv:h.iv,ct:deb64(h.ct).buffer});
    return{clientes:j.clientes.length,arquivos:j.arquivos.length,precisaAbrir:!atual}},
  /* acesso bruto (só dados já criptografados) para a sincronização com a nuvem */
  raw:{todos,get,put,del,b64,deb64,leves},
  async aplicarMeta(sal,ivV,ctV){await put('meta',{k:'sal',v:sal});await put('meta',{k:'verif',v:{iv:ivV,ct:deb64(ctV).buffer}})},
  /* termos do contrato gerado (c.contrato) → o que entra nas Informações contratuais: valor fixo (se houver), forma de pagamento e um resumo legível */
  deContrato(k){if(!k)return null;const m=v=>'R$ '+Number(v||0).toLocaleString('pt-BR',{minimumFractionDigits:2}),pc=v=>String(v).replace('.',',');
    let valor=0,obs='';
    if(k.tipo==='salario-maternidade'){valor=Number(k.honor)>0?Number(k.honor):0;const n=Number(k.parc)||0;obs=n>1?'em '+n+' parcelas descontadas do benefício':'em parcela única, descontada do benefício'}
    else if(Number(k.pct)>0)obs=pc(k.pct)+'% do êxito'+(Number(k.minimo)>0?', mínimo '+m(k.minimo):'');
    return{valor,obs,resumo:(valor?'honorários '+m(valor)+' ':'')+obs}},
  uid
};
window.COFRE=COFRE;
})();
