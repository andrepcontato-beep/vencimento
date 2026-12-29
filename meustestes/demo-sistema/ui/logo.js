/* Logo do escritório: tira o fundo de uma cor só, corta as sobras e mostra no topo (ao lado do olho) e na tela de entrada.
   A logo não é dado de cliente: fica também neste navegador, porque a tela de entrada aparece antes de abrir o cofre */
(function(){
const K='ui.logo',PAD='perfis/andrelocatelli/logo.png',abre=u=>new Promise((ok,er)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>er(new Error('Não consegui abrir essa imagem.'));i.src=u});
const tela=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},med=a=>a.sort((x,y)=>x-y)[a.length>>1];
/* devolve {uri, tirou, motivo}: tirou=false quando já era transparente ou quando o fundo não é liso (foto, degradê) */
async function semFundo(uri){
  const i=await abre(uri),w=i.naturalWidth,h=i.naturalHeight,c=tela(w,h),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(i,0,0);const I=g.getImageData(0,0,w,h),d=I.data;
  const B=[];for(let x=0;x<w;x++)B.push(x*4,((h-1)*w+x)*4);for(let y=1;y<h-1;y++)B.push(y*w*4,(y*w+w-1)*4);
  const vaz=B.filter(p=>d[p+3]<16).length/B.length;let tirou=false,motivo='';
  if(vaz<.4){const cor=[0,1,2].map(k=>med(B.map(p=>d[p+k]))),dist=p=>Math.max(Math.abs(d[p]-cor[0]),Math.abs(d[p+1]-cor[1]),Math.abs(d[p+2]-cor[2]));
    if(B.filter(p=>dist(p)<30).length/B.length<.82)motivo='O fundo dessa imagem não é de uma cor só, então não consegui tirar. Usei como veio.';
    else{let resta=0;const a=new Uint8ClampedArray(d),D=new Uint8Array(w*h);for(let n=0;n<D.length;n++)D[n]=dist(n*4);
      /* na borda, o ponto é mistura da logo com o fundo: usa a cor cheia do vizinho e a mistura vira transparência (sem fiapo em volta) */
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){const n=y*w+x,p=n*4;let borda=false,M=D[n],mp=p;
        for(let v=-2;v<=2;v++)for(let u=-2;u<=2;u++){const X=x+u,Y=y+v;if(X<0||Y<0||X>=w||Y>=h)continue;const m=Y*w+X;if(D[m]<18)borda=true;if(D[m]>M){M=D[m];mp=m*4}}
        const q=D[n]<18?0:borda&&M>40?Math.min(1,D[n]/M):Math.min(1,(D[n]-18)/22);if(borda&&q>0){a[p]=d[mp];a[p+1]=d[mp+1];a[p+2]=d[mp+2]}a[p+3]=d[p+3]*q;if(q>.5)resta++}
      if(resta<w*h*.003)motivo='A logo tem quase a mesma cor do fundo, então não consegui separar. Usei como veio.';else{d.set(a);g.putImageData(I,0,0);tirou=true}}}
  let x0=w,y0=h,x1=-1,y1=-1;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>24){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  if(x1<0)return{uri,tirou:false,motivo:'A imagem está vazia.'};
  const o=tela(x1-x0+1,y1-y0+1);o.getContext('2d').drawImage(c,-x0,-y0);return{uri:o.toDataURL('image/png'),tirou,motivo}}
const lin=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)},lumi=(r,g,b)=>.2126*lin(r)+.7152*lin(g)+.0722*lin(b),ctr=(a,b)=>(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
/* luminosidade dos pontos visíveis, para saber se a logo some em cima de uma cor */
async function tons(uri){const i=await abre(uri),k=Math.min(1,90/Math.max(i.naturalWidth,i.naturalHeight)),w=Math.max(1,Math.round(i.naturalWidth*k)),h=Math.max(1,Math.round(i.naturalHeight*k)),c=tela(w,h),g=c.getContext('2d');g.drawImage(i,0,0,w,h);const d=g.getImageData(0,0,w,h).data,L=[];for(let p=0;p<d.length;p+=4)if(d[p+3]>120)L.push(lumi(d[p],d[p+1],d[p+2]));return{L,r:i.naturalWidth/i.naturalHeight}}
const some=(t,f)=>t.L.length&&t.L.filter(l=>ctr(l,f)<1.7).length/t.L.length>.5;
async function menor(uri,m){const i=await abre(uri),k=Math.min(1,m/Math.max(i.naturalWidth,i.naturalHeight)),c=tela(Math.max(1,Math.round(i.naturalWidth*k)),Math.max(1,Math.round(i.naturalHeight*k)));c.getContext('2d').drawImage(i,0,0,c.width,c.height);return c.toDataURL('image/png')}
const fundo=e=>{while(e){const m=getComputedStyle(e).backgroundColor.match(/[\d.]+/g);if(m&&(m[3]===undefined||+m[3]>.5))return lumi(+m[0],+m[1],+m[2]);e=e.parentElement}return 1};
let atual=null;
async function pinta(){
  const alvos=[[document.querySelector('.top .mark img'),document.querySelector('.top')],[document.querySelector('#login .logo'),document.body]],uri=atual||PAD;let t=null;if(atual)try{t=await tons(atual)}catch(e){return}
  for(const [im,pai] of alvos){if(!im)continue;if(im.getAttribute('src')!==uri)im.src=uri;im.classList.toggle('lgx',!!t);const cx=t&&some(t,fundo(pai)),cl=cx&&t.L.reduce((a,b)=>a+b,0)/t.L.length<.4;im.classList.toggle('cha',!!cl);im.classList.toggle('che',!!(cx&&!cl));const b=im.closest('.mark');if(b)b.classList.toggle('larga',!!(t&&t.r>1.25))}}
async function aplica(uri){
  if(uri){try{uri=await menor((await semFundo(uri)).uri,420)}catch(e){uri=null}}
  atual=uri||null;try{if(atual)localStorage.setItem(K,atual);else localStorage.removeItem(K)}catch(e){}
  return pinta()}
/* lê do cofre (outro aparelho pode ter trocado); sem rascunho de site ou sem logo enviada, vale a do sistema */
async function doCofre(){try{const x=await COFRE.site(),u=x&&x.S&&(x.S.logoT||x.S.logo)||null;await aplica(u)}catch(e){}}
window.LOGOX={semFundo,aplica,doCofre,pinta,tons,some};
if(document.querySelector('.top .mark img')){try{atual=localStorage.getItem(K)||null}catch(e){}
  if(atual)pinta();new MutationObserver(()=>{if(atual)pinta()}).observe(document.documentElement,{attributes:true,attributeFilter:['data-pal','data-ver','style']})}
})();
