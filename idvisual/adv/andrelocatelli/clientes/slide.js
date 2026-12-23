/* Clientes no celular: tocar num cliente desliza a lista para o lado e abre a ficha; "← Clientes" volta para o mesmo ponto da lista. */
(function(){
  const $=s=>document.querySelector(s),fone=()=>window.matchMedia('(max-width:860px)').matches;
  const css=document.createElement('style');css.textContent=`
  @media (max-width:860px){
    #app.cols.fdet>aside{display:none}
    #app.cols:not(.fdet)>#painel{display:none}
    #app.cols.fdet>#painel{animation:clIn .28s ease both}
    #app.cols.fvolta>aside{animation:clBack .28s ease both}
    .cl-voltar{position:sticky;top:calc(var(--hdrH,64px) + 8px);z-index:20;display:flex;align-items:center;gap:8px;width:100%;margin:0 0 10px;padding:12px 14px;min-height:48px;font-size:16px;font-weight:700;color:var(--ouro2,#8a6b22);background:var(--card,#fff);border:1px solid var(--bd,#ddd);border-radius:12px;box-shadow:0 4px 14px rgba(0,0,0,.08);cursor:pointer}
    .cl-voltar svg{flex:none}
  }
  @keyframes clIn{from{transform:translateX(42px);opacity:0}to{transform:none;opacity:1}}
  @keyframes clBack{from{transform:translateX(-42px);opacity:0}to{transform:none;opacity:1}}
  @media (prefers-reduced-motion:reduce){#app.cols>#painel,#app.cols>aside{animation:none!important}}`;
  document.head.appendChild(css);
  let y=0,intent=false;
  const app=()=>$('#app');
  function abre(){const a=app();if(!a||!fone())return;y=window.scrollY||document.documentElement.scrollTop||0;a.classList.remove('fvolta');a.classList.add('fdet');window.scrollTo(0,0);barra()}
  function volta(){const a=app();if(!a)return;a.classList.remove('fdet');a.classList.add('fvolta');window.scrollTo(0,y);setTimeout(()=>a.classList.remove('fvolta'),400)}
  function barra(){const p=$('#painel');if(!p||!fone()||!app()||!app().classList.contains('fdet'))return;
    if(p.firstElementChild&&p.firstElementChild.classList&&p.firstElementChild.classList.contains('cl-voltar'))return;
    const b=document.createElement('button');b.type='button';b.className='cl-voltar';b.setAttribute('aria-label','Voltar para a lista de clientes');
    b.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg><span>Clientes</span>';
    b.onclick=volta;p.insertBefore(b,p.firstChild)}
  /* a intenção vem de um toque do usuário (não da abertura automática do primeiro cliente) */
  document.addEventListener('click',e=>{const t=e.target;if(!t||!t.closest||!fone())return;
    if(t.closest('#lista .item')||t.closest('#bNovo')||t.closest('[data-calc]')||t.closest('[data-pc]')){intent=true;setTimeout(()=>{if(intent&&$('#painel')&&$('#painel').children.length){intent=false;abre()}},90)}},true);
  function liga(){const p=$('#painel');if(!p)return setTimeout(liga,500);new MutationObserver(()=>{barra()}).observe(p,{childList:true});
    const a=app();if(a)new MutationObserver(()=>{if(!fone()){a.classList.remove('fdet','fvolta');const b=p.querySelector('.cl-voltar');if(b)b.remove()}}).observe(a,{attributes:true,attributeFilter:['hidden']});
    addEventListener('resize',()=>{if(!fone()){const a2=app();if(a2)a2.classList.remove('fdet','fvolta');const b=p.querySelector('.cl-voltar');if(b)b.remove()}})}
  liga();
  /* aberto pela busca, pelo Painel ou por um aviso: no celular também desliza para a ficha */
  window.CLSLIDE={abre,volta,fone};
  if(window.CLI&&CLI.abre){const o=CLI.abre;CLI.abre=id=>{o(id);const a=app();if(a&&fone()&&!a.classList.contains('fdet'))abre()}}
})();
