const KEY='painel_suporte_v1';
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const dayStr=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const todayStr=()=>dayStr(new Date());
const fmtD=i=>!i?'—':/^\d{4}-\d\d-\d\d$/.test(i)?i.split('-').reverse().join('/'):new Date(i).toLocaleDateString('pt-BR');
const fmtDT=i=>i?new Date(i).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'}):'—';
const dur=ms=>{const m=Math.round(ms/60000);return m<60?m+' min':Math.floor(m/60)+'h '+String(m%60).padStart(2,'0')+'min'};
const EMPTY=()=>({clients:[],tickets:[],tasks:[],equipment:[],settings:{areas:[],types:[]},seq:{client:0}});
function merge(d){const b=EMPTY();return{...b,...d,settings:{...b.settings,...d.settings},seq:{...b.seq,...d.seq}}}
function load(){try{const d=JSON.parse(localStorage.getItem(KEY));return d?merge(d):EMPTY()}catch(e){return EMPTY()}}
let DB=load();
function save(){localStorage.setItem(KEY,JSON.stringify(DB))}
const clientName=id=>(DB.clients.find(c=>c.id==id)||{}).name||'(cliente removido)';
function exportBackup(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(DB,null,2)],{type:'application/json'}));a.download='backup-suporte-'+todayStr()+'.json';a.click();URL.revokeObjectURL(a.href)}
function importBackup(file,done){const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);if(!Array.isArray(d.clients)||!Array.isArray(d.tickets))throw 0;if(!confirm('Importar este backup substituirá todos os dados atuais. Continuar?'))return;DB=merge(d);save();done(true)}catch(e){done(false)}};r.readAsText(file)}
