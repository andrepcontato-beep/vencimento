/* ===== Aba Site: editor + prévia ao vivo. O rascunho fica no cofre criptografado ('sys-site'). A publicação é feita pela API do GitHub (repositório do próprio escritório, token guardado no cofre). ===== */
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
  areas:[],desc:{...DESC0},cor:'#C6A253',logo:null,logoT:null,capa:null,
  sobre:'Texto de exemplo: apresente aqui o escritório, a forma de atendimento e as áreas em que atua. Evite promessas de resultado.',
  tit:{nome:'André Locatelli',cargo:'Advogado — OAB/GO 73.211',msg:'',foto:null},
  ct:{tel:'',zap:'',email:'',cnpj:'',horario:'',log:'Av. Dr. José Amym Daher',num:'',comp:'Q. 5, L. 12',bai:'Setor Boa Vista',cid:'Piracanjuba',uf:'GO',cep:'',coord:'',mapa:true},
  docs:[],priv:{guarda:'1 ano'},chk:[false,false,false,false],status:'fora',aprov:'',sol:[],
  pub:{modo:'sis',slug:'',slugNoAr:'',usuario:'',repo:'',branch:'main',token:'',noAr:false,url:'',quando:'',h:''}
});
let S=padrao(),sujo=false,aba='id',veTela='pc',prevOn=true,ftab='atend',salvoEm=null,solFiltro='todas',ver=0,pronto=false,tmr=0;

/* ---------- cores e contraste (WCAG) ---------- */
const rgb=h=>{h=h.replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');return[0,2,4].map(i=>parseInt(h.substr(i,2),16))};
const hex=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const lum=h=>{const[r,g,b]=rgb(h).map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*r+.7152*g+.0722*b};
const cr=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
function corTexto(c){const b=cr(c,'#ffffff'),p=cr(c,'#1a1a1a');return b>=p?{on:'#ffffff',r:b}:{on:'#1a1a1a',r:p}}
function corLink(c){let a=rgb(c),h=c,i=0;while(cr(h,'#ffffff')<4.5&&i<40){a=a.map(v=>v*.93);h=hex(a);i++}return h}
function estilo(){const t=corTexto(S.cor);return'--c:'+S.cor+';--on:'+t.on+';--ct:'+corLink(S.cor)}

/* ---------- política de privacidade (modelo) ---------- */
function politica(pub){
  const T=S.tit,C=S.ct,mail=C.email||'(informe um e-mail em Contato)';
  return 'POLÍTICA DE PRIVACIDADE E COOKIES\n\n'
  +'1. Quem é o controlador\n'+(T.nome||S.nome)+' ('+(T.cargo||'responsável pelo escritório')+'), à frente de '+S.nome+', com sede em '+(endCompleto(C)||'(informe o endereço)')+'. Contato sobre privacidade: '+mail+'.\n\n'
  +'2. Quais dados são tratados\nSomente o que você digita nos formulários deste site: nome, telefone, e-mail, assunto e a mensagem. Os formulários não gravam nada neste site: ao clicar em Enviar, o seu aparelho abre o WhatsApp ou o programa de e-mail com a mensagem pronta, e ela só é enviada se você confirmar por lá. Não coletamos dados por cookies de rastreamento.\n\n'
  +'3. Para que são usados\nResponder ao seu contato, combinar um atendimento e atender pedidos de titulares de dados, nos termos da Lei nº 13.709/2018 (LGPD).\n\n'
  +'4. Base legal\nConsentimento (art. 7º, I), manifestado ao marcar a caixa do formulário, e, quando o contato for para contratar serviços, procedimentos preliminares a pedido do titular (art. 7º, V).\n\n'
  +'5. Compartilhamento\nOs dados não são vendidos nem compartilhados para fins de publicidade. Ao usar o WhatsApp ou o e-mail, a mensagem passa pelos serviços desses aplicativos, conforme as políticas deles.\n\n'
  +'6. Por quanto tempo\nAs mensagens recebidas ficam guardadas por até '+S.priv.guarda+' após o contato, ou pelo tempo necessário para cumprir obrigações legais e profissionais.\n\n'
  +'7. Seus direitos (art. 18 da LGPD)\nConfirmação do tratamento, acesso, correção, anonimização, bloqueio ou eliminação, portabilidade, informação sobre compartilhamento e revogação do consentimento. Use a aba “Direitos do titular” do formulário deste site ou escreva para '+mail+'.\n\n'
  +'8. Cookies e serviços de terceiros\nEste site não usa cookies de publicidade nem rastreadores. Ele fica hospedado em um serviço de hospedagem de páginas, que pode registrar o endereço IP de quem o acessa.'+(C.mapa?' O mapa só é carregado do OpenStreetMap depois que você clica em “Mostrar mapa”, e o botão “Como chegar” abre a rota no aplicativo de mapas do seu aparelho (por exemplo, Google Maps ou Apple Mapas). Nesses momentos esses serviços podem receber o seu endereço IP e dados do aparelho, conforme as políticas deles. Antes do clique, nada é enviado a eles.':'')+'\n\n'
  +'9. Sigilo\nNão envie documentos nem informações sensíveis pelos formulários. Os detalhes do seu caso serão tratados no atendimento.'
  +(pub?'':'\n\nModelo gerado automaticamente. Revise com o responsável pela LGPD do escritório antes de publicar.')
}
/* ---------- pendências para publicar ---------- */
const endCompleto=C=>[[C.log,C.num].map(x=>String(x||'').trim()).filter(Boolean).join(', '),String(C.comp||'').trim(),String(C.bai||'').trim(),[String(C.cid||'').trim(),String(C.uf||'').trim().toUpperCase()].filter(Boolean).join('/'),C.cep&&String(C.cep).trim()?'CEP '+String(C.cep).trim():''].filter(Boolean).join(', ');
function parseCoord(t){t=String(t||'').replace(/[\u2212\u2013]/g,'-').trim();const m=t.match(/^(-?\d{1,2}(?:[.,]\d+)?)\s*[,;\s]\s*(-?\d{1,3}(?:[.,]\d+)?)$/);if(!m)return null;const la=parseFloat(m[1].replace(',','.')),lo=parseFloat(m[2].replace(',','.'));return la>=-90&&la<=90&&lo>=-180&&lo<=180?{lat:+la.toFixed(6),lon:+lo.toFixed(6)}:null}
/* roda no navegador do visitante (também é copiada para dentro da página publicada): carrega o mapa só depois do clique */
function abreMapaEm(b){var c=b.closest('.sp-mapa'),la=parseFloat(c.getAttribute('data-lat')),lo=parseFloat(c.getAttribute('data-lon')),d=0.004,f=document.createElement('iframe');f.title='Mapa de localização';f.loading='lazy';f.referrerPolicy='no-referrer';f.src='https://www.openstreetmap.org/export/embed.html?bbox='+encodeURIComponent((lo-d).toFixed(6)+','+(la-d/2).toFixed(6)+','+(lo+d).toFixed(6)+','+(la+d/2).toFixed(6))+'&layer=mapnik&marker='+encodeURIComponent(la+','+lo);c.querySelector('.mapbox').appendChild(f);b.parentNode.removeChild(b)}
function mapaHtml(C){
  if(!C.mapa)return '';const co=parseCoord(C.coord),end=endCompleto(C);if(!co&&!end)return '';
  const dest=co?co.lat+','+co.lon:end,g='https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(dest),ap='https://maps.apple.com/?dirflg=d&daddr='+encodeURIComponent(dest);
  return '<div class="sp-mapa"'+(co?' data-lat="'+co.lat+'" data-lon="'+co.lon+'"':'')+'>'
    +(co?'<p class="peqn">O mapa só é carregado depois que você clicar em “Mostrar mapa” (OpenStreetMap, serviço de terceiros).</p><div class="mapbox"></div>':'')
    +'<div class="bs">'+(co?'<button class="sp-b" type="button" data-mapa="1">Mostrar mapa</button> ':'')+'<a class="sp-b v" target="_blank" rel="noopener" href="'+esc(g)+'" data-dir="1" data-apple="'+esc(ap)+'">Como chegar</a></div>'
    +'<p class="peqn">“Como chegar” abre a rota no aplicativo de mapas do seu aparelho.</p></div>'}
function pendencias(){
  const p=[],C=S.ct;
  if(!S.nome.trim())p.push('Informe o nome de exibição.');
  if(!S.areas.length)p.push('Escolha ao menos uma área de atuação.');
  if(!C.email.trim()&&!C.zap.trim()&&!C.tel.trim())p.push('Informe ao menos um contato (telefone, WhatsApp ou e-mail).');
  if(/exemplo/i.test(C.email+C.horario+S.sobre))p.push('Ainda há textos de exemplo (palavra “exemplo”) em e-mail, horário ou “Sobre”.');
  if(!endCompleto(C))p.push('Informe o endereço do escritório (ele consta na Política de Privacidade).');
  if(C.mapa&&C.coord.trim()&&!parseCoord(C.coord))p.push('As coordenadas do mapa não estão no formato certo (ex.: -17.30, -49.02) — corrija ou desligue o mapa.');
  if(!C.email.trim())p.push('Informe um e-mail: ele é o contato de privacidade da política.');
  else if(!/^[^\s@<>"'?&]+@[^\s@<>"'?&]+\.[^\s@<>"'?&]+$/.test(C.email.trim()))p.push('O e-mail informado não parece válido.');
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
  const ar=S.status==='pronto',no=S.pub.noAr,mud=no&&hashPub()!==S.pub.h;$('#stStatus').className='stat'+(ar||no?' ar':'');$('#stStatus').innerHTML='<i></i>'+(no?(mud?'No ar · com alterações não publicadas':'No ar'):ar?'Aprovado (ainda não publicado)':'Rascunho');
  $('#stSalvo').textContent=!pronto?'':sujo?'Salvando…':salvoEm?'Salvo no cofre às '+salvoEm:'Ainda sem rascunho salvo';
  $('#stPrev').textContent=prevOn?'Ocultar prévia':'Mostrar prévia';$('#stGrid').classList.toggle('sem',!prevOn);$('#stPrevBox').hidden=!prevOn;
  $$('#stVe button').forEach(b=>b.classList.toggle('on',b.dataset.v===veTela));
  const nn=S.sol.filter(x=>x.nova).length;
  const hAbas=[['id','Identidade e contato'],['cont','Conteúdo'],['docs','Documentos'],['priv','Privacidade e publicação'],['sol','Solicitações']].map(a=>'<button role="tab" data-a="'+a[0]+'" class="'+(aba===a[0]?'on':'')+'" aria-selected="'+(aba===a[0])+'">'+a[1]+(a[0]==='sol'&&nn?'<span class="n">'+nn+'</span>':'')+'</button>').join('');if($('#stAbas').dataset.h!==hAbas){$('#stAbas').dataset.h=hAbas;$('#stAbas').innerHTML=hAbas}
}
function contadores(r){$$('[data-cnt]',r).forEach(c=>{const el=$('[data-k="'+c.dataset.cnt+'"]',r);if(!el)return;const n=el.value.length,m=+c.dataset.max;c.textContent=n+'/'+m;c.classList.toggle('max',n>=m)})}
function ligaCoord(box){const i=$('#k_coord',box),m=$('#coordMsg',box);if(!i||!m)return;
  const up=()=>{const v=i.value.trim();if(!v){m.className='peq mut';m.textContent='Sem coordenadas, o mapa não aparece; só o botão “Como chegar”, pelo endereço.';return}
    const c=parseCoord(v);if(!c){m.className='peq gmsg erro';m.textContent='Formato não reconhecido. Use dois números separados por vírgula, como -17.30, -49.02.';return}
    m.className='peq mut';m.innerHTML='Coordenadas ok: '+c.lat+', '+c.lon+' — <a target="_blank" rel="noopener" href="https://www.openstreetmap.org/?mlat='+c.lat+'&mlon='+c.lon+'#map=17/'+c.lat+'/'+c.lon+'">conferir no OpenStreetMap</a>'};
  i.addEventListener('input',up);up()}
function liga(r){
  $$('[data-k]',r).forEach(el=>{const p=el.dataset.k,v=get(p);if(el.type==='checkbox')el.checked=!!v;else el.value=v??'';
    el._ult=el.type==='checkbox'?el.checked:el.value;
    el.oninput=el.onchange=ev=>{const nv=el.type==='checkbox'?el.checked:el.value;if(ev&&ev.type==='change'&&nv===el._ult)return;el._ult=nv;set(p,nv);marcaSujo();contadores(r);atualiza();if(el.dataset.re){desenhaEd();const n=$('[data-k="'+p+'"]');n&&n.focus()}}});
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
  +'<label>Logo</label><div class="up"><div class="pv"><img src="'+esc(logoSrc())+'" alt="Logo atual"></div><div class="nt">PNG ou JPG, até 2 MB. O fundo de uma cor só sai sozinho. A logo aparece no topo do sistema, na tela de entrada e na página do escritório.<br><button class="btn sec mini" id="stLogoB">Enviar logo</button> '+(S.logo?'<button class="btn sec mini" id="stLogoR">Usar a logo do sistema</button>':'<span class="peq mut">Usando a logo do sistema.</span>')+' <input type="file" id="stLogoF" hidden accept="image/png,image/jpeg,image/webp"></div></div>'
  +'<label>Foto de capa</label><div class="up"><div class="pv capa">'+(S.capa?'<img src="'+S.capa+'" alt="Capa atual">':'')+'</div><div class="nt">Horizontal, 1920×1080 é o ideal. Até 5 MB; a imagem é reduzida para caber no cofre. Sem foto, a capa usa a cor principal.<br><button class="btn sec mini" id="stCapaB">Enviar foto</button> '+(S.capa?'<button class="btn sec mini" id="stCapaR">Remover</button>':'')+' <input type="file" id="stCapaF" hidden accept="image/png,image/jpeg,image/webp"></div></div></div>'
  +'<div class="card"><h2 class="t">Contato</h2><div class="g2c">'
  +'<label for="k_tel">Telefone</label><input type="text" id="k_tel" data-k="ct.tel" maxlength="30"><label for="k_zap">WhatsApp (vira botão no topo da página)</label><input type="text" id="k_zap" data-k="ct.zap" maxlength="30">'
  +'<label for="k_mail">E-mail</label><input type="email" id="k_mail" data-k="ct.email" maxlength="80"><label for="k_cnpj">CNPJ (opcional)</label><input type="text" id="k_cnpj" data-k="ct.cnpj" maxlength="30">'
  +'<label for="k_hor">Horário de atendimento</label><input type="text" id="k_hor" data-k="ct.horario" maxlength="120"></div></div>'
  +'<div class="card"><h2 class="t">Endereço</h2><div class="g2c">'
  +'<label for="k_log">Logradouro</label><input type="text" id="k_log" data-k="ct.log" maxlength="100"><label for="k_num">Número</label><input type="text" id="k_num" data-k="ct.num" maxlength="12">'
  +'<label for="k_comp">Complemento</label><input type="text" id="k_comp" data-k="ct.comp" maxlength="60"><label for="k_bai">Bairro</label><input type="text" id="k_bai" data-k="ct.bai" maxlength="60">'
  +'<label for="k_cid">Cidade</label><input type="text" id="k_cid" data-k="ct.cid" maxlength="60"><label for="k_uf">UF</label><input type="text" id="k_uf" data-k="ct.uf" maxlength="2" style="text-transform:uppercase;max-width:90px">'
  +'<label for="k_cep">CEP</label><input type="text" id="k_cep" data-k="ct.cep" maxlength="9" inputmode="numeric" style="max-width:150px"></div></div>'
  +'<div class="card"><h2 class="t">Mapa de localização</h2><p class="sub">O visitante vê um botão “Mostrar mapa”; só depois do clique o OpenStreetMap é carregado. O botão “Como chegar” abre a rota no app de mapas dele.</p>'
  +'<label class="chk"><input type="checkbox" data-k="ct.mapa"> Exibir mapa no site</label>'
  +'<label for="k_coord">Coordenadas (latitude, longitude)</label><input type="text" id="k_coord" data-k="ct.coord" maxlength="40" inputmode="decimal" placeholder="ex.: -17.30, -49.02" autocomplete="off">'
  +'<p class="peq mut" id="coordMsg" role="status" style="margin:6px 0 0"></p>'
  +'<p class="peq mut" style="margin:6px 0 0">Como obter: no Google Maps, clique com o botão direito sobre o prédio do escritório — o primeiro item do menu são os dois números. Clique neles para copiar e cole aqui. Sem coordenadas, aparece só o botão “Como chegar”, pelo endereço.</p></div>'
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
  +'<p class="nota peq mut">Por enquanto só o nome e a descrição ficam guardados, e esta seção ainda não vai para a página publicada: o envio de arquivos será ligado junto com o armazenamento de arquivos do escritório.</p></div>'
}
function abaPriv(){
  const p=pendencias(),ar=S.status==='pronto';
  return '<div class="card"><h2 class="t">Política de Privacidade e Cookies</h2><p class="sub">Gerada com os dados do titular e do contato. É o escritório que responde como controlador.</p>'
  +'<label for="k_g">Guarda dos dados enviados pelos formulários</label><select id="k_g" data-k="priv.guarda" data-re="1"><option>6 meses</option><option>1 ano</option><option>5 anos</option></select>'
  +'<details><summary>Ver a política gerada</summary><div class="pol">'+esc(politica())+'</div></details></div>'
  +'<div class="card"><h2 class="t">Revisão antes de publicar</h2>'+CHK.map((t,i)=>'<label class="chk"><input type="checkbox" data-k="chk.'+i+'" data-re="1"> <span>'+esc(t)+'</span></label>').join('')
  +(p.length&&!ar?'<ul class="pend">'+p.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'')
  +'<div class="linha" style="margin-top:12px">'+(ar?'<button class="btn sec" id="stDes">Voltar para rascunho</button>':'<button class="btn" id="stPub"'+(p.length?' disabled':'')+'>Aprovar para publicação</button>')
  +'<span class="peq mut">'+(ar?'Aprovado em '+esc(S.aprov||'')+'.':p.length?'Resolva as pendências para aprovar.':'Tudo certo para aprovar.')+'</span></div>'
  +'</div>'+cardPub()+cardApagar()
}
function abaSol(){
  const l=S.sol.filter(x=>solFiltro==='todas'||x.nova),T={atend:'Pedido de atendimento',fale:'Fale conosco',dir:'Direitos do titular'};
  return '<div class="card"><h2 class="t">Solicitações recebidas</h2><div class="linha"><div class="seg" id="stSolF"><button data-f="todas" class="'+(solFiltro==='todas'?'on':'')+'">Todas ('+S.sol.length+')</button><button data-f="novas" class="'+(solFiltro==='novas'?'on':'')+'">Novas ('+S.sol.filter(x=>x.nova).length+')</button></div></div><p class="peq mut">Na página publicada, os formulários abrem o WhatsApp ou o e-mail do escritório com a mensagem pronta: os pedidos chegam por lá, não aqui. Esta aba guarda só os testes feitos na prévia (marcados como teste).</p><div id="stSols">'
  +(l.map(x=>'<div class="sol'+(x.nova?' nova':'')+'"><div class="topo2"><span class="tag">'+T[x.tipo]+'</span>'+(x.teste?'<span class="tag f2">teste</span>':'')+(x.nova?'<b class="peq" style="color:var(--ouro2)">Nova</b>':'<span class="peq mut">Respondida</span>')+'<span class="esp"></span><span class="peq mut">'+esc(x.data)+'</span></div><b>'+esc(x.nome)+'</b><span class="peq mut"> '+esc([x.mail,x.tel].filter(Boolean).join(' · '))+'</span>'+(x.mat?'<div class="peq">'+(x.tipo==='dir'?'Pedido: ':'Matéria: ')+esc(x.mat)+'</div>':'')+'<p>'+esc(x.msg)+'</p>'
    +(x.tipo==='dir'?'<p class="peq mut">Confirmação de existência ou acesso: resposta imediata em formato simplificado, ou declaração completa em até 15 dias (art. 19 da LGPD).</p>':'')
    +'<div class="linha"><button class="btn sec mini" data-t="'+x.id+'">'+(x.nova?'Marcar como respondida':'Marcar como nova')+'</button>'+(x.teste?'<button class="btn perigo mini" data-del="'+x.id+'">Apagar teste</button>':'')+'</div></div>').join('')||'<p class="mut">Nenhuma solicitação.</p>')
  +'</div></div>'
}
/* a logo sem fundo vai para o topo do sistema e a tela de entrada; na página pública (fundo branco) só entra se não sumir no branco */
const noSistema=u=>{try{const P=window.parent;if(P!==window&&P.LOGOX)P.LOGOX.aplica(u)}catch(e){}};
async function poeLogo(uri){const X=window.LOGOX,r=X?await X.semFundo(uri):{uri,tirou:false,motivo:''};S.logoT=r.uri;S.logo=X&&r.tirou&&X.some(await X.tons(r.uri),1)?uri:r.uri;noSistema(r.uri);toast(r.motivo||(r.tirou?'Fundo removido. A logo já está no topo e na tela de entrada.':'A logo já está no topo e na tela de entrada.'))}
function desenhaEd(){
  const box=$('#stEd');const f={id:abaId,cont:abaCont,docs:abaDocs,priv:abaPriv,sol:abaSol}[aba];box.innerHTML=f();liga(box);cabeca();desenhaContr();ligaCoord(box);
  const on=(s,fn)=>{const e=$(s,box);if(e)e.onclick=fn};
  if(aba==='id'){
    $('#stAreas',box).onclick=e=>{const b=e.target.closest('[data-m]');if(!b)return;const k=b.dataset.m,i=S.areas.indexOf(k);if(i<0)S.areas.push(k);else S.areas.splice(i,1);S.areas.sort((a,b)=>MAT.findIndex(m=>m[0]===a)-MAT.findIndex(m=>m[0]===b));marcaSujo();desenhaEd();atualiza()};
    $('#stCores',box).onclick=e=>{const b=e.target.closest('[data-c]');if(!b)return;S.cor=b.dataset.c;marcaSujo();desenhaEd();atualiza()};
    $('#stCor',box).oninput=e=>{S.cor=e.target.value;marcaSujo();$$('.sw',box).forEach(s=>{s.classList.remove('on');s.textContent=''});desenhaContr();atualiza()};
    const subir=(btn,inp,max,alvo,aviso)=>{on(btn,()=>$(inp,box).click());$(inp,box).onchange=async ev=>{const f=ev.target.files[0];ev.target.value='';if(!f)return;if(f.size>max*1048576){toast('Arquivo grande demais (máximo '+max+' MB).');return}
      try{const r=await reduz(f,alvo==='logo'?{w:600,png:true}:{w:1600,q:.78});if(aviso&&r.larg0<1200)toast('A foto tem '+r.larg0+' px de largura: pode ficar pixelada. O ideal é 1920×1080.');if(alvo==='logo')await poeLogo(r.uri);else set(alvo,r.uri);marcaSujo();desenhaEd();atualiza()}catch(e){toast(e.message||'Não consegui abrir essa imagem.')}}};
    subir('#stLogoB','#stLogoF',2,'logo');on('#stLogoR',()=>{S.logo=S.logoT=null;noSistema(null);marcaSujo();desenhaEd();atualiza()});
    subir('#stCapaB','#stCapaF',5,'capa',true);on('#stCapaR',()=>{S.capa=null;marcaSujo();desenhaEd();atualiza()});
  }
  if(aba==='cont'){const sf=(btn,inp)=>{on(btn,()=>$(inp,box).click());$(inp,box).onchange=ev=>{const f=ev.target.files[0];if(!f)return;if(f.size>5*1048576){toast('Foto grande demais (máximo 5 MB).');return}reduz(f,{w:500,q:.82}).then(r=>{S.tit.foto=r.uri;marcaSujo();desenhaEd();atualiza()}).catch(e=>toast(e.message||'Não consegui abrir essa imagem.'))}};sf('#stFotoB','#stFotoF');on('#stFotoR',()=>{S.tit.foto=null;marcaSujo();desenhaEd();atualiza()})}
  if(aba==='docs'){
    on('#stDadd',()=>{const n=$('#stDn',box).value.trim();if(!n){toast('Dê um nome ao documento.');return}const f=$('#stDf',box).files[0];S.docs.push({nome:n,desc:$('#stDd',box).value.trim(),arq:f?f.name:null});marcaSujo();desenhaEd();atualiza()});
    $('#stDocs',box).onclick=e=>{const b=e.target.closest('[data-rm]');if(b){S.docs.splice(+b.dataset.rm,1);marcaSujo();desenhaEd();atualiza()}}}
  if(aba==='priv'){on('#stPub',()=>{S.status='pronto';S.aprov=new Date().toLocaleDateString('pt-BR');marcaSujo();desenhaEd();atualiza();toast('Marcado como aprovado. Para colocar no ar, use “Publicar agora” logo abaixo.')});
    on('#stDes',()=>{S.status='fora';S.aprov='';marcaSujo();desenhaEd();atualiza()});ligaPub(box,on)}
  if(aba==='sol'){$('#stSolF',box).onclick=e=>{const b=e.target.closest('[data-f]');if(b){solFiltro=b.dataset.f;desenhaEd()}};
    $('#stSols',box).onclick=e=>{const d=e.target.closest('[data-del]');if(d){S.sol=S.sol.filter(s=>!(s.teste&&s.id===+d.dataset.del));marcaSujo();desenhaEd();return}const b=e.target.closest('[data-t]');if(!b)return;const x=S.sol.find(s=>s.id===+b.dataset.t);if(!x)return;x.nova=!x.nova;marcaSujo();desenhaEd()}}
}
function desenhaContr(){const el=$('#stContr');if(!el)return;const t=corTexto(S.cor),ok=t.r>=4.5,lk=corLink(S.cor),mudou=lk.toLowerCase()!==S.cor.toLowerCase();
  el.innerHTML='<span class="am" style="background:'+S.cor+';color:'+t.on+'">Botão</span><span>Texto '+(t.on==='#ffffff'?'claro':'escuro')+' escolhido automaticamente · contraste <b>'+t.r.toFixed(1).replace('.',',')+':1</b> '+(ok?'<span class="ok">✔ legível (mínimo 4,5:1)</span>':'<span class="erro">✖ abaixo de 4,5:1: escolha uma cor mais escura ou mais clara</span>')+'</span>'+(mudou?'<span class="mut">Em links e títulos sobre fundo branco, a página usa uma versão mais escura (<span style="color:'+lk+';font-weight:700">'+lk.toUpperCase()+'</span>) para continuar legível.</span>':'')}

/* ---------- prévia (página pública) ---------- */
const paragrafos=t=>String(t||'').split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean).map(x=>'<p>'+esc(x).replace(/\n/g,'<br>')+'</p>').join('');
const digitos=s=>String(s||'').replace(/\D/g,'');
function wa(){const d=digitos(S.ct.zap);return d?'https://wa.me/'+(d.startsWith('55')?d:'55'+d):''}
const imgOk=u=>typeof u==='string'&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+\/=]+$/.test(u)?u:'';
const canais=()=>({zap:wa(),mail:S.ct.email.trim()});
/* pub = null → prévia do editor; pub = {logo} → página publicada (sem faixa de prévia, política embutida, formulários por WhatsApp/e-mail) */
function renderSite(pub){
  const C=S.ct,T=S.tit,zap=wa(),ini=(T.nome||S.nome||'?').split(/\s+/).filter(Boolean).slice(0,2).map(p=>p[0]).join('').toUpperCase();
  const areas=S.areas.map(k=>({n:MAT.find(m=>m[0]===k)[1],d:S.desc[k]||''}));
  const ft={atend:'Pedido de atendimento',fale:'Fale conosco',dir:'Direitos do titular'};
  const I=(k,n,l,t,req,ml)=>'<label for="'+k+'_'+n+'">'+l+(req?'*':'')+'</label><input type="'+t+'" id="'+k+'_'+n+'" name="'+n+'"'+(req?' required':'')+' maxlength="'+ml+'">';
  const SEL=(k,l,o,req)=>'<label for="'+k+'_mat">'+l+(req?'*':'')+'</label><select id="'+k+'_mat" name="mat"'+(req?' required':'')+'><option value="">Escolha…</option>'+o.map(x=>'<option>'+esc(x)+'</option>').join('')+'</select>';
  const TA=(k,l)=>'<label for="'+k+'_msg">'+l+'*</label><textarea id="'+k+'_msg" name="msg" required maxlength="1000"></textarea>';
  const F={atend:I('atend','nome','Nome','text',1,80)+I('atend','tel','Telefone ou WhatsApp','tel',0,30)+I('atend','mail','E-mail','email',1,80)+SEL('atend','Assunto',areas.map(a=>a.n),0)+TA('atend','Mensagem'),
    fale:I('fale','nome','Nome','text',1,80)+I('fale','mail','E-mail','email',1,80)+TA('fale','Mensagem'),
    dir:I('dir','nome','Nome completo','text',1,80)+I('dir','mail','E-mail','email',1,80)+SEL('dir','O que você precisa?',['Confirmação de que há tratamento de dados','Acesso aos dados','Correção de dados','Eliminação de dados','Portabilidade','Informação sobre compartilhamento','Revogação do consentimento'],1)+TA('dir','Detalhes')};
  const ar=S.status==='pronto',cn=canais(),act=pub?'atend':ftab;
  const polA=pub?'<a href="#privacidade">':'<a href="#" data-pol="1">';
  const bt=(cn.zap&&cn.mail)?'<button class="sp-b" type="submit" data-via="zap">Enviar pelo WhatsApp</button> <button class="sp-b v" type="submit" data-via="mail">Enviar por e-mail</button>':(cn.zap?'<button class="sp-b" type="submit" data-via="zap">Enviar pelo WhatsApp</button>':'<button class="sp-b" type="submit" data-via="mail">Enviar por e-mail</button>');
  const logo=pub?pub.logo:logoSrc(),capa=imgOk(S.capa),foto=imgOk(T.foto);
  const secForm=(cn.zap||cn.mail)?'<section class="sp-s" id="sp-form"><h2>Solicitações</h2><div class="sp-abas" role="tablist">'+Object.keys(ft).map(k=>'<button role="tab" type="button" data-ft="'+k+'" class="'+(act===k?'on':'')+'" aria-selected="'+(act===k)+'">'+ft[k]+'</button>').join('')+'</div>'
    +Object.keys(ft).map(k=>'<form data-f="'+k+'"'+(act===k?'':' hidden')+'>'+F[k]+'<div class="aviso2">Não envie documentos nem informações sensíveis por aqui. Os detalhes do caso ficam para o atendimento.</div><p class="peqn">Ao enviar, o seu aparelho abre o '+(cn.zap&&cn.mail?'WhatsApp ou o e-mail':cn.zap?'WhatsApp':'programa de e-mail')+' com a mensagem pronta; ela só é enviada se você confirmar por lá. Nada é gravado neste site.</p><label class="cons"><input type="checkbox" name="ok" required> <span>Li e concordo com a '+polA+'Política de Privacidade e Cookies</a>.</span></label>'+bt+'</form>').join('')+'</section>'
    :'<section class="sp-s" id="sp-form"><h2>Solicitações</h2><p>Para pedir atendimento, use os dados de contato acima.</p></section>';
  return '<div class="sp" style="'+estilo()+'">'+(pub?'':'<div class="rib'+(ar?' ar':'')+'">'+(ar?'Prévia — aprovado ('+(S.pub.noAr?'publicado':'ainda não publicado')+')':'Prévia — rascunho ('+(S.pub.noAr?'publicado':'ainda não publicado')+')')+'</div>')
  +'<div class="sp-h"><img src="'+esc(logo)+'" alt=""><div class="t"><b>'+esc(S.nome)+'</b><small>'+esc(S.oab)+'</small></div><nav><a href="#sp-areas">Áreas</a><a href="#sp-sobre">Sobre</a><a href="#sp-contato">Contato</a></nav>'+(zap?'<a class="sp-b" target="_blank" rel="noopener" href="'+zap+'">WhatsApp</a>':'')+'</div>'
  +'<section class="sp-hero'+(capa?' capa':'')+'"'+(capa?' style="background-image:linear-gradient(rgba(0,0,0,.5),rgba(0,0,0,.5)),url('+capa+')"':'')+'><h1>'+esc(S.frase||S.nome)+'</h1><p>'+esc(S.areas.length?areas.map(a=>a.n).join(' · '):'')+'</p><div class="bs"><a class="sp-b" href="#sp-form" data-go="sp-form">Solicitar atendimento</a>'+(zap?'<a class="sp-b v" target="_blank" rel="noopener" href="'+zap+'">Falar pelo WhatsApp</a>':'')+'</div></section>'
  +(areas.length?'<section class="sp-s" id="sp-areas"><h2>Áreas de atuação</h2><div class="sp-areas">'+areas.map(a=>'<div><b>'+esc(a.n)+'</b><span>'+esc(a.d)+'</span></div>').join('')+'</div></section>':'')
  +(S.sobre.trim()?'<section class="sp-s" id="sp-sobre"><h2>Sobre o escritório</h2>'+paragrafos(S.sobre)+'</section>':'')
  +(T.nome?'<section class="sp-s"><h2>Titular</h2><div class="sp-tit"><div class="sp-foto">'+(foto?'<img src="'+foto+'" alt="">':esc(ini))+'</div><div><b>'+esc(T.nome)+'</b><div style="color:#666;margin-bottom:6px">'+esc(T.cargo)+'</div>'+paragrafos(T.msg)+'</div></div></section>':'')
  +(!pub&&S.docs.length?'<section class="sp-s"><h2>Documentos para baixar</h2><p class="peqn" style="color:#a15c00">Atenção: esta seção ainda não vai para a página publicada (o envio de arquivos não está ligado).</p>'+S.docs.map(d=>'<div class="sp-doc"><span>📄</span><div style="flex:1"><b>'+esc(d.nome)+'</b><div style="font-size:13px;color:#666">'+esc(d.desc||'')+'</div></div><span class="sp-b v" style="padding:5px 11px;font-size:13px;color:#999!important">Em breve</span></div>').join('')+'</section>':'')
  +'<section class="sp-s" id="sp-contato"><h2>Contato</h2><div class="sp-ct"><dl>'+(C.horario?'<dt>Horário</dt><dd>'+esc(C.horario)+'</dd>':'')+(endCompleto(C)?'<dt>Endereço</dt><dd>'+esc(endCompleto(C))+'</dd>':'')+(C.tel?'<dt>Telefone</dt><dd>'+esc(C.tel)+'</dd>':'')+(C.email?'<dt>E-mail</dt><dd>'+esc(C.email)+'</dd>':'')+(C.cnpj?'<dt>CNPJ</dt><dd>'+esc(C.cnpj)+'</dd>':'')+'</dl>'
    +mapaHtml(C)+'</div></section>'
  +secForm
  +(pub?'<section class="sp-s" id="privacidade"><h2>Política de Privacidade e Cookies</h2><div class="pol">'+esc(politica(true))+'</div></section>':'')
  +'<div class="sp-f">© '+new Date().getFullYear()+' '+esc(S.nome)+' · '+esc(S.oab)+' · '+(pub?'<a href="#privacidade">':'<a data-pol="1" href="#">')+'Política de Privacidade e Cookies</a></div></div>'
}
function desenhaPrev(){
  const w=$('#spW');if(!w)return;w.className='spw'+(veTela==='cel'?' cel':'');w.innerHTML=renderSite(null);
  w.onclick=e=>{const a=e.target.closest('a,button');if(!a)return;
    if(a.dataset.go){e.preventDefault();const t=$('#'+a.dataset.go,w);t&&t.scrollIntoView({behavior:'smooth',block:'start'})}
    else if(a.getAttribute('href')&&a.getAttribute('href').startsWith('#sp-')){e.preventDefault();const t=$(a.getAttribute('href'),w);t&&t.scrollIntoView({behavior:'smooth',block:'start'})}
    if(a.dataset.ft){ftab=a.dataset.ft;desenhaPrev()}
    if(a.dataset.mapa){e.preventDefault();abreMapaEm(a)}
    if(a.dataset.pol){e.preventDefault();abrePol()}};
  $$('form[data-f]',w).forEach(fm=>fm.onsubmit=e=>{e.preventDefault();const d=Object.fromEntries(new FormData(fm)),via=(e.submitter&&e.submitter.dataset.via)||'';
    S.sol.unshift({id:Date.now(),tipo:fm.dataset.f,nome:d.nome||'',tel:d.tel||'',mail:d.mail||'',mat:d.mat||'',msg:d.msg||'',data:hoje(),nova:true,teste:true});marcaSujo();cabeca();desenhaPrev();if(aba==='sol')desenhaEd();
    toast('Teste: na página publicada isto abriria '+(via==='mail'?'o seu programa de e-mail':'o WhatsApp')+' com a mensagem pronta. Aqui a solicitação só foi guardada na aba Solicitações, marcada como teste.')})
}
function abrePol(){const m=document.createElement('div');m.className='modal';m.innerHTML='<div class="m" role="dialog" aria-modal="true" aria-label="Política de Privacidade"><div class="pol" style="max-height:none">'+esc(politica())+'</div><div class="linha" style="margin-top:10px"><button class="btn" id="mPolX">Fechar</button></div></div>';document.body.appendChild(m);$('#mPolX',m).onclick=()=>m.remove();m.onclick=e=>{if(e.target===m)m.remove()};$('#mPolX',m).focus()}

/* ---------- publicação (API do GitHub) ---------- */
const GH='https://api.github.com';
let gTxt='',gErr=false,gBusy=false,gConf=false,hv=-1,hc='';
const agora=()=>new Date().toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'});
function hashPub(){if(hv===ver&&hc)return hc;const x=JSON.stringify([S.nome,S.oab,S.frase,S.areas,S.desc,S.cor,S.logo,S.capa,S.sobre,S.tit,S.ct,S.priv]);let h=5381;for(let i=0;i<x.length;i++)h=((h<<5)+h+x.charCodeAt(i))|0;hv=ver;hc=(h>>>0).toString(36)+'-'+x.length.toString(36);return hc}
const urlPadrao=(u,r)=>'https://'+u.toLowerCase()+'.github.io/'+(r.toLowerCase()===u.toLowerCase()+'.github.io'?'':r+'/');
const urlSegura=u=>/^https:\/\/[A-Za-z0-9.-]+(\/[A-Za-z0-9._~\-\/]*)?$/.test(u||'')?u:'';
function b64(t){const b=new TextEncoder().encode(t);let o='';for(let i=0;i<b.length;i+=0x8000)o+=String.fromCharCode.apply(null,b.subarray(i,i+0x8000));return btoa(o)}
async function gh(tok,m,p,body){let r;
  try{r=await fetch(GH+p,{method:m,headers:{Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28',Authorization:'Bearer '+tok,...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined,cache:'no-store'})}
  catch(e){throw new Error('Não consegui falar com o GitHub (sem internet, ou o acesso está bloqueado neste aparelho ou rede).')}
  let j=null;try{j=await r.json()}catch(e){}return{ok:r.ok,s:r.status,j}}
function erroGh(x,u,r){const m=x.j&&x.j.message?String(x.j.message):'';
  if(x.s===401)return'O GitHub recusou o token (inválido, apagado ou vencido). Crie outro token e cole de novo.';
  if(x.s===403)return/rate limit|abuse|secondary/i.test(m)?'O GitHub pediu para esperar um pouco (muitas tentativas). Tente de novo em alguns minutos.':'O token não tem permissão para isso neste repositório. Ao criar o token, escolha este repositório e marque Contents: Read and write (e Pages: Read and write).';
  if(x.s===404)return'Não achei o repositório '+u+'/'+r+', ou o token não tem acesso a ele. Confira usuário e nome do repositório e, no token, se este repositório foi selecionado.';
  if(x.s===409)return'O arquivo mudou no GitHub enquanto eu enviava. Tente publicar de novo.';
  if(x.s===422)return'O GitHub não aceitou o envio'+(m?': '+m:'.');
  return'O GitHub respondeu com erro '+x.s+(m?': '+m:'')+'.'}
async function testaGh(u,r,tok){
  const x=await gh(tok,'GET','/repos/'+u+'/'+r);if(!x.ok)return{ok:false,erro:erroGh(x,u,r)};
  const j=x.j||{};if(j.archived)return{ok:false,erro:'Esse repositório está arquivado (somente leitura). Use outro.'};
  if(j.permissions&&j.permissions.push===false)return{ok:false,erro:'Esse token só consegue ler o repositório. Crie outro com Contents: Read and write.'};
  let msg='Conexão ok com '+(j.full_name||u+'/'+r)+(j.private?' (repositório privado).':' (público).');
  if(j.private)msg+=' Atenção: o GitHub Pages gratuito só publica repositório público.';
  try{const pg=await gh(tok,'GET','/repos/'+u+'/'+r+'/pages');if(pg.ok)msg+=' O GitHub Pages já está ligado.';else if(pg.s===404)msg+=' O GitHub Pages será ligado na primeira publicação.'}catch(e){}
  return{ok:true,branch:j.default_branch||'main',msg}}
async function publicaGh(html){
  const P=S.pub,u=P.usuario,r=P.repo,tok=P.token,base='/repos/'+u+'/'+r;
  const rp=await gh(tok,'GET',base);if(!rp.ok)throw new Error(erroGh(rp,u,r));const br=(rp.j&&rp.j.default_branch)||P.branch||'main';
  let ok=false,ult=null;
  for(let t=0;t<2&&!ok;t++){
    const ex=await gh(tok,'GET',base+'/contents/index.html?ref='+encodeURIComponent(br));
    if(!ex.ok&&ex.s!==404)throw new Error(erroGh(ex,u,r));
    const sha=ex.ok&&ex.j&&ex.j.sha?ex.j.sha:undefined;
    const put=await gh(tok,'PUT',base+'/contents/index.html',{message:'Publicação do site pelo sistema ('+agora()+')',content:b64(html),branch:br,...(sha?{sha}:{})});
    if(put.ok)ok=true;else ult=put}
  if(!ok)throw new Error(erroGh(ult,u,r));
  let url='',aviso='';
  const pg=await gh(tok,'GET',base+'/pages');
  if(pg.ok&&pg.j&&pg.j.html_url)url=pg.j.html_url;
  else{const c=await gh(tok,'POST',base+'/pages',{source:{branch:br,path:'/'}});
    if(c.ok&&c.j&&c.j.html_url)url=c.j.html_url;
    else aviso='Arquivo enviado, mas não consegui ligar o GitHub Pages sozinho. No repositório, abra Settings → Pages → “Deploy from a branch”, escolha '+br+' e a pasta /(root) e clique em Save.'}
  url=urlSegura(url)||urlPadrao(u,r);if(!url.endsWith('/'))url+='/';
  return{url,branch:br,aviso}}
const URL_BASE='https://onrfacil.com.br/escritorio/',RESERV=['admin','administrador','api','app','assets','cdn','demo','escritorio','exemplo','index','login','logout','onrfacil','painel','privacidade','sistema','site','sites','suporte','teste','test','www','static','vencimento','idvisual'];
function slugMsg(v){if(typeof v!=='string'||!v)return 'Escolha o nome do link.';if(v.length<3||v.length>40)return 'O nome do link precisa ter de 3 a 40 caracteres.';
  if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v))return 'Use só letras minúsculas sem acento, números e hífen (sem hífen no começo, no fim ou dois seguidos).';
  if(RESERV.includes(v))return 'Esse nome é reservado pelo sistema. Escolha outro.';return ''}
const slugDoNome=n=>String(n||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,40).replace(/-+$/,'');
const slugDigitado=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9-]+/g,'-').replace(/-{2,}/g,'-').replace(/^-+/,'').slice(0,40);
const SY=(()=>{try{if(window.parent!==window&&window.parent.SYNC)return window.parent.SYNC}catch(e){}return window.SYNC})();
const DEMO_OCUPADOS=['andre-locatelli','exemplo-adv','escritorio-demo'];
/* fala com a função "publicar-site" do Supabase (o token do GitHub fica lá, nunca aqui). Na demonstração só simula. */
async function chamaSite(c){
  if(CF&&CF.demo){await new Promise(r=>setTimeout(r,450));const m=slugMsg(c.slug||''),oc=DEMO_OCUPADOS.includes(c.slug);
    if(c.acao==='verificar')return m?{ok:true,valido:false,livre:false,motivo:m}:{ok:true,valido:true,livre:!oc,url:URL_BASE+c.slug+'/'};
    if(c.acao==='publicar'){if(m)throw new Error(m);if(oc)throw new Error('Esse nome de link já está em uso por outro escritório. Escolha outro.');return{ok:true,url:URL_BASE+c.slug+'/',slug:c.slug}}
    return{ok:true,removido:true}}
  if(!SY||!SY.chamarFuncao)throw new Error('Atualize a página (Ctrl+F5) para usar esta função.');
  return SY.chamarFuncao('publicar-site',c,'publicar o site')}
async function publicaSite(html){
  if(S.pub.modo==='gh')return publicaGh(html);
  const slug=S.pub.slug||'',m=slugMsg(slug);if(m)throw new Error(m);
  if(new Blob([html]).size>4*1048576)throw new Error('A página ficou grande demais (limite de 4 MB). Use imagens menores (logo, capa e foto).');
  const r=await chamaSite({acao:'publicar',slug,html,titulo:S.nome+(S.oab?' · '+S.oab:''),descricao:S.frase||S.nome}),url=urlSegura(r&&r.url);
  if(!url)throw new Error('O servidor devolveu um endereço inesperado. Tente de novo.');
  return{url,branch:'',aviso:'',slug}}
async function tiraSite(){
  if(S.pub.modo==='gh')return tiraGh();
  const slug=S.pub.slugNoAr||S.pub.slug;if(slugMsg(slug))return;await chamaSite({acao:'tirar',slug})}
async function tiraGh(){
  const P=S.pub,u=P.usuario,r=P.repo,tok=P.token,base='/repos/'+u+'/'+r;
  const rp=await gh(tok,'GET',base);if(!rp.ok)throw new Error(erroGh(rp,u,r));const br=(rp.j&&rp.j.default_branch)||P.branch||'main';
  const ex=await gh(tok,'GET',base+'/contents/index.html?ref='+encodeURIComponent(br));
  if(ex.s===404)return;if(!ex.ok)throw new Error(erroGh(ex,u,r));
  const d=await gh(tok,'DELETE',base+'/contents/index.html',{message:'Site tirado do ar pelo sistema ('+agora()+')',sha:ex.j.sha,branch:br});
  if(!d.ok)throw new Error(erroGh(d,u,r))}
const urlParaUri=async u=>{const r=await fetch(u);if(!r.ok)throw new Error('Não consegui ler a logo do sistema.');const b=await r.blob();return await new Promise((ok,er)=>{const f=new FileReader();f.onload=()=>ok(f.result);f.onerror=()=>er(new Error('Não consegui ler a logo do sistema.'));f.readAsDataURL(b)})};
function scriptPublico(){
  const cn=canais(),cfg=JSON.stringify({zap:cn.zap,mail:cn.mail}).replace(/</g,'\\u003c');
  return '<script>(function(){function go(u,b){var a=document.createElement("a");a.href=u;if(b){a.target="_blank";a.rel="noopener"}document.body.appendChild(a);a.click();a.remove()}var C='+cfg+',N={atend:"Pedido de atendimento",fale:"Fale conosco",dir:"Direitos do titular (LGPD)"},tabs=document.querySelectorAll("[data-ft]"),fs=document.querySelectorAll("form[data-f]");'
  +abreMapaEm.toString()+';document.querySelectorAll("[data-mapa]").forEach(function(b){b.addEventListener("click",function(){abreMapaEm(b)})});var dr=document.querySelector("[data-dir]");if(dr&&/iPhone|iPad|iPod/.test(navigator.userAgent)&&dr.dataset.apple)dr.href=dr.dataset.apple;'
  +'tabs.forEach(function(b){b.addEventListener("click",function(){tabs.forEach(function(x){var on=x===b;x.classList.toggle("on",on);x.setAttribute("aria-selected",on)});fs.forEach(function(f){f.hidden=f.dataset.f!==b.dataset.ft})})});'
  +'fs.forEach(function(f){f.addEventListener("submit",function(e){e.preventDefault();var via=(e.submitter&&e.submitter.dataset.via)||(C.zap?"zap":"mail"),d=new FormData(f),k=f.dataset.f,z=via==="zap"?"*":"",L=[z+N[k]+z+" (enviado pelo site)"];'
  +'[["nome","Nome"],["tel","Telefone"],["mail","E-mail"],["mat",k==="dir"?"Pedido":"Assunto"],["msg","Mensagem"]].forEach(function(p){var v=(d.get(p[0])||"").trim();if(v)L.push(p[1]+": "+v)});var t=L.join("\\n");'
  +'if(via==="zap")go(C.zap+"?text="+encodeURIComponent(t),1);else go("mailto:"+C.mail+"?subject="+encodeURIComponent(N[k]+" — "+(d.get("nome")||"").trim())+"&body="+encodeURIComponent(t),0)})})})();<\/script>'}
async function paginaPublica(){
  const pend=pendencias();if(pend.length)throw new Error('Ainda há pendências na revisão: '+pend[0]);
  const l=document.querySelector('link[href*="site/pagina.css"]'),rc=await fetch(l?l.href:'site/pagina.css',{cache:'no-cache'});if(!rc.ok)throw new Error('Não consegui ler o estilo da página.');
  const css=(await rc.text()).replace(/<\/style/gi,'<\\/style');
  const logo=imgOk(S.logo)||await urlParaUri(LOGO_SIS);
  const corpo=renderSite({logo}),tit=S.nome+(S.oab?' · '+S.oab:''),desc=S.frase||S.nome;
  return '<!doctype html>\n<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(tit)+'</title><meta name="description" content="'+esc(desc)+'"><meta property="og:title" content="'+esc(tit)+'"><meta property="og:description" content="'+esc(desc)+'"><meta property="og:type" content="website"><meta name="robots" content="index,follow"><style>body{margin:0;background:#fff}'+css+'</style></head><body><div class="spw">'+corpo+'</div>'+scriptPublico()+'</body></html>\n'}
let apErros=0,apBloq=0;
function cardApagar(){return '<div class="card"><h2 class="t">Apagar o site</h2><p class="sub">Remove o rascunho, as imagens, as solicitações de teste e os dados de publicação (inclusive o token do GitHub, se houver) deste cofre. Se o site estiver no ar, ele é tirado do ar antes. Pede a senha mestra para continuar.</p><div class="linha"><button class="btn perigo" id="stApagar">Apagar o site…</button></div></div>'}
function abreApagar(){
  const P=S.pub,no=!!(P.noAr&&(P.modo==='gh'?P.token:true)),m=document.createElement('div');m.className='modal';let busy=false;
  m.innerHTML='<div class="m" role="dialog" aria-modal="true" aria-labelledby="apT"><h2 class="t" id="apT">Apagar o site</h2>'
   +'<p>Isto apaga, <b>deste cofre e dos aparelhos sincronizados</b>: textos, imagens, solicitações de teste e os dados de publicação (inclusive o token do GitHub, se houver).'+(no?' Antes, o site será <b>tirado do ar</b>'+(P.modo==='gh'?' (o arquivo é apagado do repositório).':' (a página é apagada e o nome do link fica livre).'):'')+'</p>'
   +'<p class="peq mut">'+(P.modo==='gh'?'O GitHub continua guardando as versões antigas da página no histórico do repositório. Para apagar isso também, exclua o repositório no GitHub (Settings → Danger Zone). ':'O histórico de versões do GitHub do sistema pode manter cópias antigas da página; peça ao suporte se precisar apagá-las. ')+'Backups que você já exportou não são alterados.</p>'
   +(no?'<label class="chk"><input type="checkbox" id="apSo"> <span>Apagar só o rascunho, sem mexer no GitHub (o site continua no ar até eu tirar de lá)</span></label>':'')
   +'<label for="apPw">Para continuar, digite a senha mestra</label><input type="password" id="apPw" autocomplete="off" maxlength="200">'
   +(CF&&CF.demo?'<p class="peq mut">Na demonstração, a senha mestra é “demonstracao”.</p>':'')
   +'<p class="gmsg erro" id="apMsg" role="alert"></p>'
   +'<div class="linha" style="margin-top:10px"><button class="btn sec" id="apNo" type="button">Cancelar</button><button class="btn perigo" id="apOk" type="button">Apagar tudo</button></div></div>';
  document.body.appendChild(m);const fecha=()=>m.remove(),msg=$('#apMsg',m),btns=()=>$$('button,input',m);
  $('#apNo',m).onclick=fecha;m.onclick=e=>{if(e.target===m&&!busy)fecha()};
  m.addEventListener('keydown',e=>{if(e.key==='Escape'&&!busy)fecha();if(e.key==='Enter'&&e.target.id==='apPw')$('#apOk',m).click()});
  $('#apOk',m).onclick=async()=>{if(busy)return;const pw=$('#apPw',m).value;
    if(Date.now()<apBloq){msg.textContent='Muitas tentativas erradas. Espere alguns segundos.';return}
    if(!pw){msg.textContent='Digite a senha mestra.';$('#apPw',m).focus();return}
    busy=true;msg.className='gmsg';msg.textContent='Conferindo a senha…';btns().forEach(b=>b.disabled=true);
    try{
      if(!CF||!CF.confirmarSenha||!CF.apagarSite)throw new Error('Atualize a página (Ctrl+F5) para usar esta função.');
      try{await CF.confirmarSenha(pw)}catch(e){apErros++;if(apErros>=5){apBloq=Date.now()+30000;apErros=0}throw e}
      apErros=0;const so=$('#apSo',m);
      if(no&&!(so&&so.checked)){msg.textContent='Tirando o site do ar…';try{await tiraSite()}catch(e){throw new Error('Não apaguei nada. Não consegui tirar o site do ar: '+(e.message||e)+' Resolva isso ou marque “Apagar só o rascunho”.')}}
      msg.textContent='Apagando do cofre…';clearTimeout(tmr);try{await emVoo}catch(e){}
      await CF.apagarSite();noSistema(null);
      S=padrao();salvoEm=null;sujo=false;ver++;hv=-1;aba='id';gTxt='';gErr=false;gConf=false;solFiltro='todas';ftab='atend';
      m.remove();desenhaEd();desenhaPrev();cabeca();toast('Site apagado: rascunho, imagens, testes e dados do GitHub foram removidos do cofre.')}
    catch(e){msg.className='gmsg erro';msg.textContent=e&&e.message||String(e)}
    finally{busy=false;if(m.isConnected){btns().forEach(b=>b.disabled=false);$('#apPw',m).select()}}};
  $('#apPw',m).focus()}
function gMsg(t,er){gTxt=t||'';gErr=!!er;const e=$('#gMsg');if(e){e.textContent=gTxt;e.className='gmsg'+(gErr?' erro':'')}}
let gSlugEst='';
function slugTexto(){const v=S.pub.slug||'';if(!v)return 'Escolha um nome curto: 3 a 40 letras minúsculas, números e hífen. Trocar depois quebra o link que você já divulgou.';const m=slugMsg(v);return m||(gSlugEst||'Seu site ficará em '+URL_BASE+v+'/')}
function slugBloco(){
  const P=S.pub,dif=P.noAr&&P.slugNoAr&&P.slug!==P.slugNoAr,m=slugMsg(P.slug||'');
  return '<label for="gSlug">Nome do link do seu site</label>'
   +'<div class="slugrow"><span class="peq mut">onrfacil.com.br/escritorio/</span><input type="text" id="gSlug" maxlength="40" autocomplete="off" spellcheck="false" value="'+esc(P.slug||'')+'" placeholder="ex.: '+esc(slugDoNome(S.nome)||'meu-escritorio')+'"></div>'
   +'<div class="linha" style="margin-top:6px"><button class="btn sec" id="gGera" type="button">Gerar pelo nome</button><button class="btn sec" id="gVer" type="button" '+(m||gBusy?'disabled':'')+'>Ver se está livre</button></div>'
   +'<p class="peq'+(P.slug&&m?' gmsg erro':' mut')+'" id="gSlugMsg" role="status" aria-live="polite" style="margin:6px 0 0">'+esc(slugTexto())+'</p>'
   +'<p class="gmsg erro" id="gSlugAv" role="status" '+(dif?'':'hidden ')+'style="margin:6px 0 0">Você está trocando o nome do link. Ao publicar, o link antigo ('+esc(URL_BASE+(P.slugNoAr||'')+'/')+') sai do ar e quem o recebeu não vai mais achar o site.</p>'
   +'<p class="peq mut" style="margin:6px 0 0">Para publicar é preciso estar conectado à nuvem (☁). Cada conta tem um link só.</p>'}
function cardPub(){
  const P=S.pub,gh=P.modo==='gh',ar=S.status==='pronto',cfg=gh?!!(P.usuario&&P.repo&&P.token):!slugMsg(P.slug||''),no=P.noAr,mud=no&&hashPub()!==P.h,url=urlSegura(P.url);
  let h='<div class="card"><h2 class="t">Publicar na internet</h2><p class="sub">'+(gh?'A página é gerada a partir deste rascunho e enviada para um repositório do escritório no GitHub, que a coloca no ar de graça.':'A página é gerada a partir deste rascunho e publicada no endereço do sistema, <b>onrfacil.com.br/escritorio/seu-nome</b>.')+' Os formulários da página abrem o WhatsApp ou o e-mail do escritório com a mensagem pronta; nada fica gravado no site.</p>'
  +'<fieldset class="modos"'+(P.noAr?' disabled':'')+'><legend class="peq mut">Onde publicar'+(P.noAr?' (tire o site do ar para trocar)':'')+'</legend>'
  +'<label class="chk"><input type="radio" name="gModo" value="sis" '+(gh?'':'checked')+'> <span><b>No link do sistema</b> (recomendado): você escolhe o nome e o sistema publica.</span></label>'
  +'<label class="chk"><input type="radio" name="gModo" value="gh" '+(gh?'checked':'')+'> <span>No meu próprio GitHub (avançado): precisa de repositório e token seus.</span></label></fieldset>'
  +(gh?(''
  +'<label for="gUser">Usuário (ou organização) do GitHub</label><input type="text" id="gUser" maxlength="60" autocomplete="off" value="'+esc(P.usuario)+'" placeholder="ex.: meu-usuario">'
  +'<label for="gRepo">Nome do repositório</label><input type="text" id="gRepo" maxlength="100" autocomplete="off" value="'+esc(P.repo)+'" placeholder="ex.: escritorio">'
  +'<label for="gTok">Token de acesso</label><input type="password" id="gTok" maxlength="255" autocomplete="new-password" placeholder="'+(P.token?'••••••••  salvo no cofre (cole outro para trocar)':'github_pat_…')+'">'
  +'<div class="linha" style="margin-top:10px"><button class="btn sec" id="gSalva" '+(gBusy?'disabled':'')+'>Salvar e testar conexão</button>'+(P.token?'<button class="btn sec" id="gLimpa">Esquecer o token</button>':'')+'</div>'
  +'<p class="peq mut" style="margin:6px 0 0">O token fica só no cofre criptografado deste sistema (e nos backups dele, também criptografados). Use um token que alcance apenas este repositório.</p>'
  +'<details><summary>Como criar o repositório e o token (só na primeira vez)</summary><ol class="peq">'
  +'<li>Entre em <a href="https://github.com/new" target="_blank" rel="noopener">github.com/new</a>. Dê um nome (ex.: <b>escritorio</b>), marque <b>Public</b> e <b>Add a README file</b>, e clique em Create repository.</li>'
  +'<li>Abra <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">github.com/settings/personal-access-tokens/new</a>. Dê um nome ao token e escolha a validade (ex.: 1 ano). Em <b>Repository access</b> marque <b>Only select repositories</b> e escolha o repositório criado.</li>'
  +'<li>Em <b>Permissions → Repository permissions</b>, ajuste <b>Contents</b> e <b>Pages</b> para <b>Read and write</b>. Clique em Generate token e copie o código (começa com <b>github_pat_</b>).</li>'
  +'<li>Cole o token acima, preencha usuário e repositório e clique em <b>Salvar e testar conexão</b>.</li></ol></details>'
  ):slugBloco())
  +'<hr style="border:0;border-top:1px solid var(--bd);margin:14px 0">';
  if(no)h+='<div class="okbox"><b>No ar</b> desde '+esc(P.quando)+(mud?' — <b>há alterações ainda não publicadas</b>':'')+'<br>Endereço: '+(url?'<a href="'+esc(url)+'" target="_blank" rel="noopener" id="gLink">'+esc(url)+'</a>':'')+'<br><span class="peq mut">'+(CF&&CF.demo&&!gh?'Demonstração: nada foi publicado de verdade.':'O GitHub pode levar 1 a 2 minutos para mostrar a versão nova.')+'</span></div>'
    +(url?'<div class="linha"><button class="btn sec" id="gCopia">Copiar link</button><a class="btn sec" href="'+esc(url)+'" target="_blank" rel="noopener">Abrir o site</a></div>':'');
  h+='<div class="linha" style="margin-top:10px"><button class="btn" id="gPub" '+(!cfg||!ar||gBusy?'disabled':'')+'>'+(no?'Publicar alterações':'Publicar agora')+'</button>'+(no?'<button class="btn perigo" id="gDes" '+(gBusy?'disabled':'')+'>'+(gConf?'Confirmar: tirar do ar':'Tirar do ar')+'</button>':'')+'</div>'
  +'<p class="peq mut" style="margin:6px 0 0">'+(!ar?'Aprove a revisão acima para liberar a publicação.':!cfg?(gh?'Sem os dados do GitHub salvos acima, nada vai ao ar.':'Escolha o nome do link acima para poder publicar.'):'Ao publicar, a página fica aberta a qualquer pessoa com o link.')+'</p>'
  +'<p class="gmsg'+(gErr?' erro':'')+'" id="gMsg" role="status" aria-live="polite">'+esc(gTxt)+'</p>'
  +'<div class="linha" style="margin-top:12px"><button class="btn sec" id="gBaixa" type="button" '+(gBusy?'disabled':'')+'>Baixar a página pronta (index.html)</button><span class="peq mut">Um arquivo único, para colocar em qualquer hospedagem (ou me enviar para publicar no seu domínio).</span></div>'
  +'</div>';
  return h}
function ligaPub(box,on){
  on('#stApagar',abreApagar);
  $$('input[name=gModo]',box).forEach(r=>r.onchange=()=>{if(S.pub.noAr)return;S.pub.modo=r.value==='gh'?'gh':'sis';marcaSujo();salvar(false);gMsg('');desenhaEd();atualiza()});
  const sl=$('#gSlug',box);
  const atSlug=()=>{const m=slugMsg(S.pub.slug||''),e=$('#gSlugMsg',box),b=$('#gPub',box),v=$('#gVer',box),av=$('#gSlugAv',box);
    if(e){e.textContent=slugTexto();e.className='peq'+(S.pub.slug&&m?' gmsg erro':' mut')}
    if(b)b.disabled=!!(m||S.status!=='pronto'||gBusy);if(v)v.disabled=!!(m||gBusy);
    if(av)av.hidden=!(S.pub.noAr&&S.pub.slugNoAr&&S.pub.slug!==S.pub.slugNoAr)};
  if(sl){sl.oninput=()=>{const v=slugDigitado(sl.value);if(v!==sl.value){const p=sl.selectionStart;sl.value=v;try{sl.setSelectionRange(Math.min(p,v.length),Math.min(p,v.length))}catch(e){}}
      S.pub.slug=v;gSlugEst='';marcaSujo();atSlug()};
    sl.onblur=()=>{if(S.pub.slug&&/-$/.test(S.pub.slug)){S.pub.slug=S.pub.slug.replace(/-+$/,'');sl.value=S.pub.slug;atSlug()}}}
  on('#gGera',()=>{const v=slugDoNome(S.nome);if(!v){gMsg('Preencha o nome do escritório na aba Identidade para gerar o link.',1);return}
    S.pub.slug=v;gSlugEst='';if(sl)sl.value=v;marcaSujo();gMsg('');atSlug()});
  on('#gVer',async()=>{if(gBusy)return;const v=S.pub.slug||'';if(slugMsg(v))return;
    gBusy=true;atSlug();const e=$('#gSlugMsg',box);if(e){e.className='peq mut';e.textContent='Conferindo…'}
    try{const r=await chamaSite({acao:'verificar',slug:v});
      if(S.pub.slug!==v)return;
      gSlugEst=!r.valido?(r.motivo||'Nome inválido.'):r.seu?'Esse nome já é do seu escritório.':r.livre?'Livre! Seu site ficará em '+URL_BASE+v+'/':'Esse nome já está em uso por outro escritório. Escolha outro.';
      const e2=$('#gSlugMsg',box);if(e2){e2.textContent=gSlugEst;e2.className='peq'+(r.valido&&r.livre?' mut':' gmsg erro')}}
    catch(er){gSlugEst='';const e2=$('#gSlugMsg',box);if(e2){e2.textContent=er.message||String(er);e2.className='peq gmsg erro'}}
    finally{gBusy=false;const b=$('#gVer',box);if(b)b.disabled=!!slugMsg(S.pub.slug||'');const pb=$('#gPub',box);if(pb)pb.disabled=!!(slugMsg(S.pub.slug||'')||S.status!=='pronto')}});
  on('#gBaixa',async()=>{if(gBusy)return;gMsg('Gerando a página…');
    try{const html=await paginaPublica(),kb=Math.max(1,Math.round(html.length/1024)),a=document.createElement('a');a.href=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));a.download='index.html';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
      gMsg('Página baixada: index.html ('+kb+' KB). É um arquivo único e funciona em qualquer hospedagem.')}
    catch(e){gMsg(e.message||String(e),1)}});
  on('#gSalva',async()=>{
    const u=$('#gUser',box).value.trim().replace(/^https?:\/\/github\.com\//i,'').replace(/\/.*$/,''),r=$('#gRepo',box).value.trim().replace(/^https?:\/\/github\.com\/[^/]+\//i,'').replace(/\.git$/,'').replace(/^.*\//,''),t=$('#gTok',box).value.trim();
    if(!/^[A-Za-z0-9-]{1,39}$/.test(u)){gMsg('Usuário do GitHub inválido (só letras, números e hífen).',1);return}
    if(!/^[A-Za-z0-9._-]{1,100}$/.test(r)){gMsg('Nome do repositório inválido (só letras, números, ponto, hífen e sublinhado).',1);return}
    const tok=t||S.pub.token;if(!tok){gMsg('Cole o token de acesso.',1);return}
    if(t&&!/^(github_pat_|ghp_)[A-Za-z0-9_]{20,}$/.test(t)){gMsg('Isso não parece um token do GitHub (ele começa com github_pat_).',1);return}
    gBusy=true;$('#gSalva',box).disabled=true;gMsg('Testando a conexão…');
    try{const x=await testaGh(u,r,tok);if(!x.ok){gMsg(x.erro,1);return}
      if(S.pub.usuario.toLowerCase()!==u.toLowerCase()||S.pub.repo.toLowerCase()!==r.toLowerCase()){S.pub.noAr=false;S.pub.url='';S.pub.quando='';S.pub.h=''}
      S.pub.usuario=u;S.pub.repo=r;S.pub.token=tok;S.pub.branch=x.branch;marcaSujo();salvar(false);gMsg(x.msg+' Dados salvos no cofre.')}
    catch(e){gMsg(e.message||String(e),1)}finally{gBusy=false;desenhaEd();atualiza()}});
  on('#gLimpa',()=>{S.pub.token='';S.pub.noAr=false;S.pub.url='';S.pub.quando='';S.pub.h='';marcaSujo();salvar(false);gMsg('Token apagado do cofre. O que já foi publicado continua no ar no GitHub até você tirar do ar.');desenhaEd();atualiza()});
  on('#gPub',async()=>{if(gBusy)return;gBusy=true;$('#gPub',box).disabled=true;gMsg('Gerando a página…');const h0=hashPub();
    try{const html=await paginaPublica();gMsg(S.pub.modo==='gh'?'Enviando para o GitHub…':'Publicando…');const r=await publicaSite(html);
      S.pub.noAr=true;S.pub.url=r.url;S.pub.quando=agora();S.pub.h=h0;if(S.pub.modo==='gh')S.pub.branch=r.branch;else S.pub.slugNoAr=r.slug;marcaSujo();salvar(false);
      gMsg(r.aviso||(CF&&CF.demo&&S.pub.modo!=='gh'?'DEMONSTRAÇÃO: nada foi publicado de verdade. Na versão real o site ficaria em '+r.url:'Publicado em '+r.url+' — o GitHub pode levar 1 a 2 minutos para mostrar o site.'));toast(CF&&CF.demo&&S.pub.modo!=='gh'?'Demonstração: nada foi publicado de verdade.':'Publicado. Pode levar 1 a 2 minutos para aparecer.')}
    catch(e){gMsg(e.message||String(e),1)}finally{gBusy=false;desenhaEd();cabeca();atualiza()}});
  on('#gDes',async()=>{if(gBusy)return;if(!gConf){gConf=true;clearTimeout(ligaPub.t);ligaPub.t=setTimeout(()=>{gConf=false;if(aba==='priv')desenhaEd()},6000);desenhaEd();return}
    gConf=false;gBusy=true;gMsg('Tirando do ar…');
    try{await tiraSite();S.pub.noAr=false;S.pub.url='';S.pub.quando='';S.pub.h='';S.pub.slugNoAr='';marcaSujo();salvar(false);gMsg(S.pub.modo==='gh'?'Site tirado do ar (o arquivo foi apagado do repositório). Para publicar de novo, use “Publicar agora”.':'Site tirado do ar (a página foi apagada e o nome do link ficou livre). Para publicar de novo, use “Publicar agora”.')}
    catch(e){gMsg(e.message||String(e),1)}finally{gBusy=false;desenhaEd();cabeca();atualiza()}});
  on('#gCopia',async()=>{const u=urlSegura(S.pub.url);try{await navigator.clipboard.writeText(u);toast('Link copiado.')}catch(e){const l=$('#gLink',box);if(l){const g=getSelection(),rg=document.createRange();rg.selectNodeContents(l);g.removeAllRanges();g.addRange(rg)}toast('Não consegui copiar sozinho: o link ficou selecionado, use Ctrl+C.')}})
}

/* ---------- início ---------- */
$('#stAbas').onclick=e=>{const b=e.target.closest('[data-a]');if(b){aba=b.dataset.a;desenhaEd()}};
$('#stVe').onclick=e=>{const b=e.target.closest('[data-v]');if(b){veTela=b.dataset.v;cabeca();desenhaPrev()}};
$('#stPrev').onclick=()=>{prevOn=!prevOn;cabeca()};
$('#stSalvar').onclick=()=>salvar(true);
/* ---------- cofre: carregar e salvar ---------- */
const CF=(()=>{try{if(window.parent!==window&&window.parent.COFRE)return window.parent.COFRE}catch(e){}return window.COFRE})();
const mescla=(p,j)=>{const o={...p,...j,tit:{...p.tit,...(j.tit||{})},ct:{...p.ct,...(j.ct||{})},priv:{...p.priv,...(j.priv||{})},desc:{...p.desc,...(j.desc||{})},pub:{...p.pub,...(j.pub||{})}};
  if(j.ct&&j.ct.log===undefined&&j.ct.end){Object.assign(o.ct,{log:String(j.ct.end),num:'',comp:'',bai:'',cid:'',uf:'',cep:''})}
  delete o.ct.end;
  if(j.pub&&j.pub.modo===undefined&&(j.pub.token||j.pub.noAr))o.pub.modo='gh';
  o.chk=[0,1,2,3].map(i=>!!(j.chk&&j.chk[i]));o.areas=Array.isArray(j.areas)?j.areas.filter(k=>MAT.some(m=>m[0]===k)):p.areas;o.docs=Array.isArray(j.docs)?j.docs:p.docs;o.sol=Array.isArray(j.sol)?j.sol:p.sol;
  if(o.status!=='pronto')o.status='fora';return o};
function agendaSalvar(){clearTimeout(tmr);if(!pronto)return;tmr=setTimeout(()=>salvar(false),1200)}
let emVoo=Promise.resolve();
function salvar(manual){clearTimeout(tmr);if(!pronto)return Promise.resolve();emVoo=salvarX(manual);return emVoo}
async function salvarX(manual){const v=ver;
  try{const x=JSON.parse(JSON.stringify(S));const tam=JSON.stringify(x).length;const n=new Date();const hora=n.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});
    await CF.salvarSite({S:x,em:hora});salvoEm=hora;if(v===ver)sujo=false;cabeca();
    if(tam>1.5e6)toast('Atenção: as imagens deixam o rascunho com '+(tam/1048576).toFixed(1).replace('.',',')+' MB. Use imagens menores para não pesar na sincronização.');else if(manual)toast('Salvo no cofre.')}
  catch(e){toast('Não consegui salvar no cofre: '+(e&&e.message||e))}}
window.addEventListener('pagehide',()=>{if(sujo)salvar(false)});document.addEventListener('visibilitychange',()=>{if(document.hidden&&sujo)salvar(false)});
function bloqueia(msg){$('#stGrid').hidden=true;$('.sthead').hidden=true;$('#stSub').hidden=true;$('#stBloq').hidden=false;if(msg)$('#stBloq p').textContent=msg}
async function inicia(){
  let ab=false;try{ab=!!(CF&&CF.aberto&&CF.aberto())||!!(CF&&await CF.retomar())}catch(e){}
  if(!ab){bloqueia();return}
  try{const r=await CF.site();if(r&&r.S){S=mescla(padrao(),r.S);salvoEm=r.em||null;hv=-1}}catch(e){toast('Não consegui ler o rascunho salvo: '+(e&&e.message||e))}
  pronto=true;sujo=false;desenhaEd();desenhaPrev()}
/* redimensiona a imagem antes de guardar (o rascunho vai criptografado para o cofre e para a nuvem) */
function reduz(file,o){return new Promise((ok,er)=>{const url=URL.createObjectURL(file),im=new Image();im.onerror=()=>{URL.revokeObjectURL(url);er(new Error('Não consegui abrir essa imagem.'))};
  im.onload=()=>{URL.revokeObjectURL(url);const w0=im.naturalWidth,h0=im.naturalHeight,k=Math.min(1,o.w/w0),w=Math.max(1,Math.round(w0*k)),h=Math.max(1,Math.round(h0*k)),c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');
    if(!o.png){g.fillStyle='#fff';g.fillRect(0,0,w,h)}g.drawImage(im,0,0,w,h);try{ok({uri:o.png?c.toDataURL('image/png'):c.toDataURL('image/jpeg',o.q||.8),larg0:w0})}catch(e){er(new Error('Não consegui processar essa imagem.'))}};im.src=url})}
inicia();
window.__SITE={get S(){return S},paginaPublica,hashPub,renderSite,parseCoord,endCompleto,mescla,padrao,mapaHtml,desenhaEd,desenhaPrev,corTexto,corLink,cr,pendencias,politica,salvar,get pronto(){return pronto}};
})();
