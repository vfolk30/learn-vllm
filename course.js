/* Page behaviour: progress, quizzes, copy buttons, the batching picture and the lab frame. The templates are in pages.js. */
{
const $=(s,r=document)=>r.querySelector(s), view=$('#view'), {page,root}=document.body.dataset;
const KEY='learn-vllm-done';
let done={};try{done=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(done))}catch(e){}};
/* The path that the reader follows. Opening the first page of a path starts it, and choosing a lesson on the home page ends it. */
const TKEY='learn-vllm-topic';let following='';try{following=localStorage.getItem(TKEY)||''}catch(e){}
const follow=t=>{following=t;try{localStorage.setItem(TKEY,t)}catch(e){}};
document.addEventListener('click',e=>{const a=e.target.closest('a[data-id]');if(a&&shown==='home'&&a.dataset.keep===undefined&&LESSONS.some(l=>l.id===a.dataset.id))follow('')},true);
/* Before labs and quizzes had their own mark, a lesson that was done was completely done. */
if(!done._v){for(const id of Object.keys(done))for(const k of pages(root).keys(id))done[k]=1;done._v=2}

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
  $('#quiz').addEventListener('change',e=>{const k=+e.target.name.slice(1),q=l.quiz[k],ok=+e.target.value===q.a,f=$('#fb'+k);f.className='fb '+(ok?'ok':'no');f.textContent=(ok?'Correct. ':'Not quite. ')+(ok?q.why:'Think again, or look back at the lesson.');
    if(l.quiz.every((x,n)=>{const r=$(`[name=q${n}]:checked`);return r&&+r.value===x.a}))tick(l.id+'/quiz',true)});
}
function theme(){const f=$('#lab');if(f)f.contentWindow.postMessage({labTheme:document.documentElement.dataset.theme||''},'*')}
const themeWatch=new MutationObserver(theme);themeWatch.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
addEventListener('message',e=>{const f=$('#lab');if(f&&e.source===f.contentWindow&&e.data&&e.data.lab&&e.data.height>0)f.style.height=Math.min(20000,e.data.height+2)+'px'});
view.addEventListener('click',e=>{const b=e.target.closest('.copy');if(!b)return;
  const say=t=>{b.textContent=t;setTimeout(()=>b.textContent='Copy',1600)};
  try{navigator.clipboard.writeText(b.nextElementSibling.textContent).then(()=>say('Copied'),()=>say('Select the text'))}catch(x){say('Select the text')}});
/* The lesson menu: a column on a wide screen, a drawer on a phone. */
const side=$('#side'),burger=$('#menu');
let part='';
const menu=(id,keep)=>{const open=keep&&[...side.querySelectorAll('.grp')].flatMap((d,i)=>d.open?[i]:[]),y=side.scrollTop;side.innerHTML=pages(root,done,topicOf(id,following)).nav(id,part,open);const a=$('[aria-current]',side);side.scrollTop=keep?y:a?a.offsetTop-side.clientHeight/2:0};
const tick=(key,on)=>{if(on)done[key]=1;else delete done[key];save();menu(shown,true)};
side.addEventListener('change',e=>{const k=e.target.dataset.key;if(k){tick(k,e.target.checked);$(`[data-key="${k}"]`,side).focus()}});
side.addEventListener('click',e=>{if(e.target.closest('a'))drawer(false)});
view.addEventListener('click',e=>{const a=e.target.closest('[data-done]');if(a)tick(a.dataset.done,true)});
/* Show the lesson, its lab or its quiz. The lab loads when it is opened for the first time. */
function step(top){
  const was=part,m=location.hash.match(/(?:^#the-|\/)(lab|quiz)$/);part=m&&$('#the-'+m[1])?m[1]:'';
  document.body.dataset.view=part||'read';
  const f=$('#lab');if(part==='lab'&&f&&!f.src){f.addEventListener('load',theme);f.src=f.dataset.src}
  if(top||was!==part)scrollTo(0,0);
}
const drawer=on=>{document.body.classList.toggle('open',on);burger.setAttribute('aria-expanded',on);if(on)side.focus()};
burger.onclick=()=>drawer(!document.body.classList.contains('open'));
$('#shade').onclick=()=>drawer(false);

/* Search in lessons and glossary. */
const box=$('#search'),inp=$('#q'),hits=$('#hits'),plain=s=>s.replace(/<svg[\s\S]*?<\/svg>/g,' ').replace(/<[^>]+>/g,' ').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&').replace(/\s+/g,' ');
let index;
function find(){
  const w=inp.value.toLowerCase().split(/\s+/).filter(Boolean);hits.textContent='';if(!w.length)return;
  index=index||[...GLOSSARY.map(([t,d])=>({id:'glossary',t,d,kind:'Glossary',all:(t+' '+d).toLowerCase()})),...TOPICS.map(t=>({id:t.id,t:t.h,d:t.sum,kind:'Path',all:plain([t.t,t.h,t.sum,...t.goals].join(' ')).toLowerCase()})),...[...LESSONS,...EXTRA].map((l,i)=>({id:l.id,t:l.t,d:l.sum,kind:i<LESSONS.length?'Lesson '+(i+1):l.part,all:plain([l.t,l.sum,l.body,...l.recap].join(' ')).toLowerCase(),heads:[...l.body.matchAll(/<h2>(.*?)<\/h2>/g)].map(m=>plain(m[1]).toLowerCase()).join(' ')}))];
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
let shown=page,started=false,drawn=topicOf(page,'');
function show(id){
  const l=byId(id),fresh=id!==shown;
  if(TOPICS.some(t=>t.id===id))follow(id);
  const topic=topicOf(id,following),again=fresh||topic!==drawn;
  if(again||id==='home'||id===topic)view.innerHTML=pages(root,done,topic,following)(id);
  drawn=topic;
  if(id!==shown){document.title=pageTitle(id);scrollTo(0,0);view.focus({preventScroll:true})}
  shown=id;document.body.dataset.page=id;drawer(false);if(l&&(again||!started)){started=true;start(l)}
  step(fresh);document.title=(part==='lab'?'Lab: ':part==='quiz'?'Quiz: ':'')+pageTitle(id);menu(id);contents();
}
const wanted=()=>{const h=location.hash.slice(1).split('/')[0];return h==='glossary'||byId(h)||TOPICS.some(t=>t.id===h)?h:page};
if(self!==top){
  /* Inside a frame, stay in one file and switch pages with the hash. */
  document.body.classList.add('framed');
  document.addEventListener('click',e=>{const h=e.target.closest('.toc a');if(h){e.preventDefault();document.getElementById(h.hash.slice(1)).scrollIntoView();return}const a=e.target.closest('a[data-id]');if(a){e.preventDefault();location.hash=a.dataset.id+(a.dataset.part?'/'+a.dataset.part:'')}});
  addEventListener('hashchange',()=>show(location.hash==='#home'?'home':wanted()));show(wanted());
}else{
  /* Old links such as index.html#basics go to the page of that lesson. */
  const go=()=>{const w=wanted();if(w!==page){location.replace(`${root}lessons/${w}.html${location.hash.includes('/')?'#the-'+location.hash.split('/')[1]:''}`);return true}};
  addEventListener('hashchange',()=>{if(!go())show(page)});if(!go())show(page);
  addEventListener('pageshow',e=>{if(e.persisted&&(page==='home'||page===drawn)){try{done=JSON.parse(localStorage.getItem(KEY))||{};following=localStorage.getItem(TKEY)||''}catch(x){}show(page)}});
}
}
