/* Sincronização do cofre com a nuvem (Supabase), com criptografia de ponta a ponta:
   só dados JÁ CRIPTOGRAFADOS (AES-256-GCM, senha mestra) saem do navegador. A nuvem nunca vê a senha mestra nem o conteúdo.
   Regra de conflito: vale o registro mais recente (carimbo "u"); o histórico de alterações é somado entre aparelhos. */
(function(){
const b64=b=>COFRE.raw.b64(b),deb64=s=>COFRE.raw.deb64(s);
const ab=x=>x instanceof ArrayBuffer?x:(x&&x.buffer?x.buffer.slice(x.byteOffset,x.byteOffset+x.byteLength):x);

/* arquivos que a nuvem recusou por tamanho: lembrados também entre aberturas da página (localStorage), para não reenviar 100 MB a cada vez.
   Só tenta de novo se o tamanho mudar ou se você pedir ("Tentar de novo" na tela de sincronização). */
const RKEY='sync.recusados';
const RECUSADOS=new Map();try{const j=JSON.parse(localStorage.getItem(RKEY)||'{}');for(const k in j)RECUSADOS.set(k,j[k])}catch(e){}
const salvaRec=()=>{try{const o={};RECUSADOS.forEach((v,k)=>o[k]=v);localStorage.setItem(RKEY,JSON.stringify(o))}catch(e){}};
/* arquivos que você escolheu manter SÓ neste aparelho (não sobem para a nuvem). Fica em 'meta' (não sincroniza, mas vai no backup). */
async function lerSemNuvem(){try{const x=await COFRE.raw.get('meta','semnuvem');return new Set((x&&x.v)||[])}catch(e){return new Set()}}
async function gravaSemNuvem(s){await COFRE.raw.put('meta',{k:'semnuvem',v:[...s]})}
/* ---------- algoritmo (independe do tipo de nuvem): T = transporte ---------- */
async function sincronizar(T,prog){
  const R=COFRE.raw,st={subiu:0,baixou:0},say=t=>prog&&prog(t);let forca=false;
  say('Conferindo o cofre…');
  const rm=await T.getMeta(),lm=await R.get('meta','sal'),lv=await R.get('meta','verif');
  if(lm&&lv){
    if(!rm)await T.setMeta({sal:lm.v,viv:lv.v.iv,vct:b64(lv.v.ct)});
    else if(rm.sal!==lm.v){
      if(lm.trocada){await T.setMeta({sal:lm.v,viv:lv.v.iv,vct:b64(lv.v.ct)});forca=true}   /* senha mestra trocada aqui: a nuvem passa a usar a nova */
      else throw new Error('A nuvem tem um cofre criado com outra senha mestra. Para juntar, restaure o backup deste aparelho num navegador sem cofre.');}
  }else if(rm){await COFRE.aplicarMeta(rm.sal,rm.viv,rm.vct);st.novoAparelho=true}
  else return Object.assign(st,{vazio:true});

  say('Clientes…');
  const rem=new Map((await T.listar('clientes')).map(d=>[d.id,d]));
  for(const l of await R.todos('clientes')){
    if(!l.u){l.u=Date.now();await R.put('clientes',l)}
    const r=rem.get(l.id);rem.delete(l.id);
    if(!r||(r.u||0)<l.u){await T.gravar('clientes',l.apagado?{id:l.id,u:l.u,apagado:true}:{id:l.id,u:l.u,iv:l.iv,ct:b64(l.ct)});st.subiu++}
    else if((r.u||0)>l.u){const ag=await R.get('clientes',l.id);if(ag&&(ag.u||0)>=r.u)continue;   /* mudou aqui enquanto sincronizava: o daqui é mais novo */
      await R.put('clientes',r.apagado?{id:r.id,u:r.u,apagado:true}:{id:r.id,u:r.u,iv:r.iv,ct:deb64(r.ct).buffer});st.baixou++}
  }
  for(const r of rem.values()){await R.put('clientes',r.apagado?{id:r.id,u:r.u,apagado:true}:{id:r.id,u:r.u,iv:r.iv,ct:deb64(r.ct).buffer});st.baixou++}
  /* clientes apagados definitivamente: some o que sobrou deles (aqui e na nuvem) */
  const morto=new Set((await R.todos('clientes')).filter(c=>c.apagado).map(c=>c.id));
  for(const h of await R.todos('historico'))if(morto.has(h.cid))await R.del('historico',h.id);
  for(const a of await R.leves())if(morto.has(a.cid))await R.del('arquivos',a.id);

  say('Histórico…');
  const remH=new Map((await T.listar('historico')).map(d=>[d.id,d]));
  for(const x of [...remH.values()])if(morto.has(x.cid)){if(T.apagar)await T.apagar('historico',x.id);remH.delete(x.id)}
  for(const l of await R.todos('historico')){if(!remH.has(l.id)){await T.gravar('historico',{id:l.id,cid:l.cid,t:l.t,iv:l.iv,ct:b64(l.ct)});st.subiu++}remH.delete(l.id)}
  for(const r of remH.values()){await R.put('historico',{id:r.id,cid:r.cid,t:r.t,iv:r.iv,ct:deb64(r.ct).buffer});st.baixou++}

  say('Arquivos…');
  const remA=new Map((await T.listar('arquivos')).map(d=>[d.id,d]));
  const semNuvem=await lerSemNuvem(),resumo=new Map((await COFRE.resumoArquivos()).map(a=>[a.id,a]));
  for(const x of [...remA.values()])if(morto.has(x.cid)){if(T.apagar)await T.apagar('arquivos',x.id,true);remA.delete(x.id)}
  /* percorre só o índice (sem o conteúdo); o arquivo inteiro é lido um por vez, e só quando vai subir ou mudar */
  for(const i of await R.leves()){
    let l=i;if(!l.u){l=await R.get('arquivos',i.id);if(!l)continue;l.u=Date.now();await R.put('arquivos',l)}
    const r=remA.get(l.id);remA.delete(l.id);
    /* arquivo na lixeira que nunca chegou à nuvem: não há por que enviar (se for restaurado, sobe na próxima sincronização) */
    if(!r&&resumo.get(l.id)&&resumo.get(l.id).lixeira){(st.lixeira=st.lixeira||[]).push(l.id);continue}
    /* arquivo que você mandou manter só neste aparelho */
    if(!r&&semNuvem.has(l.id)){(st.locais=st.locais||[]).push(l.id);continue}
    if(!r||forca){say('Enviando arquivo…');const tam=i.tam;
      /* arquivo que a nuvem já recusou por tamanho nesta sessão: não reenvia tudo a cada sincronização (tenta de novo ao recarregar a página) */
      const rec=RECUSADOS.get(l.id);if(rec&&rec.tam===tam){(st.falhas=st.falhas||[]).push({id:l.id,cid:l.cid,mb:Math.round(tam/1048576*10)/10,msg:rec.msg});continue}
      l=await R.get('arquivos',i.id);if(!l)continue;
      try{await T.blobPut(l.id,new Uint8Array(ab(l.d.ct)));await T.gravar('arquivos',{id:l.id,cid:l.cid,u:l.u,hiv:l.h.iv,hct:b64(l.h.ct),div:l.d.iv});st.subiu++}
      catch(e){const msg=explica((e&&e.message)||String(e));if(/MAIOR que o limite/.test(msg)){RECUSADOS.set(l.id,{tam,msg});salvaRec()}(st.falhas=st.falhas||[]).push({id:l.id,cid:l.cid,mb:Math.round(tam/1048576*10)/10,msg})}}   /* um arquivo que não sobe não trava o resto da sincronização */
    else if((r.u||0)<l.u){await T.gravar('arquivos',{...r,u:l.u,hiv:l.h.iv,hct:b64(l.h.ct),div:l.d?l.d.iv:i.div});st.subiu++}
    else if((r.u||0)>l.u){l=await R.get('arquivos',i.id);if(!l||l.u>=r.u)continue;await R.put('arquivos',{...l,u:r.u,h:{iv:r.hiv,ct:deb64(r.hct).buffer}});st.baixou++}
  }
  for(const r of remA.values()){say('Baixando arquivo…');const bytes=await T.blobGet(r.id);
    await R.put('arquivos',{id:r.id,cid:r.cid,u:r.u,h:{iv:r.hiv,ct:deb64(r.hct).buffer},d:{iv:r.div,ct:ab(bytes)}});st.baixou++}
  if(forca)await R.put('meta',{k:'sal',v:lm.v});
  return st;
}

/* ---------- transporte Supabase ---------- */
const CARREGADOS={};
function carrega(src){return CARREGADOS[src]||(CARREGADOS[src]=new Promise((ok,er)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>er(new Error('Não consegui carregar '+src));document.head.appendChild(s)}))}
let sb=null;
async function supaIniciar(){
  if(sb)return sb;
  if(!window.SUPABASE_CONFIG)throw new Error('SEM_CONFIG');
  if(!window.supabase)await carrega('cofre/vendor/supabase-js-2.45.4.js');
  sb=window.supabase.createClient(window.SUPABASE_CONFIG.url,window.SUPABASE_CONFIG.key,{auth:{persistSession:true,autoRefreshToken:true,storageKey:'locatelli.nuvem'}});
  return sb;
}
/* janelinha de login da nuvem (e-mail + senha da nuvem — NÃO é a senha mestra do cofre) */
function pedeLogin(msg){return new Promise((ok,no)=>{
  const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px';
  d.innerHTML='<form style="background:#fff;color:#222;border-radius:10px;padding:20px;width:100%;max-width:340px;font:14px system-ui,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.4)"><b style="font-size:16px">Entrar na nuvem</b><div style="color:#666;font-size:12px;margin:4px 0 10px">Conta da nuvem (não é a senha mestra do cofre).</div><input name="e" type="email" placeholder="e-mail" autocomplete="username" required style="width:100%;box-sizing:border-box;padding:9px;margin-bottom:8px;border:1px solid #bbb;border-radius:6px"><input name="p" type="password" placeholder="senha da nuvem" autocomplete="current-password" required style="width:100%;box-sizing:border-box;padding:9px;border:1px solid #bbb;border-radius:6px"><div class="m" style="color:#b03a2e;font-size:12px;min-height:16px;margin-top:6px"></div><div style="display:flex;gap:8px;justify-content:flex-end;margin-top:6px"><button type="button" class="c" style="padding:8px 12px">Cancelar</button><button style="padding:8px 14px;background:#b8860b;color:#fff;border:0;border-radius:6px;font-weight:700">Entrar</button></div></form>';
  document.body.appendChild(d);const f=d.querySelector('form');f.querySelector('.m').textContent=msg||'';f.e.focus();
  d.querySelector('.c').onclick=()=>{d.remove();no(new Error('Login cancelado.'))};
  f.onsubmit=e=>{e.preventDefault();const v={e:f.e.value.trim(),p:f.p.value};d.remove();ok(v)};
})}
async function usuario(c,entrar){
  const g=await c.auth.getSession();if(g.data&&g.data.session)return g.data.session.user;
  if(!entrar)return null;
  let msg='';
  for(let i=0;i<3;i++){
    const v=await pedeLogin(msg);
    const r=await c.auth.signInWithPassword({email:v.e,password:v.p});
    if(!r.error)return r.data.user;
    msg=/invalid/i.test(r.error.message)?'E-mail ou senha da nuvem incorretos.':r.error.message;
  }
  throw new Error(msg);
}
const ok=(r)=>{if(r.error)throw new Error(r.error.message||String(r.error));return r.data};
async function transporteSupabase(entrar){
  const c=await supaIniciar(),u=await usuario(c,entrar);if(!u)return null;
  const T0=()=>c.from('docs'),arq=()=>c.storage.from('arquivos');
  return{
    email:u.email,
    async getMeta(){const r=ok(await T0().select('d').eq('col','meta').eq('id','cofre').maybeSingle());return r?r.d:null},
    async setMeta(m){ok(await T0().upsert({uid:u.id,col:'meta',id:'cofre',d:m},{onConflict:'uid,col,id'}))},
    async listar(n){const out=[];for(let i=0;;i+=500){const r=ok(await T0().select('d').eq('col',n).order('id').range(i,i+499));out.push(...r.map(x=>x.d));if(r.length<500)break}return out},
    async gravar(n,doc){ok(await T0().upsert({uid:u.id,col:n,id:doc.id,d:doc},{onConflict:'uid,col,id'}))},
    async apagar(n,id,blob){ok(await T0().delete().eq('col',n).eq('id',id));if(blob){try{await arq().remove([u.id+'/'+id])}catch(e){}}},
    async blobPut(id,bytes){ok(await arq().upload(u.id+'/'+id,new Blob([bytes],{type:'application/octet-stream'}),{upsert:true,contentType:'application/octet-stream'}))},
    async blobGet(id){return new Uint8Array(await ok(await arq().download(u.id+'/'+id)).arrayBuffer())}
  };
}

/* ---------- controle (botão, status, automático) ---------- */
let T=null,rodando=false,agenda=null,ultima=0,passo='',ultimo={falhas:[],erro:null,locais:[],em:0};const ouvintes=[];
const emite=(tipo,x)=>ouvintes.forEach(f=>{try{f(tipo,x)}catch(e){}});
/* traduz o erro cru do Supabase para algo que dá para agir em cima (o texto original vai junto) */
function explica(msg){msg=String(msg||'');const m=msg.toLowerCase();let t='';
  if(/exceeded the maximum allowed size|payload too large|entity too large|\b413\b/.test(m))t='um arquivo é MAIOR que o limite por arquivo da nuvem (plano gratuito do Supabase: 50 MB, e não dá para aumentar). Reduza o arquivo (comprimir o PDF, diminuir as fotos). Se o plano for pago, aumente em Supabase → Storage → Settings → "Global file size limit" e confira também o limite do bucket "arquivos" (Storage → arquivos → Edit bucket).';
  else if(/quota|storage.*(full|limit)|exceed.*(storage|space|limit)|insufficient|no space|disk|egress|too many (rows|objects)/.test(m))t='o plano da nuvem encheu (gratuito: 1 GB de arquivos e 500 MB de banco). Veja Supabase → Settings → Usage; apague arquivos que não precisa mais ou aumente o plano.';
  else if(/rate limit|too many requests|\b429\b/.test(m))t='a nuvem limitou as requisições (muitas seguidas). Espere 1–2 minutos e sincronize de novo.';
  else if(/jwt expired|invalid jwt|not authenticated/.test(m))t='a sessão da nuvem expirou: clique no ☁ e entre de novo.';
  else if(/failed to fetch|networkerror|network request failed|load failed/.test(m))t='sem conexão com a nuvem (internet ou bloqueio do navegador).';
  return t?t+' [original: '+msg+']':msg}

const SYNC={
  sincronizar,
  explica,
  configurado:()=>!!window.SUPABASE_CONFIG&&!(window.COFRE&&COFRE.demo),
  aoMudarEstado:f=>ouvintes.push(f),
  usarTransporte:t=>{T=t},
  ultima:()=>ultima,
  /* o que a última sincronização deste aparelho encontrou: arquivos recusados, erro, arquivos só neste aparelho */
  resultado:()=>ultimo,
  rodando:()=>rodando,
  semNuvem:async()=>[...await lerSemNuvem()],
  recusados:()=>[...RECUSADOS.keys()],
  /* "cancelar o envio": o arquivo continua neste aparelho (e no backup), mas deixa de subir para a nuvem e de dar erro */
  async manterSoAqui(id){const s=await lerSemNuvem();s.add(id);await gravaSemNuvem(s);RECUSADOS.delete(id);salvaRec();ultimo={...ultimo,falhas:ultimo.falhas.filter(f=>f.id!==id)}},
  /* volta a enviar (e esquece que a nuvem já tinha recusado, para tentar de novo) */
  async voltarAEnviar(id){const s=await lerSemNuvem();s.delete(id);await gravaSemNuvem(s);RECUSADOS.delete(id);salvaRec()},
  /* apaga de vez: primeiro na nuvem (se houver login), depois aqui. Se a nuvem falhar, NADA é apagado aqui (senão o arquivo voltaria na próxima sincronização). */
  async apagarArquivo(id){
    let t=T;if(!t&&SYNC.configurado()){try{t=await transporteSupabase(false)}catch(e){t=null}}
    let nuvem=false;
    if(t){try{await t.apagar('arquivos',id,true);nuvem=true}catch(e){throw new Error('Não consegui apagar da nuvem, então não apaguei aqui: '+explica((e&&e.message)||String(e)))}}
    await COFRE.apagarArquivoDefinitivo(id);
    const s=await lerSemNuvem();if(s.delete(id))await gravaSemNuvem(s);RECUSADOS.delete(id);salvaRec();ultimo={...ultimo,falhas:ultimo.falhas.filter(f=>f.id!==id)};
    return{nuvem}},
  /* entrar=true abre a janelinha de login (clique do usuário) */
  async executar(entrar){
    if(rodando)return null;rodando=true;passo='';emite('inicio');
    try{
      if(!T||T.__sb){const t=await transporteSupabase(!!entrar);if(!t){emite('fim',{precisaEntrar:true});return null}t.__sb=true;T=t}
      const st=await sincronizar(T,x=>{passo=x;emite('prog',x)});ultima=Date.now();ultimo={falhas:st.falhas||[],erro:null,locais:st.locais||[],em:ultima};emite('fim',st);if(st.baixou&&window.COFRE&&COFRE.avisaNuvem)COFRE.avisaNuvem();return st;
    }catch(e){if(e&&e.message&&e.message!=='SEM_CONFIG'&&!e.__ex){e.message=explica(e.message)+(passo?' (etapa: '+passo.replace(/…$/,'')+')':'');e.__ex=1}ultimo={...ultimo,erro:(e&&e.message)||String(e),em:Date.now()};emite('erro',e);throw e}finally{rodando=false}
  },
  /* chamado quando algo muda no cofre: sincroniza sozinho depois de alguns segundos, se já houver login */
  agendar(){clearTimeout(agenda);agenda=setTimeout(()=>{if(rodando)return SYNC.agendar();   /* mudou no meio de uma sincronização: tenta de novo quando ela acabar */
    if(SYNC.configurado()||T)SYNC.executar(false).catch(()=>{})},4000)},
  /* chama uma Edge Function da nuvem (ex.: 'ler-documento'), já com o login da nuvem; devolve o JSON ou lança erro em português */
  async chamarFuncao(nome,corpo,rotulo){
    if(window.COFRE&&COFRE.demo)throw new Error('Indisponível na demonstração.');
    const c=await supaIniciar(),{data}=await c.auth.getSession();
    if(!data||!data.session)throw new Error('Entre na nuvem (☁) para '+(rotulo||'usar a leitura com IA')+'.');
    const{data:d,error}=await c.functions.invoke(nome,{body:corpo});
    if(error){let m=error.message||'Falha ao chamar a função.';try{const j=await error.context.json();if(j&&j.erro)m=j.erro}catch(e){}
      if(/Failed to send a request|Failed to fetch|NetworkError/i.test(m))m='Não consegui falar com a nuvem. Confira a internet e se a função "'+nome+'" foi publicada no Supabase (veja supabase/'+(nome==='publicar-site'?'LEIA-ME-SITE.md':'LEIA-ME-IA.md')+').';
      else if(/not found|404/i.test(m)&&!/erro/.test(m))m='A função "'+nome+'" ainda não foi publicada no Supabase (veja supabase/'+(nome==='publicar-site'?'LEIA-ME-SITE.md':'LEIA-ME-IA.md')+').';
      throw new Error(m)}
    if(d&&d.ok===false)throw new Error(d.erro||'Falha na função.');return d},
  async sair(){const c=await supaIniciar();await c.auth.signOut();T=null}
};
window.SYNC=SYNC;
})();
