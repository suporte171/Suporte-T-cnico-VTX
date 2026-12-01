const Tasks={P:{diaria:'Diária',semanal:'Semanal',mensal:'Mensal'},
 next(t){const d=new Date();d.setHours(0,0,0,0);if(t.period==='diaria')d.setDate(d.getDate()+1);else if(t.period==='semanal')d.setDate(d.getDate()+7);else{const n=d.getDate();d.setMonth(d.getMonth()+1);if(d.getDate()!==n)d.setDate(0)}return d.toISOString()},
 refresh(){let c=false;DB.tasks.forEach(t=>{if(t.type==='recorrente'&&t.status==='done'&&t.nextDue&&new Date(t.nextDue)<=Date.now()){t.status='todo';c=true}});if(c)save();return c},
 move(id,col){const t=DB.tasks.find(x=>x.id===id);if(!t||t.status===col)return;
  if(col==='done'){t.doneAt=new Date().toISOString();if(t.type==='recorrente'){t.history.push(t.doneAt);t.nextDue=this.next(t)}}
  t.status=col;save()},
 edit(id){const t=DB.tasks.find(x=>x.id===id);
  form(t?'Editar tarefa':'Nova tarefa',[{k:'name',label:'Nome',req:1},{k:'desc',label:'Descrição',type:'textarea'},{k:'area',label:'Área',type:'select',opts:[['','Sem área'],...DB.settings.areas]},{k:'type',label:'Tipo de tarefa',type:'select',opts:[['avulsa','Avulsa'],['recorrente','Recorrente']]},{k:'period',label:'Periodicidade (se recorrente)',type:'select',opts:[['','—'],['diaria','Diária'],['semanal','Semanal'],['mensal','Mensal']]}],t,v=>{
   if(v.type==='recorrente'&&!v.period){toast('Informe a periodicidade');return false}
   if(v.type==='avulsa')v.period='';
   if(t){Object.assign(t,v);if(v.type==='avulsa')t.nextDue=null}else DB.tasks.push({id:uid(),...v,status:'todo',doneAt:null,nextDue:null,history:[]});save();App.render()})}};
Modules.tasks={render(el){Tasks.refresh();
 el.innerHTML=`<header class="top"><h1>Tarefas</h1><button class="btn primary" id="add">Nova tarefa</button></header><div id="b"></div>`;
 const card=t=>`<strong>${esc(t.name)}</strong>${t.desc?`<p>${esc(t.desc)}</p>`:''}<div>${t.area?`<span class="pill">${esc(t.area)}</span>`:''}<span class="pill">${t.type==='recorrente'?'Recorrente · '+Tasks.P[t.period]:'Avulsa'}</span></div>${t.type==='recorrente'?`<p>${t.status==='done'&&t.nextDue?'Volta a “A fazer” em '+fmtD(t.nextDue)+' · ':''}${t.history.length} conclusão(ões)</p>`:''}<div class="tools"><button class="lnk" data-e="${t.id}">Editar</button>${t.type==='recorrente'?`<button class="lnk" data-h="${t.id}">Histórico</button>`:''}<button class="lnk d" data-d="${t.id}">Excluir</button></div>`;
 const draw=()=>kanban($('#b',el),[['todo','A fazer'],['doing','Em andamento'],['done','Concluídas']],DB.tasks,t=>t.status,card,(id,c)=>{Tasks.move(id,c);draw()});
 draw();$('#add',el).onclick=()=>Tasks.edit();
 $('#b',el).onclick=e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.e)Tasks.edit(b.dataset.e);
  if(b.dataset.h){const t=DB.tasks.find(x=>x.id===b.dataset.h);info('Conclusões — '+t.name,t.history.length?`<div class="ck">${t.history.slice().reverse().map(h=>`<label>✓ ${fmtDT(h)}</label>`).join('')}</div>`:'<p class="empty">Nenhuma conclusão registrada.</p>')}
  if(b.dataset.d&&confirm('Excluir esta tarefa e seu histórico?')){DB.tasks=DB.tasks.filter(x=>x.id!==b.dataset.d);save();App.render()}}}};
