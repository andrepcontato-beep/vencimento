/* Modo demonstração: dados 100% fictícios, cofre separado do real (locatelli-demo), sem nuvem. */
window.DEMO_SEED=async function(){
  const d=k=>{const t=new Date();t.setDate(t.getDate()+k);return t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0')};
  const ago=k=>Date.now()-k*864e5,id=()=>Math.random().toString(36).slice(2,10);
  const L=(t,k)=>({id:id(),t,d:d(k)}),P=(v,k,o)=>({id:id(),v,d:d(-k),o});
  const DOC=(a)=>['RG / CNH','CPF','Comprovante de endereço','Procuração assinada','Contrato assinado','CNIS'].map((t,i)=>({id:id(),t,ok:i<a}));
  const C=[
   {nome:'Maria das Dores Ferreira',cpf:'111.444.777-35',tel:'(62) 99111-2201',beneficios:['BPC/LOAS do idoso'],marcas:['idoso'],origem:'Indicação',
    andamento:[{e:'Contrato assinado',t:ago(40)},{e:'Documentos recebidos',t:ago(32)},{e:'Protocolado',t:ago(20)},{e:'Aguardando análise do INSS',t:ago(12)}],
    honorarios:{valor:1500,obs:'entrada + 2 parcelas',pagamentos:[P(500,38,'Pix')]},lembretes:[L('Perícia social',-1)],docs:DOC(6),notas:'Cliente prefere contato à tarde.'},
   {nome:'Ana Clara Souza Prado',cpf:'529.982.247-25',tel:'(62) 99222-3302',beneficios:['Salário-maternidade urbano'],marcas:['gestante'],dpp:d(18),origem:'Orgânico',
    andamento:[{e:'Contrato assinado',t:ago(15)},{e:'Documentos recebidos',t:ago(9)}],honorarios:{valor:1200,obs:'30% do êxito',doContrato:{obs:'30% do êxito'},pagamentos:[P(600,14,'Pix')]},contrato:{tipo:'previdenciario-generico',nome:'Contrato genérico previdenciário',d:d(-15),pct:30},docs:DOC(5)},
   {nome:'João Batista Rocha',cpf:'390.533.447-05',tel:'(62) 99333-4403',beneficios:['BPC/LOAS da pessoa com deficiência'],marcas:['pcd'],origem:'Escritório',
    andamento:[{e:'Contrato assinado',t:ago(60)},{e:'Protocolado',t:ago(45)},{e:'Perícia agendada',t:ago(5)}],honorarios:{valor:2000,obs:'',pagamentos:[P(700,55,'Dinheiro'),P(300,20,'Pix')]},
    lembretes:[L('Perícia médica — INSS',9),L('Audiência de conciliação',21)],docs:DOC(6)},
   {nome:'Pedro Henrique Lima',cpf:'865.373.340-01',nasc:'2016-04-12',sexo:'M',cond:'menor',repr:true,rep:{nome:'Luciana Pereira Lima',cpf:'248.438.034-80',tel:'(62) 99444-5504',nac:'brasileira',ec:'solteira',prof:'cabeleireira',end:'Rua das Flores, 120, Centro',cid:'Piracanjuba/GO'},
    beneficios:['BPC/LOAS da pessoa com deficiência'],marcas:['autismo'],origem:'Indicação',andamento:[{e:'Contrato assinado',t:ago(70)},{e:'Aguardando laudo médico',t:ago(46)}],honorarios:{valor:2500,obs:'entrada + êxito',pagamentos:[P(800,66,'Pix')]},docs:DOC(4)},
   {nome:'Francisca Alves Moreira',cpf:'184.675.560-69',tel:'(62) 99555-6605',beneficios:['Aposentadoria por idade rural'],marcas:['rural','idoso'],origem:'Captação',
    andamento:[{e:'Contrato assinado',t:ago(50)},{e:'Aguardando docs do cliente',t:ago(38)}],honorarios:{valor:1800,obs:'parcelado em 3x',pagamentos:[P(600,48,'Pix')]},docs:DOC(3),lembretes:[L('Cobrar documentos rurais',2)]},
   {nome:'Carlos Eduardo Teixeira',cpf:'074.526.310-30',tel:'(62) 99666-7706',beneficios:['BPC/LOAS da pessoa com deficiência'],marcas:['receita'],origem:'Orgânico',
    andamento:[{e:'Contrato assinado',t:ago(25)},{e:'Protocolado',t:ago(18)},{e:'Perícia agendada',t:ago(3)}],honorarios:{valor:1400,obs:'30% dos atrasados',pagamentos:[]},docs:DOC(6)},
   {nome:'Rosa Maria Gonçalves',cpf:'437.905.230-62',tel:'(62) 99777-8807',beneficios:['Pensão por morte urbana'],marcas:['idoso'],origem:'Indicação',
    andamento:[{e:'Contrato assinado',t:ago(90)},{e:'Protocolado',t:ago(80)},{e:'Deferido',t:ago(10)},{e:'Benefício implantado',t:ago(4)}],honorarios:{valor:1600,obs:'quitado',pagamentos:[P(800,85,'Pix'),P(800,5,'Pix')]},docs:DOC(6)},
   {nome:'Beatriz Nunes Carvalho',cpf:'621.059.980-04',tel:'(62) 99888-9908',beneficios:['Salário-maternidade rural (segurada especial)'],marcas:['gestante','rural'],dpp:d(-3),origem:'Escritório',
    andamento:[{e:'Contrato assinado',t:ago(30)},{e:'Protocolado',t:ago(12)}],honorarios:{valor:1300,obs:'30%',pagamentos:[P(650,28,'Pix')]},docs:DOC(6)}
  ];
  /* data de cadastro = 1º andamento (senão todos nasceriam “criados hoje” e o bloco “Novos no mês” ficaria sem sentido) */
  C.forEach(c=>{if(!c.criado){const ts=(c.andamento||[]).map(a=>+a.t||0).filter(Boolean);if(ts.length)c.criado=Math.min.apply(null,ts)}});
  for(const c of C){await COFRE.salvar(c,{semHistorico:true})}
  /* Meus casos (fictícios): um caso por benefício/demanda de cada cliente + casos antigos já encerrados, para o quadro, a lista e as análises terem o que mostrar */
  {const pad=(n,t)=>String(n).padStart(t,'0'),ymd=x=>x.slice(2,4)+x.slice(5,7),itens=[];let seq=0;
   const AREA=b=>/div[oó]rc|guarda|pens[aã]o alim|invent[aá]rio|alvar[aá]/i.test(b)?'Família e Sucessões':/trabalh|verbas|horas extras|v[ií]nculo/i.test(b)?'Trabalhista':/criminal|penal/i.test(b)?'Criminal':/imposto|restitui/i.test(b)?'Tributário':/despejo|usucapi|im[oó]vel|regulariza/i.test(b)?'Imobiliário / Registral':/indeniza|danos|d[ií]vida|negocia/i.test(b)?'Consumidor':/empresa|contratual/i.test(b)?'Cível':'Previdenciário';
   const JUD=a=>a!=='Previdenciário';
   const mk=o=>{const ab=o.ab||d(-30),cod='AL-'+ymd(ab)+'-'+pad(++seq,4),pr=o.passos||[];
     const c={id:id(),cod,titulo:o.t,cid:o.cid||null,cn:o.cn||'',area:o.area,tipo:o.tipo||o.t,fase:o.f,prio:o.prio||'normal',abertura:ab,valor:o.v==null?null:o.v,proc:o.proc||[],etiq:o.et||[],notas:o.n||'',
       passos:pr.map(p=>({id:id(),t:p[0],d:p[1]==null?'':d(p[1]),ok:!!p[2]})),mov:[],desf:o.desf?{r:o.desf[0],d:d(o.desf[1]),obs:o.desf[2]||''}:null,criado:Date.now()-(o.age||30)*864e5,upd:Date.now()-(o.par==null?2:o.par)*864e5};
     c.mov.push({id:id(),ts:c.criado,k:'sist',tx:'Caso criado em “'+(o.fn||'Prospecção')+'”'});
     if(o.nota)c.mov.unshift({id:id(),ts:c.upd,k:'nota',tx:o.nota});
     if(o.desf)c.mov.unshift({id:id(),ts:Date.now()-(-o.desf[1])*864e5,k:'enc',tx:'Encerrado — '+({exito:'Êxito total',parcial:'Êxito parcial',acordo:'Acordo',improc:'Improcedente / indeferido',desist:'Desistência do cliente',arq:'Arquivado sem resolução'})[o.desf[0]]+(o.desf[2]?': '+o.desf[2]:'')});
     itens.push(c);return c};
   const FN={prosp:'Prospecção',analise:'Análise e documentos',admin:'Extrajudicial / administrativo',judicial:'Judicial',recurso:'Recursal',cumpr:'Cumprimento / execução',enc:'Encerrado'};
   C.forEach((c,ci)=>{(c.beneficios||[]).forEach((b,bi)=>{const ar=AREA(b),u=((c.andamento||[]).slice(-1)[0]||{}).e||'',ab0=(c.andamento||[])[0],ab=ab0?d(-Math.round((Date.now()-ab0.t)/864e5)):d(-20);
     let f='analise',desf=null;
     if(/indeferid/i.test(u)){f='enc';desf=['improc',-3,'benefício indeferido na via administrativa']}
     else if(/deferid|implantad/i.test(u)){f='enc';desf=['exito',-4,/implantad/i.test(u)?'benefício implantado':'pedido deferido']}
     else if(/recurs/i.test(u))f='recurso';
     else if(/protocol|an[áa]lise|per[íi]cia|inss/i.test(u))f=JUD(ar)?'judicial':'admin';
     if(bi>=1&&!desf)f=(ci%2===0)?'prosp':'analise';
     const ps=[],ad=(c.andamento||[]).length;
     if(f==='analise')ps.push([ci%4===0?'Cobrar documentos pendentes':'Conferir documentos recebidos',ci%4===0?-2:ci%3+1]);
     else if(f==='prosp')ps.push(['Retornar contato e fechar contrato',ci%2+1]);
     else if(f==='judicial'||f==='recurso'||f==='admin'){ps.push(['Acompanhar andamento',(ci*3)%11-(ci%5===1?4:0)]);if(bi===0)(c.lembretes||[]).forEach(l=>ps.push([l.t,Math.round((Date.parse(l.d+'T12:00:00')-Date.parse(d(0)+'T12:00:00'))/864e5)]))}
     const proc=(f==='judicial'||f==='recurso')?['50'+pad(1000+ci*37,5)+'-'+pad(10+ci*3,2)+'.2026.8.09.0123']:[];
     mk({t:b,tipo:b,cid:c.id,cn:c.nome,area:ar,f,fn:'Prospecção',ab,ps:undefined,passos:ps,proc,et:(c.marcas||[]).filter(x=>['idoso','pcd','autismo','gestante'].includes(x)).map(x=>({idoso:'Idoso',pcd:'PcD',autismo:'Autismo',gestante:'Gestante'})[x]),
       prio:ci%7===2&&f!=='enc'?'urgente':ci%5===1&&f!=='enc'?'alta':'normal',par:desf?4:(ci%7===3?41:ci%6===0?9:(ci%4)+1),desf,age:Math.max(2,Math.round((Date.now()-(ab0?ab0.t:Date.now()-20*864e5))/864e5)),
       v:ar==='Previdenciário'?null:[4200,12800,3500,22000,9800][ci%5]})})});
   const cl=n=>C.find(x=>x.nome===n),old=[
    ['Rosa Maria Gonçalves','Auxílio-doença',-420,['exito',-350,'concedido desde a DER']],['Maria das Dores Ferreira','Revisão da vida toda',-380,['improc',-300,'tese não admitida']],
    ['Carlos Eduardo Teixeira','Aposentadoria por invalidez',-300,['parcial',-210,'convertido em auxílio-doença']],['Francisca Alves Moreira','Salário-maternidade (filha)',-260,['exito',-205]],
    ['Pedro Henrique Lima','Curatela',-330,['desist',-280,'cliente optou por não prosseguir']],['Ana Clara Souza Prado','Pensão por morte',-240,['exito',-170]],
    ['João Batista Rocha','Auxílio-acidente',-210,['acordo',-120,'acordo judicial homologado']],['Beatriz Nunes Carvalho','Salário-maternidade urbano',-190,['exito',-130]]];
   old.forEach(([n,t,a,dz])=>{const c=cl(n);if(c)mk({t,tipo:t,cid:c.id,cn:c.nome,area:'Previdenciário',f:'enc',fn:'Prospecção',ab:d(a),desf:dz,par:-dz[1],age:-a})});
   const f1=cl('Francisca Alves Moreira');if(f1)mk({t:'Pensão por morte (marido)',tipo:'Pensão por morte',cid:f1.id,cn:f1.nome,area:'Previdenciário',f:'prosp',fn:'Prospecção',ab:d(-6),passos:[['Marcar reunião para levantar documentos',1]],par:1,age:6,et:['Idoso']});
   mk({t:'Consulta sobre guarda compartilhada',tipo:'Guarda e convivência',cn:'Renata Moura Ibiapina (prospecto)',area:'Família e Sucessões',f:'prosp',fn:'Prospecção',ab:d(-3),passos:[['Enviar proposta de honorários',0]],par:3,age:3,nota:'Contato pelo WhatsApp; ainda não decidiu.'});
   mk({t:'Revisão de contrato bancário',tipo:'Revisão de contrato bancário',cn:'Gilberto Assunção Reis (prospecto)',area:'Consumidor',f:'prosp',fn:'Prospecção',ab:d(-9),passos:[['Aguardar contrato do cliente',-3]],par:9,age:9});
   await COFRE.salvarCasos({itens,cfg:{prefixo:'AL',seq,paradoDias:30,fases:[{id:'prosp',n:'Prospecção',c:'#7b6bb3'},{id:'analise',n:'Análise e documentos',c:'#b9842e'},{id:'admin',n:'Extrajudicial / administrativo',c:'#2f7fa8'},{id:'judicial',n:'Judicial',c:'#9a3d3d'},{id:'recurso',n:'Recursal',c:'#a0507a'},{id:'cumpr',n:'Cumprimento / execução',c:'#3f7d5a'}]}});
   void FN}
  await COFRE.salvarAvulsos([{id:id(),v:350,d:d(-2),o:'Consulta avulsa — cliente fictício'},{id:id(),v:200,d:d(-9),o:'Elaboração de requerimento'}]);
  /* despesas fictícias (Financeiro): custas, cartório, deslocamento… — só na demonstração */
  const f_=new Date(),fu=(m,dia)=>{const x=new Date(f_.getFullYear(),f_.getMonth()+m,dia,12);return x.toISOString().slice(0,10)};
  await COFRE.salvarPrevistos({cats:{e:['Aluguel da garagem'],s:[]},itens:[
    {id:'pv1',lado:'pj',t:'e',d:fu(1,5),o:'Parcela do acordo trabalhista',v:1800,cat:'',cid:C[0].id},{id:'pv2',lado:'pj',t:'e',d:fu(1,20),o:'Honorários do inventário',v:2500,cat:'',cid:C[1].id},
    {id:'pv3',lado:'pj',t:'s',d:fu(1,10),o:'Anuidade da OAB',v:290,cat:'Taxas e anuidades'},{id:'pv4',lado:'pf',t:'e',d:fu(1,8),o:'Aluguel da garagem',v:350,cat:'Aluguel da garagem'},{id:'pv5',lado:'pf',t:'s',d:fu(1,15),o:'Matrícula da escola',v:480,cat:'Família e escola'}]});
  await COFRE.salvarPessoal([
    {id:'pf1',t:'e',d:d(-8),o:'Retirada do escritório',v:900,cat:'Retirada do escritório',ret:'rt1'},{id:'pf2',t:'e',d:d(-40),o:'Aluguel de sala',v:650,cat:'Aluguel recebido'},
    {id:'pf3',t:'s',d:d(-3),o:'Mercado',v:312.4,cat:'Mercado e casa',f:'Cartão'},{id:'pf4',t:'s',d:d(-6),o:'Escola',v:280,cat:'Família e escola',f:'Boleto'},{id:'pf5',t:'s',d:d(-35),o:'Combustível',v:180,cat:'Transporte',f:'Pix'}]);
  await COFRE.salvarDespesas([
    {id:'rt1',d:d(-8),o:'Retirada para o pessoal',v:900,cat:'Retirada',ret:'rt1'},
    {id:id(),d:d(-3),o:'Deslocamento — audiência em Goiânia',v:140,cat:'Deslocamento'},
    {id:id(),d:d(-6),o:'Custas da apelação',v:320,cat:'Custas judiciais',cid:C[1].id},
    {id:id(),d:d(-12),o:'Certidões e autenticações',v:88,cat:'Cartório e certidões'},
    {id:id(),d:d(-20),o:'Anuidade e taxas',v:290,cat:'Taxas e anuidades'},
    {id:id(),d:d(-38),o:'Assinatura do sistema de prazos',v:129.9,cat:'Programas e assinaturas'},
    {id:id(),d:d(-47),o:'Custas iniciais',v:210,cat:'Custas judiciais',cid:C[0].id},
    {id:id(),d:d(-71),o:'Cópias e correios',v:64.5,cat:'Correios e cópias'}]);
};
