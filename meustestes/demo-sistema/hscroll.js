/* Barra de rolagem horizontal "grudada" no pé da tela para tabelas largas (.tw).
   A barra de verdade fica embaixo da tabela, que pode estar muito abaixo da dobra. Esta cópia fica no pé da janela enquanto a de verdade
   não aparece, some aos poucos ao chegar perto dela e não existe quando a tabela cabe na largura. Funciona também dentro do iframe da casca
   (considera a parte do quadro que está realmente visível na janela de cima, e a faixa vermelha da demonstração). */
(function(){
  var SEL='.tw',FADE=90,itens=[],agenda=false,P=null,FE=null;
  try{if(window.parent&&window.parent!==window){FE=window.frameElement;void window.parent.document;P=window.parent}}catch(e){P=null;FE=null}
  var st=document.createElement('style');
  st.textContent='.hsb{position:fixed;z-index:40;height:16px;overflow-x:auto;overflow-y:hidden;box-sizing:content-box;background:var(--card,#fff);border:0;border-top:1px solid var(--bd,#ddd);border-radius:10px;box-shadow:0 -6px 14px rgba(0,0,0,.1);opacity:0;visibility:hidden;transition:opacity .18s;scrollbar-color:var(--ouro2,#8a6b22) var(--up,#f3f3f3)}.hsb>div{height:1px}@media print{.hsb{display:none!important}}';
  (document.head||document.documentElement).appendChild(st);
  /* até onde (em px, a partir do topo deste documento) a janela mostra de fato o conteúdo */
  function fim(){var h=window.innerHeight;
    if(P&&FE){try{var r=FE.getBoundingClientRect(),lim=P.innerHeight,d=P.document.getElementById('demoBar');
      if(d&&d.offsetHeight&&P.getComputedStyle(d).position==='fixed')lim-=d.offsetHeight;
      h=Math.min(h,lim-r.top)}catch(e){}}
    return h}
  function liga(w){
    if(w._hsb)return;var b=document.createElement('div'),i=document.createElement('div'),it={w:w,b:b,i:i,t:0};
    b.className='hsb';b.setAttribute('aria-hidden','true');b.tabIndex=-1;b.appendChild(i);document.body.appendChild(b);w._hsb=it;itens.push(it);
    b.addEventListener('scroll',function(){if(it.t)return;it.t=1;w.scrollLeft=b.scrollLeft;requestAnimationFrame(function(){it.t=0})});
    w.addEventListener('scroll',function(){if(it.t)return;it.t=1;b.scrollLeft=w.scrollLeft;requestAnimationFrame(function(){it.t=0})},{passive:true});
    if(window.ResizeObserver){var ro=new ResizeObserver(pede);ro.observe(w);if(w.firstElementChild)ro.observe(w.firstElementChild);it.ro=ro}}
  function solta(it){try{it.ro&&it.ro.disconnect()}catch(e){}if(it.b.parentNode)it.b.parentNode.removeChild(it.b);itens.splice(itens.indexOf(it),1)}
  function atualiza(){agenda=false;
    [].forEach.call(document.querySelectorAll(SEL),liga);
    var F=fim(),H=window.innerHeight;
    itens.slice().forEach(function(it){var w=it.w;if(!w.isConnected){solta(it);return}
      var cw=w.clientWidth,sw=w.scrollWidth,r=w.getBoundingClientRect(),
          abaixo=r.bottom-F,                 /* quanto da base da tabela (onde fica a barra de verdade) ainda está abaixo do pé visível */
          ok=cw>0&&sw>cw+2&&r.top<F-40&&F>60,
          op=ok?Math.max(0,Math.min(1,abaixo/FADE)):0,s=it.b.style;
      if(ok){it.i.style.width=sw+'px';s.left=Math.round(r.left)+'px';s.width=cw+'px';s.bottom=Math.max(0,Math.round(H-F))+'px';
        if(Math.abs(it.b.scrollLeft-w.scrollLeft)>1&&!it.t)it.b.scrollLeft=w.scrollLeft}
      s.opacity=op;s.visibility=op>0?'visible':'hidden';s.pointerEvents=op>.35?'auto':'none'})}
  function pede(){if(!agenda){agenda=true;requestAnimationFrame(atualiza)}}
  addEventListener('scroll',pede,{passive:true,capture:true});addEventListener('resize',pede);
  if(P){try{P.addEventListener('scroll',pede,{passive:true});P.addEventListener('resize',pede)}catch(e){}}
  try{new MutationObserver(pede).observe(document.body,{childList:true,subtree:true})}catch(e){}
  pede();addEventListener('load',pede)
})();
