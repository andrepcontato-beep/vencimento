/* Olho: ofusca SÓ (1) os últimos 8 dígitos do CPF, (2) valores em R$ e (3) telefones. Nada mais.
   Com o olho ligado, esses trechos são embrulhados em <span class="ox"> (borrado); com o olho desligado o texto volta exatamente como era.
   Vale para a tela principal e para as telas embutidas (Financeiro, Processos, Escritório); o estado fica em sessionStorage 'cofre.olho'
   (o mesmo de sempre: 1 = ocultar, 0 = mostrar) e a tela principal avisa as embutidas por postMessage {loc:'olho',v}. */
(function(){
  var ON=true;try{ON=sessionStorage.getItem('cofre.olho')!=='0'}catch(e){}
  var html=document.documentElement;
  /* ---- o que é sensível ---- */
  var RS='-?R\\$\\s?-?\\d+(?:\\.\\d{3})*(?:,\\d{1,2})?(?:\\s?(?:mil|milh(?:ão|ões|ao|oes)))?';
  var CPF='(?<![\\d.])\\d{3}\\.\\d{3}\\.\\d{3}-\\d{2}(?!\\d)';
  var TEL='(?:\\+55\\s?)?\\(\\d{2}\\)\\s?9?\\d{4}[-\\s]?\\d{4}(?!\\d)|\\+55\\s?\\d{2}\\s?9?\\d{4}[-\\s]?\\d{4}(?!\\d)|(?<!\\d)\\d{2}\\s9\\d{4}[-\\s]?\\d{4}(?!\\d)|(?<![\\d.\\-/,])9?\\d{4}-\\d{4}(?![\\d\\-])|(?<!\\d)55\\d{2}9?\\d{8}(?!\\d)';
  var CPF11='(?<![\\d.\\-/,])\\d{11}(?![\\d.\\-/,])';
  var RX=new RegExp('('+RS+')|('+CPF+')|('+TEL+')|('+CPF11+')','g');
  var PRE=/R\$|\d{3}\.\d{3}\.\d{3}|\(\d{2}\)|\d{4}-\d{4}|\+55|\d{11,13}|\d{2}\s9\d{4}/;
  /* devolve [{i,n}] = trechos a borrar dentro do texto */
  function trechos(t){
    if(!PRE.test(t))return null;var out=[],m;RX.lastIndex=0;
    while((m=RX.exec(t))){
      if(m[1])out.push({i:m.index,n:m[1].length});                                  /* R$ — o valor todo */
      else if(m[2])out.push({i:m.index+3,n:m[2].length-3});                         /* CPF formatado — mantém só os 3 primeiros dígitos */
      else if(m[3])out.push({i:m.index,n:m[3].length});                             /* telefone — o número todo */
      else if(m[4])out.push({i:m.index+3,n:m[4].length-3});                         /* CPF só com números — mantém 3 */
      if(m[0].length===0)RX.lastIndex++;
    }
    return out.length?out:null}
  var SKIP={SCRIPT:1,STYLE:1,TEXTAREA:1,OPTION:1,SELECT:1,NOSCRIPT:1,TITLE:1,HEAD:1,CANVAS:1,SVG:1,MATH:1,IFRAME:1,OBJECT:1};
  var HTMLNS='http://www.w3.org/1999/xhtml';
  function pula(n){for(var e=n.parentNode;e&&e!==document;e=e.parentNode){if(e.nodeType!==1)continue;if(SKIP[e.nodeName]||(e.namespaceURI&&e.namespaceURI!==HTMLNS)||e.classList.contains('ox')||e.hasAttribute('data-no-olho')||e.isContentEditable)return true}return false}
  var busy=false;
  function embrulha(tn){
    var t=tn.nodeValue,L=trechos(t);if(!L||pula(tn))return;
    var f=document.createDocumentFragment(),p=0;
    L.forEach(function(r){if(r.i>p)f.appendChild(document.createTextNode(t.slice(p,r.i)));
      var s=document.createElement('span');s.className='ox';s.textContent=t.substr(r.i,r.n);f.appendChild(s);p=r.i+r.n});
    if(p<t.length)f.appendChild(document.createTextNode(t.slice(p)));
    tn.parentNode.replaceChild(f,tn)}
  function varre(raiz){
    if(!raiz)return;
    if(raiz.nodeType===3){embrulha(raiz);return}
    if(raiz.nodeType!==1||raiz.classList&&raiz.classList.contains('ox'))return;
    var w=document.createTreeWalker(raiz,NodeFilter.SHOW_TEXT,null),a=[],n;
    while((n=w.nextNode()))a.push(n);
    a.forEach(embrulha);
    campos(raiz)}
  /* campos de formulário: não dá para borrar só um pedaço; borra o campo inteiro (some ao focar para poder digitar) */
  var DICA=/cpf|cnpj|tel|fone|whats|cel|valor|honor|pago|pagamento|receb|despesa|r\$/i;
  function sensivelCampo(el){
    if(el.type==='password'||el.type==='checkbox'||el.type==='radio'||el.type==='button'||el.type==='submit'||el.type==='date'||el.type==='file')return false;
    var v=el.value||'';if(v&&trechos(v))return true;
    if(el.type==='tel')return !!v;
    return !!v&&DICA.test([el.id,el.name,el.getAttribute('data-k'),el.placeholder,el.getAttribute('aria-label')].join(' '))}
  function campos(raiz){
    var l=raiz.nodeType===1?[].slice.call(raiz.querySelectorAll('input,textarea')):[];if(raiz.nodeType===1&&/^(INPUT|TEXTAREA)$/.test(raiz.nodeName))l.push(raiz);
    l.forEach(function(el){el.classList.toggle('oxi',ON&&sensivelCampo(el))})}
  function desembrulha(raiz){
    var l=(raiz||document).querySelectorAll('.ox');
    for(var i=0;i<l.length;i++){var s=l[i],p=s.parentNode;if(!p)continue;p.replaceChild(document.createTextNode(s.textContent),s);p.normalize()}
    [].forEach.call((raiz||document).querySelectorAll('.oxi'),function(e){e.classList.remove('oxi')})}
  /* ---- observa o que a tela redesenha ---- */
  var fila=[],agendado=false,mo=null;
  function processa(){
    agendado=false;if(!ON)return;busy=true;
    var l=fila;fila=[];
    l.forEach(function(n){if(n.isConnected!==false)varre(n)});
    if(mo)mo.takeRecords();busy=false}
  function agenda(n){fila.push(n);if(!agendado){agendado=true;(window.requestAnimationFrame||setTimeout)(processa)}}
  function liga(){
    if(mo||!document.body)return;
    mo=new MutationObserver(function(rs){if(busy||!ON)return;
      rs.forEach(function(r){
        if(r.type==='childList')r.addedNodes.forEach(function(n){if(n.nodeType===3||n.nodeType===1)agenda(n)});
        else if(r.type==='characterData'){var t=r.target;if(t.parentNode&&!(t.parentNode.classList&&t.parentNode.classList.contains('ox')))agenda(t)}
        else if(r.type==='attributes')agenda(r.target)});
    });
    mo.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['value']})}
  function desliga(){if(mo){mo.disconnect();mo=null}fila=[]}
  document.addEventListener('input',function(e){var t=e.target;if(ON&&t&&/^(INPUT|TEXTAREA)$/.test(t.nodeName))t.classList.toggle('oxi',sensivelCampo(t))},true);
  document.addEventListener('change',function(e){var t=e.target;if(ON&&t&&/^(INPUT|TEXTAREA)$/.test(t.nodeName))t.classList.toggle('oxi',sensivelCampo(t))},true);
  /* ---- liga/desliga ---- */
  var ouvintes=[];
  function aplica(){
    html.classList.toggle('olho',ON);
    if(ON){liga();busy=true;varre(document.body);if(mo)mo.takeRecords();busy=false}
    else{desliga();desembrulha(document)}
    ouvintes.forEach(function(f){try{f(ON)}catch(e){}})}
  window.OLHO={
    ligado:function(){return ON},
    set:function(v){v=!!v;try{sessionStorage.setItem('cofre.olho',v?'1':'0')}catch(e){}if(v===ON&&html.classList.contains('olho')===v)return;ON=v;aplica()},
    toggle:function(){this.set(!ON)},
    onChange:function(f){ouvintes.push(f)},
    /* reaplica depois de a tela redesenhar algo fora do observador (ex.: texto de <option>/input trocado por código) */
    varre:function(){if(ON)agenda(document.body)}};
  window.addEventListener('message',function(e){var x=e.data;if(x&&x.loc==='olho'){var v=x.v!=='0';if(v!==ON){ON=v;aplica()}}});
  function inicio(){aplica()}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',inicio);else inicio();
})();
