
const Modules={};

const NAV=[
 ['dashboard','🏠','Dashboard'],
 ['tickets','🎫','Chamados'],
 ['clients','👥','Clientes'],
 ['tasks','📋','Tarefas'],
 ['equipment','💻','Equipamentos'],
 ['metrics','📊','Métricas'],
 ['settings','⚙️','Configurações']
];

function toast(m){
 const t=$('#toast');
 t.textContent=m;
 t.className='show';
 clearTimeout(toast.h);
 toast.h=setTimeout(()=>t.className='',2200)
}

function copyText(s){
 const ok=()=>toast('Copiado');
 const fb=()=>{
  const a=document.createElement('textarea');
  a.value=s;
  document.body.append(a);
  a.select();
  try{
   document.execCommand('copy');
   ok()
  }catch(e){
   toast('Não foi possível copiar')
  }
  a.remove()
 };
 if(navigator.clipboard&&window.isSecureContext)
  navigator.clipboard.writeText(s).then(ok,fb);
 else fb()
}

function info(title,html){
 const d=$('#dlg');
 d.innerHTML=`<div class="f"><h3>${esc(title)}</h3>${html}<div class="row end"><button class="btn" data-x>Fechar</button></div></div>`;
 $('[data-x]',d).onclick=()=>d.close();
 d.showModal()
}

function form(title,fields,v,onSave){
 v=v||{};
 const d=$('#dlg');

 const inp=f=>f.type==='select'
 ?`<select name="${f.k}"${f.req?' required':''}>${f.opts.map(o=>{
  const[a,b]=Array.isArray(o)?o:[o,o];
  return`<option value="${esc(a)}"${a==v[f.k]?' selected':''}>${esc(b)}</option>`
 }).join('')}</select>`
 :f.type==='textarea'
 ?`<textarea name="${f.k}" rows="${f.rows||3}">${esc(v[f.k])}</textarea>`
 :`<input name="${f.k}" type="${f.type||'text'}" value="${esc(v[f.k])}"${f.req?' required':''}>`;

 d.innerHTML=`<form class="f"><h3>${esc(title)}</h3>${fields.map(f=>`<label>${esc(f.label)}${f.req?' *':''}${inp(f)}</label>`).join('')}<div class="row end"><button type="button" class="btn ghost" data-x>Cancelar</button><button class="btn primary">Salvar</button></div></form>`;

 $('[data-x]',d).onclick=()=>d.close();

 $('form',d).onsubmit=e=>{
  e.preventDefault();
  const o={};
  fields.forEach(f=>{
   const x=e.target.elements[f.k].value;
   o[f.k]=f.type==='select'||f.type==='date'?x:x.trim()
  });
  const miss=fields.find(f=>f.req&&!o[f.k]);
  if(miss){
   toast('Preencha: '+miss.label);
   return
  }
  if(onSave(o)!==false)d.close()
 };
 d.showModal()
}

function kanban(el,cols,items,colOf,card,move){
 el.innerHTML=`<div class="board" style="--n:${cols.length}">`+
 cols.map(([k,l])=>{
  const it=items.filter(i=>colOf(i)===k);
  return`<section class="col" data-col="${k}">
   <h4>${l}<span>${it.length}</span></h4>
   ${it.map(i=>`<article class="card" draggable="true" data-id="${i.id}">${card(i)}
   <select class="mv" data-mv="${i.id}" aria-label="Mover para">
   ${cols.map(([c,cl])=>`<option value="${c}"${c===k?' selected':''}>${cl}</option>`).join('')}
   </select></article>`).join('')||'<p class="empty">Nenhum item</p>'}
  </section>`
 }).join('')+'</div>';

 el.querySelectorAll('.card').forEach(c=>
  c.ondragstart=e=>e.dataTransfer.setData('text/plain',c.dataset.id)
 );

 el.querySelectorAll('.col').forEach(c=>{
  c.ondragover=e=>{
   e.preventDefault();
   c.classList.add('over')
  };
  c.ondragleave=()=>c.classList.remove('over');
  c.ondrop=e=>{
   e.preventDefault();
   c.classList.remove('over');
   move(e.dataTransfer.getData('text/plain'),c.dataset.col)
  }
 });

 el.querySelectorAll('[data-mv]').forEach(s=>
  s.onchange=()=>move(s.dataset.mv,s.value)
 )
}

const App={

 start(){
  $('#nav').innerHTML=NAV.map(([k,emoji,l])=>
   `<a href="#${k}" data-k="${k}">
    <span class="nav-emoji">${emoji}</span>
    <span>${l}</span>
   </a>`
  ).join('');

  addEventListener('hashchange',App.render);

  setInterval(()=>{
   if(Tasks.refresh()&&App.cur==='tasks')
    App.render()
  },60000);

  App.render()
 },

 render(){
  let k=location.hash.slice(1);

  if(!Modules[k])k='dashboard';

  App.cur=k;

  document.querySelectorAll('#nav a').forEach(a=>
   a.classList.toggle('on',a.dataset.k===k)
  );

  Modules[k].render($('#view'))
 }
};

addEventListener('DOMContentLoaded',App.start);
