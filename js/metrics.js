Modules.metrics={f:{from:'',to:'',g:'dia'},ch:[],
 render(el){const f=this.f;
  el.innerHTML=`<header class="top"><h1>Métricas</h1></header><div class="row filt"><label>De<input type="date" id="f1" value="${f.from}"></label><label>Até<input type="date" id="f2" value="${f.to}"></label><label>Agrupar por<select id="f3">${[['dia','Dia'],['semana','Semana'],['mes','Mês']].map(([v,l])=>`<option value="${v}"${f.g===v?' selected':''}>${l}</option>`).join('')}</select></label><button class="btn ghost" id="fc">Limpar filtros</button></div>
  <div class="charts"><section class="panel"><h2>Tempo médio por chamado</h2><p class="muted" id="m1"></p><div class="cv"><canvas id="c1"></canvas></div></section><section class="panel"><h2>Chamados por assunto/tipo</h2><p class="muted">&nbsp;</p><div class="cv"><canvas id="c2"></canvas></div></section><section class="panel"><h2>Chamados por período</h2><p class="muted">Abertos e finalizados</p><div class="cv"><canvas id="c3"></canvas></div></section></div>`;
  [['f1','from'],['f2','to'],['f3','g']].forEach(([id,k])=>$('#'+id,el).onchange=e=>{this.f[k]=e.target.value;App.render()});
  $('#fc',el).onclick=()=>{this.f={from:'',to:'',g:'dia'};App.render()};this.draw()},
 draw(){this.ch.forEach(c=>c.destroy());this.ch=[];const{from,to,g}=this.f,A='#2f5fd0',G='#b4bcc9';
  const inR=i=>{if(!i)return false;const d=dayStr(new Date(i));return(!from||d>=from)&&(!to||d<=to)};
  const key=i=>{const d=new Date(i);if(g==='mes')return dayStr(d).slice(0,7);if(g==='semana')d.setDate(d.getDate()-((d.getDay()+6)%7));return dayStr(d)};
  const lab=k=>g==='mes'?k.split('-').reverse().join('/'):(g==='semana'?'Sem. ':'')+k.split('-').reverse().join('/');
  const mk=(id,cfg,empty)=>{const box=$('#'+id).parentElement;if(empty)return box.innerHTML='<p class="empty">Sem dados para o período selecionado.</p>';if(!window.Chart)return box.innerHTML='<p class="empty">Chart.js não carregou. Verifique a conexão com a internet.</p>';this.ch.push(new Chart($('#'+id),cfg))};
  const opt=leg=>({responsive:true,maintainAspectRatio:false,plugins:{legend:{display:leg}},scales:{y:{beginAtZero:true,ticks:{precision:0}}}});
  const done=DB.tickets.filter(t=>t.status==='done'&&inR(t.end)),all=DB.tickets.filter(t=>inR(t.start));
  const by=(l,f)=>{const m={};l.forEach(t=>(m[f(t)]=m[f(t)]||[]).push(t));return m};
  const bt=by(done,t=>t.typeName),tn=Object.keys(bt),avg=l=>l.reduce((s,t)=>s+(new Date(t.end)-new Date(t.start)),0)/l.length;
  $('#m1').textContent=done.length?'Média geral: '+dur(avg(done))+' em '+done.length+' atendimento(s) finalizado(s)':'Atendimentos finalizados, em minutos';
  mk('c1',{type:'bar',data:{labels:tn,datasets:[{label:'Minutos',data:tn.map(n=>+(avg(bt[n])/60000).toFixed(1)),backgroundColor:A}]},options:opt(false)},!done.length);
  const ct=by(all,t=>t.typeName),cn=Object.keys(ct);
  mk('c2',{type:'bar',data:{labels:cn,datasets:[{label:'Chamados',data:cn.map(n=>ct[n].length),backgroundColor:A}]},options:opt(false)},!all.length);
  const op={},fi={};all.forEach(t=>op[key(t.start)]=(op[key(t.start)]||0)+1);done.forEach(t=>fi[key(t.end)]=(fi[key(t.end)]||0)+1);
  const ks=[...new Set([...Object.keys(op),...Object.keys(fi)])].sort();
  mk('c3',{type:'bar',data:{labels:ks.map(lab),datasets:[{label:'Abertos',data:ks.map(k=>op[k]||0),backgroundColor:G},{label:'Finalizados',data:ks.map(k=>fi[k]||0),backgroundColor:A}]},options:opt(true)},!ks.length)}};
