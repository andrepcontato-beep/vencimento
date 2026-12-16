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
var PADRAO={ouro:['#C6A253','#1f1d16'],indigo:['#424096','#1a1957']};
function cores(){var a=g('ui.cor1'),b=g('ui.cor2');return[HEX.test(a||'')?a:PADRAO.ouro[0],HEX.test(b||'')?b:PADRAO.ouro[1]]}
var FIXO_L={card:'#ffffff',tx:'#1b1b22',mut:'#5d5d6b',okbg:'#eaf5ea',warn:'#fff3cd',warnbd:'#e6c55a',red:'#b3261e',ok:'#2e7d32',cred:'#b3261e',credbg:'#fdecea',cok:'#2e7d32',cokbg:'#e8f4e5',cblue:'#2f5d8a',cbluebg:'#e9f1f9',cai:'#7a4fa3',caibg:'#f3eafb',cwarn:'#8a6b22',cwarnbg:'#f8efd2'};
var FIXO_D={tx:'#ece9f2',mut:'#a8a3b8',okbg:'#14261a',warn:'#33290f',warnbd:'#8a7424',red:'#ff8a80',ok:'#7fd18a',cred:'#ff8a80',credbg:'#341a1a',cok:'#7fd18a',cokbg:'#14261a',cblue:'#8fbbe6',cbluebg:'#16222e',cai:'#c795ef',caibg:'#251b30',cwarn:'#f1b65e',cwarnbg:'#33290f'};
var NOMES={ouro:'--ouro',ouro2:'--ouro2',bg:'--bg',card:'--card',tx:'--tx',mut:'--mut',bd:'--bd',up:'--up',okbg:'--okbg',sel:'--sel',warn:'--warn',warnbd:'--warnbd',red:'--red',ok:'--ok',hdr:'--hdr',hdrtx:'--hdrtx',pl:'--pl',tint:'--tint',on:'--on',sh:'--sh',cred:'--c-red',credbg:'--c-redbg',cok:'--c-ok',cokbg:'--c-okbg',cblue:'--c-blue',cbluebg:'--c-bluebg',cai:'--c-ai',caibg:'--c-aibg',cwarn:'--c-warn',cwarnbg:'--c-warnbg'};
function decl(o,dark){return Object.keys(o).map(function(k){return NOMES[k]+':'+o[k]}).join(';')+';color-scheme:'+(dark?'dark':'light')}
function claro(c1,c2){var o={};for(var k in FIXO_L)o[k]=FIXO_L[k];
  o.ouro=c1;o.ouro2=lum(c1)>.3?mix(c1,'#000000',.4):c1;o.bg=mix('#f6f6f6',c1,.07);o.bd=mix('#e2e2e2',c1,.2);o.up=mix('#ffffff',c1,.035);o.sel=mix('#ffffff',c1,.1);
  o.hdr=c2;o.hdrtx=lum(c2)>.5?'#1b1b22':mix('#ffffff',c2,.14);o.pl=mix(c1,'#ffffff',.45);o.tint=ra(c1,.13);o.on=lum(c1)>.4?'#1b1b22':'#ffffff';o.sh='0 1px 2px '+ra(c2,.07)+',0 8px 24px '+ra(c2,.08);return o}
function escuro(c1,c2){var o={};for(var k in FIXO_D)o[k]=FIXO_D[k];
  var p=lum(c1)<.22?mix(c1,'#ffffff',.38):c1;o.ouro=p;o.ouro2=mix(p,'#ffffff',.22);o.bg=mix('#0d0d10',c1,.05);o.card=mix('#16161a',c1,.07);o.bd=mix('#2a2a30',c1,.14);o.up=mix('#1c1c21',c1,.07);o.sel=mix('#1c1c21',c1,.18);
  var h=mix(c2,'#000000',.3);o.hdr=h;o.hdrtx=lum(h)>.5?'#1b1b22':mix('#ffffff',h,.14);o.pl=mix(p,'#ffffff',.4);o.tint=ra(p,.16);o.on=lum(p)>.4?'#1b1b22':'#ffffff';o.sh='0 1px 2px rgba(0,0,0,.4),0 8px 24px rgba(0,0,0,.35)';return o}
function css(c1,c2){var A='html:root[data-pal="custom"]';
  return A+'{'+decl(claro(c1,c2),false)+'}@media (prefers-color-scheme:dark){'+A+':not([data-modo="claro"]){'+decl(escuro(c1,c2),true)+'}}'+A+'[data-modo="escuro"]{'+decl(escuro(c1,c2),true)+'}'+regraOn(c1,c2)}
function regraOn(c1,c2){var oc=claro(c1,c2).on,oe=escuro(c1,c2).on,R='',AU=':not([data-modo="claro"]):not([data-modo="escuro"])';
  /* texto sobre a cor principal: só quando ela é clara (texto branco ilegível). Especificidade baixa: perde para .seg button, .kpi, .chip... */
  function regra(w){return 'html:where('+w+') .btn:where(:not(.sec):not(.perigo)),html:where('+w+') button:where(:not(.sec):not(.perigo)){color:var(--on)}'}
  if(oc!=='#ffffff')R+=regra('[data-pal="custom"][data-modo="claro"]')+'@media (prefers-color-scheme:light){'+regra('[data-pal="custom"]'+AU)+'}';
  if(oe!=='#ffffff')R+=regra('[data-pal="custom"][data-modo="escuro"]')+'@media (prefers-color-scheme:dark){'+regra('[data-pal="custom"]'+AU)+'}';
  return R}
function ap(){var p=g('ui.pal')||DEF,m=g('ui.modo')||'auto',i=g('ui.icones')||DEFI;
  if(p!=='ouro'&&p!=='indigo'&&p!=='custom')p=DEF;
  d.setAttribute('data-pal',p);if(m==='claro'||m==='escuro')d.setAttribute('data-modo',m);else d.removeAttribute('data-modo');
  d.setAttribute('data-icones',i==='visual'?'visual':'min');
  var mn=g('ui.menu');d.setAttribute('data-menu',mn==='centro'||mn==='lat-esq'||mn==='lat-dir'?mn:'padrao');/* valores antigos (esq/dir = alinhamento no topo) viram Padrão */
  var st=document.getElementById('pal-custom');
  if(p==='custom'){var c=cores();if(!st){st=document.createElement('style');st.id='pal-custom';(document.head||d).appendChild(st)}var t=css(c[0],c[1]);if(st.textContent!==t)st.textContent=t}
  else if(st)st.remove()}
ap();
addEventListener('storage',function(e){if(!e.key||/^ui\./.test(e.key))ap()});
addEventListener('message',function(e){var x=e.data;if(x&&x.loc==='tema'){['pal','modo','icones','cor1','cor2'].forEach(function(k){if(x[k])mem['ui.'+k]=x[k]});ap()}});
function envia(){var m={loc:'tema',pal:g('ui.pal'),modo:g('ui.modo'),icones:g('ui.icones'),cor1:g('ui.cor1'),cor2:g('ui.cor2')};
  try{[].forEach.call(document.querySelectorAll('iframe'),function(f){try{f.contentWindow.postMessage(m,'*')}catch(e){}})}catch(e){}}
window.UI_TEMA={pal:function(){return d.getAttribute('data-pal')},modo:function(){return d.getAttribute('data-modo')||'auto'},icones:function(){return d.getAttribute('data-icones')},menu:function(){return d.getAttribute('data-menu')||'padrao'},
 cores:function(){return cores()},padrao:PADRAO,
 set:function(p,m){if(p)s('ui.pal',p);if(m)s('ui.modo',m);ap();envia()},
 setIcones:function(i){s('ui.icones',i);ap();envia()},
 setMenu:function(m){s('ui.menu',m==='centro'||m==='lat-esq'||m==='lat-dir'?m:'padrao');ap()},
 setCores:function(c1,c2){if(HEX.test(c1||''))s('ui.cor1',c1);if(HEX.test(c2||''))s('ui.cor2',c2);s('ui.pal','custom');ap();envia()},
 restaurar:function(p){s('ui.pal',p||DEF);try{localStorage.removeItem('ui.cor1');localStorage.removeItem('ui.cor2')}catch(e){}delete mem['ui.cor1'];delete mem['ui.cor2'];ap();envia()}};
if(window.top!==window){addEventListener('keydown',function(e){if((e.ctrlKey||e.metaKey)&&!e.altKey&&String(e.key).toLowerCase()==='k'){e.preventDefault();try{parent.postMessage({loc:'abrir-busca'},'*')}catch(x){}}})}
})();
