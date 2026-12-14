/* ===== Ferramentas PDF — tudo roda no navegador (pdf-lib, pdf.js, JSZip) ===== */
(function(){
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmtB=n=>n<1024?n+' B':n<1048576?(n/1024).toFixed(0)+' KB':(n/1048576).toFixed(1)+' MB';
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('on'),2800)};
window.DEMO_toast=toast;
const PL=()=>window.PDFLib,PJ=()=>window.pdfjsLib;
if(window.pdfjsLib)pdfjsLib.GlobalWorkerOptions.workerSrc=window.PDFJS_WORKER||'';

/* ---------- utilitários ---------- */
const semExt=n=>n.replace(/\.[^.]+$/,'');
const lerBuf=f=>f.arrayBuffer();
function carregaScript(url){return new Promise((ok,er)=>{if(carregaScript[url])return ok();const s=document.createElement('script');s.src=url;s.onload=()=>{carregaScript[url]=1;ok()};s.onerror=()=>er(new Error('Não consegui carregar a biblioteca ('+url.split('/').slice(-1)[0]+').'));document.head.appendChild(s)})}
async function baixar(nome,dados,mime){
  const blob=dados instanceof Blob?dados:new Blob([dados],{type:mime||'application/octet-stream'});
  try{if(window.claude&&claude.use){const d=await claude.use('downloads');if(d){await d.save({filename:nome,data:blob});return}}}catch(e){if(e&&e.code){if(e.code!=='declined')toast('Não foi possível salvar aqui ('+e.code+').');return}console.warn(e)}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=nome;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000)
}
/* faixas de páginas: "1-3, 5, 8-" → [[0,1,2],[4],[7..n-1]] */
function faixas(txt,n,aceitaVazio){
  txt=String(txt||'').trim();if(!txt){if(aceitaVazio)return[Array.from({length:n},(_,i)=>i)];throw new Error('Informe as páginas (exemplo: 1-3, 5, 8-10).')}
  return txt.split(/[,;]+/).map(p=>p.trim()).filter(Boolean).map(p=>{
    const m=p.match(/^(\d+)?\s*-\s*(\d+)?$/)||p.match(/^(\d+)$/);if(!m)throw new Error('Faixa inválida: "'+p+'". Use algo como 1-3, 5, 8-10.');
    let a,b;if(m.length===2){a=b=+m[1]}else{a=m[1]?+m[1]:1;b=m[2]?+m[2]:n}
    if(a<1||b<a||b>n)throw new Error('A faixa "'+p+'" está fora do documento (ele tem '+n+' página'+(n>1?'s':'')+').');
    return Array.from({length:b-a+1},(_,i)=>a-1+i)})
}
const rotulo=(i)=>i.length>1?(i[0]+1)+'-'+(i[i.length-1]+1):''+(i[0]+1);
async function imgBitmapCanvas(file){const url=URL.createObjectURL(file);try{const im=await new Promise((ok,er)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>er(new Error('Não consegui abrir a imagem "'+file.name+'".'));i.src=url});const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;c.getContext('2d').drawImage(im,0,0);return c}finally{URL.revokeObjectURL(url)}}
const canvasBlob=(c,tipo,q)=>new Promise((ok,er)=>c.toBlob(b=>b?ok(b):er(new Error('Falha ao gerar a imagem.')),tipo,q));
async function abrePdfJs(buf){return PJ().getDocument({data:buf.slice(0)}).promise}
async function renderPagina(pdf,n,escala,fundo){const p=await pdf.getPage(n),vp=p.getViewport({scale:escala});const c=document.createElement('canvas');c.width=Math.ceil(vp.width);c.height=Math.ceil(vp.height);const g=c.getContext('2d');g.fillStyle=fundo||'#fff';g.fillRect(0,0,c.width,c.height);await p.render({canvasContext:g,viewport:vp}).promise;return c}
async function rasteriza(buf,escala,q,prog,verbo){const pdf=await abrePdfJs(buf),out=await PL().PDFDocument.create();
  for(let i=1;i<=pdf.numPages;i++){prog&&prog((i-1)/pdf.numPages,verbo+' a página '+i+' de '+pdf.numPages+'…');
    const pg=await pdf.getPage(i),v1=pg.getViewport({scale:1}),cv=await renderPagina(pdf,i,escala);
    const jb=await canvasBlob(cv,'image/jpeg',q),im=await out.embedJpg(new Uint8Array(await jb.arrayBuffer()));
    out.addPage([v1.width,v1.height]).drawImage(im,{x:0,y:0,width:v1.width,height:v1.height});cv.width=cv.height=0}
  return out}
async function textoPaginas(buf,prog){
  const pdf=await abrePdfJs(buf),out=[];
  for(let i=1;i<=pdf.numPages;i++){
    prog&&prog((i-1)/pdf.numPages,'Lendo a página '+i+' de '+pdf.numPages+'…');
    const tc=await (await pdf.getPage(i)).getTextContent();let linhas=[],linha='',ult=null;
    for(const it of tc.items){if(!('str' in it))continue;const y=it.transform[5];
      if(ult!==null&&Math.abs(y-ult)>Math.max(2,(it.height||10)*.5)){linhas.push(linha);linha=''}
      linha+=it.str;ult=y;if(it.hasEOL){linhas.push(linha);linha='';ult=null}}
    if(linha)linhas.push(linha);out.push(linhas.map(l=>l.replace(/\s+$/,'')))
  }
  return out
}
async function addImagemPagina(doc,a,tam){
  let img;const tipo=a.file.type;
  if(tipo==='image/jpeg')img=await doc.embedJpg(new Uint8Array(await lerBuf(a.file)));
  else if(tipo==='image/png')img=await doc.embedPng(new Uint8Array(await lerBuf(a.file)));
  else{const c=await imgBitmapCanvas(a.file);img=await doc.embedPng(new Uint8Array(await (await canvasBlob(c,'image/png')).arrayBuffer()))}
  const iw=img.width,ih=img.height;let pw,ph,x,y,w,h;
  if(tam==='img'){pw=iw*.75;ph=ih*.75;x=0;y=0;w=pw;h=ph}
  else{pw=595.28;ph=841.89;if(iw>ih){[pw,ph]=[ph,pw]}const m=28,k=Math.min((pw-2*m)/iw,(ph-2*m)/ih,1.5);w=iw*k;h=ih*k;x=(pw-w)/2;y=(ph-h)/2}
  const pg=doc.addPage([pw,ph]);pg.drawImage(img,{x,y,width:w,height:h})
}
async function zip(itens){const z=new JSZip();itens.forEach(i=>z.file(i.nome,i.bytes||i.blob));return z.generateAsync({type:'blob',compression:'DEFLATE'})}
const nomeUnico=(lista,n)=>{let b=n,k=2;while(lista.includes(n)){n=b.replace(/(\.[^.]+)?$/,'-'+k+'$1');k++}return n};

/* ---------- ferramentas ---------- */
const OPT_FAIXA={k:'pag',t:'text',r:'Páginas',ph:'ex.: 1-3, 5, 8-10'};
const FERR=[
{id:'unir',g:'Organizar',ic:'🧩',nome:'Unir PDFs',d:'Junta vários PDFs (e imagens) em um só, na ordem que você definir.',aceita:'pdf+img',multi:true,min:2,
  opt:[{k:'tam',t:'select',r:'Imagens na página',v:'a4',o:[['a4','Ajustar à folha A4'],['img','Tamanho da imagem']]}],
  async run(c){const out=await PL().PDFDocument.create();let i=0;
    for(const a of c.arqs){c.prog(i/c.arqs.length,'Juntando '+a.nome+'…');
      if(a.tipo==='pdf'){const s=await PL().PDFDocument.load(a.buf,{updateMetadata:false});(await out.copyPages(s,s.getPageIndices())).forEach(p=>out.addPage(p))}
      else await addImagemPagina(out,a,c.v.tam);i++}
    return[{nome:'unido.pdf',bytes:await out.save(),info:out.getPageCount()+' páginas'}]}},
{id:'dividir',g:'Organizar',ic:'✂️',nome:'Dividir PDF',d:'Separa por faixas de páginas ou uma página por arquivo.',aceita:'pdf',
  opt:[{k:'modo',t:'select',r:'Como dividir',v:'cada',o:[['cada','Uma página por arquivo'],['faixas','Um arquivo por faixa'],['extrair','Extrair faixas em um só arquivo']]},{...OPT_FAIXA,so:'modo!=cada'}],
  async run(c){const a=c.arqs[0],s=await PL().PDFDocument.load(a.buf,{updateMetadata:false}),n=s.getPageCount(),base=semExt(a.nome);
    let grupos;if(c.v.modo==='cada')grupos=Array.from({length:n},(_,i)=>[i]);else grupos=faixas(c.v.pag,n);
    if(c.v.modo==='extrair')grupos=[[...new Set(grupos.flat())].sort((x,y)=>x-y)];
    const out=[];for(let g=0;g<grupos.length;g++){c.prog(g/grupos.length,'Gerando arquivo '+(g+1)+' de '+grupos.length+'…');
      const d=await PL().PDFDocument.create();(await d.copyPages(s,grupos[g])).forEach(p=>d.addPage(p));
      const ids=grupos[g];out.push({nome:base+(c.v.modo==='extrair'?'-extraido':'-p'+rotulo(ids))+'.pdf',bytes:await d.save(),info:ids.length+' página'+(ids.length>1?'s':'')})}
    return out}},
{id:'rotacionar',g:'Organizar',ic:'🔄',nome:'Rotacionar PDF',d:'Gira todas as páginas ou só as que você indicar.',aceita:'pdf',
  opt:[{k:'ang',t:'select',r:'Girar',v:'90',o:[['90','90° à direita'],['180','180°'],['270','90° à esquerda']]},{...OPT_FAIXA,r:'Páginas (vazio = todas)'}],
  async run(c){const a=c.arqs[0],s=await PL().PDFDocument.load(a.buf,{updateMetadata:false}),n=s.getPageCount();
    const ids=new Set(faixas(c.v.pag,n,true).flat()),ps=s.getPages();
    ids.forEach(i=>{const at=ps[i].getRotation().angle;ps[i].setRotation(PL().degrees((at+ +c.v.ang)%360))});
    return[{nome:semExt(a.nome)+'-girado.pdf',bytes:await s.save(),info:ids.size+' página'+(ids.size>1?'s girada':' girada')+(ids.size>1?'s':'')}]}},
{id:'remover',g:'Organizar',ic:'🗑️',nome:'Remover páginas',d:'Tira do arquivo as páginas que você não quer.',aceita:'pdf',
  opt:[{...OPT_FAIXA,r:'Páginas a remover'}],
  async run(c){const a=c.arqs[0],s=await PL().PDFDocument.load(a.buf,{updateMetadata:false}),n=s.getPageCount();
    const rem=new Set(faixas(c.v.pag,n).flat());if(rem.size>=n)throw new Error('Não dá para remover todas as páginas.');
    [...rem].sort((x,y)=>y-x).forEach(i=>s.removePage(i));
    return[{nome:semExt(a.nome)+'-sem-paginas.pdf',bytes:await s.save(),info:'ficaram '+s.getPageCount()+' de '+n+' páginas'}]}},
{id:'comprimir',g:'Otimizar',ic:'🗜️',nome:'Comprimir PDF',d:'Reduz o tamanho para caber em portais com limite de upload.',aceita:'pdf',
  opt:[{k:'q',t:'select',r:'Nível',v:'med',o:[['alta','Leve (mais qualidade)'],['med','Médio'],['baixa','Forte (menor arquivo)']]}],
  aviso:'Cada página vira imagem: o texto deixa de ser selecionável e pesquisável. Bom para escaneados; para PDFs de texto, prefira outra via.',
  async run(c){const a=c.arqs[0],P={alta:[1.6,.8],med:[1.25,.62],baixa:[1,.45]}[c.v.q],out=await rasteriza(a.buf,P[0],P[1],c.prog,'Comprimindo');
    const bytes=await out.save(),pc=Math.round(100-bytes.length/a.size*100);
    return[{nome:semExt(a.nome)+'-comprimido.pdf',bytes,info:fmtB(a.size)+' → '+fmtB(bytes.length)+(pc>0?' (−'+pc+'%)':' (ficou maior: use o original)')}]}},
{id:'reparar',g:'Otimizar',ic:'🩹',nome:'Reparar PDF',d:'Reabre o arquivo de forma tolerante e regrava a estrutura.',aceita:'pdf',opt:[],tolera:true,
  aviso:'Primeiro tenta regravar o arquivo mantendo o texto. Se a estrutura estiver danificada demais, recupera as páginas como imagem (o texto deixa de ser selecionável).',
  async run(c){const a=c.arqs[0],nome=semExt(a.nome)+'-reparado.pdf';
    try{const s=await PL().PDFDocument.load(a.buf,{ignoreEncryption:false,throwOnInvalidObject:false,updateMetadata:false}),d=await PL().PDFDocument.create();
      (await d.copyPages(s,s.getPageIndices())).forEach(p=>d.addPage(p));
      return[{nome,bytes:await d.save(),info:d.getPageCount()+' páginas regravadas, texto preservado'}]}
    catch(e){if(e&&(e.name==='EncryptedPDFError'||/encrypt/i.test(e.message||'')))throw e;
      let out;try{out=await rasteriza(a.buf,1.6,.8,c.prog,'Recuperando')}catch(e2){throw new Error('O arquivo está danificado demais: não consegui recuperar nenhuma página.')}
      return[{nome,bytes:await out.save(),info:out.getPageCount()+' páginas recuperadas como imagem (o texto deixou de ser selecionável)'}]}}},
{id:'achatar',g:'Otimizar',ic:'📎',nome:'Achatar PDF',d:'Transforma campos de formulário preenchidos em conteúdo fixo.',aceita:'pdf',opt:[],
  async run(c){const a=c.arqs[0],s=await PL().PDFDocument.load(a.buf,{updateMetadata:false}),f=s.getForm(),n=f.getFields().length;f.flatten();
    return[{nome:semExt(a.nome)+'-achatado.pdf',bytes:await s.save(),info:n?n+' campo'+(n>1?'s':'')+' achatado'+(n>1?'s':''):'o arquivo não tinha campos de formulário'}]}},
{id:'pdf2img',g:'Converter',ic:'🖼️',nome:'PDF para imagem',d:'Cada página vira uma imagem PNG ou JPEG.',aceita:'pdf',
  opt:[{k:'fmt',t:'select',r:'Formato',v:'png',o:[['png','PNG (sem perdas)'],['jpeg','JPEG (menor)']]},{k:'dpi',t:'select',r:'Resolução',v:'150',o:[['100','100 dpi (rascunho)'],['150','150 dpi (padrão)'],['200','200 dpi (nítida)']]},{...OPT_FAIXA,r:'Páginas (vazio = todas)'}],
  async run(c){const a=c.arqs[0],pdf=await abrePdfJs(a.buf),ids=[...new Set(faixas(c.v.pag,pdf.numPages,true).flat())],out=[],ext=c.v.fmt==='png'?'png':'jpg';
    for(let k=0;k<ids.length;k++){c.prog(k/ids.length,'Convertendo a página '+(ids[k]+1)+'…');
      const cv=await renderPagina(pdf,ids[k]+1,c.v.dpi/72),b=await canvasBlob(cv,'image/'+c.v.fmt,.92);
      out.push({nome:semExt(a.nome)+'-p'+(ids[k]+1)+'.'+ext,blob:b,info:cv.width+'×'+cv.height+' px, '+fmtB(b.size),img:URL.createObjectURL(b)});cv.width=cv.height=0}
    return out}},
{id:'img2pdf',g:'Converter',ic:'📷',nome:'Imagem para PDF',d:'Monta um PDF com suas fotos ou digitalizações, uma por página.',aceita:'img',multi:true,min:1,
  opt:[{k:'tam',t:'select',r:'Tamanho da página',v:'a4',o:[['a4','A4 (imagem ajustada)'],['img','Tamanho da imagem']]}],
  async run(c){const out=await PL().PDFDocument.create();let i=0;for(const a of c.arqs){c.prog(i/c.arqs.length,'Página '+(i+1)+'…');await addImagemPagina(out,a,c.v.tam);i++}
    return[{nome:'imagens.pdf',bytes:await out.save(),info:out.getPageCount()+' página'+(out.getPageCount()>1?'s':'')}]}},
{id:'pdf2word',g:'Converter',ic:'📝',nome:'PDF para Word',d:'Extrai o texto para um arquivo .docx editável.',aceita:'pdf',opt:[],
  aviso:'Só o texto é aproveitado: tabelas, colunas, imagens e formatação não vão. Revise o resultado.',
  async run(c){const a=c.arqs[0],pgs=await textoPaginas(a.buf,c.prog);if(!pgs.some(p=>p.join('').trim()))throw new Error('Não encontrei texto neste PDF. Ele parece escaneado (imagem): seria preciso o OCR (fase 2).');
    const X=s=>s.replace(/[&<>]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[m])).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'');
    let corpo='';pgs.forEach((ls,pi)=>{const mx=Math.max(1,...ls.map(l=>l.length));let par='';
      const fecha=()=>{if(par.trim())corpo+='<w:p><w:r><w:t xml:space="preserve">'+X(par.trim())+'</w:t></w:r></w:p>';par=''};
      ls.forEach(l=>{if(!l.trim()){fecha();return}par+=(par?' ':'')+l.trim();if(/[.:;!?]$/.test(l.trim())||l.length<mx*.6)fecha()});fecha();
      if(pi<pgs.length-1)corpo+='<w:p><w:r><w:br w:type="page"/></w:r></w:p>'});
    const z=new JSZip();z.file('[Content_Types].xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
    z.file('_rels/.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
    z.file('word/document.xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+corpo+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1417" w:right="1134" w:bottom="1417" w:left="1134" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>');
    const b=await z.generateAsync({type:'blob',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
    return[{nome:semExt(a.nome)+'.docx',blob:b,info:pgs.length+' página'+(pgs.length>1?'s':'')+' de texto'}]}},
{id:'pdf2txt',g:'Converter',ic:'🔤',nome:'PDF para texto',d:'Copia o texto do PDF para um arquivo .txt.',aceita:'pdf',opt:[{k:'sep',t:'check',r:'Marcar o início de cada página',v:true}],
  async run(c){const a=c.arqs[0],pgs=await textoPaginas(a.buf,c.prog),t=pgs.map((ls,i)=>(c.v.sep?'--- Página '+(i+1)+' ---\n':'')+ls.join('\n')).join('\n\n');
    if(!t.replace(/--- Página \d+ ---/g,'').trim())throw new Error('Não encontrei texto neste PDF. Ele parece escaneado (imagem): seria preciso o OCR (fase 2).');
    return[{nome:semExt(a.nome)+'.txt',blob:new Blob([t],{type:'text/plain;charset=utf-8'}),info:t.length.toLocaleString('pt-BR')+' caracteres',texto:t}]}},
{id:'html2pdf',g:'Converter',ic:'🌐',nome:'HTML para PDF',d:'Cole um HTML (ou texto) e gere um PDF em A4.',aceita:'nenhum',
  opt:[{k:'html',t:'area',r:'HTML ou texto',v:'<h2>Exemplo</h2>\n<p>Escreva ou cole aqui o conteúdo que deve virar PDF.</p>'}],
  aviso:'O layout é aproximado e o texto sai como imagem (não selecionável).',
  async run(c){await carregaScript('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js');await carregaScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
    const doc=new DOMParser().parseFromString(c.v.html,'text/html');doc.querySelectorAll('script,iframe,object,embed,link,meta,style[media]').forEach(e=>e.remove());
    doc.body.querySelectorAll('*').forEach(e=>[...e.attributes].forEach(at=>{if(/^on/i.test(at.name)||/^\s*javascript:/i.test(at.value))e.removeAttribute(at.name)}));
    const box=document.createElement('div');box.style.cssText='position:fixed;left:-10000px;top:0;width:714px;padding:40px;background:#fff;color:#000;font:14px/1.5 Arial,sans-serif';box.innerHTML=doc.body.innerHTML;document.body.appendChild(box);
    try{c.prog(.3,'Desenhando…');const cv=await html2canvas(box,{scale:2,backgroundColor:'#fff'});
      const {jsPDF}=window.jspdf,pdf=new jsPDF({unit:'pt',format:'a4'}),pw=595.28,ph=841.89,k=pw/cv.width,hp=Math.floor(ph/k);let y=0,n=0;
      while(y<cv.height){c.prog(.3+.7*y/cv.height,'Página '+(n+1)+'…');const sl=document.createElement('canvas');sl.width=cv.width;sl.height=Math.min(hp,cv.height-y);sl.getContext('2d').drawImage(cv,0,y,cv.width,sl.height,0,0,cv.width,sl.height);
        if(n)pdf.addPage();pdf.addImage(sl.toDataURL('image/jpeg',.9),'JPEG',0,0,pw,sl.height*k);y+=hp;n++}
      return[{nome:'documento.pdf',bytes:new Uint8Array(pdf.output('arraybuffer')),info:n+' página'+(n>1?'s':'')}]}
    finally{box.remove()}}},
{id:'marca',g:'Segurança',ic:'💧',nome:'Marca d\'água',d:'Carimba um texto (ex.: CÓPIA, CONFIDENCIAL) em todas as páginas.',aceita:'pdf',
  opt:[{k:'txt',t:'text',r:'Texto',v:'CÓPIA'},{k:'cor',t:'select',r:'Cor',v:'cinza',o:[['cinza','Cinza'],['ouro','Dourado'],['verm','Vermelho'],['preto','Preto']]},{k:'tam',t:'range',r:'Tamanho',v:64,min:20,max:140},{k:'op',t:'range',r:'Opacidade (%)',v:22,min:5,max:70},{k:'ang',t:'range',r:'Inclinação (°)',v:45,min:0,max:90},{k:'pos',t:'select',r:'Posição',v:'centro',o:[['centro','Centro da página'],['rep','Repetida']]}],
  async run(c){const a=c.arqs[0],s=await PL().PDFDocument.load(a.buf,{updateMetadata:false}),f=await s.embedFont(PL().StandardFonts.HelveticaBold),T=(c.v.txt||'').trim();
    if(!T)throw new Error('Digite o texto da marca d\'água.');try{f.encodeText(T)}catch(e){throw new Error('A marca d\'água só aceita letras e símbolos comuns do português (sem emojis).')}
    const C={cinza:[.45,.45,.45],ouro:[.78,.64,.33],verm:[.75,.1,.1],preto:[0,0,0]}[c.v.cor],ang=c.v.ang*Math.PI/180,sz=+c.v.tam,w=f.widthOfTextAtSize(T,sz),h=sz*.7;
    const un=(pg,cx,cy)=>pg.drawText(T,{x:cx-(w/2)*Math.cos(ang)+(h/2)*Math.sin(ang),y:cy-(w/2)*Math.sin(ang)-(h/2)*Math.cos(ang),size:sz,font:f,color:PL().rgb(...C),opacity:c.v.op/100,rotate:PL().degrees(+c.v.ang)});
    s.getPages().forEach(pg=>{const{width:W,height:H}=pg.getSize();if(c.v.pos==='centro')un(pg,W/2,H/2);else{const dx=w*1.25,dy=sz*3;for(let y=dy/2;y<H+dy;y+=dy)for(let x=((Math.round(y/dy)%2)?dx/2:0);x<W+dx;x+=dx)un(pg,x,y)}});
    return[{nome:semExt(a.nome)+'-marca.pdf',bytes:await s.save(),info:s.getPageCount()+' páginas carimbadas'}]}},
{id:'extrairimg',g:'Avançado',ic:'🧲',nome:'Extrair imagens',d:'Tira do PDF as imagens embutidas (fotos, digitalizações).',aceita:'pdf',
  opt:[{k:'min',t:'select',r:'Ignorar imagens menores que',v:'64',o:[['0','Nenhuma (pegar tudo)'],['64','64 px'],['200','200 px']]}],
  aviso:'Algumas imagens vêm fatiadas ou com máscara; o resultado pode não ficar idêntico ao que aparece na página.',
  async run(c){const a=c.arqs[0],pdf=await abrePdfJs(a.buf),OPS=PJ().OPS,out=[],vistos=new Set();
    for(let p=1;p<=pdf.numPages;p++){c.prog((p-1)/pdf.numPages,'Procurando na página '+p+'…');const pg=await pdf.getPage(p),ol=await pg.getOperatorList();
      for(let i=0;i<ol.fnArray.length;i++){const fn=ol.fnArray[i];if(fn!==OPS.paintImageXObject&&fn!==OPS.paintInlineImageXObject)continue;
        let img;if(fn===OPS.paintInlineImageXObject)img=ol.argsArray[i][0];else{const nome=ol.argsArray[i][0];if(vistos.has(nome))continue;vistos.add(nome);
          img=await new Promise(ok=>{const t=setTimeout(()=>ok(null),4000);try{(nome.startsWith('g_')?pg.commonObjs:pg.objs).get(nome,o=>{clearTimeout(t);ok(o)})}catch(e){clearTimeout(t);ok(null)}})}
        if(!img)continue;const w=img.width,h=img.height;if(Math.max(w,h)<+c.v.min)continue;
        const cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');
        if(img.bitmap)g.drawImage(img.bitmap,0,0);else if(img.data){const d=g.createImageData(w,h),s=img.data;
          if(img.kind===3||s.length===w*h*4)d.data.set(s);else if(img.kind===2||s.length===w*h*3){for(let q=0,r=0;q<w*h;q++){d.data[r++]=s[q*3];d.data[r++]=s[q*3+1];d.data[r++]=s[q*3+2];d.data[r++]=255}}
          else{const lb=Math.ceil(w/8);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const v=(s[y*lb+(x>>3)]>>(7-(x&7)))&1?255:0,r=(y*w+x)*4;d.data[r]=d.data[r+1]=d.data[r+2]=v;d.data[r+3]=255}}
          g.putImageData(d,0,0)}else continue;
        const b=await canvasBlob(cv,'image/png');out.push({nome:'imagem-'+(out.length+1)+'-p'+p+'.png',blob:b,info:w+'×'+h+' px, '+fmtB(b.size),img:URL.createObjectURL(b)})}}
    if(!out.length)throw new Error('Não encontrei imagens embutidas (ou todas são menores que o limite escolhido).');return out}},
{id:'ocr',g:'Avançado',ic:'👁️',nome:'OCR (texto de escaneados)',d:'Reconhece o texto de PDFs escaneados e gera PDF pesquisável.',f2:true,
  f2txt:'Fica para a fase 2: o OCR usa o Tesseract no navegador e precisa baixar os dados do idioma português (alguns MB) na primeira vez. Também é lento em PDFs grandes. Os arquivos continuam sem sair do computador.'},
{id:'protege',g:'Segurança',ic:'🔒',nome:'Proteger com senha',d:'Criptografa o PDF e exige senha para abrir.',f2:true,
  f2txt:'Fica para a fase 2: a biblioteca usada nas outras ferramentas (pdf-lib) não criptografa. Seria preciso escolher e testar uma biblioteca de criptografia de PDF que rode no navegador.'},
{id:'tira',g:'Segurança',ic:'🔓',nome:'Remover senha',d:'Abre um PDF protegido (você informa a senha) e grava sem proteção.',f2:true,
  f2txt:'Fica para a fase 2, junto com “Proteger com senha”: depende da mesma biblioteca de criptografia. Só faz sentido para arquivos cuja senha você conhece.'}
];
const GRUPOS=['Organizar','Otimizar','Converter','Segurança','Avançado'];
const ACEITA={pdf:{acc:'application/pdf,.pdf',txt:'PDF',ok:f=>f.type==='application/pdf'||/\.pdf$/i.test(f.name)},img:{acc:'image/*',txt:'imagens (JPG, PNG, WebP…)',ok:f=>/^image\//.test(f.type)},'pdf+img':{acc:'application/pdf,.pdf,image/*',txt:'PDFs e imagens',ok:f=>/^image\//.test(f.type)||f.type==='application/pdf'||/\.pdf$/i.test(f.name)}};

/* ---------- tela ---------- */
const raiz=$('#v-pdf');let grupoSel='Todas',busca='',atual=null,arqs=[],resultado=[];
function desenhaLista(){
  const q=busca.trim().toLowerCase(),f=FERR.filter(t=>(grupoSel==='Todas'||t.g===grupoSel)&&(!q||(t.nome+' '+t.d+' '+t.g).toLowerCase().includes(q)));
  $('#pdfChips').innerHTML=['Todas',...GRUPOS].map(g=>'<button class="chip'+(g===grupoSel?' on':'')+'" data-g="'+g+'">'+g+'</button>').join('');
  let h='';GRUPOS.forEach(g=>{const l=f.filter(t=>t.g===g);if(!l.length)return;
    h+='<div class="grupo">'+g+'</div><div class="fgrid">'+l.map(t=>'<button class="fcard'+(t.f2?' f2':'')+'" data-t="'+t.id+'"><span class="ic">'+t.ic+'</span><b>'+esc(t.nome)+'</b><span class="d">'+esc(t.d)+'</span>'+(t.f2?'<span class="tg"><span class="tag f2">fase 2</span></span>':'')+'</button>').join('')+'</div>'});
  $('#pdfLista').innerHTML=h||'<p class="mut">Nenhuma ferramenta encontrada para “'+esc(busca)+'”.</p>';
}
function abre(id){atual=FERR.find(t=>t.id===id);arqs=[];resultado=[];$('#pdfHome').hidden=true;$('#pdfTool').hidden=false;desenhaTool();window.scrollTo(0,0);try{history.replaceState(null,'','#pdf')}catch(e){}}
function fecha(){atual=null;$('#pdfHome').hidden=false;$('#pdfTool').hidden=true;desenhaLista()}
function valorOpt(){const v={};(atual.opt||[]).forEach(o=>{const el=$('#op_'+o.k);v[o.k]=!el?o.v:o.t==='check'?el.checked:o.t==='range'?+el.value:el.value});return v}
function desenhaTool(){
  const t=atual,box=$('#pdfTool');
  if(t.f2){box.innerHTML='<button class="btn sec mini voltar" id="pdfVolta">← Todas as ferramentas</button><div class="card"><h1>'+t.ic+' '+esc(t.nome)+' <span class="tag f2">fase 2</span></h1><p class="sub">'+esc(t.d)+'</p><div class="aviso">'+esc(t.f2txt)+'</div></div>';$('#pdfVolta').onclick=fecha;return}
  const ac=ACEITA[t.aceita];
  box.innerHTML='<button class="btn sec mini voltar" id="pdfVolta">← Todas as ferramentas</button><h1>'+t.ic+' '+esc(t.nome)+'</h1><p class="sub">'+esc(t.d)+'</p><p class="priv">🔒 Processado aqui no seu navegador: o arquivo não é enviado a nenhum servidor.</p>'
   +'<div class="painel"><div>'
   +(ac?'<div class="drop" id="pdfDrop" tabindex="0" role="button" aria-label="Escolher arquivos"><b>Arraste '+(t.multi?'os arquivos':'o arquivo')+' para cá</b>ou clique para escolher — '+ac.txt+'</div><input type="file" id="pdfIn" hidden accept="'+ac.acc+'"'+(t.multi?' multiple':'')+'><div class="arqs" id="pdfArqs"></div>':'')
   +'<div id="pdfRes"></div></div>'
   +'<div class="card opcoes"><h2 class="t">Opções</h2><div id="pdfOpts"></div>'+(t.aviso?'<div class="aviso">'+esc(t.aviso)+'</div>':'')
   +'<div class="linha" style="margin-top:12px"><button class="btn" id="pdfGo">'+(t.id==='unir'?'Unir':t.id==='comprimir'?'Comprimir':'Executar')+'</button><button class="btn sec" id="pdfLimpa">Limpar</button></div>'
   +'<div id="pdfProg" hidden><div class="prog"><i></i></div><div class="peq mut" id="pdfProgTx"></div></div><div class="erro peq" id="pdfErro" role="alert"></div></div></div>';
  $('#pdfVolta').onclick=fecha;
  const O=$('#pdfOpts');O.innerHTML=(t.opt||[]).map(o=>{const id='op_'+o.k;
    if(o.t==='select')return'<div class="f" data-so="'+(o.so||'')+'"><label for="'+id+'">'+o.r+'</label><select id="'+id+'">'+o.o.map(x=>'<option value="'+x[0]+'"'+(x[0]===o.v?' selected':'')+'>'+esc(x[1])+'</option>').join('')+'</select></div>';
    if(o.t==='text')return'<div class="f" data-so="'+(o.so||'')+'"><label for="'+id+'">'+o.r+'</label><input type="text" id="'+id+'" value="'+esc(o.v||'')+'" placeholder="'+esc(o.ph||'')+'"></div>';
    if(o.t==='area')return'<div class="f"><label for="'+id+'">'+o.r+'</label><textarea id="'+id+'" style="min-height:140px">'+esc(o.v||'')+'</textarea></div>';
    if(o.t==='range')return'<div class="f"><label for="'+id+'">'+o.r+'</label><div class="rng"><input type="range" id="'+id+'" min="'+o.min+'" max="'+o.max+'" value="'+o.v+'"><b id="'+id+'v">'+o.v+'</b></div></div>';
    if(o.t==='check')return'<div class="f"><label style="display:flex;gap:6px;align-items:center;color:var(--tx)"><input type="checkbox" id="'+id+'"'+(o.v?' checked':'')+'> '+o.r+'</label></div>';return''}).join('')||'<p class="mut peq">Esta ferramenta não tem opções.</p>';
  (t.opt||[]).forEach(o=>{const el=$('#op_'+o.k);if(o.t==='range')el.oninput=()=>{$('#op_'+o.k+'v').textContent=el.value};el.onchange=atualizaSo});atualizaSo();
  if(ac){const dz=$('#pdfDrop'),inp=$('#pdfIn');dz.onclick=()=>inp.click();dz.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();inp.click()}};
    inp.onchange=()=>{addArqs([...inp.files]);inp.value=''};
    dz.ondragover=e=>{e.preventDefault();dz.classList.add('sobre')};dz.ondragleave=()=>dz.classList.remove('sobre');dz.ondrop=e=>{e.preventDefault();dz.classList.remove('sobre');addArqs([...e.dataTransfer.files])}}
  $('#pdfGo').onclick=executa;$('#pdfLimpa').onclick=()=>{arqs=[];resultado=[];desenhaArqs();$('#pdfRes').innerHTML='';$('#pdfErro').textContent=''};desenhaArqs();
}
function atualizaSo(){if(!atual||!atual.opt)return;const v=valorOpt();$$('#pdfOpts .f[data-so]').forEach(f=>{const s=f.dataset.so;if(!s)return;const[k,val]=s.split('!=');f.hidden=(v[k]===val)})}
async function addArqs(fs){
  const t=atual,ac=ACEITA[t.aceita],er=$('#pdfErro');er.textContent='';
  for(const f of fs){
    if(!ac.ok(f)){er.textContent='“'+f.name+'” não é um arquivo aceito aqui ('+ac.txt+').';continue}
    if(!t.multi)arqs=[];
    const a={file:f,nome:f.name,size:f.size,tipo:/^image\//.test(f.type)?'img':'pdf'};
    try{
      if(a.tipo==='pdf'){a.buf=await lerBuf(f);const pdf=await abrePdfJs(a.buf);a.paginas=pdf.numPages;
        try{const cv=await renderPagina(pdf,1,.35);a.thumb=cv}catch(e){}}
      else{a.thumbUrl=URL.createObjectURL(f)}
    }catch(e){
      if(t.tolera&&!(e&&e.name==='PasswordException')){er.textContent='“'+f.name+'” não abre por inteiro; vou tentar reparar.'}
      else{er.textContent=(e&&e.name==='PasswordException')?'“'+f.name+'” tem senha. Remover senha fica para a fase 2.':'Não consegui abrir “'+f.name+'”: '+(e.message||e);continue}}
    arqs.push(a)}
  desenhaArqs()
}
function desenhaArqs(){const box=$('#pdfArqs');if(!box)return;box.innerHTML='';
  arqs.forEach((a,i)=>{const d=document.createElement('div');d.className='arq';
    d.innerHTML=(a.thumbUrl?'<img class="mini" src="'+a.thumbUrl+'" alt="">':'<span class="th"></span>')+'<div class="nm"><b>'+esc(a.nome)+'</b><span>'+fmtB(a.size)+(a.paginas?' · '+a.paginas+' página'+(a.paginas>1?'s':''):'')+'</span></div>'
     +'<div class="acs">'+(atual.multi?'<button data-a="up" title="Subir" '+(i?'':'disabled')+' aria-label="Subir">↑</button><button data-a="dn" title="Descer" '+(i<arqs.length-1?'':'disabled')+' aria-label="Descer">↓</button>':'')+'<button data-a="rm" title="Remover" aria-label="Remover">✕</button></div>';
    if(a.thumb){const th=d.querySelector('.th');th.replaceWith(a.thumb);a.thumb.style.cssText='width:40px;height:auto;max-height:52px;border:1px solid var(--bd);background:#fff;flex:none'}
    d.querySelectorAll('button').forEach(b=>b.onclick=()=>{const k=b.dataset.a;if(k==='rm')arqs.splice(i,1);else if(k==='up'&&i)[arqs[i-1],arqs[i]]=[arqs[i],arqs[i-1]];else if(k==='dn'&&i<arqs.length-1)[arqs[i+1],arqs[i]]=[arqs[i],arqs[i+1]];desenhaArqs()});
    box.appendChild(d)})}
async function executa(){
  const t=atual,er=$('#pdfErro'),go=$('#pdfGo');er.textContent='';$('#pdfRes').innerHTML='';
  if(!window.PDFLib||!window.pdfjsLib||!window.JSZip){er.textContent='Não consegui carregar as bibliotecas de PDF (sem internet?). Recarregue a página.';return}
  if(t.aceita&&t.aceita!=='nenhum'){if(arqs.length<(t.min||1)){er.textContent=t.min>1?'Adicione pelo menos '+t.min+' arquivos.':'Adicione um arquivo primeiro.';return}}
  go.disabled=true;const pr=$('#pdfProg'),bar=$('#pdfProg i');pr.hidden=false;bar.style.width='2%';
  const prog=(p,tx)=>{bar.style.width=Math.max(2,Math.round(p*100))+'%';$('#pdfProgTx').textContent=tx||''};
  try{await new Promise(r=>setTimeout(r,30));
    const res=await t.run({arqs,v:valorOpt(),prog});resultado=res.map(r=>({...r,blob:r.blob||new Blob([r.bytes],{type:'application/pdf'})}));
    const nomes=[];resultado.forEach(r=>{r.nome=nomeUnico(nomes,r.nome);nomes.push(r.nome)});
    prog(1,'Pronto.');mostraRes()}
  catch(e){console.warn(e);er.textContent=(e&&e.name==='EncryptedPDFError')||/encrypt/i.test(e&&e.message||'')?'Este PDF tem senha. Remover senha fica para a fase 2.':(e&&e.message)||'Não foi possível concluir.';pr.hidden=true}
  finally{go.disabled=false;setTimeout(()=>{$('#pdfProg').hidden=true},900)}
}
function mostraRes(){
  const box=$('#pdfRes'),r=resultado;let h='<div class="res"><b>'+(r.length>1?r.length+' arquivos prontos':'Arquivo pronto')+'</b>';
  const imgs=r.filter(x=>x.img);if(imgs.length)h+='<div class="miniaturas">'+imgs.slice(0,12).map(x=>'<img src="'+x.img+'" alt="">').join('')+(imgs.length>12?'<span class="mut peq">+'+(imgs.length-12)+'</span>':'')+'</div>';
  h+=r.map((x,i)=>'<div class="it"><div class="nm"><b>'+esc(x.nome)+'</b><span>'+esc(x.info||'')+' · '+fmtB(x.blob.size)+'</span></div><button class="btn mini" data-i="'+i+'">Baixar</button></div>').join('');
  if(r.length>1)h+='<div class="linha" style="margin-top:8px"><button class="btn sec" id="pdfZip">Baixar tudo (.zip)</button></div>';
  const tx=r.find(x=>x.texto);if(tx)h+='<label for="pdfTx">Prévia do texto</label><textarea id="pdfTx" class="txtprev" readonly></textarea>';
  h+='</div>';box.innerHTML=h;if(tx)$('#pdfTx').value=tx.texto.slice(0,20000)+(tx.texto.length>20000?'\n…':'');
  $$('#pdfRes button[data-i]').forEach(b=>b.onclick=()=>baixar(r[+b.dataset.i].nome,r[+b.dataset.i].blob));
  const z=$('#pdfZip');if(z)z.onclick=async()=>{z.disabled=true;try{baixar((atual.id+'-arquivos')+'.zip',await zip(r))}finally{z.disabled=false}};
  box.scrollIntoView({block:'nearest',behavior:'smooth'})
}
/* ---------- início ---------- */
$('#pdfBusca').oninput=e=>{busca=e.target.value;desenhaLista()};
$('#pdfChips').onclick=e=>{const b=e.target.closest('.chip');if(b){grupoSel=b.dataset.g;desenhaLista()}};
$('#pdfLista').onclick=e=>{const c=e.target.closest('.fcard');if(c)abre(c.dataset.t)};
desenhaLista();
window.DEMO_PDF={FERR,faixas,abre,fecha,get arqs(){return arqs},addArqs,executa,get resultado(){return resultado}};
})();
