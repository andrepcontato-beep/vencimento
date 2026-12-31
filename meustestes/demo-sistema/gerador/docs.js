/* Geração dos documentos (.docx) a partir dos modelos do escritório */
(function(){
'use strict';
const MESES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const X=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const UX=t=>t.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&amp;/g,'&');

/* ---------- concordância de gênero ---------- */
function conc(sexo){
  const f=sexo==='F',m=sexo==='M',a=(mas,fem,neu)=>m?mas:f?fem:neu;
  return{
    nac:n=>{n=n.trim();return f?n.replace(/o$/i,'a'):m||!/o$/i.test(n)?n:n.replace(/o$/i,'o(a)')},
    ec:e=>{e=e.trim();if(f)return e.replace(/^solteiro/,'solteira').replace(/^casado/,'casada').replace(/^divorciado/,'divorciada').replace(/^viúvo/,'viúva').replace(/^separado/,'separada');
      if(m||!sexo&&!/^(solteiro|casado|divorciado|viúvo|separado)/.test(e))return e;return e.replace(/^(solteiro|casado|divorciado|separado)/,'$1(a)').replace(/^viúvo/,'viúvo(a)')},
    portador:a('portador','portadora','portador(a)'),inscrito:a('inscrito','inscrita','inscrito(a)'),domic:a('domiciliado','domiciliada','domiciliado(a)'),
    ele:a('o outorgante','a outorgante','o(a) outorgante'),lo:a('defendê-lo','defendê-la','defendê-lo(a)')
  };
}

/* ---------- números por extenso (pt-BR) ---------- */
const U=['zero','um','dois','três','quatro','cinco','seis','sete','oito','nove','dez','onze','doze','treze','quatorze','quinze','dezesseis','dezessete','dezoito','dezenove'];
const D=['','','vinte','trinta','quarenta','cinquenta','sessenta','setenta','oitenta','noventa'];
const C=['','cento','duzentos','trezentos','quatrocentos','quinhentos','seiscentos','setecentos','oitocentos','novecentos'];
function ate999(n){
  if(n===100)return 'cem';
  const c=Math.floor(n/100),r=n%100,p=[];
  if(c)p.push(C[c]);
  if(r){if(r<20)p.push(U[r]);else{const d=Math.floor(r/10),u=r%10;p.push(u?D[d]+' e '+U[u]:D[d])}}
  return p.join(' e ');
}
function extenso(n){
  n=Math.floor(n);if(n===0)return 'zero';
  const mi=Math.floor(n/1e6),mil=Math.floor(n%1e6/1000),r=n%1000,p=[];
  if(mi)p.push(ate999(mi)+(mi===1?' milhão':' milhões'));
  if(mil)p.push(mil===1?'mil':ate999(mil)+' mil');
  if(r)p.push(ate999(r));
  // "e" entre as partes só quando a última parte é < 100 ou centena exata
  let s=p[0]||'';
  for(let i=1;i<p.length;i++){const ult=i===p.length-1,pequeno=r&&(r<100||r%100===0);s+=(ult&&(pequeno||p.length===2&&!r)?' e ':', ')+p[i]}
  return s;
}
function brl(v){return v.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})}
function reais(v){
  const t=Math.round(v*100),r=Math.floor(t/100),c=t%100;
  let s='R$ '+brl(t/100)+' ('+extenso(r)+(r===1?' real':' reais');
  if(c)s+=' e '+extenso(c)+(c===1?' centavo':' centavos');
  return s+')';
}
function numBR(s){ // "2.000,00" | "2000" | "2000.5" → number
  s=String(s).trim().replace(/R\$\s*/,'');if(!s)return NaN;
  if(/,/.test(s))s=s.replace(/\./g,'').replace(',','.');
  return parseFloat(s);
}

/* ---------- utilitários de XML ---------- */
async function abre(b64){return JSZip.loadAsync(Uint8Array.from(atob(b64),c=>c.charCodeAt(0)))}
const paragrafos=x=>[...x.matchAll(/<w:p[ >][\s\S]*?<\/w:p>/g)].map(m=>m[0]);
const txt=p=>(p.match(/<w:t(?: [^>]*)?>[^<]*<\/w:t>/g)||[]).join('').replace(/<[^>]+>/g,'');
const rPrDe=r=>(r.match(/<w:rPr>[\s\S]*?<\/w:rPr>/)||[''])[0];
const run=(rp,t)=>`<w:r>${rp}<w:t xml:space="preserve">${X(t)}</w:t></w:r>`;
const modelo=()=>{throw new Error('O modelo do escritório mudou; avise o responsável pelo site.')};
const dataExt=d=>d?`${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}`:'____ de ______________ de ______';

/* troca um trecho de texto, mesmo quebrado em vários runs; mantém a formatação do primeiro run envolvido */
function sub(p,velho,novo){
  const re=/<w:t(?: [^>]*)?>([^<]*)<\/w:t>/g,ns=[];let m;
  while((m=re.exec(p)))ns.push({s:m.index,e:m.index+m[0].length,t:UX(m[1])});
  const cheio=ns.map(n=>n.t).join(''),i=cheio.indexOf(velho);
  if(i<0)modelo();
  let pos=0;const novos=ns.map(n=>n.t),fim=i+velho.length;let primeiro=-1;
  ns.forEach((n,k)=>{const a=pos,b=pos+n.t.length;pos=b;
    if(b<=i||a>=fim)return;
    const pre=n.t.slice(0,Math.max(0,i-a)),pos2=n.t.slice(Math.min(n.t.length,fim-a));
    if(primeiro<0){primeiro=k;novos[k]=pre+novo+pos2}else novos[k]=pos2});
  let out=p;
  for(let k=ns.length-1;k>=0;k--)out=out.slice(0,ns[k].s)+`<w:t xml:space="preserve">${X(novos[k])}</w:t>`+out.slice(ns[k].e);
  return out;
}
/* parágrafo inteiro com o texto trocado (mantém pPr e o rPr do primeiro run) */
function paraComTexto(p,t,negrito){
  const pPr=(p.match(/<w:pPr>[\s\S]*?<\/w:pPr>/)||[''])[0];
  let rp=rPrDe((p.match(/<w:r[ >][\s\S]*?<\/w:r>/)||[''])[0]);
  if(negrito&&!/<w:b\/>/.test(rp))rp=rp?rp.replace('</w:rPr>','<w:b/><w:bCs/></w:rPr>'):'<w:rPr><w:b/><w:bCs/></w:rPr>';
  return `<w:p>${pPr}${run(rp,t)}</w:p>`;
}
const ou=(v,k,ph)=>(v[k]||'').toString().trim()||ph;
const B='__________';

function qualificacao(v,c){
  const nac=v.nac&&v.nac.trim()?c.nac(v.nac):'brasileiro(a)',ec=v.ec?c.ec(v.ec):B,cep=v.cep&&v.cep.trim()?', CEP '+v.cep.trim():'';
  return{nac,ec,cep,nome:ou(v,'nome',B).toUpperCase()};
}
/* assinatura do cliente: nome (negrito) e CPF centralizados */
function blocoAssinatura(modeloP,v){
  const nomeP=paraComTexto(modeloP,ou(v,'nome',B).toUpperCase(),true);
  const cpfP=paraComTexto(modeloP,'CPF nº '+ou(v,'cpf',B),false).replace(/<w:b\/><w:bCs\/>|<w:b\/>/g,'');
  return nomeP+cpfP;
}

/* assinatura da procuração/declaração: linha centralizada (11 cm) acima do nome em negrito e do CPF, sem marcador */
function assinaturaPessoa(pData,v,rotulo,junto){
  const rp=rPrDe(pData.match(/<w:r>[\s\S]*?<\/w:r>/)[0]),rb=rp.replace('<w:color','<w:b/><w:bCs/><w:color');
  const pBase=pData.match(/<w:pPr>[\s\S]*?<\/w:pPr>/)[0];
  const pNome=pBase.replace('<w:pStyle w:val="Normal"/>','<w:pStyle w:val="Normal"/><w:keepNext/><w:pBdr><w:top w:val="single" w:sz="6" w:space="2" w:color="000000"/></w:pBdr>').replace(/<w:spacing [^>]*\/>|<w:ind [^>]*\/>/g,'').replace(/<w:jc /,'<w:spacing w:before="720" w:after="0" w:lineRule="auto" w:line="360"/><w:ind w:left="1417" w:right="1417"/><w:jc ');
  const pCpf=pBase.replace(/<w:b\/>|<w:bCs\/>/g,'').replace(/<w:pPr>(<w:pStyle [^>]*\/>)?/,m=>junto?m+'<w:keepNext/>':m);
  return `<w:p>${pNome}${run(rb,ou(v,'nome',B).toUpperCase())}</w:p><w:p>${pCpf}${run(rp.replace(/<w:b\/>|<w:bCs\/>/g,''),'CPF nº '+ou(v,'cpf',B))}</w:p>`+(rotulo?`<w:p>${pBase.replace(/<w:b\/>|<w:bCs\/>/g,'')}${run(rp.replace(/<w:b\/>|<w:bCs\/>/g,''),rotulo)}</w:p>`:'');
}

/* ---------- procuração e hipossuficiência (mesmo modelo-base) ---------- */
async function basePessoa(v,data,tipo){
  const zip=await abre(MODELOS.proc);let x=await zip.file('word/document.xml').async('string');
  const ps=paragrafos(x);
  if(!txt(ps[3]).startsWith('OUTORGANTE')||!txt(ps[10]).startsWith('PODERES')||!/de 2026\.$/.test(txt(ps[11])))modelo();
  const c=conc(v.sexo),q=qualificacao(v,c);
  const pPr=ps[3].match(/<w:pPr>[\s\S]*?<\/w:pPr>/)[0],rs=ps[3].match(/<w:r>[\s\S]*?<\/w:r>/g);
  const rB=rPrDe(rs[0]),rN=rPrDe(rs[1]);
  const rep=tipo==='procuracao'&&!!(v.fnome&&v.fnome.trim());
  const dt=`${ou(v,'local','Piracanjuba/GO')}, ${dataExt(data)}.`;
  const resto=`, ${q.nac}, ${q.ec}, ${ou(v,'prof',B)}, ${c.portador} do RG nº ${ou(v,'rg',B)}, ${c.inscrito} no CPF nº ${ou(v,'cpf',B)}, residente e ${c.domic} na ${ou(v,'end',B)}, ${ou(v,'cid',B)}${q.cep}`;
  const subst=(i,novo)=>{x=x.replace(ps[i],()=>novo)};
  const rpTit='<w:rPr><w:rFonts w:cs="Arial" w:ascii="Arial" w:hAnsi="Arial"/><w:b/><w:bCs/><w:color w:val="9C7D33"/><w:spacing w:val="77"/><w:sz w:val="22"/><w:szCs w:val="22"/></w:rPr>';
  const respiro=tipo==='hipossuficiencia'?'<w:p><w:pPr><w:pStyle w:val="Normal"/><w:spacing w:before="0" w:after="0" w:lineRule="auto" w:line="360"/><w:rPr><w:sz w:val="21"/><w:szCs w:val="21"/></w:rPr></w:pPr></w:p>'.repeat(10):'';
  subst(0,`<w:p>${ps[0].match(/<w:pPr>[\s\S]*?<\/w:pPr>/)[0]}${run(rpTit,tipo==='procuracao'?'PROCURAÇÃO':'DECLARAÇÃO DE HIPOSSUFICIÊNCIA')}</w:p>${respiro}`);
  const p10=ps[10].replace(/w:left="-397"/,'w:left="-454"').replace(/w:line="360"/,'w:line="323"').replace(/<w:sz w:val="20"\/>/g,'<w:sz w:val="19"/>').replace(/<w:szCs w:val="20"\/>/g,'<w:szCs w:val="19"/>');
  if(tipo==='procuracao')subst(8,ps[8].replace(/<w:sz w:val="22"\/>/g,'<w:sz w:val="21"/>').replace(/<w:szCs w:val="22"\/>/g,'<w:szCs w:val="21"/>'));
  if(tipo==='procuracao'){
    if(rep){   /* contrato "PREV incapaz": o(a) outorgante é o(a) beneficiário(a), representado(a) pelo genitor(a) */
      const M=v.fsexo==='M',fem=v.sexo!=='M',cur=v.fcond==='incapaz'?(fem?'curadora':'curador'):(fem?'genitora':'genitor');
      subst(3,`<w:p>${pPr}${run(rB,'OUTORGANTE: ')}${run(rB,ou(v,'fnome',B).toUpperCase())}${run(rN,`, ${M?'brasileiro':'brasileira'}, ${v.fcond==='incapaz'?'incapaz':'menor de idade'}, nascid${M?'o':'a'} em ${dtNasc(v)}, inscrit${M?'o':'a'} no CPF nº ${ou(v,'fcpf',B)}, neste ato representad${M?'o':'a'} por ${fem?'sua':'seu'} ${cur}, `)}${run(rB,q.nome)}${run(rN,resto+'.')}</w:p>`);
    }else subst(3,`<w:p>${pPr}${run(rB,'OUTORGANTE: ')}${run(rB,q.nome)}${run(rN,resto+'.')}</w:p>`);
    if(v.pmodo==='digitar'){
      const pp=p10.match(/<w:pPr>[\s\S]*?<\/w:pPr>/)[0],r10=p10.match(/<w:r>[\s\S]*?<\/w:r>/g);
      const digitado=(v.ptxt||'').trim().replace(/\s*\n\s*/g,' ')||'__________________________________________________';
      subst(10,`<w:p>${pp}${r10[0]}${r10[1]}${run(rPrDe(r10[2]),digitado)}</w:p>`);
    }else{const co=rep?conc(v.fsexo==='M'?'M':'F'):c;subst(10,p10.replace(/defendê-lo/,co.lo).replace(/o outorgante/,co.ele))}
  }else{
    const t1='em razão de minha atual condição financeira, não tenho condições de arcar com nenhum tipo de pagamento de custos processuais, pois o pagamento implicaria prejuízo ao meu sustento e ao de minha família, nos termos do Art. 5º, LXXIV, da Constituição da República, da Lei nº 1.060/50, bem como nos artigos 82, 98 e 99, §3º, do Código de Processo Civil.';
    const t2='Reiterando minha incapacidade de custear quaisquer ações, solicito, ainda, que tal benefício abranja todos os atos do processo, de acordo com o artigo 98 do Código de Processo Civil.';

    subst(3,`<w:p>${pPr}${run(rN,'Eu, ')}${run(rB,q.nome)}${run(rN,resto+', venho declarar que, '+t1)}</w:p>`);
    subst(8,`<w:p>${pPr}${run(rN,t2)}</w:p>`);
    subst(10,'');
  }
  subst(4,'');subst(5,'');subst(6,'');
  x=x.replace(ps[11],()=>ps[11].replace(/<w:t>[^<]*<\/w:t>/,()=>`<w:t>${X(dt)}</w:t>`).replace('w:line="360"/>','w:line="360" w:before="'+(rep?'200':'480')+'"/>'));
  x=x.replace(ps[13],()=>assinaturaPessoa(ps[11],v,tipo==='hipossuficiencia'?'DECLARANTE':(rep?'REPRESENTANTE LEGAL':'')).replace(rep?'w:before="720"':'@@','w:before="400"'));
  x=x.replace(/w:line="360"/g,'w:line="313"').replace(/w:left="-(454|397)"/g,'w:left="0"'); // entrelinha e alinhamento do modelo
  zip.file('word/document.xml',x);
  return zip.generateAsync({type:'arraybuffer',compression:'DEFLATE'});
}

/* ---------- contrato de honorários — salário-maternidade rural ---------- */
async function contratoSM(v,data){
  const zip=await abre(MODELOS.sm);let x=await zip.file('word/document.xml').async('string');
  const ps=paragrafos(x);
  if(!/CONTRATANT/.test(txt(ps[2]))||!/Salário-Maternidade/.test(txt(ps[7]))||!/Piracanjuba, /.test(txt(ps[32])))modelo();
  const c=conc('F'),q=qualificacao(v,c);
  const rs=ps[2].match(/<w:r[ >][\s\S]*?<\/w:r>/g);
  const rB=rPrDe(rs[0]),rN=rPrDe(rs.find(r=>!/<w:b\/>/.test(r)&&/<w:t/.test(r)));
  const pPr=ps[2].match(/<w:pPr>[\s\S]*?<\/w:pPr>/)[0];
  const tel=ou(v,'tel',B);
  const resto=`, ${q.nac}, ${q.ec}, ${ou(v,'prof',B)}, ${c.portador} do RG nº ${ou(v,'rg',B)} e ${c.inscrito} no CPF sob o nº ${ou(v,'cpf',B)}, residente e ${c.domic} na ${ou(v,'end',B)}${q.cep}, Município de ${ou(v,'cid',B)}, telefone/WhatsApp ${tel}.`;
  const subst=(i,novo)=>{x=x.replace(ps[i],()=>novo)};
  if(!/PREVIDENCI/.test(txt(ps[1])))modelo();
  { // título no mesmo layout do contrato de serviços previdenciários
    const xf=await (await abre(MODELOS.fc)).file('word/document.xml').async('string'),pf=paragrafos(xf);
    const rpT=rPrDe(pf[0].match(/<w:r[ >][\s\S]*?<\/w:r>/)[0]);
    subst(0,`<w:p>${pf[0].match(/<w:pPr>[\s\S]*?<\/w:pPr>/)[0].replace('<w:pStyle w:val="Heading1"/>','<w:pStyle w:val="Normal"/>').replace(/<w:spacing [^>]*\/>/,'<w:spacing w:lineRule="auto" w:line="257" w:before="94" w:after="0"/>')}${run(rpT,'CONTRATO PARTICULAR DE PRESTAÇÃO DE SERVIÇOS ADVOCATÍCIOS')}</w:p>${pf[1]}${pf[2]}`);
  }
  subst(1,''); // tira o subtítulo "(PREVIDENCIÁRIO – ADMINISTRATIVO)"
  subst(2,`<w:p>${pPr}${run(rB,'CONTRATANTE: ')}${run(rN,q.nome+resto)}</w:p>`);
  // data provável do parto
  let dpp='o dia ____ de ______________ de ______';
  if(v.dpp){const[a,m,d]=v.dpp.split('-').map(Number);if(a)dpp=`o dia ${d} de ${MESES[m-1]} de ${a}`}
  subst(7,sub(ps[7],'o dia ____ de novembro',dpp));
  // honorários
  const val=numBR(v.honor),smin=numBR(v.smin),parc=Math.max(1,parseInt(v.parc,10)||1);
  if(!(val>0)||!(smin>0))throw new Error('Informe o valor dos honorários e o salário mínimo.');
  let p24=sub(ps[24],'R$ 2.000,00 (dois mil reais) ou seja ',reais(val)+' ou seja ');
  p24=sub(p24,'1,23 ',(val/smin).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})+' ');
  p24=sub(p24,'parcelados em 2 parcelas',parc===1?'em parcela única':`parcelados em ${parc} (${extenso(parc)}) parcelas`);
  subst(24,p24);
  subst(26,sub(ps[26],'032.195.131-07',ou(v,'pix','032.195.131-07')));
  subst(28,sub(ps[28],'50% do valor',`${parseInt(v.resc,10)||50}% do valor`));
  subst(30,sub(ps[30],'Piracanjuba/GO',ou(v,'foro','Piracanjuba/GO')));
  subst(32,sub(ps[32],'Piracanjuba, 16 de novembro de 2026.',`${ou(v,'local','Piracanjuba/GO')}, ${dataExt(data)}.`));
  subst(34,sub(ps[34],'DAYANNE MOREIRA DA SILVA',q.nome));
  subst(38,ps[38].replace('w:before="760"','w:before="1300"'));
  /* sem testemunhas: tira a menção na cláusula final, a observação da rogo e o bloco TESTEMUNHAS */
  subst(31,sub(ps[31],', na presença de 02 (duas) testemunhas',''));
  [37,41,42,43].forEach(i=>subst(i,''));
  subst(36,sub(ps[36],'064.420.551-24',ou(v,'cpf',B)));
  zip.file('word/document.xml',x);
  return zip.generateAsync({type:'arraybuffer',compression:'DEFLATE'});
}

/* ---------- contrato de prestação de serviços previdenciários ---------- */
/* BPC/benefício do(a) filho(a): a mãe/o pai contrata representando o(a) beneficiário(a) */
function dtNasc(v){return v.fnasc&&/^\d{4}-\d{2}-\d{2}$/.test(v.fnasc)?(()=>{const[a,m,d]=v.fnasc.split('-').map(Number);return `${d} de ${MESES[m-1]} de ${a}`})():'____ de ______________ de ______'}
function representa(v){
  const M=v.fsexo==='M',dt=dtNasc(v);
  const cond=v.fcond==='incapaz'?'incapaz':'menor de idade';
  return {a:`, neste ato representando ${M?'seu filho':'sua filha'} `,nome:ou(v,'fnome',B).toUpperCase(),b:`, ${M?'brasileiro':'brasileira'}, ${cond}, nascid${M?'o':'a'} em ${dt}, inscrit${M?'o':'a'} no CPF sob o nº ${ou(v,'fcpf',B)}.`};  /* nome do(a) beneficiário(a) em negrito */
}
async function contratoFC(v,data,generico,incapaz){
  const zip=await abre(MODELOS.fc);let x=await zip.file('word/document.xml').async('string');
  const ps=paragrafos(x);
  if(!/CONTRATA/.test(txt(ps[3]))||!/cinquenta/.test(txt(ps[26]))||!/R\$ 5\.000,00/.test(txt(ps[26]))||!/Piracanjuba/.test(txt(ps[38])))modelo();
  const c=conc(v.sexo),q=qualificacao(v,c);
  const rs=ps[3].match(/<w:r[ >][\s\S]*?<\/w:r>/g);
  const rB=rPrDe(rs[0]),rN=rPrDe(rs[2]);
  const pPr=ps[3].match(/<w:pPr>[\s\S]*?<\/w:pPr>/)[0].replace(/<w:ind [^>]*\/>/,'<w:ind w:right="156"/>'); // alinha com os demais parágrafos
  const resto=`, ${q.nac}, ${q.ec}, ${ou(v,'prof',B)}, ${c.portador} do RG nº ${ou(v,'rg',B)}, CPF nº ${ou(v,'cpf',B)}, residente e ${c.domic} na ${ou(v,'end',B)}${q.cep}, ${ou(v,'cid',B)}, telefone/WhatsApp ${ou(v,'tel',B)}${incapaz?'':'.'}`;
  const subst=(i,novo)=>{x=x.replace(ps[i],()=>novo)};
  const rep=incapaz?representa(v):null;
  subst(3,`<w:p>${pPr}${run(rB,'CONTRATANTE: ')}${rep?run(rN,q.nome+resto+rep.a)+run(rB,rep.nome)+run(rN,rep.b):run(rN,q.nome+resto)}</w:p>`);
  subst(4,'');subst(5,'');subst(6,'');
  const pct=parseFloat(String(v.pct).replace(',','.'))||(generico?30:50),min=numBR(v.minimo);
  if(!generico&&!(min>0))throw new Error('Informe o valor mínimo dos honorários.');
  let p26=sub(ps[26],'50% (cinquenta por cento)',`${String(pct).replace('.',',')}% (${extenso(Math.floor(pct))} por cento)`);
  if(generico)p26=sub(p26,', sendo o valor mínimo de R$ 5.000,00 (cinco mil reais) em caso dos seguintes benefícios: APOSENTADORIA POR INVALIDEZ, APOSENTADORIA POR IDADE, APOSENTADORIA POR TEMPO DE CONTRIBUIÇÃO OU POR IDADE PCD, PENSÃO POR MORTE, AUXÍLIO-ACIDENTE, BPC LOAS DEFICIENTE OU IDOSO, em ocorrendo êxito da Ação pleiteada','');
  else p26=sub(p26,'R$ 5.000,00 (cinco mil reais)',reais(min));
  /* salário-maternidade: o percentual alcança também o que o INSS paga direto à cliente */
  const mat=generico&&/^smr-/.test(v.obj||'');
  /* com as cláusulas novas, a 4ª fica com a mesma letra e entrelinha das outras: o contrato continua em 3 páginas */
  const miudo=p=>p.replace(/<w:szC?s? [^>]*\/>/g,'').replace(/<\/w:rPr>/g,'<w:sz w:val="22"/><w:szCs w:val="22"/></w:rPr>').replace(/w:line="360"/g,'w:line="336"').replace(/<w:ind [^>]*\/>/g,'<w:ind w:hanging="0" w:left="0" w:right="155"/>');
  const num=(n,p)=>miudo(p).replace(/<w:numPr>[\s\S]*?<\/w:numPr>/,'').replace(/<w:t(?: [^>]*)?>/,'<w:t xml:space="preserve">'+n+' ');
  if(mat)p26=sub(p26,'no valor a ser expedido RPV ou PRECATÓRIO e pagamentos em PAB (Pagamento Alternativo de Benefício), incluindo os retroativos da implantação de benefício judicial','do benefício, qualquer que seja a forma de pagamento, inclusive os valores pagos administrativamente pelo INSS diretamente a(o) CONTRATANTE, em parcela única ou em parcelas mensais, por crédito em conta, cartão magnético ou PAB (Pagamento Alternativo de Benefício), bem como os expedidos por RPV ou PRECATÓRIO, incluindo os retroativos da implantação do benefício, administrativa ou judicial');
  subst(26,mat?num('4.1.',p26):p26);
  if(mat){[9,11,15].forEach(i=>subst(i,'')); /* linhas em branco a menos: a assinatura não fica sozinha numa página */
    subst(27,num('4.2.',ps[27]));subst(28,num('4.3.',ps[28])); /* pedido feito pela própria cliente ou por terceiro com o mandato em vigor: o mesmo percentual sobre as 4 parcelas do benefício, já escrito em reais para ficar líquido */
    const sm=numBR(v.msmv);
    if(!(sm>0))throw new Error('Informe o valor mensal do benefício.');
    const vm=Math.round(sm*4*pct)/100,pp=ps[29].match(/<w:pPr>[\s\S]*?<\/w:pPr>/)[0],rp=rPrDe(ps[29].match(/<w:r[ >][\s\S]*?<\/w:r>/)[0]),par=t=>`<w:p>${pp}${run(rp,t)}</w:p>`;
    subst(29,miudo(ps[29]
      +par(`4.5. Os honorários também serão devidos se, durante a vigência do mandato, o benefício objeto deste contrato for requerido pela própria CONTRATANTE ou por terceiro em seu nome, sem a participação do CONTRATADO, e vier a ser concedido. Nessa hipótese, os honorários correspondem a ${String(pct).replace('.',',')}% (${extenso(Math.floor(pct))} por cento) do benefício, fixados desde já em ${reais(vm)}, considerando 4 (quatro) parcelas mensais de ${reais(sm)}, exigíveis em 5 (cinco) dias contados do primeiro pagamento do benefício.`)
      +par('4.6. O valor do item 4.5 tem natureza de honorários contratuais, e não de multa, e não se soma ao percentual do item 4.1. A data do requerimento e a concessão serão comprovadas por carta de concessão, extrato de pagamento ou outro documento do INSS, que a CONTRATANTE entregará ao CONTRATADO em 5 (cinco) dias do recebimento, constituindo este contrato, com esse documento, título executivo extrajudicial, nos termos do art. 24 da Lei nº 8.906/1994 e do art. 784, XII, do Código de Processo Civil.')));
  }
  // um único contratado (o advogado): singular em todo o contrato
  const ed=(i,pares)=>{let p=ps[i];pares.forEach(([a,b])=>{p=sub(p,a,b)});subst(i,p)};
  ed(10,[['CONTRATADOS','CONTRATADO']]);
  const dtx=(iso,vazio)=>{if(iso){const[a,m,d]=iso.split('-').map(Number);if(a)return `${d} de ${MESES[m-1]} de ${a}`}return vazio};
  let objeto=null;
  if(generico&&v.obj==='smr-gest')objeto=`visando o requerimento, acompanhamento e concessão do benefício de Salário-Maternidade Rural (Segurada Especial), em razão de sua atual gestação, com data provável do parto (DPP) prevista para o dia ${dtx(v.dpp,'____ de ______________ de ______')}`;
  if(generico&&v.obj==='smr-nasc')objeto=`visando o requerimento, acompanhamento e concessão do benefício de Salário-Maternidade Rural (Segurada Especial), em razão do nascimento de seu(sua) filho(a), ocorrido no dia ${dtx(v.nasc,'____ de ______________ de ______')}`;
  ed(13,[['Os Contratados, obrigam-se','O Contratado obriga-se']].concat(objeto?[['objetivando benefícios previdenciários',objeto]]:[]));
  ed(17,[['pelos CONTRATADOS','pelo CONTRATADO']]);
  ed(18,[['CONTRATADO(A)','CONTRATADO']]);
  ed(19,[['estes ficam, desde já, obrigados','este fica, desde já, obrigado']]);
  ed(21,[['DOS CONTRATADOS','DO CONTRATADO']]);
  ed(24,[['Envidarem','Envidar']]);
  ed(33,[['utilizarem','utilizar'],['relacionados no item “6.3”','relacionadas na Cláusula Primeira']]);
  ed(35,[['A CONTRATADA se responsabiliza por manterem','O CONTRATADO se responsabiliza por manter'],['protegerem','proteger'],['13.709/2020','13.709/2018']]);
  subst(38,sub(ps[38],'Comarca de Piracanjuba','Comarca de '+ou(v,'foro','Piracanjuba')));
  const dt=`${ou(v,'local','Piracanjuba/GO')}, ${dataExt(data)}.`;
  const kn=p=>incapaz?p.replace(/<w:pPr>(<w:pStyle [^>]*\/>)?/,m=>m+'<w:keepNext/>'):p; /* qualificação mais longa: fecho, data e assinaturas ficam juntos na última página */
  if(incapaz)subst(40,kn(ps[40])); /* sem quebra de página forçada: o fecho, a data e as assinaturas só vão juntos para a página seguinte se não couberem (evita o espaço em branco enorme) */
  const p42=ps[42],pp=kn(p42.match(/<w:pPr>[\s\S]*?<\/w:pPr>/)[0].replace(/<w:tabs>[\s\S]*?<\/w:tabs>/,''));
  subst(42,`<w:p>${pp}${run(rPrDe(p42.match(/<w:r>[\s\S]*?<\/w:r>/g).pop()),dt)}</w:p>`);
  [30,36,39,41,43,44,45,48,49,50,51,55,56,57,58,59,60].forEach(i=>subst(i,'')); // parágrafos vazios: a assinatura do advogado volta para a mesma página
  subst(52,ps[52].replace('w:before="720"','w:before="700"'));
  subst(46,''); // tira a linha desenhada (fixa na página) e a palavra CONTRATANTE: a assinatura é nome + CPF sob uma linha
  subst(47,assinaturaPessoa(ps[47],v,'',incapaz).replace('w:before="720"','w:before="560"'));
  zip.file('word/document.xml',x);
  return zip.generateAsync({type:'arraybuffer',compression:'DEFLATE'});
}

const GERADORES={
  procuracao:(v,d)=>basePessoa(v,d,'procuracao'),
  hipossuficiencia:(v,d)=>basePessoa(v,d,'hipossuficiencia'),
  'salario-maternidade':contratoSM,
  previdenciario:contratoFC,
  'previdenciario-generico':(v,d)=>contratoFC(v,d,true),
  'previdenciario-incapaz':(v,d)=>contratoFC(v,d,false,true)
};
window.DOCS={conc,extenso,reais,numBR,MESES,dataExt,gerar:(tipo,v,data)=>GERADORES[tipo](v,data)};
})();
