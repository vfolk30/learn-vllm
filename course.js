/* Page behaviour: progress, quizzes, copy buttons, the batching picture and the lab frame. The templates are in pages.js. */
{
const $=(s,r=document)=>r.querySelector(s), view=$('#view'), {page,root}=document.body.dataset;
const KEY='learn-vllm-done';
let done={};try{done=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(done))}catch(e){}};

/* Lesson 5: continuous batching. One prefill step, then one step per token. */
const JOBS=[['A',7],['B',3],['C',5],['D',4],['E',6],['F',3]];
function batch(slots){
  const free=Array(slots).fill(0);
  const rows=JOBS.map(([n,out])=>{const i=free.indexOf(Math.min(...free)),start=free[i];free[i]=start+1+out;return{n,out,start}});
  return{rows,total:Math.max(...free)};
}
function drawSim(){
  const n=+$('#slots').value,{rows,total}=batch(n),one=batch(1).total;
  $('#slots-v').textContent=n;
  $('#bars').innerHTML=rows.map(r=>`<div class="req"><span>Request ${r.n}</span><div class="bar"><i class="w" style="width:${r.start/one*100}%"></i><i class="p" style="width:${1/one*100}%"></i><i class="d" style="width:${r.out/one*100}%">${r.out}</i></div></div>`).join('');
  $('#sim-t').textContent=`All six finish in ${total} steps${n>1?`, against ${one} one at a time`:''}. `;
}
function start(l){
  if($('#slots')){$('#slots').addEventListener('input',drawSim);drawSim()}
  const mark=$('#mark'),lbl=()=>mark.textContent=done[l.id]?'Done (undo)':'Mark as done';lbl();
  mark.onclick=()=>{done[l.id]?delete done[l.id]:done[l.id]=1;save();lbl();menu(l.id)};
  $('#quiz').addEventListener('change',e=>{const k=+e.target.name.slice(1),q=l.quiz[k],ok=+e.target.value===q.a,f=$('#fb'+k);f.className='fb '+(ok?'ok':'no');f.textContent=(ok?'Correct. ':'Not quite. ')+(ok?q.why:'Think again, or look back at the lesson.')});
  const fr=$('#lab');if(fr){fr.addEventListener('load',theme);fr.src=fr.dataset.src}
}
function theme(){const f=$('#lab');if(f)f.contentWindow.postMessage({labTheme:document.documentElement.dataset.theme||''},'*')}
const themeWatch=new MutationObserver(theme);themeWatch.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
addEventListener('message',e=>{const f=$('#lab');if(f&&e.source===f.contentWindow&&e.data&&e.data.lab&&e.data.height>0)f.style.height=Math.min(20000,e.data.height+2)+'px'});
view.addEventListener('click',e=>{const b=e.target.closest('.copy');if(!b)return;
  const say=t=>{b.textContent=t;setTimeout(()=>b.textContent='Copy',1600)};
  try{navigator.clipboard.writeText(b.nextElementSibling.textContent).then(()=>say('Copied'),()=>say('Select the text'))}catch(x){say('Select the text')}});
/* The lesson menu: a column on a wide screen, a drawer on a phone. */
const side=$('#side'),burger=$('#menu');
const menu=id=>{side.innerHTML=pages(root,done).nav(id);const a=$('[aria-current]',side);if(a)side.scrollTop=a.offsetTop-side.clientHeight/2};
const drawer=on=>{document.body.classList.toggle('open',on);burger.setAttribute('aria-expanded',on);if(on)side.focus()};
burger.onclick=()=>drawer(!document.body.classList.contains('open'));
$('#shade').onclick=()=>drawer(false);

/* Search in lessons and glossary. */
const box=$('#search'),inp=$('#q'),hits=$('#hits'),plain=s=>s.replace(/<svg[\s\S]*?<\/svg>/g,' ').replace(/<[^>]+>/g,' ').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&').replace(/\s+/g,' ');
let index;
function find(){
  const w=inp.value.toLowerCase().split(/\s+/).filter(Boolean);hits.textContent='';if(!w.length)return;
  index=index||[...GLOSSARY.map(([t,d])=>({id:'glossary',t,d,kind:'Glossary',all:(t+' '+d).toLowerCase()})),...LESSONS.map((l,i)=>({id:l.id,t:l.t,d:l.sum,kind:'Lesson '+(i+1),all:plain([l.t,l.sum,l.body,...l.recap].join(' ')).toLowerCase(),heads:[...l.body.matchAll(/<h2>(.*?)<\/h2>/g)].map(m=>plain(m[1]).toLowerCase()).join(' ')}))];
  const found=index.filter(x=>w.every(y=>x.all.includes(y))).map(x=>[x,w.reduce((n,y)=>n+(x.t.toLowerCase().includes(y)?4:0)+((x.heads||'').includes(y)?2:0),0)]).sort((a,b)=>b[1]-a[1]).slice(0,10);
  if(!found.length){hits.textContent='Nothing found. Try another word.';return}
  for(const [x] of found){const a=document.createElement('a');a.href=`${root}lessons/${x.id}.html`;a.dataset.id=x.id;for(const [tag,s] of [['small',x.kind],['b',x.t],['span',x.d]]){const e=document.createElement(tag);e.textContent=s;a.append(e)}hits.append(a)}
}
const openSearch=()=>{drawer(false);if(!box.open)box.showModal();inp.select()};
$('#find').onclick=openSearch;inp.oninput=find;
box.addEventListener('click',e=>{if(e.target===box||e.target.closest('a,.x'))box.close()});
$('form',box).addEventListener('submit',e=>{e.preventDefault();const a=$('a',hits);if(a)a.click()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('open')){drawer(false);burger.focus()}
  if((e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))||(e.key==='k'&&(e.ctrlKey||e.metaKey))){e.preventDefault();openSearch()}});

/* Light or dark. Inside a frame, the page around it decides. */
$('#theme').onclick=()=>{const d=document.documentElement,now=d.dataset.theme||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light');d.dataset.theme=now==='dark'?'light':'dark';try{localStorage.setItem('learn-vllm-theme',d.dataset.theme)}catch(e){}};

/* Mark the heading that is on the screen. */
let spy;
function contents(){
  if(spy)spy.disconnect();const links=[...document.querySelectorAll('.toc a')];if(!links.length)return;
  spy=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting)links.forEach(a=>a.toggleAttribute('aria-current',a.hash==='#'+e.target.id))},{rootMargin:'-70px 0px -70% 0px'});
  document.querySelectorAll('article h2[id]').forEach(h=>spy.observe(h));
}
/* build.js wrote this page already. Draw it again only if it differs: the home page shows progress. */
let shown=page;
function show(id){
  const l=LESSONS.find(x=>x.id===id);
  if(id!==shown||id==='home')view.innerHTML=pages(root,done)(id);
  if(id!==shown){document.title=pageTitle(id);scrollTo(0,0);view.focus({preventScroll:true})}
  shown=id;document.body.dataset.page=id;drawer(false);menu(id);contents();if(l)start(l);
}
const wanted=()=>{const h=location.hash.slice(1);return h==='glossary'||LESSONS.some(l=>l.id===h)?h:page};
if(self!==top){
  /* Inside a frame, stay in one file and switch pages with the hash. */
  document.body.classList.add('framed');
  document.addEventListener('click',e=>{const h=e.target.closest('.toc a');if(h){e.preventDefault();document.getElementById(h.hash.slice(1)).scrollIntoView();return}const a=e.target.closest('a[data-id]');if(a){e.preventDefault();location.hash=a.dataset.id}});
  addEventListener('hashchange',()=>show(location.hash==='#home'?'home':wanted()));show(wanted());
}else{
  /* Old links such as index.html#basics go to the page of that lesson. */
  const go=()=>{const w=wanted();if(w!==page){location.replace(`${root}lessons/${w}.html`);return true}};
  addEventListener('hashchange',go);if(!go())show(page);
  addEventListener('pageshow',e=>{if(e.persisted&&page==='home'){try{done=JSON.parse(localStorage.getItem(KEY))||{}}catch(x){}show(page)}});
}
}
