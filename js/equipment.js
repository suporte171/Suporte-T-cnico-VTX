const EQ={in:{label:'Entrada de equipamentos',cols:[['await','Aguardando análise'],['analysis','Em análise'],['maint','Em manutenção'],['pickup','Aguardando retirada'],['done','Finalizados']]},
 out:{label:'Saída de equipamentos',cols:[['avail','Disponível para empréstimo'],['lent','Emprestado'],['pend','Devolução pendente'],['ret','Devolvido']]}};
const colLabel=(k,s)=>(EQ[k].cols.find(c=>c[0]===s)||[])[1]||s;
Modules.equipment={tab:'in',
 render(el){const k=this.tab,cols=EQ[k].cols,isIn=k==='in';
  el.innerHTML=`<header class="top"><h1>Equipamentos</h1><button class="btn primary" id="add">${isIn?'Registrar entrada':'Registrar saída'}</button></header><div class="tabs">${Object.keys(EQ).map(x=>`<button data-t="${x}" class="${x===k?'on':''}">${EQ[x].label}</button>`).join('')}</div><div id="b"></div>`;
  const card=i=>`<strong>${esc(clientName(i.clientId))}</strong><p>Série: ${esc(i.serial)}</p><p>${isIn?'Entrada':'Empréstimo'}: ${fmtD(i.date)}${isIn?'':' · Devolução prevista: '+fmtD(i.expected)}</p>${i.problem?`<p>Problema: ${esc(i.problem)}</p>`:''}${i.notes?`<p>Obs.: ${esc(i.notes)}</p>`:''}<div class="tools"><button class="lnk" data-e="${i.id}">Editar</button><button class="lnk" data-h="${i.id}">Histórico</button><button class="lnk d" data-d="${i.id}">Excluir</button></div>`;
  const draw=()=>kanban($('#b',el),cols,DB.equipment.filter(i=>i.kind===k),i=>i.status,card,(id,c)=>{this.move(id,c);draw()});draw();
  el.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{this.tab=b.dataset.t;App.render()});
  $('#add',el).onclick=()=>this.edit();
  $('#b',el).onclick=e=>{const b=e.target.closest('button');if(!b)return;
   if(b.dataset.e)this.edit(b.dataset.e);
   if(b.dataset.h){const i=DB.equipment.find(x=>x.id===b.dataset.h);info('Histórico — '+i.serial,`<div class="ck">${i.history.slice().reverse().map(h=>`<label>${fmtDT(h.at)} — ${h.from?esc(colLabel(i.kind,h.from))+' → ':'Criado em '}${esc(colLabel(i.kind,h.to))}</label>`).join('')}</div>`)}
   if(b.dataset.d&&confirm('Excluir este registro e seu histórico?')){DB.equipment=DB.equipment.filter(x=>x.id!==b.dataset.d);save();App.render()}}},
 move(id,s){const i=DB.equipment.find(x=>x.id===id);if(!i||i.status===s)return;i.history.push({at:new Date().toISOString(),from:i.status,to:s});i.status=s;save()},
 edit(id){if(!DB.clients.length)return toast('Cadastre um cliente primeiro.');const k=this.tab,i=DB.equipment.find(x=>x.id===id),isIn=k==='in';
  const f=[{k:'clientId',label:'Cliente',type:'select',req:1,opts:DB.clients.map(c=>[c.id,c.name])},{k:'serial',label:'Número de série',req:1},{k:'date',label:isIn?'Data de entrada':'Data do empréstimo',type:'date',req:1}];
  if(isIn)f.push({k:'problem',label:'Descrição do problema',type:'textarea'});else f.push({k:'expected',label:'Previsão de devolução',type:'date'});
  f.push({k:'notes',label:'Observações',type:'textarea'},{k:'status',label:'Status',type:'select',opts:EQ[k].cols});
  form(i?'Editar registro':(isIn?'Registrar entrada':'Registrar saída'),f,i||{date:todayStr()},v=>{v.clientId=+v.clientId;
   if(i){if(v.status!==i.status)this.move(i.id,v.status);delete v.status;Object.assign(i,v)}else DB.equipment.push({id:uid(),kind:k,...v,history:[{at:new Date().toISOString(),from:null,to:v.status}]});save();App.render()})}};
