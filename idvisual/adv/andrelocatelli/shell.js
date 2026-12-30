/* Casca do sistema: entrada (ENTRAR / lembrar neste dispositivo), menu do topo, painel, ⚙ e ☁ */
(function(){
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('on'),2600)};
let novo=false,salvo=false,noApp=false;

/* ---------- entrada ---------- */
function modo(){
  const b=$('#lgBox');b.classList.toggle('novo',novo);b.classList.toggle('salvo',salvo&&!novo);
  $('#entrar').textContent=novo?'CRIAR SENHA MESTRA':'ENTRAR';
  $('#lgLnk').hidden=!novo;$('#lgAviso').hidden=!novo;$('#erroTrava').textContent='';
  $('#lem').checked=novo?false:salvo?true:$('#lem').checked;
}
function mostraLogin(descanso){
  noApp=false;$('#shell').hidden=true;$('#login').hidden=false;$('#pw').value='';$('#pw2').value='';
  try{sessionStorage.removeItem('loc.entrou')}catch(e){}
  if(descanso&&COFRE.aberto()){salvo=true;novo=false}
  modo();if(!salvo)setTimeout(()=>$('#pw').focus(),50)
}
async function abreApp(){
  $('#login').hidden=true;$('#shell').hidden=false;noApp=true;
  try{sessionStorage.setItem('loc.entrou','1')}catch(e){}
  if(!abreApp.ok){abreApp.ok=true;reloInit();relogio();setInterval(relogio,1000);tempoInit()}
  if(window.NUCLEO){try{await NUCLEO.iniciarCofre();if(COFRE.demo)await NUCLEO.semeiaDemo(await COFRE.listar())}catch(e){console.warn(e)}}
  if(window.CASOS){CASOS.ouvir(casosAtual);try{await CASOS.carrega()}catch(e){console.warn(e)}}
  await window.CLI.entra();
  if(window.IAX)IAX.iniciar().then(()=>{if(window.CLI&&CLI.atualizaChat)CLI.atualizaChat()});
  const h=(location.hash||'').replace('#','');ir(['painel','clientes','casos','fin','modelos','certidoes','proc','whats','esc','pdf','site','changelog'].includes(h)?h:'painel');
  procBadge();if(window.NUCLEO)NUCLEO.autoCaptura().then(r=>{procBadge();if(r&&r.novas)toast('DJEN: '+r.novas+' publicação(ões) nova(s) — veja em Processos')}).catch(()=>{});
}
async function entrar(){
  const er=$('#erroTrava');er.textContent='';
  try{
    if(novo){if($('#pw').value!==$('#pw2').value)throw new Error('As senhas não conferem.');await COFRE.criar($('#pw').value)}
    else if(COFRE.demo){await COFRE.abrir('demonstracao')}
    else if(salvo){
      if(!(await COFRE.retomar())){salvo=false;modo();throw new Error('Não consegui abrir com a chave deste dispositivo — digite a senha mestra.')}
    }else await COFRE.abrir($('#pw').value);
    if(!COFRE.demo&&!(salvo&&!novo)){if($('#lem').checked)await COFRE.lembrarDispositivo();else await COFRE.esquecerDispositivo()}
    await abreApp();
  }catch(e){er.textContent=e.message}
}
$('#entrar').onclick=entrar;
$('#lem').onchange=async e=>{
  if(novo)return;
  if(!e.target.checked){if(salvo){salvo=false;modo();$('#lem').checked=false;$('#pw').focus()}}
  else if(!salvo&&await COFRE.temDispositivo()){salvo=true;modo()}
};
['#pw','#pw2'].forEach(s=>$(s).onkeydown=e=>{if(e.key==='Enter')entrar()});
$('#fImp0').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const r=await COFRE.importar(f);toast(`Restaurado: ${r.clientes} cliente(s), ${r.arquivos} arquivo(s)`);boot()}catch(x){alert(x.message)}};
$('#bNuvem0').onclick=async()=>{const er=$('#erroTrava');er.textContent='';
  try{if(!SYNC.configurado())throw new Error('A nuvem ainda não está configurada neste site.');
    er.textContent='Entrando e baixando…';const st=await SYNC.executar(true);
    if(st&&st.novoAparelho){er.textContent='';return boot()}
    throw new Error(st&&st.vazio?'Não há cofre na nuvem para esta conta (envie primeiro a partir do aparelho que já tem os clientes).':'Não foi possível baixar.')}
  catch(e){er.textContent=e.message==='SEM_CONFIG'?'A nuvem ainda não está configurada neste site.':e.message}};

async function bootDemo(){
  if(!(await COFRE.configurado())){await COFRE.criar('demonstracao');await window.DEMO_SEED()}
  novo=false;salvo=true;
  let entrou=false;try{entrou=sessionStorage.getItem('loc.entrou')==='1'}catch(e){}
  if(entrou&&await COFRE.retomar())return abreApp();
  $('#login').hidden=false;modo();
  try{await COFRE.abrir('demonstracao')}catch(e){$('#erroTrava').textContent='Falha ao abrir a demonstração.';return}
  await abreApp()
}
async function boot(){
  if(COFRE.demo)return bootDemo();
  novo=!(await COFRE.configurado());salvo=false;
  let entrou=false;try{entrou=sessionStorage.getItem('loc.entrou')==='1'}catch(e){}
  if(!novo&&entrou&&await COFRE.retomar())return abreApp();
  if(!novo&&await COFRE.temDispositivo())salvo=true;
  $('#login').hidden=false;modo();if(!salvo)setTimeout(()=>(novo?$('#pw'):$('#pw')).focus(),50);
}

/* ---------- menu / telas ---------- */
const frames={fin:'#fr-fin',changelog:'#fr-cl',proc:'#fr-proc',casos:'#fr-casos',esc:'#fr-esc',pdf:'#fr-pdf',site:'#fr-site'};
/* "Voltar": quem abre a ficha de um cliente a partir de outra tela volta para ela, na mesma altura da página */
let volta=null;
const telaAtual=()=>{const x=$('.view.on');return x?x.id.slice(2):''},telaNome=v=>({painel:'o Painel',fin:'o Financeiro',proc:'Processos',casos:'Casos',conv:'Conversas',docs:'Documentos',esc:'o Escritório',mais:'Mais'}[v]||'');
function abreFicha(){const v=telaAtual();if(v==='clientes')return;const f=frames[v]&&$(frames[v]);let fy=0;try{fy=f?f.contentWindow.scrollY:0}catch(e){}const y=scrollY;ir('clientes');volta={v,y,fy};pintaVolta()}
function pintaVolta(){let b=$('#bVolta');if(!volta){if(b)b.remove();return}
  if(!b){b=document.createElement('button');b.type='button';b.id='bVolta';b.onclick=()=>{const d=volta;if(!d)return;ir(d.v);const poe=()=>{window.scrollTo(0,d.y);try{const f=frames[d.v]&&$(frames[d.v]);if(f)f.contentWindow.scrollTo(0,d.fy)}catch(e){}};poe();requestAnimationFrame(poe);setTimeout(poe,250)};$('#v-clientes').prepend(b)}
  const n=telaNome(volta.v);b.innerHTML='<span aria-hidden="true">←</span> Voltar'+(n?' para '+n:'')}
function ir(v){
  if(volta){volta=null;pintaVolta()}
  if(v!=='clientes'&&window.CLI&&CLI.fechaIA)CLI.fechaIA();
  $$('.view').forEach(x=>x.classList.toggle('on',x.id==='v-'+v));
  $$('.topo button.m').forEach(b=>b.classList.toggle('on',b.dataset.v===v));
  const f=frames[v]&&$(frames[v]);if(f&&!f.getAttribute('src')){
    /* leva o carimbo da versão: sem isso a tela interna ficava até 10 minutos na versão antiga, mesmo com Ctrl+F5 */
    const m=((document.querySelector('script[src*="shell.js?v="]')||{}).src||'').match(/v=(\d+)/);f.src=f.dataset.src+(m?'&v='+m[1]:'')}
  else if(f&&v==='fin')try{f.contentWindow.postMessage({loc:'fin.vista'},'*')}catch(e){}
  if(v==='whats'){zapInfo();zapBadge()}
  try{history.replaceState(null,'','#'+v)}catch(e){}window.scrollTo(0,0);
}
$$('.topo button.m').forEach(b=>b.onclick=()=>ir(b.dataset.v));
$('#bCl').onclick=()=>ir('changelog');
$('#logoB').onclick=()=>mostraLogin(true);
$$('[data-md]').forEach(a=>a.onclick=e=>{e.preventDefault();$('#fr-md').src=a.getAttribute('href');$('#mdMenu').hidden=true;$('#mdFrWrap').hidden=false});
$('#mdVolta').onclick=()=>{$('#mdFrWrap').hidden=true;$('#mdMenu').hidden=false;$('#fr-md').removeAttribute('src')};


/* ---------- Painel: organizar blocos (🔒/🔓) ---------- */
const KPIW=['k-intim','k-prazos','k-aud'];
const PDEF={K:KPIW.slice(),L:['resumo','agenda','prazos','audiencias','partos','parados'],R:['relogio','calendario']};
let play=null;
function pLoad(){let l=null;try{l=JSON.parse(localStorage.getItem('painel.layout'))}catch(e){}
  const ids=$$('#hPool .w, #hGrid .w').map(w=>w.dataset.w),ok=a=>Array.isArray(a)?a.filter(i=>ids.includes(i)):[];
  play=l&&l.L&&l.R?{K:ok(l.K||[]),L:ok(l.L),R:ok(l.R)}:JSON.parse(JSON.stringify(PDEF));
  /* widgets KPI (intimações, prazos, audiências): entram uma vez, na faixa do topo, em layouts já salvos */
  try{if(!localStorage.getItem('painel.kpis')){localStorage.setItem('painel.kpis','1');KPIW.forEach(i=>{if(!play.K.includes(i)&&!play.L.includes(i)&&!play.R.includes(i))play.K.push(i)});pSave()}}catch(e){}
  /* bloco novo 'Prazos judiciais': entra uma vez abaixo da agenda em layouts já salvos */
  try{if(!localStorage.getItem('painel.prazos')){localStorage.setItem('painel.prazos','1');if(!play.L.includes('prazos')&&!play.R.includes('prazos')){const i=play.L.indexOf('agenda');play.L.splice(i<0?play.L.length:i+1,0,'prazos');pSave()}}}catch(e){}
  /* bloco 'Audiências previstas' (agora alimentado também pelo DJEN): entra uma vez logo abaixo dos prazos em layouts já salvos */
  try{if(!localStorage.getItem('painel.audi')){localStorage.setItem('painel.audi','1');if(!play.L.includes('audiencias')&&!play.R.includes('audiencias')){const i=play.L.indexOf('prazos');play.L.splice(i<0?play.L.length:i+1,0,'audiencias');pSave()}}}catch(e){}
  /* bloco novo 'Previsão do tempo': entra uma vez no lado direito, logo abaixo do relógio (o relógio analógico fica na bandeja: + Relógio analógico) */
  try{if(!localStorage.getItem('painel.tempo.w')){localStorage.setItem('painel.tempo.w','1');if(!play.L.includes('tempo')&&!play.R.includes('tempo')){const i=play.R.indexOf('relogio');play.R.splice(i<0?play.R.length:i+1,0,'tempo');pSave()}}}catch(e){}
  const dup=new Set();['K','L','R'].forEach(k=>play[k]=play[k].filter(i=>!dup.has(i)&&dup.add(i)))}
function pSave(){try{localStorage.setItem('painel.layout',JSON.stringify(play))}catch(e){}}
function pRender(){
  const all={};$$('.w').forEach(w=>all[w.dataset.w]=w);
  ['K','L','R'].forEach(k=>play[k].forEach(i=>$('#col'+k).appendChild(all[i])));
  const on=new Set([...play.K,...play.L,...play.R]);
  Object.keys(all).forEach(i=>{if(!on.has(i))$('#hPool').appendChild(all[i])});
  $$('.w').forEach(w=>{if(!w.querySelector('.wc')){const c=document.createElement('div');c.className='wc';
    c.innerHTML='<button type="button" class="sec mini" data-a="up" title="Subir">▲</button><button type="button" class="sec mini" data-a="dn" title="Descer">▼</button><button type="button" class="sec mini" data-a="lado" title="Mudar de lado">⇄</button><button type="button" class="sec mini" data-a="rm" title="Remover do painel">✕</button>';
    w.appendChild(c);w.draggable=false;
    c.onclick=e=>{const b=e.target.closest('button');if(b)pAcao(w.dataset.w,b.dataset.a)}}});
  $('#hTrayB').innerHTML=Object.keys(all).filter(i=>!on.has(i)).map(i=>`<button type="button" class="sec mini" data-add="${i}">+ ${all[i].dataset.nome}</button>`).join('')||'<small style="color:var(--mut)">nenhum — todos estão no painel</small>';
  $$('[data-add]').forEach(b=>b.onclick=()=>{const i=b.dataset.add;(i.startsWith('k-')?play.K:play.R.length<play.L.length?play.R:play.L).push(i);pSave();pRender()});
  $$('.w').forEach(w=>w.draggable=$('#v-painel').classList.contains('org'));
  try{if(window.CLI&&CLI.aviso)CLI.aviso()}catch(e){}
  try{tempoCarrega(false)}catch(e){}}
function pAcao(i,a){
  const k=play.K.includes(i)?'K':play.L.includes(i)?'L':'R',arr=play[k],x=arr.indexOf(i);
  if(a==='up'&&x>0)[arr[x-1],arr[x]]=[arr[x],arr[x-1]];
  else if(a==='dn'&&x<arr.length-1)[arr[x+1],arr[x]]=[arr[x],arr[x+1]];
  else if(a==='lado'){arr.splice(x,1);play[i.startsWith('k-')?{K:'L',L:'R',R:'K'}[k]:(k==='L'?'R':'L')].push(i)}
  else if(a==='rm')arr.splice(x,1);
  pSave();pRender()}
$('#bOrg').onclick=()=>{const v=$('#v-painel'),on=!v.classList.contains('org');v.classList.toggle('org',on);
  $('#bOrg').textContent=on?'🔓':'🔒';$('#bOrg').classList.toggle('on',on);$('#bOrg').setAttribute('aria-pressed',on);$('#hTray').hidden=!on;pRender()};
$('#bOrgPad').onclick=()=>{play=JSON.parse(JSON.stringify(PDEF));pSave();pRender()};
let arr=null;
document.addEventListener('dragstart',e=>{const w=e.target.closest&&e.target.closest('.w');if(w&&$('#v-painel').classList.contains('org')){arr=w.dataset.w;w.classList.add('arrasta');e.dataTransfer.setData('text/plain',arr);e.dataTransfer.effectAllowed='move'}});
document.addEventListener('dragend',()=>{arr=null;$$('.w.arrasta').forEach(w=>w.classList.remove('arrasta'))});
$$('#v-painel .col, #colK').forEach(col=>{col.ondragover=e=>{if(arr)e.preventDefault()};
  col.ondrop=e=>{if(!arr)return;e.preventDefault();const alvo=e.target.closest('.w'),k=col.dataset.col;
    ['K','L','R'].forEach(z=>play[z]=play[z].filter(i=>i!==arr));
    const pos=alvo&&alvo.dataset.w!==arr?play[k].indexOf(alvo.dataset.w):-1;
    if(pos>=0)play[k].splice(pos,0,arr);else play[k].push(arr);pSave();pRender()}});
pLoad();pRender();
/* widgets KPI: clique (ou Enter) abre a aba certa do módulo Processos; fora do modo organizar */
function irProc(a){try{sessionStorage.setItem('proc.aba',a)}catch(e){}ir('proc');const f=$('#fr-proc');try{f&&f.contentWindow&&f.contentWindow.postMessage({loc:'proc.aba',a},'*')}catch(e){}}
/* abrir Meus casos (com filtro/atalho) e o Escritório numa aba; WhatsApp = atalhos para o que já existe */
/* o atalho vai por sessionStorage (iframe ainda não carregado) e por mensagem (já carregado); se já estava carregado, apaga o recado para não valer numa recarga futura */
function irMod(sel,chave,val,msg,v){const fr=$(sel),had=!!(fr&&fr.getAttribute('src'));try{sessionStorage.setItem(chave,val)}catch(e){}ir(v);try{fr&&fr.contentWindow&&fr.contentWindow.postMessage(msg,'*')}catch(e){}if(had){try{sessionStorage.removeItem(chave)}catch(e){}}}
function irCasos(f){irMod('#fr-casos','casos.f',JSON.stringify(f||{}),{loc:'casos.f',f:f||{}},'casos')}
function irEsc(a){irMod('#fr-esc','esc.aba',a,{loc:'esc.aba',a},'esc')}
function irFin(a){irMod('#fr-fin','fin.aba',a,{loc:'fin.aba',a},'fin')}
function abreKw(k){if(k.dataset.casos!=null)irCasos(k.dataset.casos?{sit:k.dataset.casos}:{});else if(k.dataset.fin)irFin(k.dataset.fin);else if(k.dataset.ir)ir(k.dataset.ir);else irProc(k.dataset.aba)}
document.addEventListener('click',e=>{const k=e.target.closest&&e.target.closest('.kw');if(k&&!$('#v-painel').classList.contains('org'))abreKw(k)});
document.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const k=e.target.closest&&e.target.closest('.kw');if(k&&!$('#v-painel').classList.contains('org')){e.preventDefault();abreKw(k)}});
document.addEventListener('click',e=>{const z=e.target.closest&&e.target.closest('[data-wz]');if(!z)return;const a=z.dataset.wz;if(a==='clientes')ir('clientes');else irEsc(a)});
function zapInfo(){try{const n=(window.NUCLEO&&NUCLEO.C&&NUCLEO.C.leads||[]).length,b=$('#wzLeads');if(b){b.hidden=!n;b.textContent=n}}catch(e){}}
/* selo de Meus casos = casos com passo vencido; e re-desenha os widgets do Painel que dependem dos casos */
function casosAtual(){try{const n=window.CASOS&&CASOS.pronto?CASOS.atrasados().length:0,b=$('#bdgCasos');if(b){b.hidden=!n;b.textContent=n||''}}catch(e){}try{if(window.CLI&&CLI.cal&&noApp)CLI.cal()}catch(e){}}
window.addEventListener('message',e=>{const d=e.data;if(!d)return;if(d.loc==='casos.mudou'&&window.CASOS)CASOS.carrega().catch(()=>{});
  /* janela aberta dentro de Meus casos: encaixa o módulo na tela para o botão Salvar nunca ficar abaixo da dobra */
  if(d.loc==='casos.modal'){const f=$('#fr-casos');if(!f)return;const r=f.getBoundingClientRect();if(r.bottom>innerHeight||r.top<64){try{window.scrollTo({top:Math.max(0,scrollY+r.top-72),behavior:'auto'})}catch(x){}}}});

/* ---------- relógio (digital e analógico) com tamanho +/− ---------- */
const RS_MIN=.55,RS_MAX=1.3,RS_PASSO=.15,SVGNS='http://www.w3.org/2000/svg';
function reloEsc(){let o={};try{o=JSON.parse(localStorage.getItem('painel.relo'))||{}}catch(e){}return o}
function reloAplica(){const o=reloEsc();$$('.relo[data-rk]').forEach(r=>{const v=Math.min(RS_MAX,Math.max(RS_MIN,Number(o[r.dataset.rk])||1));
  r.style.setProperty('--rs',v);const m=r.querySelector('[data-rz="-"]'),p=r.querySelector('[data-rz="+"]');if(m)m.disabled=v<=RS_MIN+.001;if(p)p.disabled=v>=RS_MAX-.001})}
function reloInit(){
  const g=$('#rnaT');if(g&&!g.firstChild){
    for(let i=0;i<60;i++){const a=i*6*Math.PI/180,big=i%5===0,r1=90,r2=big?79:85,l=document.createElementNS(SVGNS,'line');
      l.setAttribute('x1',100+r1*Math.sin(a));l.setAttribute('y1',100-r1*Math.cos(a));l.setAttribute('x2',100+r2*Math.sin(a));l.setAttribute('y2',100-r2*Math.cos(a));l.setAttribute('class','tk'+(big?' h':''));g.appendChild(l)}
    for(let n=1;n<=12;n++){const a=n*30*Math.PI/180,t=document.createElementNS(SVGNS,'text');t.setAttribute('x',100+64*Math.sin(a));t.setAttribute('y',100-64*Math.cos(a));t.setAttribute('class','nm');t.textContent=n;g.appendChild(t)}}
  if(!reloInit.ok){reloInit.ok=true;
    document.addEventListener('click',e=>{const b=e.target.closest('.relo [data-rz]');if(!b)return;const r=b.closest('.relo'),k=r.dataset.rk,o=reloEsc(),v=Number(o[k])||1,
      n=Math.round(Math.min(RS_MAX,Math.max(RS_MIN,v+(b.dataset.rz==='+'?RS_PASSO:-RS_PASSO)))*100)/100;
      o[k]=n;try{localStorage.setItem('painel.relo',JSON.stringify(o))}catch(x){}reloAplica()})}
  reloAplica()}
function relogio(){const d=new Date(),z=n=>String(n).padStart(2,'0'),h=$('#hora');
  const hh=d.getHours(),mm=d.getMinutes(),ss=d.getSeconds(),cap=t=>t.charAt(0).toUpperCase()+t.slice(1);
  if(h){h.textContent=z(hh)+':'+z(mm)+':'+z(ss);
    $('#dia').textContent=cap(d.toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long',year:'numeric'}))}
  const ah=$('#rnaH');if(ah){const rot=(el,deg)=>el.setAttribute('transform','rotate('+deg+' 100 100)');
    rot(ah,((hh%12)+mm/60)*30);rot($('#rnaM'),(mm+ss/60)*6);rot($('#rnaS'),ss*6);
    const da=$('#diaA');if(da)da.textContent=cap(d.toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'}))}}

/* ---------- previsão do tempo: números da Open-Meteo; o mapa do Windy só abre se você clicar ---------- */
const TM_PAD={n:'Piracanjuba, GO',lat:-17.3017,lon:-49.0167},TM_MIN=20*60e3;
const TM_WMO={0:['☀️','Céu limpo'],1:['🌤️','Predomínio de sol'],2:['⛅','Parcialmente nublado'],3:['☁️','Nublado'],45:['🌫️','Neblina'],48:['🌫️','Neblina'],51:['🌦️','Garoa fraca'],53:['🌦️','Garoa'],55:['🌧️','Garoa forte'],56:['🌧️','Garoa gelada'],57:['🌧️','Garoa gelada'],61:['🌧️','Chuva fraca'],63:['🌧️','Chuva'],65:['🌧️','Chuva forte'],66:['🌧️','Chuva gelada'],67:['🌧️','Chuva gelada'],71:['🌨️','Neve fraca'],73:['🌨️','Neve'],75:['🌨️','Neve forte'],77:['🌨️','Granizo fino'],80:['🌦️','Pancadas de chuva'],81:['🌧️','Pancadas de chuva'],82:['⛈️','Pancadas fortes'],85:['🌨️','Pancadas de neve'],86:['🌨️','Pancadas de neve'],95:['⛈️','Trovoadas'],96:['⛈️','Trovoada com granizo'],99:['⛈️','Trovoada com granizo']};
const tmWmo=(c,dia)=>{const w=TM_WMO[c]||['🌡️','—'];return[(c===0||c===1)&&dia===0?'🌙':w[0],w[1]]};
function tmCidade(){let c=null;try{c=JSON.parse(localStorage.getItem('painel.tempo'))}catch(e){}return c&&isFinite(c.lat)&&isFinite(c.lon)&&c.n?c:TM_PAD}
function tmSalva(c){try{localStorage.setItem('painel.tempo',JSON.stringify(c))}catch(e){}}
function tmCache(c){try{const k=JSON.parse(localStorage.getItem('painel.tempo.cache'));return k&&k.k===c.lat+','+c.lon?k:null}catch(e){return null}}
function tmNoPainel(){const e=$('#tmp');return !!(e&&e.closest('#colK,#colL,#colR'))}
const tmEl=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
function tmDesenha(j,quando,offline){
  const corpo=$('#tmCorpo');if(!corpo||!j||!j.current||!j.daily)return;corpo.textContent='';
  const c=j.current,w=tmWmo(c.weather_code,c.is_day),r=Math.round,D=j.daily;
  const topo=tmEl('div','tmh');topo.appendChild(tmEl('span','tmi',w[0]));topo.appendChild(tmEl('span','tmg',r(c.temperature_2m)+'°'));
  const dd=tmEl('div');dd.appendChild(tmEl('div','',w[1]));dd.appendChild(tmEl('div','tmd','Sensação '+r(c.apparent_temperature)+'° · máx. '+r(D.temperature_2m_max[0])+'° / mín. '+r(D.temperature_2m_min[0])+'°'));topo.appendChild(dd);corpo.appendChild(topo);
  const x=tmEl('div','tmx');[['💧','Umidade '+r(c.relative_humidity_2m)+'%'],['🌬️','Vento '+r(c.wind_speed_10m)+' km/h'],['☔','Chuva hoje '+(D.precipitation_probability_max[0]==null?'—':r(D.precipitation_probability_max[0])+'%')+(D.precipitation_sum[0]>0?' ('+(Math.round(D.precipitation_sum[0]*10)/10).toString().replace('.',',')+' mm)':'')]].forEach(a=>x.appendChild(tmEl('span','',a[0]+' '+a[1])));corpo.appendChild(x);
  const dias=tmEl('div','tmdias');
  D.time.slice(1,6).forEach((t,i)=>{const k=i+1,dia=tmEl('div','tmdia'),dt=new Date(t+'T12:00:00'),nome=k===1?'Amanhã':dt.toLocaleDateString('pt-BR',{weekday:'short'}).replace('.','')+' '+String(dt.getDate()).padStart(2,'0'),ic=tmWmo(D.weather_code[k],1);
    dia.title=ic[1];dia.appendChild(tmEl('b','',nome));dia.appendChild(tmEl('span','e',ic[0]));dia.appendChild(tmEl('div','c',r(D.temperature_2m_max[k])+'° / '+r(D.temperature_2m_min[k])+'°'));
    const pp=D.precipitation_probability_max[k];dia.appendChild(tmEl('div','ch',pp==null?'':'☔ '+r(pp)+'%'));dias.appendChild(dia)});
  corpo.appendChild(dias);
  const ft=$('#tmFt');if(ft)ft.textContent=offline?'Sem conexão — dados de '+new Date(quando).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}):'Dados: Open-Meteo · atualizado '+new Date(quando).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}
let tmBusy=false;
async function tempoCarrega(forca){
  if(!abreApp.ok||!$('#tmp')||(!forca&&!tmNoPainel())||tmBusy)return;
  const c=tmCidade(),nm=$('#tmNome');if(nm)nm.textContent=c.n;
  const ca=tmCache(c);if(ca&&!forca&&Date.now()-ca.t<TM_MIN){tmDesenha(ca.j,ca.t,false);return}
  tmBusy=true;
  try{const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),9000);
    const u='https://api.open-meteo.com/v1/forecast?latitude='+c.lat+'&longitude='+c.lon+'&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum&timezone=auto&forecast_days=6&wind_speed_unit=kmh';
    const rs=await fetch(u,{signal:ctl.signal});clearTimeout(to);if(!rs.ok)throw new Error('http '+rs.status);const j=await rs.json();if(!j.current||!j.daily)throw new Error('formato');
    try{localStorage.setItem('painel.tempo.cache',JSON.stringify({k:c.lat+','+c.lon,t:Date.now(),j}))}catch(e){}
    tmDesenha(j,Date.now(),false)}
  catch(e){if(ca)tmDesenha(ca.j,ca.t,true);else{const corpo=$('#tmCorpo');if(corpo){corpo.textContent='';corpo.appendChild(tmEl('div','vazio','Não consegui buscar a previsão agora. Confira a internet e tente de novo.'));corpo.lastChild.style.padding='10px'}}}
  finally{tmBusy=false}}
function tmWindy(){const c=tmCidade(),ov=$('#tmOv').value,f=n=>Number(n).toFixed(3);
  return 'https://embed.windy.com/embed2.html?lat='+f(c.lat)+'&lon='+f(c.lon)+'&detailLat='+f(c.lat)+'&detailLon='+f(c.lon)+'&zoom=8&level=surface&overlay='+encodeURIComponent(ov)+'&product=ecmwf&menu=&message=true&marker=true&calendar=now&pressure=&type=map&location=coordinates&detail=&metricWind=km%2Fh&metricTemp=%C2%B0C&radarRange=-1'}
function tmWindyAtualiza(){const box=$('#tmWy'),on=$('#tmWb').getAttribute('aria-expanded')==='true';
  if(!on){box.textContent='';return}
  let f=box.querySelector('iframe');if(!f){f=document.createElement('iframe');f.className='wy';f.title='Mapa do Windy';f.loading='lazy';f.referrerPolicy='no-referrer';f.setAttribute('sandbox','allow-scripts allow-same-origin');box.appendChild(f)}
  const u=tmWindy();if(f.getAttribute('src')!==u)f.src=u}
let tmT=null;
function tempoInit(){
  if(!$('#tmp')||tempoInit.ok)return;tempoInit.ok=true;
  const q=$('#tmQ'),res=$('#tmRes');
  $('#tmCid').onclick=()=>{const b=$('#tmBusca');b.hidden=!b.hidden;if(!b.hidden){q.value='';res.textContent='';q.focus()}};
  q.oninput=()=>{clearTimeout(tmT);const v=q.value.trim();if(v.length<2){res.textContent='';return}
    tmT=setTimeout(async()=>{try{
      const rs=await fetch('https://geocoding-api.open-meteo.com/v1/search?name='+encodeURIComponent(v)+'&count=6&language=pt&format=json'),j=await rs.json();res.textContent='';
      if(!(j.results||[]).length){res.appendChild(tmEl('small','','Nenhuma cidade com esse nome.'));return}
      j.results.forEach(x=>{const nome=[x.name,x.admin1&&x.admin1!==x.name?x.admin1:'',x.country_code&&x.country_code!=='BR'?x.country:''].filter(Boolean).join(', ');
        const b=tmEl('button','sec mini',nome);b.type='button';b.onclick=()=>{tmSalva({n:nome,lat:Number(x.latitude),lon:Number(x.longitude)});$('#tmBusca').hidden=true;tmWindyAtualiza();tempoCarrega(true)};res.appendChild(b)})}
    catch(e){res.textContent='';res.appendChild(tmEl('small','','Não consegui buscar cidades agora.'))}},350)};
  $('#tmWb').onclick=()=>{const b=$('#tmWb'),on=b.getAttribute('aria-expanded')!=='true';b.setAttribute('aria-expanded',on);b.textContent=on?'✕ Fechar mapa':'🌀 Mapa no Windy';$('#tmOv').hidden=!on;tmWindyAtualiza()};
  $('#tmOv').onchange=tmWindyAtualiza;
  setInterval(()=>{try{tempoCarrega(false)}catch(e){}},TM_MIN);
  tempoCarrega(false)}

/* ---------- ⚙ configurações / ☁ / 👁 ---------- */
const autoOn=()=>{try{return localStorage.getItem('sync.auto')!=='0'}catch(e){return true}};
function marcaAuto(){$('#auto').checked=autoOn();$('#bNuvem').classList.toggle('auto',autoOn())}
/* leitura de documentos com IA: liga/desliga neste aparelho (localStorage) */
function iaMarca(){let on='0',mod='';try{on=localStorage.getItem('ia.on')==='0'?'0':'1';mod=localStorage.getItem('ia.modelo')||''}catch(e){}
  $('#iaOn').checked=on==='1'&&!COFRE.demo;$('#iaOn').disabled=!!COFRE.demo;$('#iaModelo').value=mod;$('#iaRes').textContent=COFRE.demo?'Indisponível na demonstração.':''}
$('#iaOn').onchange=()=>{try{localStorage.setItem('ia.on',$('#iaOn').checked?'1':'0')}catch(e){}};
$('#iaModelo').onchange=()=>{try{localStorage.setItem('ia.modelo',$('#iaModelo').value)}catch(e){}};
$('#iaTesta').onclick=async()=>{const r=$('#iaRes');r.style.color='';r.textContent='Testando…';
  try{const x=await SYNC.chamarFuncao('ler-documento',{acao:'teste'});r.style.color='var(--ok,#2e7d32)';r.textContent='✔ Conectado. Modelo padrão: '+x.modelo+(x.chave?'':' — mas falta a chave do OpenRouter no servidor')}
  catch(e){r.style.color='var(--red,#b3261e)';r.textContent='✖ '+e.message}};
$('#bCfg').onclick=()=>{marcaAuto();iaMarca();$('#erroCfg').textContent='';const u=window.SYNC&&SYNC.ultima&&SYNC.ultima();$('#ult').textContent=u?'Última sincronização: '+new Date(u).toLocaleString('pt-BR'):'';$('#cfg').hidden=false};
$('#cfgX').onclick=()=>$('#cfg').hidden=true;
$('#cfg').onclick=e=>{if(e.target.id==='cfg')$('#cfg').hidden=true};
$('#auto').onchange=e=>{try{localStorage.setItem('sync.auto',e.target.checked?'1':'0')}catch(x){}marcaAuto();toast(e.target.checked?'Sincronização automática ligada':'Sincronização automática desligada')};
$('#cfgSinc').onclick=()=>{$('#cfg').hidden=true;$('#bNuvem').click()};
$('#bEsq').onclick=async()=>{await COFRE.esquecerDispositivo();toast('Este dispositivo não guarda mais a senha')};
$('#bSenhaM').onclick=async()=>{
  const er=$('#erroCfg');er.textContent='';
  try{if($('#pn1').value!==$('#pn2').value)throw new Error('As senhas novas não conferem.');
    await COFRE.trocarSenha($('#pa').value,$('#pn1').value);
    ['#pa','#pn1','#pn2'].forEach(s=>$(s).value='');$('#cfg').hidden=true;toast('Senha mestra alterada');
    if(window.SYNC&&SYNC.configurado()&&autoOn())SYNC.executar(false).catch(()=>{});
  }catch(e){er.textContent=e.message}};
/* ---------- ☁ Sincronização e arquivos: resolver erros de dentro do sistema ----------
   Lista o que a nuvem recusou, o que está só neste aparelho e os maiores arquivos do cofre, com ações:
   manter só neste aparelho (cancela o envio), voltar a enviar, tentar de novo, baixar uma cópia e apagar de vez. */
const fmtTam=b=>{const m=b/1048576;return m>=10?Math.round(m)+' MB':m>=.1?(Math.round(m*10)/10+'').replace('.',',')+' MB':Math.max(1,Math.round(b/1024))+' KB'};
async function desenhaSinc(){
  const box=$('#sincCorpo');if(!box)return;
  let arqs=[],clis=[],sem=new Set(),rec=new Set();
  try{arqs=await COFRE.resumoArquivos();clis=await COFRE.listar();sem=new Set(await SYNC.semNuvem());rec=new Set(SYNC.recusados())}catch(e){}
  const nomeCli=Object.fromEntries(clis.map(c=>[c.id,c.nome||'(sem nome)'])),R=SYNC.resultado(),porId=new Map(arqs.map(a=>[a.id,a])),msgDe={};
  R.falhas.forEach(f=>msgDe[f.id]=f.msg);
  const falhou=new Set([...R.falhas.map(f=>f.id),...rec].filter(id=>porId.has(id)&&!sem.has(id)));
  const lixo=a=>a.lixeira?'<span class="chp o">na lixeira</span>':'';
  const linha=(a,acoes,extra)=>`<div class="sl"><div class="n"><b>${esc(nomeCli[a.cid]||'(cliente removido)')}</b> — ${esc(a.nome)} <span class="chp">${fmtTam(a.tamanho)}</span>${lixo(a)}${sem.has(a.id)?'<span class="chp o">só neste aparelho</span>':''}${extra?'<small>'+esc(extra)+'</small>':''}</div><div class="ac">${acoes.map(([k,t,c])=>`<button type="button" class="${c||'sec'} mini" data-sa="${k}" data-id="${esc(a.id)}">${t}</button>`).join('')}</div></div>`;
  const rodando=SYNC.rodando(),cfg=SYNC.configurado();
  let h='';
  /* estado */
  if(!cfg)h+='<div class="sinc-err">A nuvem não está ativa neste modo (demonstração ou sem projeto Supabase). Os arquivos abaixo existem só neste aparelho.</div>';
  else if(rodando)h+='<p>Sincronizando agora…</p>';
  else if(R.erro)h+='<div class="sinc-err"><b>Último erro:</b> '+esc(R.erro)+'</div>';
  else if(R.em)h+='<p style="margin:6px 0">'+(R.falhas.length?'⚠ ':'✔ ')+'Última sincronização às '+new Date(R.em).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})+(R.falhas.length?' — '+R.falhas.length+' arquivo(s) não subiram.':'.')+'</p>';
  else h+='<p style="margin:6px 0;color:var(--mut)">Ainda não sincronizou neste aparelho desde que a página abriu.</p>';
  if(cfg)h+='<div class="linha"><button type="button" id="sincGo"'+(rodando?' disabled':'')+'>☁ '+(R.erro||R.falhas.length?'Tentar de novo':'Sincronizar agora')+'</button>'+(R.erro?'<button type="button" class="sec" id="sincRel">Entrar na nuvem de novo</button>':'')+'</div><small style="color:var(--mut);display:block;margin-top:6px">Depois de resolver um arquivo abaixo, a sincronização roda sozinha. Os erros que não forem de arquivo aparecem em “Último erro”.</small>';
  /* 1) não subiram */
  const L1=[...falhou].map(id=>porId.get(id));
  h+='<div class="sinc-h">Arquivos que não subiram para a nuvem</div>';
  h+=L1.length?L1.map(a=>linha(a,[['aqui','Manter só neste aparelho'],['tenta','Tentar de novo'],['baixa','Baixar cópia'],['apaga','Apagar de vez','perigo']],msgDe[a.id]?msgDe[a.id].replace(/\s*\[original:.*$/,''):'A nuvem recusou este arquivo (tamanho).')).join(''):'<p style="margin:4px 0;color:var(--mut)">Nenhum.</p>';
  /* 2) só neste aparelho */
  const L2=[...sem].filter(id=>porId.has(id)).map(id=>porId.get(id));
  h+='<div class="sinc-h">Mantidos só neste aparelho (não vão para a nuvem)</div>';
  h+=L2.length?L2.map(a=>linha(a,[['volta','Voltar a enviar'],['baixa','Baixar cópia'],['apaga','Apagar de vez','perigo']])).join(''):'<p style="margin:4px 0;color:var(--mut)">Nenhum.</p>';
  /* 3) maiores arquivos do cofre */
  const L3=arqs.filter(a=>!falhou.has(a.id)&&!sem.has(a.id)).sort((a,b)=>b.tamanho-a.tamanho).slice(0,8);
  h+='<div class="sinc-h">Maiores arquivos do cofre</div><small style="color:var(--mut)">Inclui os da lixeira: “Excluir” no cliente só manda o arquivo para a lixeira, ele continua ocupando espaço aqui.</small>';
  h+=L3.length?L3.map(a=>linha(a,[['aqui','Manter só neste aparelho'],['baixa','Baixar cópia'],['apaga','Apagar de vez','perigo']],a.lixeira?'Na lixeira: não é enviado à nuvem enquanto ficar lá.':'')).join(''):'<p style="margin:4px 0;color:var(--mut)">Nenhum arquivo no cofre.</p>';
  box.innerHTML=h;
}
async function abreSinc(){$('#mSinc').hidden=false;await desenhaSinc()}
window.abreSinc=abreSinc;
const rodaSincDepois=()=>{if(window.SYNC&&SYNC.configurado()&&!COFRE.demo)SYNC.executar(false).catch(()=>{})};
$('#sincCorpo').onclick=async e=>{
  const g=e.target.closest('#sincGo'),r=e.target.closest('#sincRel'),b=e.target.closest('[data-sa]');
  if(g){g.disabled=true;try{await SYNC.executar(true)}catch(x){toast('Erro: '+(x&&x.message||x))}desenhaSinc();return}
  if(r){try{await SYNC.sair();await SYNC.executar(true)}catch(x){toast('Erro: '+(x&&x.message||x))}desenhaSinc();return}
  if(!b)return;const id=b.dataset.id,a=(await COFRE.resumoArquivos()).find(z=>z.id===id),nm=a?a.nome+' ('+fmtTam(a.tamanho)+')':'este arquivo';
  try{
    if(b.dataset.sa==='aqui'){await SYNC.manterSoAqui(id);toast('Pronto: o arquivo fica só neste aparelho e não dá mais erro.');await desenhaSinc();rodaSincDepois()}
    else if(b.dataset.sa==='volta'){await SYNC.voltarAEnviar(id);toast('O arquivo volta a ser enviado na próxima sincronização.');await desenhaSinc();rodaSincDepois()}
    else if(b.dataset.sa==='tenta'){await SYNC.voltarAEnviar(id);toast('Tentando enviar de novo…');await desenhaSinc();rodaSincDepois()}
    else if(b.dataset.sa==='baixa'){const bl=await COFRE.lerArquivo(id);if(!bl)return toast('Arquivo não encontrado.');const u=document.createElement('a');u.href=URL.createObjectURL(bl);u.download=a?a.nome:'arquivo';document.body.appendChild(u);u.click();setTimeout(()=>{URL.revokeObjectURL(u.href);u.remove()},4000)}
    else if(b.dataset.sa==='apaga'){
      if(!confirm('Apagar DE VEZ '+nm+'?\n\nO arquivo some deste aparelho e da nuvem e NÃO pode ser restaurado. Se ele também estiver em outro aparelho, apague lá também (senão ele volta).'))return;
      const x=await SYNC.apagarArquivo(id);toast('Arquivo apagado'+(x.nuvem?' (aqui e na nuvem).':' (só havia neste aparelho ou a nuvem não está conectada).'));await desenhaSinc();rodaSincDepois()}
  }catch(x){toast(x&&x.message||String(x));desenhaSinc()}};
$('#sincX').onclick=()=>$('#mSinc').hidden=true;
$('#mSinc').onclick=e=>{if(e.target.id==='mSinc')$('#mSinc').hidden=true};
if(window.SYNC)SYNC.aoMudarEstado(t=>{if(!$('#mSinc').hidden&&(t==='fim'||t==='erro'))desenhaSinc()});
$('#cfgSincTela').onclick=()=>{$('#cfg').hidden=true;abreSinc()};
/* o ☁ gira enquanto sincroniza */
new MutationObserver(()=>{const t=($('#stNuvem').textContent||'');$('#bNuvem').classList.toggle('gira',/^Sincronizando/.test(t))}).observe($('#stNuvem'),{childList:true,characterData:true,subtree:true});
/* o olho vale também para as telas em quadro (financeiro etc.) */
function avisaOlho(){let v='1';try{v=sessionStorage.getItem('cofre.olho')==='0'?'0':'1'}catch(e){}$$('iframe').forEach(f=>{try{f.contentWindow.postMessage({loc:'olho',v},'*')}catch(e){}})}
$('#bOlho').addEventListener('click',()=>setTimeout(avisaOlho,0));
$$('iframe').forEach(f=>f.addEventListener('load',avisaOlho));

function gerador(u){ir('modelos');$('#mdMenu').hidden=true;$('#mdFrWrap').hidden=false;$('#fr-md').src=u}
$('#demoReset').onclick=async()=>{const br=$('#demoReset');if(!br.dataset.ok){br.dataset.ok='1';const t0=br.textContent;br.textContent='Toque de novo para confirmar';setTimeout(()=>{delete br.dataset.ok;br.textContent=t0},4000);return}try{COFRE.bloquear();sessionStorage.removeItem('loc.entrou')}catch(e){}
  await new Promise(r=>{const q=indexedDB.deleteDatabase('locatelli-demo');q.onsuccess=q.onerror=q.onblocked=()=>r()});location.reload()};
/* ---------- Processos & DJEN: contador no menu ---------- */
function procBadge(n){try{if(n==null&&window.NUCLEO){const D=NUCLEO.D;n=Object.values(D.pubs).filter(p=>p.status==='pendente').length+D.prazos.filter(p=>p.status==='a aprovar'||(p.status==='aprovado'&&['vencido','hoje','urgente'].includes(NUCLEO.situacao(p)))).length}
  const b=$('#bdgProc');if(b){b.hidden=!n;b.textContent=n||''}}catch(e){}try{zapBadge()}catch(e){}}
/* WhatsApp: mensagens recebidas sem resposta (só quando a conexão está ligada) — número vermelho no ícone do WhatsApp, como o do DJEN */
function zapBadge(n){try{if(n==null&&window.NUCLEO)n=NUCLEO.zapSemResposta().length;const b=$('#bdgZap');if(b){b.hidden=!n;b.textContent=n||'';const m=b.closest('button');if(m)m.setAttribute('aria-label','WhatsApp'+(n?' ('+n+(n>1?' mensagens sem resposta)':' mensagem sem resposta)'):''))}
  const t=$('#wkWa'),w=$('#wzWa');if(t&&window.NUCLEO){t.hidden=!NUCLEO.zapConectado();if(w){w.hidden=!n;w.textContent=n||''}}}catch(e){}}
window.addEventListener('message',e=>{if(e.data&&e.data.loc==='esc.badge')zapBadge(e.data.n)});
window.addEventListener('message',e=>{if(e.data&&e.data.loc==='proc.badge')procBadge(e.data.n)});
if(window.NUCLEO){NUCLEO.ouvir(()=>{procBadge();try{if(noApp&&window.CLI&&CLI.cal)CLI.cal()}catch(e){}});setInterval(()=>{if(noApp)NUCLEO.autoCaptura().then(r=>{if(r&&r.novas)toast('DJEN: '+r.novas+' publicação(ões) nova(s)')}).catch(()=>{})},10*60e3)}
window.SHELLAPI={ir,abreFicha,fin:irFin,proc:irProc,casos:irCasos,esc:irEsc,gerador,async sair(){salvo=COFRE.demo||await COFRE.temDispositivo();novo=false;mostraLogin(false)},toast};
boot();
})();
