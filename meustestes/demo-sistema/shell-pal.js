/* tema do sistema (vale para a casca e para as telas embutidas):
   paleta (ouro | indigo | custom), modo (auto | claro | escuro) e conjunto de ícones do menu (min | visual) */
(function(){var d=document.documentElement,DEF='ouro',DEFI='min',mem={};
function g(k){try{var v=localStorage.getItem(k);if(v!=null)return v}catch(e){}return mem[k]||null}
function s(k,v){mem[k]=v;try{localStorage.setItem(k,v)}catch(e){}}
var HEX=/^#[0-9a-f]{6}$/i;
function rgb(h){return[1,3,5].map(function(i){return parseInt(h.substr(i,2),16)})}
function hex(a){return'#'+a.map(function(v){v=Math.max(0,Math.min(255,Math.round(v)));return(v<16?'0':'')+v.toString(16)}).join('')}
function mix(a,b,t){var x=rgb(a),y=rgb(b);return hex([0,1,2].map(function(i){return x[i]+(y[i]-x[i])*t}))}
function lum(h){var c=rgb(h).map(function(v){v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*c[0]+.7152*c[1]+.0722*c[2]}
function ra(h,a){var c=rgb(h);return'rgba('+c[0]+','+c[1]+','+c[2]+','+a+')'}
/* contraste (WCAG): garante que, qualquer que seja a cor escolhida, o texto fique legível sobre ela e ela apareça sobre o fundo */
function cr(a,b){var x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
function melhor(bg,esc,cla){var a=cr(bg,esc),b=cr(bg,cla);if(Math.max(a,b)>=4.5)return a>=b?esc:cla;return cr(bg,'#000000')>=cr(bg,'#ffffff')?'#000000':'#ffffff'}
var AJ=false;
function garante(c,fundo,min,alvo){if(cr(c,fundo)>=min)return c;AJ=true;for(var t=.04;t<=1.001;t+=.04){var x=mix(c,alvo,t);if(cr(x,fundo)>=min)return x}return alvo}
var PADRAO={ouro:['#C6A253','#1f1d16'],indigo:['#424096','#1a1957']};
/* "Padrão" = a cor escolhida nas bolinhas (as mesmas da aba Site), guardada em ui.pad; sem escolha, dourado */
var BOLAS=[['#C6A253','Dourado'],['#1F3A5F','Azul-marinho'],['#1E6B52','Verde'],['#7A1F3D','Vinho'],['#333B45','Grafite'],['#5B3F8C','Roxo'],['#B5532F','Terracota'],['#0F6E7A','Petróleo']];
function pad(){var v=String(g('ui.pad')||'').toUpperCase();return BOLAS.some(function(b){return b[0].toUpperCase()===v})?v:PADRAO.ouro[0]}
function padCores(){var v=pad();return v===PADRAO.ouro[0]?PADRAO.ouro:[v,mix(v,'#101014',.72)]}
function cores(){var a=g('ui.cor1'),b=g('ui.cor2');return[HEX.test(a||'')?a:PADRAO.ouro[0],HEX.test(b||'')?b:PADRAO.ouro[1]]}
var FIXO_L={card:'#ffffff',tx:'#1b1b22',mut:'#5d5d6b',okbg:'#eaf5ea',warn:'#fff3cd',warnbd:'#e6c55a',red:'#b3261e',ok:'#2e7d32',cred:'#b3261e',credbg:'#fdecea',cok:'#2e7d32',cokbg:'#e8f4e5',cblue:'#2f5d8a',cbluebg:'#e9f1f9',cai:'#7a4fa3',caibg:'#f3eafb',cwarn:'#8a6b22',cwarnbg:'#f8efd2'};
var FIXO_D={tx:'#ece9f2',mut:'#a8a3b8',okbg:'#14261a',warn:'#33290f',warnbd:'#8a7424',red:'#ff8a80',ok:'#7fd18a',cred:'#ff8a80',credbg:'#341a1a',cok:'#7fd18a',cokbg:'#14261a',cblue:'#8fbbe6',cbluebg:'#16222e',cai:'#c795ef',caibg:'#251b30',cwarn:'#f1b65e',cwarnbg:'#33290f'};
var NOMES={ouro:'--ouro',ouro2:'--ouro2',bg:'--bg',card:'--card',tx:'--tx',mut:'--mut',bd:'--bd',up:'--up',okbg:'--okbg',sel:'--sel',warn:'--warn',warnbd:'--warnbd',red:'--red',ok:'--ok',hdr:'--hdr',hdrtx:'--hdrtx',pl:'--pl',tint:'--tint',on:'--on',sh:'--sh',cred:'--c-red',credbg:'--c-redbg',cok:'--c-ok',cokbg:'--c-okbg',cblue:'--c-blue',cbluebg:'--c-bluebg',cai:'--c-ai',caibg:'--c-aibg',cwarn:'--c-warn',cwarnbg:'--c-warnbg'};
function decl(o,dark){return Object.keys(o).map(function(k){return NOMES[k]+':'+o[k]}).join(';')+';color-scheme:'+(dark?'dark':'light')}
function claro(c1,c2){var o={};for(var k in FIXO_L)o[k]=FIXO_L[k];
  /* principal: sempre visível sobre o fundo branco dos cartões; texto escuro ou branco, o que contrastar mais; tom de texto/ícone legível (4,5:1) */
  var f=garante(c1,'#ffffff',1.4,'#000000');
  o.bg=mix('#f6f6f6',c1,.07);o.bd=mix('#e2e2e2',c1,.2);o.up=mix('#ffffff',c1,.035);o.sel=mix('#ffffff',c1,.1);
  var t=lum(f)>.3?mix(f,'#000000',.4):f;['#ffffff',o.bg,o.up,o.sel].forEach(function(sf){t=garante(t,sf,4.5,'#000000')});o.ouro=f;o.ouro2=t;
  /* cabeçalho: os textos e ícones dele são claros, então a cor precisa ser escura o bastante para sustentá-los */
  var h=garante(c2,'#ffffff',7,'#000000');
  o.hdr=h;o.hdrtx=melhor(h,'#1b1b22',mix('#ffffff',h,.14));o.pl=mix(f,'#ffffff',.45);o.tint=ra(f,.13);o.on=melhor(f,'#1b1b22','#ffffff');o.sh='0 1px 2px '+ra(h,.07)+',0 8px 24px '+ra(h,.08);return o}
function escuro(c1,c2){var o={};for(var k in FIXO_D)o[k]=FIXO_D[k];
  var p=lum(c1)<.22?mix(c1,'#ffffff',.38):c1;o.bg=mix('#0d0d10',c1,.05);o.card=mix('#16161a',c1,.07);o.bd=mix('#2a2a30',c1,.14);o.up=mix('#1c1c21',c1,.07);o.sel=mix('#1c1c21',c1,.18);
  p=garante(p,o.card,3,'#ffffff');o.ouro=p;var t=mix(p,'#ffffff',.22);[o.card,o.bg,o.up,o.sel].forEach(function(sf){t=garante(t,sf,4.5,'#ffffff')});o.ouro2=t;
  var h=garante(mix(c2,'#000000',.3),'#ffffff',7,'#000000');o.hdr=h;o.hdrtx=melhor(h,'#1b1b22',mix('#ffffff',h,.14));o.pl=mix(p,'#ffffff',.4);o.tint=ra(p,.16);o.on=melhor(p,'#1b1b22','#ffffff');o.sh='0 1px 2px rgba(0,0,0,.4),0 8px 24px rgba(0,0,0,.35)';return o}
/* em qual modo o sistema precisou ajustar as cores escolhidas para manter a legibilidade */
function ajustes(c1,c2){AJ=false;claro(c1,c2);var a=AJ;AJ=false;escuro(c1,c2);var b=AJ;AJ=false;return{claro:a,escuro:b}}
function css(c1,c2){var A='html:root[data-pal="custom"]';
  return A+'{'+decl(claro(c1,c2),false)+'}@media (prefers-color-scheme:dark){'+A+':not([data-modo="claro"]){'+decl(escuro(c1,c2),true)+'}}'+A+'[data-modo="escuro"]{'+decl(escuro(c1,c2),true)+'}'+regraOn(c1,c2)}
function regraOn(c1,c2){var AU=':not([data-modo="claro"]):not([data-modo="escuro"])',R='',
  /* peças que usam a cor principal como fundo, mas fixam a cor do texto no CSS da tela (branco ou quase preto): com cores escolhidas pelo usuário o texto passa a seguir --on, que sempre contrasta */
  X='.btn:not(.sec):not(.perigo),.abas button.on:not([role="tab"]),.chip.on,.seg button.on,#bOrg.on,.mods button:hover,.mods a:hover,a.big:hover,button.big:hover,a.cl:hover,button.cl:hover';
  function regra(w){return w+' '+X.split(',').join(','+w+' ').replace(/^/,'')+'{color:var(--on)}'}
  R+=regra('html[data-pal="custom"][data-modo="claro"]')+regra('html[data-pal="custom"][data-modo="escuro"]');
  R+='@media (prefers-color-scheme:light){'+regra('html[data-pal="custom"]'+AU)+'}@media (prefers-color-scheme:dark){'+regra('html[data-pal="custom"]'+AU)+'}';
  /* demais botões: texto sobre a cor principal só quando ela é clara (texto branco ilegível). Especificidade baixa: perde para .seg button, .kpi, .chip... */
  var oc=claro(c1,c2).on,oe=escuro(c1,c2).on;
  function baixa(w){return 'html:where('+w+') .btn:where(:not(.sec):not(.perigo)),html:where('+w+') button:where(:not(.sec):not(.perigo)){color:var(--on)}'}
  if(oc!=='#ffffff')R+=baixa('[data-pal="custom"][data-modo="claro"]')+'@media (prefers-color-scheme:light){'+baixa('[data-pal="custom"]'+AU)+'}';
  if(oe!=='#ffffff')R+=baixa('[data-pal="custom"][data-modo="escuro"]')+'@media (prefers-color-scheme:dark){'+baixa('[data-pal="custom"]'+AU)+'}';
  return R}
var LOG=DEF;
function ap(){var p=g('ui.pal')||DEF,m=g('ui.modo')||'auto',i=g('ui.icones')||DEFI;
  if(p!=='ouro'&&p!=='indigo'&&p!=='custom')p=DEF;
  LOG=p;var proprio=p==='ouro'&&pad()!==PADRAO.ouro[0];if(proprio)p='custom';
  d.setAttribute('data-pal',p);if(m==='claro'||m==='escuro')d.setAttribute('data-modo',m);else d.removeAttribute('data-modo');
  d.setAttribute('data-icones',i==='visual'?'visual':'min');
  /* cores internas dos botões minimalistas do menu: traço do ícone (--ic-fg) e fundo do botão (--ic-bg); só valem no conjunto Minimalista */
  var f=g('ui.ic1'),k=g('ui.ic2'),mini=i!=='visual';
  /* o ícone precisa contrastar com o fundo do botão (3:1); se não contrasta, o sistema escolhe preto ou branco sozinho */
  var fo=mini&&HEX.test(f||''),ko=mini&&HEX.test(k||'');
  if(fo||ko){var up='';try{up=(getComputedStyle(d).getPropertyValue('--up')||'').trim()}catch(e){}
    var fb=ko?k:(HEX.test(up)?up:null);
    if(fo&&fb&&cr(f,fb)<3)f=melhor(fb,'#1b1b22','#ffffff')}
  if(fo)d.style.setProperty('--ic-fg',f);else d.style.removeProperty('--ic-fg');
  if(ko)d.style.setProperty('--ic-bg',k);else d.style.removeProperty('--ic-bg');
  var mn=g('ui.menu');d.setAttribute('data-menu',mn==='centro'||mn==='lat-esq'||mn==='lat-dir'?mn:'padrao');/* valores antigos (esq/dir = alinhamento no topo) viram Padrão */
  var st=document.getElementById('pal-custom');
  if(p==='custom'){var c=proprio?padCores():cores();if(!st){st=document.createElement('style');st.id='pal-custom';(document.head||d).appendChild(st)}var t=css(c[0],c[1]);if(st.textContent!==t)st.textContent=t}
  else if(st)st.remove()}
ap();
addEventListener('storage',function(e){if(!e.key||/^ui\./.test(e.key))ap()});
addEventListener('message',function(e){var x=e.data;if(x&&x.loc==='tema'){['pal','modo','icones','cor1','cor2','pad'].forEach(function(k){if(x[k])mem['ui.'+k]=x[k]});ap()}});
function envia(){var m={loc:'tema',pal:g('ui.pal'),modo:g('ui.modo'),icones:g('ui.icones'),cor1:g('ui.cor1'),cor2:g('ui.cor2'),pad:g('ui.pad')};
  try{[].forEach.call(document.querySelectorAll('iframe'),function(f){try{f.contentWindow.postMessage(m,'*')}catch(e){}})}catch(e){}}
window.UI_TEMA={pal:function(){return LOG},bolas:BOLAS,pad:pad,padCores:padCores,setPad:function(v){s('ui.pad',v);s('ui.pal','ouro');ap();envia()},modo:function(){return d.getAttribute('data-modo')||'auto'},icones:function(){return d.getAttribute('data-icones')},menu:function(){return d.getAttribute('data-menu')||'padrao'},
 cores:function(){return cores()},padrao:PADRAO,ajustes:function(){var c=cores();return ajustes(c[0],c[1])},
 set:function(p,m){if(p)s('ui.pal',p);if(m)s('ui.modo',m);ap();envia()},
 setIcones:function(i){s('ui.icones',i);ap();envia()},
 icCores:function(){var f=g('ui.ic1'),k=g('ui.ic2');return[HEX.test(f||'')?f:null,HEX.test(k||'')?k:null]},
 setIc:function(f,k){if(HEX.test(f||''))s('ui.ic1',f);if(HEX.test(k||''))s('ui.ic2',k);ap()},
 restauraIc:function(){['ui.ic1','ui.ic2'].forEach(function(x){try{localStorage.removeItem(x)}catch(e){}delete mem[x]});ap()},
 setMenu:function(m){s('ui.menu',m==='centro'||m==='lat-esq'||m==='lat-dir'?m:'padrao');ap()},
 setCores:function(c1,c2){if(HEX.test(c1||''))s('ui.cor1',c1);if(HEX.test(c2||''))s('ui.cor2',c2);s('ui.pal','custom');ap();envia()},
 restaurar:function(p){s('ui.pal',p||DEF);try{localStorage.removeItem('ui.cor1');localStorage.removeItem('ui.cor2')}catch(e){}delete mem['ui.cor1'];delete mem['ui.cor2'];ap();envia()}};
if(window.top!==window){addEventListener('keydown',function(e){if((e.ctrlKey||e.metaKey)&&!e.altKey&&String(e.key).toLowerCase()==='k'){e.preventDefault();try{parent.postMessage({loc:'abrir-busca'},'*')}catch(x){}}})}
})();
