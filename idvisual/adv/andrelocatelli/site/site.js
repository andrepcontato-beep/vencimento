/* ===== Aba Site: editor + prévia ao vivo. O rascunho fica no cofre criptografado ('sys-site'). A publicação na internet ainda NÃO existe: "Aprovar" só marca o rascunho como pronto. ===== */
(function(){
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('on'),3200)};
const LOGO_SIS='perfis/andrelocatelli/logo.png';
const logoSrc=()=>S.logo||LOGO_SIS;
const MAT=[['prev','Previdenciário'],['fam','Família'],['suc','Sucessões'],['pen','Penal'],['trib','Tributário'],['trab','Trabalhista'],['civ','Cível'],['emp','Empresarial'],['ext','Extrajudicial']];
const DESC0={prev:'Aposentadorias, pensões e benefícios por incapacidade.',fam:'Divórcio, guarda, pensão alimentícia e união estável.',suc:'Inventário, partilha e planejamento sucessório.',pen:'Acompanhamento e defesa em processos criminais.',trib:'Orientação e defesa em questões tributárias.',trab:'Questões da relação de trabalho e emprego.',civ:'Contratos, responsabilidade civil e demandas do dia a dia.',emp:'Apoio jurídico a empresas e sociedades.',ext:'Atos de cartório, regularização de imóveis e procedimentos extrajudiciais.'};
const CORES=[['#C6A253','Dourado'],['#1F3A5F','Azul-marinho'],['#1E6B52','Verde'],['#7A1F3D','Vinho'],['#333B45','Grafite'],['#5B3F8C','Roxo'],['#B5532F','Terracota'],['#0F6E7A','Petróleo']];
const hoje=()=>new Date().toLocaleDateString('pt-BR');
const padrao=()=>({v:1,
  nome:'André Locatelli — Advocacia',oab:'OAB/GO 73.211',frase:'Atendimento jurídico com clareza e proximidade.',
  areas:[],desc:{...DESC0},cor:'#C6A253',logo:null,capa:null,
  sobre:'Texto de exemplo: apresente aqui o escritório, a forma de atendimento e as áreas em que atua. Evite promessas de resultado.',
  tit:{nome:'André Locatelli',cargo:'Advogado — OAB/GO 73.211',msg:'',foto:null},
  ct:{tel:'',zap:'',email:'',cnpj:'',horario:'',end:'Av. Dr. José Amym Daher, Q. 5, L. 12, Setor Boa Vista — Piracanjuba/GO',mapa:true},
  docs:[],priv:{guarda:'1 ano'},chk:[false,false,false,false],status:'fora',aprov:'',sol:[]
});
let S=padrao(),sujo=false,aba='id',veTela='pc',prevOn=true,ftab='atend',mapaAberto=false,salvoEm=null,solFiltro='todas',ver=0,pronto=false,tmr=0;

/* ---------- cores e contraste (WCAG) ---------- */
const rgb=h=>{h=h.replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');return[0,2,4].map(i=>parseInt(h.substr(i,2),16))};
const hex=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const lum=h=>{const[r,g,b]=rgb(h).map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*r+.7152*g+.0722*b};
const cr=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
function corTexto(c){const b=cr(c,'#ffffff'),p=cr(c,'#1a1a1a');return b>=p?{on:'#ffffff',r:b}:{on:'#1a1a1a',r:p}}
function corLink(c){let a=rgb(c),h=c,i=0;while(cr(h,'#ffffff')<4.5&&i<40){a=a.map(v=>v*.93);h=hex(a);i++}return h}
function estilo(){const t=corTexto(S.cor);return'--c:'+S.cor+';--on:'+t.on+';--ct:'+corLink(S.cor)}

/* ---------- política de privacidade (modelo) ---------- */
function politica(){
  const T=S.tit,C=S.ct,mail=C.email||'(informe um e-mail em Contato)';
  return 'POLÍTICA DE PRIVACIDADE E COOKIES\n\n'
  +'1. Quem é o controlador\n'+(T.nome||S.nome)+' ('+(T.cargo||'responsável pelo escritório')+'), à frente de '+S.nome+', com sede em '+(C.end||'(informe o endereço)')+'. Contato sobre privacidade: '+mail+'.\n\n'
  +'2. Quais dados são coletados\nSomente o que você digita nos formulários deste site: nome, telefone, e-mail, matéria de interesse e a mensagem. Não coletamos dados por cookies de rastreamento.\n\n'
  +'3. Para que são usados\nResponder ao seu contato, combinar um atendimento e atender pedidos de titulares de dados, nos termos da Lei nº 13.709/2018 (LGPD).\n\n'
  +'4. Base legal\nConsentimento (art. 7º, I), manifestado ao marcar a caixa do formulário, e, quando o contato for para contratar serviços, procedimentos preliminares a pedido do titular (art. 7º, V).\n\n'
  +'5. Compartilhamento\nOs dados não são vendidos nem compartilhados para fins de publicidade.\n\n'
  +'6. Por quanto tempo\nPor até '+S.priv.guarda+' após o contato, ou pelo tempo necessário para cumprir obrigações legais e profissionais.\n\n'
  +'7. Seus direitos (art. 18 da LGPD)\nConfirmação do tratamento, acesso, correção, anonimização, bloqueio ou eliminação, portabilidade, informação sobre compartilhamento e revogação do consentimento. Use a aba “Direitos do titular” deste site.\n\n'
  +'8. Cookies e serviços de terceiros\nEste site não usa cookies de publicidade. O mapa só é carregado depois que você clica em “Mostrar mapa”; nesse momento o serviço de mapas (OpenStreetMap) pode receber o seu endereço IP.\n\n'
  +'9. Sigilo\nNão envie documentos nem informações sensíveis pelos formulários. Os detalhes do seu caso serão tratados no atendimento.\n\n'
  +'Modelo gerado automaticamente. Revise com o responsável pela LGPD do escritório antes de publicar.'
}
/* ---------- pendências para publicar ---------- */
function pendencias(){
  const p=[],C=S.ct;
  if(!S.nome.trim())p.push('Informe o nome de exibição.');
  if(!S.areas.length)p.push('Escolha ao menos uma área de atuação.');
  if(!C.email.trim()&&!C.zap.trim()&&!C.tel.trim())p.push('Informe ao menos um contato (telefone, WhatsApp ou e-mail).');
  if(/exemplo/i.test(C.email+C.horario+S.sobre))p.push('Ainda há textos de exemplo (palavra “exemplo”) em e-mail, horário ou “Sobre”.');
  if(!C.end.trim())p.push('Informe o endereço do escritório (ele consta na Política de Privacidade).');
  if(!C.email.trim())p.push('Informe um e-mail: ele é o contato de privacidade da política.');
  const n=S.chk.filter(x=>!x).length;if(n)p.push('Marque os '+n+' item(ns) pendente(s) da revisão.');
  return p
}
const CHK=['Revisei todos os textos da prévia (Sobre, Titular, Áreas).','Conferi telefone, WhatsApp, e-mail e endereço.','Li a Política de Privacidade e Cookies gerada.','O conteúdo respeita as regras de publicidade da advocacia (Provimento 205/2021 do Conselho Federal da OAB): sem promessa de resultado, sem captação de clientela e sem divulgação de valores.'];

/* ---------- estado/atualização ---------- */
const get=p=>p.split('.').reduce((o,k)=>o&&o[k],S);
const set=(p,v)=>{const k=p.split('.');let o=S;k.slice(0,-1).forEach(x=>o=o[x]);o[k[k.length-1]]=v};
function marcaSujo(){sujo=true;ver++;cabeca();agendaSalvar()}
let raf=0;const atualiza=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{desenhaPrev();desenhaContr()})};
function cabeca(){
  const ar=S.status==='pronto';$('#stStatus').className='stat'+(ar?' ar':'');$('#stStatus').innerHTML='<i></i>'+(ar?'Aprovado (ainda não publicado)':'Rascunho');
  $('#stSalvo').textContent=!pronto?'':sujo?'Salvando…':salvoEm?'Salvo no cofre às '+salvoEm:'Ainda sem rascunho salvo';
  $('#stPrev').textContent=prevOn?'Ocultar prévia':'Mostrar prévia';$('#stGrid').classList.toggle('sem',!prevOn);$('#stPrevBox').hidden=!prevOn;
  $$('#stVe button').forEach(b=>b.classList.toggle('on',b.dataset.v===veTela));
  const nn=S.sol.filter(x=>x.nova).length;
  const hAbas=[['id','Identidade e contato'],['cont','Conteúdo'],['docs','Documentos'],['priv','Privacidade e publicação'],['sol','Solicitações']].map(a=>'<button role="tab" data-a="'+a[0]+'" class="'+(aba===a[0]?'on':'')+'" aria-selected="'+(aba===a[0])+'">'+a[1]+(a[0]==='sol'&&nn?'<span class="n">'+nn+'</span>':'')+'</button>').join('');if($('#stAbas').dataset.h!==hAbas){$('#stAbas').dataset.h=hAbas;$('#stAbas').innerHTML=hAbas}
}
function contadores(r){$$('[data-cnt]',r).forEach(c=>{const el=$('[data-k="'+c.dataset.cnt+'"]',r);if(!el)return;const n=el.value.length,m=+c.dataset.max;c.textContent=n+'/'+m;c.classList.toggle('max',n>=m)})}
function liga(r){
  $$('[data-k]',r).forEach(el=>{const p=el.dataset.k,v=get(p);if(el.type==='checkbox')el.checked=!!v;else el.value=v??'';
    el.oninput=el.onchange=()=>{set(p,el.type==='checkbox'?el.checked:el.value);marcaSujo();contadores(r);atualiza();if(el.dataset.re){desenhaEd();const n=$('[data-k="'+p+'"]');n&&n.focus()}}});
  contadores(r)
}

/* ---------- editor ---------- */
function abaId(){
  return '<div class="card"><h2 class="t">Identidade</h2>'
  +'<label for="k_nome">Nome de exibição</label><input type="text" id="k_nome" data-k="nome" maxlength="80">'
  +'<label for="k_oab">Registro profissional</label><input type="text" id="k_oab" data-k="oab" maxlength="40">'
  +'<label>Áreas de atuação <span class="cnt">'+S.areas.length+' selecionada(s)</span></label><div class="areas" id="stAreas">'+MAT.map(m=>'<button class="chip'+(S.areas.includes(m[0])?' on':'')+'" data-m="'+m[0]+'" aria-pressed="'+S.areas.includes(m[0])+'">'+m[1]+'</button>').join('')+'</div>'
  +'<label for="k_frase">Frase de apresentação <span class="cnt" data-cnt="frase" data-max="140"></span></label><input type="text" id="k_frase" data-k="frase" maxlength="140"></div>'
  +'<div class="card"><h2 class="t">Aparência</h2><label>Cor principal</label><div class="swatches" id="stCores">'
  +CORES.map(c=>'<button class="sw'+(S.cor.toLowerCase()===c[0].toLowerCase()?' on':'')+'" data-c="'+c[0]+'" title="'+c[1]+'" aria-label="'+c[1]+'" style="background:'+c[0]+';color:'+corTexto(c[0]).on+'">'+(S.cor.toLowerCase()===c[0].toLowerCase()?'✓':'')+'</button>').join('')
  +'<label style="margin:0 0 0 6px;display:flex;align-items:center;gap:6px">Personalizar <input type="color" id="stCor" value="'+S.cor+'" aria-label="Cor personalizada"></label></div><div class="contr" id="stContr"></div>'
  +'<label>Logo</label><div class="up"><div class="pv"><img src="'+esc(logoSrc())+'" alt="Logo atual"></div><div class="nt">PNG com fundo transparente. Até 2 MB; a imagem é reduzida para ocupar pouco espaço no cofre.<br><button class="btn sec mini" id="stLogoB">Enviar logo</button> '+(S.logo?'<button class="btn sec mini" id="stLogoR">Usar a logo do sistema</button>':'<span class="peq mut">Usando a logo do sistema.</span>')+' <input type="file" id="stLogoF" hidden accept="image/png,image/jpeg,image/webp"></div></div>'
  +'<label>Foto de capa</label><div class="up"><div class="pv capa">'+(S.capa?'<img src="'+S.capa+'" alt="Capa atual">':'')+'</div><div class="nt">Horizontal, 1920×1080 é o ideal. Até 5 MB; a imagem é reduzida para caber no cofre. Sem foto, a capa usa a cor principal.<br><button class="btn sec mini" id="stCapaB">Enviar foto</button> '+(S.capa?'<button class="btn sec mini" id="stCapaR">Remover</button>':'')+' <input type="file" id="stCapaF" hidden accept="image/png,image/jpeg,image/webp"></div></div></div>'
  +'<div class="card"><h2 class="t">Contato</h2><div class="g2c">'
  +'<label for="k_tel">Telefone</label><input type="text" id="k_tel" data-k="ct.tel" maxlength="30"><label for="k_zap">WhatsApp (vira botão no topo da página)</label><input type="text" id="k_zap" data-k="ct.zap" maxlength="30">'
  +'<label for="k_mail">E-mail</label><input type="email" id="k_mail" data-k="ct.email" maxlength="80"><label for="k_cnpj">CNPJ (opcional)</label><input type="text" id="k_cnpj" data-k="ct.cnpj" maxlength="30">'
  +'<label for="k_hor">Horário de atendimento</label><input type="text" id="k_hor" data-k="ct.horario" maxlength="120"><label for="k_end">Endereço</label><textarea id="k_end" data-k="ct.end" maxlength="200" style="min-height:52px"></textarea></div>'
  +'<label class="chk"><input type="checkbox" data-k="ct.mapa"> Mostrar o botão “Mostrar mapa” e o link “Como chegar” (o mapa só carrega depois do clique do visitante)</label></div>'
}
function abaCont(){
  return '<div class="card"><h2 class="t">Sobre o escritório</h2><label for="k_sobre">Texto <span class="cnt" data-cnt="sobre" data-max="4000"></span></label><textarea id="k_sobre" data-k="sobre" maxlength="4000" style="min-height:130px"></textarea><p class="nota peq mut">Separe os parágrafos com uma linha em branco.</p></div>'
  +'<div class="card"><h2 class="t">Titular</h2><label for="k_tn">Nome</label><input type="text" id="k_tn" data-k="tit.nome" maxlength="80"><label for="k_tc">Cargo</label><input type="text" id="k_tc" data-k="tit.cargo" maxlength="80">'
  +'<label for="k_tm">Mensagem do titular <span class="cnt" data-cnt="tit.msg" data-max="1500"></span></label><textarea id="k_tm" data-k="tit.msg" maxlength="1500"></textarea>'
  +'<label>Foto (até 5 MB)</label><div class="up"><div class="pv" style="border-radius:50%">'+(S.tit.foto?'<img src="'+S.tit.foto+'" alt="">':'')+'</div><div class="nt"><button class="btn sec mini" id="stFotoB">Enviar foto</button> '+(S.tit.foto?'<button class="btn sec mini" id="stFotoR">Remover</button>':'')+' <input type="file" id="stFotoF" hidden accept="image/png,image/jpeg,image/webp"></div></div>'
  +'<p class="nota peq mut">Estes dados do titular também entram na Política de Privacidade, como controlador dos dados.</p></div>'
  +'<div class="card"><h2 class="t">Descrição de cada área</h2>'+(S.areas.length?S.areas.map(k=>'<label for="k_d_'+k+'">'+MAT.find(m=>m[0]===k)[1]+'</label><input type="text" id="k_d_'+k+'" data-k="desc.'+k+'" maxlength="140">').join(''):'<p class="mut">Escolha as áreas em “Identidade e contato”.</p>')+'</div>'
}
function abaDocs(){
  return '<div class="card"><h2 class="t">Documentos para baixar</h2><p class="sub">Modelos e formulários que o visitante pode baixar na página.</p><div class="lista-docs" id="stDocs">'
  +(S.docs.map((d,i)=>'<div class="d"><div class="nm"><b>'+esc(d.nome)+'</b><span>'+esc(d.desc||'')+' · '+(d.arq?'arquivo: '+esc(d.arq):'<i>sem arquivo anexado</i>')+'</span></div><button class="btn perigo mini" data-rm="'+i+'" aria-label="Remover">Remover</button></div>').join('')||'<p class="mut">Nenhum documento ainda.</p>')
  +'</div><label for="stDn">Novo documento</label><input type="text" id="stDn" maxlength="80" placeholder="Nome (ex.: Declaração de hipossuficiência)"><label for="stDd">Descrição</label><input type="text" id="stDd" maxlength="140"><label for="stDf">Arquivo</label><input type="file" id="stDf"><div class="linha" style="margin-top:10px"><button class="btn" id="stDadd">Adicionar</button></div>'
  +'<p class="nota peq mut">Por enquanto só o nome e a descrição ficam guardados. O envio do arquivo será ligado junto com o armazenamento de arquivos do escritório. Sem arquivo, o documento aparece como “Em breve”.</p></div>'
}
function abaPriv(){
  const p=pendencias(),ar=S.status==='pronto';
  return '<div class="card"><h2 class="t">Política de Privacidade e Cookies</h2><p class="sub">Gerada com os dados do titular e do contato. É o escritório que responde como controlador.</p>'
  +'<label for="k_g">Guarda dos dados enviados pelos formulários</label><select id="k_g" data-k="priv.guarda" data-re="1"><option>6 meses</option><option>1 ano</option><option>5 anos</option></select>'
  +'<details><summary>Ver a política gerada</summary><div class="pol">'+esc(politica())+'</div></details></div>'
  +'<div class="card"><h2 class="t">Revisão antes de publicar</h2>'+CHK.map((t,i)=>'<label class="chk"><input type="checkbox" data-k="chk.'+i+'" data-re="1"> <span>'+esc(t)+'</span></label>').join('')
  +(p.length&&!ar?'<ul class="pend">'+p.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'')
  +'<div class="linha" style="margin-top:12px">'+(ar?'<button class="btn sec" id="stDes">Voltar para rascunho</button>':'<button class="btn" id="stPub"'+(p.length?' disabled':'')+'>Aprovar para publicação</button>')
  +'<span class="peq mut">'+(ar?'Aprovado em '+esc(S.aprov||'')+'. Ainda não está na internet.':p.length?'Resolva as pendências para aprovar.':'Tudo certo para aprovar.')+'</span></div>'
  +'<div class="aviso"><b>A publicação na internet ainda não está ligada.</b> “Aprovar para publicação” só marca este rascunho como pronto; nada vai ao ar.</div></div>'
  +'<div class="card"><h2 class="t">O que falta para publicar de verdade</h2><ul class="peq" style="margin:0;padding-left:18px"><li>Um endereço (domínio) para a página do escritório.</li><li>Gerar a página pública a partir deste rascunho.</li><li>Receber os formulários (tabela no Supabase, com proteção contra spam). Até lá, os envios da prévia são só testes.</li><li>Armazenamento dos arquivos da aba Documentos.</li></ul></div>'
}
function abaSol(){
  const l=S.sol.filter(x=>solFiltro==='todas'||x.nova),T={atend:'Pedido de atendimento',fale:'Fale conosco',dir:'Direitos do titular'};
  return '<div class="card"><h2 class="t">Solicitações recebidas</h2><div class="linha"><div class="seg" id="stSolF"><button data-f="todas" class="'+(solFiltro==='todas'?'on':'')+'">Todas ('+S.sol.length+')</button><button data-f="novas" class="'+(solFiltro==='novas'?'on':'')+'">Novas ('+S.sol.filter(x=>x.nova).length+')</button></div></div><p class="peq mut">Quando a página estiver na internet, os pedidos feitos nos formulários chegam aqui. Por enquanto, preencha o formulário da prévia para testar: o envio aparece abaixo marcado como teste.</p><div id="stSols">'
  +(l.map(x=>'<div class="sol'+(x.nova?' nova':'')+'"><div class="topo2"><span class="tag">'+T[x.tipo]+'</span>'+(x.teste?'<span class="tag f2">teste</span>':'')+(x.nova?'<b class="peq" style="color:var(--ouro2)">Nova</b>':'<span class="peq mut">Respondida</span>')+'<span class="esp"></span><span class="peq mut">'+esc(x.data)+'</span></div><b>'+esc(x.nome)+'</b><span class="peq mut"> '+esc([x.mail,x.tel].filter(Boolean).join(' · '))+'</span>'+(x.mat?'<div class="peq">'+(x.tipo==='dir'?'Pedido: ':'Matéria: ')+esc(x.mat)+'</div>':'')+'<p>'+esc(x.msg)+'</p>'
    +(x.tipo==='dir'?'<p class="peq mut">Confirmação de existência ou acesso: resposta imediata em formato simplificado, ou declaração completa em até 15 dias (art. 19 da LGPD).</p>':'')
    +'<div class="linha"><button class="btn sec mini" data-t="'+x.id+'">'+(x.nova?'Marcar como respondida':'Marcar como nova')+'</button>'+(x.teste?'<button class="btn perigo mini" data-del="'+x.id+'">Apagar teste</button>':'')+'</div></div>').join('')||'<p class="mut">Nenhuma solicitação.</p>')
  +'</div></div>'
}
function desenhaEd(){
  const box=$('#stEd');const f={id:abaId,cont:abaCont,docs:abaDocs,priv:abaPriv,sol:abaSol}[aba];box.innerHTML=f();liga(box);cabeca();desenhaContr();
  const on=(s,fn)=>{const e=$(s,box);if(e)e.onclick=fn};
  if(aba==='id'){
    $('#stAreas',box).onclick=e=>{const b=e.target.closest('[data-m]');if(!b)return;const k=b.dataset.m,i=S.areas.indexOf(k);if(i<0)S.areas.push(k);else S.areas.splice(i,1);S.areas.sort((a,b)=>MAT.findIndex(m=>m[0]===a)-MAT.findIndex(m=>m[0]===b));marcaSujo();desenhaEd();atualiza()};
    $('#stCores',box).onclick=e=>{const b=e.target.closest('[data-c]');if(!b)return;S.cor=b.dataset.c;marcaSujo();desenhaEd();atualiza()};
    $('#stCor',box).oninput=e=>{S.cor=e.target.value;marcaSujo();$$('.sw',box).forEach(s=>{s.classList.remove('on');s.textContent=''});desenhaContr();atualiza()};
    const subir=(btn,inp,max,alvo,aviso)=>{on(btn,()=>$(inp,box).click());$(inp,box).onchange=async ev=>{const f=ev.target.files[0];ev.target.value='';if(!f)return;if(f.size>max*1048576){toast('Arquivo grande demais (máximo '+max+' MB).');return}
      try{const r=await reduz(f,alvo==='logo'?{w:600,png:true}:{w:1600,q:.78});if(aviso&&r.larg0<1200)toast('A foto tem '+r.larg0+' px de largura: pode ficar pixelada. O ideal é 1920×1080.');set(alvo,r.uri);marcaSujo();desenhaEd();atualiza()}catch(e){toast(e.message||'Não consegui abrir essa imagem.')}}};
    subir('#stLogoB','#stLogoF',2,'logo');on('#stLogoR',()=>{S.logo=null;marcaSujo();desenhaEd();atualiza()});
    subir('#stCapaB','#stCapaF',5,'capa',true);on('#stCapaR',()=>{S.capa=null;marcaSujo();desenhaEd();atualiza()});
  }
  if(aba==='cont'){const sf=(btn,inp)=>{on(btn,()=>$(inp,box).click());$(inp,box).onchange=ev=>{const f=ev.target.files[0];if(!f)return;if(f.size>5*1048576){toast('Foto grande demais (máximo 5 MB).');return}reduz(f,{w:500,q:.82}).then(r=>{S.tit.foto=r.uri;marcaSujo();desenhaEd();atualiza()}).catch(e=>toast(e.message||'Não consegui abrir essa imagem.'))}};sf('#stFotoB','#stFotoF');on('#stFotoR',()=>{S.tit.foto=null;marcaSujo();desenhaEd();atualiza()})}
  if(aba==='docs'){
    on('#stDadd',()=>{const n=$('#stDn',box).value.trim();if(!n){toast('Dê um nome ao documento.');return}const f=$('#stDf',box).files[0];S.docs.push({nome:n,desc:$('#stDd',box).value.trim(),arq:f?f.name:null});marcaSujo();desenhaEd();atualiza()});
    $('#stDocs',box).onclick=e=>{const b=e.target.closest('[data-rm]');if(b){S.docs.splice(+b.dataset.rm,1);marcaSujo();desenhaEd();atualiza()}}}
  if(aba==='priv'){on('#stPub',()=>{S.status='pronto';S.aprov=new Date().toLocaleDateString('pt-BR');marcaSujo();desenhaEd();atualiza();toast('Marcado como aprovado. A publicação na internet ainda não está ligada: nada foi ao ar.')});
    on('#stDes',()=>{S.status='fora';S.aprov='';marcaSujo();desenhaEd();atualiza()})}
  if(aba==='sol'){$('#stSolF',box).onclick=e=>{const b=e.target.closest('[data-f]');if(b){solFiltro=b.dataset.f;desenhaEd()}};
    $('#stSols',box).onclick=e=>{const d=e.target.closest('[data-del]');if(d){S.sol=S.sol.filter(s=>!(s.teste&&s.id===+d.dataset.del));marcaSujo();desenhaEd();return}const b=e.target.closest('[data-t]');if(!b)return;const x=S.sol.find(s=>s.id===+b.dataset.t);if(!x)return;x.nova=!x.nova;marcaSujo();desenhaEd()}}
}
function desenhaContr(){const el=$('#stContr');if(!el)return;const t=corTexto(S.cor),ok=t.r>=4.5,lk=corLink(S.cor),mudou=lk.toLowerCase()!==S.cor.toLowerCase();
  el.innerHTML='<span class="am" style="background:'+S.cor+';color:'+t.on+'">Botão</span><span>Texto '+(t.on==='#ffffff'?'claro':'escuro')+' escolhido automaticamente · contraste <b>'+t.r.toFixed(1).replace('.',',')+':1</b> '+(ok?'<span class="ok">✔ legível (mínimo 4,5:1)</span>':'<span class="erro">✖ abaixo de 4,5:1: escolha uma cor mais escura ou mais clara</span>')+'</span>'+(mudou?'<span class="mut">Em links e títulos sobre fundo branco, a página usa uma versão mais escura (<span style="color:'+lk+';font-weight:700">'+lk.toUpperCase()+'</span>) para continuar legível.</span>':'')}

/* ---------- prévia (página pública) ---------- */
const paragrafos=t=>String(t||'').split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean).map(x=>'<p>'+esc(x).replace(/\n/g,'<br>')+'</p>').join('');
const digitos=s=>String(s||'').replace(/\D/g,'');
function wa(){const d=digitos(S.ct.zap);return d?'https://wa.me/'+(d.startsWith('55')?d:'55'+d):''}
function renderSite(){
  const C=S.ct,T=S.tit,zap=wa(),ini=(T.nome||S.nome||'?').split(/\s+/).filter(Boolean).slice(0,2).map(p=>p[0]).join('').toUpperCase();
  const areas=S.areas.map(k=>({n:MAT.find(m=>m[0]===k)[1],d:S.desc[k]||''}));
  const ft={atend:['Pedido de atendimento'],fale:['Fale conosco'],dir:['Direitos do titular']};
  const F={atend:'<label>Nome*</label><input type="text" name="nome" required maxlength="80"><label>Telefone ou WhatsApp</label><input type="tel" name="tel" maxlength="30"><label>E-mail*</label><input type="email" name="mail" required maxlength="80"><label>Assunto</label><select name="mat"><option value="">Escolha…</option>'+areas.map(a=>'<option>'+esc(a.n)+'</option>').join('')+'</select><label>Mensagem*</label><textarea name="msg" required maxlength="1000"></textarea>',
    fale:'<label>Nome*</label><input type="text" name="nome" required maxlength="80"><label>E-mail*</label><input type="email" name="mail" required maxlength="80"><label>Mensagem*</label><textarea name="msg" required maxlength="1000"></textarea>',
    dir:'<label>Nome completo*</label><input type="text" name="nome" required maxlength="80"><label>E-mail*</label><input type="email" name="mail" required maxlength="80"><label>O que você precisa?*</label><select name="mat" required><option value="">Escolha…</option><option>Confirmação de que há tratamento de dados</option><option>Acesso aos dados</option><option>Correção de dados</option><option>Eliminação de dados</option><option>Portabilidade</option><option>Informação sobre compartilhamento</option><option>Revogação do consentimento</option></select><label>Detalhes*</label><textarea name="msg" required maxlength="1000"></textarea>'};
  const ar=S.status==='pronto';
  return '<div class="sp" style="'+estilo()+'"><div class="rib'+(ar?' ar':'')+'">'+(ar?'Prévia — aprovado (ainda não publicado)':'Prévia — rascunho (ainda não publicado)')+'</div>'
  +'<div class="sp-h"><img src="'+esc(logoSrc())+'" alt=""><div class="t"><b>'+esc(S.nome)+'</b><small>'+esc(S.oab)+'</small></div><nav><a href="#sp-areas">Áreas</a><a href="#sp-sobre">Sobre</a><a href="#sp-contato">Contato</a></nav>'+(zap?'<a class="sp-b" target="_blank" rel="noopener" href="'+zap+'">WhatsApp</a>':'')+'</div>'
  +'<section class="sp-hero'+(S.capa?' capa':'')+'"'+(S.capa?' style="background-image:linear-gradient(rgba(0,0,0,.5),rgba(0,0,0,.5)),url('+S.capa+')"':'')+'><h1>'+esc(S.frase||S.nome)+'</h1><p>'+esc(S.areas.length?areas.map(a=>a.n).join(' · '):'')+'</p><div class="bs"><a class="sp-b" href="#sp-form" data-go="sp-form">Solicitar atendimento</a>'+(zap?'<a class="sp-b v" target="_blank" rel="noopener" href="'+zap+'">Falar pelo WhatsApp</a>':'')+'</div></section>'
  +(areas.length?'<section class="sp-s" id="sp-areas"><h2>Áreas de atuação</h2><div class="sp-areas">'+areas.map(a=>'<div><b>'+esc(a.n)+'</b><span>'+esc(a.d)+'</span></div>').join('')+'</div></section>':'')
  +(S.sobre.trim()?'<section class="sp-s" id="sp-sobre"><h2>Sobre o escritório</h2>'+paragrafos(S.sobre)+'</section>':'')
  +(T.nome?'<section class="sp-s"><h2>Titular</h2><div class="sp-tit"><div class="sp-foto">'+(T.foto?'<img src="'+T.foto+'" alt="">':esc(ini))+'</div><div><b>'+esc(T.nome)+'</b><div style="color:#666;margin-bottom:6px">'+esc(T.cargo)+'</div>'+paragrafos(T.msg)+'</div></div></section>':'')
  +(S.docs.length?'<section class="sp-s"><h2>Documentos para baixar</h2>'+S.docs.map(d=>'<div class="sp-doc"><span>📄</span><div style="flex:1"><b>'+esc(d.nome)+'</b><div style="font-size:13px;color:#666">'+esc(d.desc||'')+'</div></div><span class="sp-b v" style="padding:5px 11px;font-size:13px;color:'+(d.arq?'var(--ct)':'#999')+'!important">'+(d.arq?'Baixar':'Em breve')+'</span></div>').join('')+'</section>':'')
  +'<section class="sp-s" id="sp-contato"><h2>Contato</h2><div class="sp-ct"><dl>'+(C.horario?'<dt>Horário</dt><dd>'+esc(C.horario)+'</dd>':'')+(C.end?'<dt>Endereço</dt><dd>'+esc(C.end)+'</dd>':'')+(C.tel?'<dt>Telefone</dt><dd>'+esc(C.tel)+'</dd>':'')+(C.email?'<dt>E-mail</dt><dd>'+esc(C.email)+'</dd>':'')+(C.cnpj?'<dt>CNPJ</dt><dd>'+esc(C.cnpj)+'</dd>':'')+'</dl>'
    +(C.mapa&&C.end?'<div class="sp-mapa">'+(mapaAberto?'Aqui seria carregado o mapa do OpenStreetMap (serviço de terceiros), só depois do seu clique.<br><a target="_blank" rel="noopener" href="https://www.openstreetmap.org/search?query='+encodeURIComponent(C.end)+'">Como chegar</a>':'O mapa só é carregado se você pedir, para proteger a sua privacidade.<br><br><a class="sp-b v" href="#" data-mapa="1" style="color:var(--ct)!important">Mostrar mapa</a>')+'</div>':'')+'</div></section>'
  +'<section class="sp-s" id="sp-form"><h2>Solicitações</h2><div class="sp-abas" role="tablist">'+Object.keys(ft).map(k=>'<button role="tab" type="button" data-ft="'+k+'" class="'+(ftab===k?'on':'')+'" aria-selected="'+(ftab===k)+'">'+ft[k][0]+'</button>').join('')+'</div>'
  +'<form data-f="'+ftab+'">'+F[ftab]+'<div class="aviso2">Não envie documentos nem informações sensíveis por aqui. Os detalhes do caso ficam para o atendimento.</div><label class="cons"><input type="checkbox" name="ok" required> <span>Li e concordo com a <a href="#" data-pol="1">Política de Privacidade e Cookies</a>.</span></label><button class="sp-b" type="submit">Enviar</button></form></section>'
  +'<div class="sp-f">© '+new Date().getFullYear()+' '+esc(S.nome)+' · '+esc(S.oab)+' · <a data-pol="1" href="#">Política de Privacidade e Cookies</a></div></div>'
}
function desenhaPrev(){
  const w=$('#spW');if(!w)return;w.className='spw'+(veTela==='cel'?' cel':'');w.innerHTML=renderSite();
  w.onclick=e=>{const a=e.target.closest('a,button');if(!a)return;
    if(a.dataset.go){e.preventDefault();const t=$('#'+a.dataset.go,w);t&&t.scrollIntoView({behavior:'smooth',block:'start'})}
    else if(a.getAttribute('href')&&a.getAttribute('href').startsWith('#sp-')){e.preventDefault();const t=$(a.getAttribute('href'),w);t&&t.scrollIntoView({behavior:'smooth',block:'start'})}
    if(a.dataset.mapa){e.preventDefault();mapaAberto=true;desenhaPrev()}
    if(a.dataset.ft){ftab=a.dataset.ft;desenhaPrev()}
    if(a.dataset.pol){e.preventDefault();abrePol()}};
  const fm=$('form',w);if(fm)fm.onsubmit=e=>{e.preventDefault();const d=Object.fromEntries(new FormData(fm));
    S.sol.unshift({id:Date.now(),tipo:ftab,nome:d.nome||'',tel:d.tel||'',mail:d.mail||'',mat:d.mat||'',msg:d.msg||'',data:hoje(),nova:true,teste:true});marcaSujo();cabeca();desenhaPrev();if(aba==='sol')desenhaEd();toast('Enviado (teste): a solicitação apareceu na aba Solicitações, marcada como teste.')}
}
function abrePol(){const m=document.createElement('div');m.className='modal';m.innerHTML='<div class="m" role="dialog" aria-modal="true" aria-label="Política de Privacidade"><div class="pol" style="max-height:none">'+esc(politica())+'</div><div class="linha" style="margin-top:10px"><button class="btn" id="mPolX">Fechar</button></div></div>';document.body.appendChild(m);$('#mPolX',m).onclick=()=>m.remove();m.onclick=e=>{if(e.target===m)m.remove()};$('#mPolX',m).focus()}

/* ---------- início ---------- */
$('#stAbas').onclick=e=>{const b=e.target.closest('[data-a]');if(b){aba=b.dataset.a;desenhaEd()}};
$('#stVe').onclick=e=>{const b=e.target.closest('[data-v]');if(b){veTela=b.dataset.v;cabeca();desenhaPrev()}};
$('#stPrev').onclick=()=>{prevOn=!prevOn;cabeca()};
$('#stSalvar').onclick=()=>salvar(true);
/* ---------- cofre: carregar e salvar ---------- */
const CF=(()=>{try{if(window.parent!==window&&window.parent.COFRE)return window.parent.COFRE}catch(e){}return window.COFRE})();
const mescla=(p,j)=>{const o={...p,...j,tit:{...p.tit,...(j.tit||{})},ct:{...p.ct,...(j.ct||{})},priv:{...p.priv,...(j.priv||{})},desc:{...p.desc,...(j.desc||{})}};
  o.chk=[0,1,2,3].map(i=>!!(j.chk&&j.chk[i]));o.areas=Array.isArray(j.areas)?j.areas.filter(k=>MAT.some(m=>m[0]===k)):p.areas;o.docs=Array.isArray(j.docs)?j.docs:p.docs;o.sol=Array.isArray(j.sol)?j.sol:p.sol;
  if(o.status!=='pronto')o.status='fora';return o};
function agendaSalvar(){clearTimeout(tmr);if(!pronto)return;tmr=setTimeout(()=>salvar(false),1200)}
async function salvar(manual){clearTimeout(tmr);if(!pronto)return;const v=ver;
  try{const x=JSON.parse(JSON.stringify(S));const tam=JSON.stringify(x).length;const n=new Date();const hora=n.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});
    await CF.salvarSite({S:x,em:hora});salvoEm=hora;if(v===ver)sujo=false;cabeca();
    if(tam>1.5e6)toast('Atenção: as imagens deixam o rascunho com '+(tam/1048576).toFixed(1).replace('.',',')+' MB. Use imagens menores para não pesar na sincronização.');else if(manual)toast('Salvo no cofre.')}
  catch(e){toast('Não consegui salvar no cofre: '+(e&&e.message||e))}}
window.addEventListener('pagehide',()=>{if(sujo)salvar(false)});document.addEventListener('visibilitychange',()=>{if(document.hidden&&sujo)salvar(false)});
function bloqueia(msg){$('#stGrid').hidden=true;$('.sthead').hidden=true;$('#stSub').hidden=true;$('#stBloq').hidden=false;if(msg)$('#stBloq p').textContent=msg}
async function inicia(){
  let ab=false;try{ab=!!(CF&&CF.aberto&&CF.aberto())||!!(CF&&await CF.retomar())}catch(e){}
  if(!ab){bloqueia();return}
  try{const r=await CF.site();if(r&&r.S){S=mescla(padrao(),r.S);salvoEm=r.em||null}}catch(e){toast('Não consegui ler o rascunho salvo: '+(e&&e.message||e))}
  pronto=true;sujo=false;desenhaEd();desenhaPrev()}
/* redimensiona a imagem antes de guardar (o rascunho vai criptografado para o cofre e para a nuvem) */
function reduz(file,o){return new Promise((ok,er)=>{const url=URL.createObjectURL(file),im=new Image();im.onerror=()=>{URL.revokeObjectURL(url);er(new Error('Não consegui abrir essa imagem.'))};
  im.onload=()=>{URL.revokeObjectURL(url);const w0=im.naturalWidth,h0=im.naturalHeight,k=Math.min(1,o.w/w0),w=Math.max(1,Math.round(w0*k)),h=Math.max(1,Math.round(h0*k)),c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');
    if(!o.png){g.fillStyle='#fff';g.fillRect(0,0,w,h)}g.drawImage(im,0,0,w,h);try{ok({uri:o.png?c.toDataURL('image/png'):c.toDataURL('image/jpeg',o.q||.8),larg0:w0})}catch(e){er(new Error('Não consegui processar essa imagem.'))}};im.src=url})}
inicia();
window.__SITE={get S(){return S},desenhaEd,desenhaPrev,corTexto,corLink,cr,pendencias,politica,salvar,get pronto(){return pronto}};
})();
