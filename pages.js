/* Page templates. The browser and build.js both use them, so every page looks the same. */
const icon=(d,n=20)=>`<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const TICK='<path d="M5 12.5l4.5 4.5L19 7.5"/>';
const pages=(root,done={})=>{
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ul=(a,t='ul')=>`<${t}>${a.map(x=>`<li>${x}</li>`).join('')}</${t}>`;
/* ```code``` blocks inside lesson text become copyable code */
const text=s=>s.replace(/```\n?([\s\S]*?)```/g,(_,c)=>`<div class="code"><button type="button" class="copy">Copy</button><pre>${esc(c.trim())}</pre></div>`);


/* A link to a page of the course. data-id lets course.js switch pages when it runs inside a frame. */
const to=id=>`href="${root}${id==='home'?'index.html':`lessons/${id}.html`}" data-id="${id}"`;
const mins=l=>l.min+' min'+(l.hands?' + '+l.hands:'');
/* The whole path of a question, with the parts that a lesson is about marked. The gateway joins in lesson 13. */
const PARTS_OF_PATH=[['user','User','asks'],['gateway','Gateway','checks'],['server','Server','receives'],['engine','Engine','plans'],['gpu','GPU','runs the model'],['answer','Answer','goes back']];
const HERE={'first-server':['server'],'choose-model':['gpu'],'memory-bound':['gpu'],scheduler:['engine'],loadtest:['user','server'],quality:['answer'],sizing:['gpu'],'gpu-node':['gpu'],parallelism:['gpu'],features:['engine','answer'],gateway:['gateway'],routing:['gateway'],cost:['gpu'],security:['gateway','server'],deploy:['server'],operations:['gpu'],upgrade:['gpu'],dynamo:['engine','gpu']};
function path(id){
  const here=HERE[id]||[],n=LESSONS.findIndex(l=>l.id===id),names=here.map(h=>'the '+PARTS_OF_PATH.find(p=>p[0]===h)[1].replace(/^[A-Z](?!PU)/,c=>c.toLowerCase()));
  return `<figure class="path"><ol>${PARTS_OF_PATH.filter(p=>p[0]!=='gateway'||n>=12).map(([k,t,d])=>`<li${here.includes(k)?' class="here"':''}><b>${t}</b><span>${d}</span></li>`).join('')}</ol><figcaption>${here.length?`You are here: <b>${names.join(' and ')}</b>.`:'This lesson covers the whole path.'}${id==='gateway'?' The gateway is new from this lesson on.':''}</figcaption></figure>`;
}
/* Three ways through the course. Times come from the lessons. */
function ways(){
  const time=a=>{const m=a.reduce((x,l)=>x+l.min,0),h=a.reduce((x,l)=>x+(l.hands||0),0),f=x=>x<90?`${x} minutes`:`${Math.round(x/60)} hours`;return 'About '+f(m)+(h?`, plus ${f(h)} of practice`:'')};
  const L=LESSONS,card=(who,what,a,get)=>`<li><h3>${who}</h3><p>${get}.</p><p class="do"><b>${what}</b><span>${time(a)}</span></p></li>`;
  return `<h2>How much do you need?</h2><p>You do not have to do all ${L.length} lessons. Choose what fits you:</p><ul class="cards">`+
  card('Just curious','Lessons 1, 2 and 5',[L[0],L[1],L[4]],'Explain how a chatbot writes its answer')+
  card('I want to run a model','Lessons 1 to 9',L.slice(0,9),'Start a server, test it and choose a GPU')+
  card('I run a service for others','All lessons',L,'Secure it, deploy it, watch it and repair it')+
  `</ul><p>Parts 3 to 5 are more technical. They use commands and settings files, and are made for people who build or look after servers.</p>`;
}
/* Every lesson has steps: the lesson, a lab (if there is one) and a quiz. done holds a key for each finished step. */
const steps=l=>[['',l.t],...(l.lab?[['lab','Lab: '+l.labName]]:[]),['quiz',l.ex?'Exercises and quiz':'Quiz']].map(([part,t])=>({l,part,t,key:l.id+(part&&'/'+part)}));
const ALL=LESSONS.flatMap(steps),left=l=>steps(l).filter(s=>!done[s.key]).length;
const toStep=s=>to(s.l.id).replace('.html"',s.part?`.html#the-${s.part}"`:'.html"')+(s.part?` data-part="${s.part}"`:'');
const percent=a=>Math.floor(a.filter(s=>done[s.key]).length/a.length*100);
const bar=()=>{const n=ALL.filter(s=>done[s.key]).length;return `<div class="prog"><span>${percent(ALL)}% done</span><progress max="${ALL.length}" value="${n}" aria-label="Your progress"></progress></div>`};
const ICONS={'':'<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/>',lab:'<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M7.5 9.5l3 2.5-3 2.5M13 15h3.5"/>',quiz:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.8.4-1.1.9-1.1 1.8M12 16.8v.1"/>'};
/* The menu at the side: one group for each part of the course. open lists the groups that are open. */
function nav(id,part='',open){
  const here=LESSONS.find(l=>l.id===id);
  return bar()+PARTS.map((p,i)=>{
    const ls=LESSONS.filter(l=>l.part===p),all=ls.flatMap(steps),n=percent(all);
    return `<details class="grp"${(open?open.includes(i):p===(here||LESSONS[0]).part)?' open':''}><summary><span class="ring" style="--p:${n}"><span>${n}%</span></span><span><b>${p.replace(/^Part \d: /,'')}</b><small>Part ${i+1}, ${ls.length} lessons</small></span>${icon('<path d="M6 9l6 6 6-6"/>',18)}</summary><ul>`+
    all.map(s=>`<li class="${s.part||'read'}"><a ${toStep(s)}${s.l===here&&s.part===part?' aria-current="page"':''}>${icon(ICONS[s.part],18)}<span>${s.part?s.t:`${LESSONS.indexOf(s.l)+1}. ${s.t}`}</span></a><input type="checkbox" data-key="${s.key}" aria-label="Done: ${s.part?s.t+', lesson '+(LESSONS.indexOf(s.l)+1):s.t}"${done[s.key]?' checked':''}></li>`).join('')+'</ul></details>'}).join('')+
  `<ul class="more"><li><a ${to('glossary')}${id==='glossary'?' aria-current="page"':''}>${icon('<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11"/>',18)}<span>Glossary</span></a></li></ul>`;
}
function home(){
  const next=ALL.find(s=>!done[s.key])||ALL[0],n=ALL.some(s=>done[s.key]);
  let k=0;
  return `<section class="hero"><div><h1>Learn how vLLM serves language models</h1><p>Start from zero. Run your own AI chat server, find out how many people it can serve, and learn to fix it when it breaks.</p><p class="cta"><a class="btn" ${toStep(next)}>${n?`Continue: lesson ${LESSONS.indexOf(next.l)+1}${next.part?', '+(next.part==='lab'?'lab':'quiz'):''}`:'Start lesson 1'}</a><span>Free and open source. No GPU needed.</span></p></div></section>
  <div class="wide">${n?bar():''}${ways()}
  <h2>What you need</h2><p>No experience with AI or GPUs. Start at lesson 1 and go in order. The labs run in your browser and need no GPU. To run a real server, use the free Google Colab notebook in lesson 3, or your own Linux machine with an NVIDIA GPU.</p><p>The times are estimates for a beginner. "20 min + 35" means 20 minutes for the lesson and its lab, and 35 more if you also practise on a real server.</p>
  <h2>All lessons</h2>${PARTS.map((p,i)=>`<section class="part"><div><h3>${p}</h3><p>${PART_NOTES[i]}</p></div><ol class="list">`+LESSONS.filter(l=>l.part===p).map(l=>`<li><a ${to(l.id)}><i${left(l)?'':' class="ok"'}>${++k&&left(l)?k:icon(TICK,14)}</i><span><b>${l.t}</b><span>${l.sum}</span></span><em>${left(l)?mins(l):'Done'}</em></a></li>`).join('')+'</ol></section>').join('')}</div>`;
}
/* Gives every heading an address and lists the headings beside the text. */
function withContents(html){
  const seen=[];
  html=html.replace(/<h2>([\s\S]*?)<\/h2>/g,(_,t)=>{const id='s-'+t.replace(/<[^>]+>|&[a-z]+;/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');seen.push([id,t]);return `<h2 id="${id}">${t}</h2>`});
  return [html,`<nav class="toc" aria-label="On this page"><b>On this page</b><ul>${seen.map(([id,t])=>`<li><a href="#${id}">${t}</a></li>`).join('')}</ul></nav>`];
}
/* The buttons under a step. "Done" marks the step and opens the next one. */
function foot(s){
  const i=ALL.indexOf(s),pv=ALL[i-1],nx=ALL[i+1],name=x=>x.l===s.l&&!x.part?'Lesson text':x.t;
  return `<nav class="pn" aria-label="Previous and next step">${pv?`<a ${toStep(pv)}><span>Back</span><b>${name(pv)}</b></a>`:'<span></span>'}<a class="nx" ${nx?toStep(nx):to('home')} data-done="${s.key}"><span>${nx?'Done, next':'Done'}</span><b>${nx?name(nx):'All lessons'}</b></a></nav>`;
}
/* One page holds the lesson, the lab and the quiz. course.js shows one of them at a time. */
function lesson(l){
  const i=LESSONS.indexOf(l),st=ALL.filter(s=>s.l===l),of=k=>st.find(s=>s.part===k),crumb=`<p class="crumb"><a ${to('home')}>Lessons</a> / <a ${to(l.id)}>Lesson ${i+1}: ${l.t}</a></p>`;
  const [body,toc]=withContents(`${path(l.id)}<p class="ver"><b>Before this lesson:</b> ${l.pre}</p><h2>What you will be able to do</h2>${ul(l.goals)}${text(l.body)}<h2>Remember</h2><div class="key">${ul(l.recap)}</div>`);
  return `<div class="page"><article><section class="v-read"><header><p class="crumb"><a ${to('home')}>Lessons</a> / ${l.part}</p><h1>${l.t}</h1><p class="lead">${l.sum}</p><p class="meta"><span>Lesson ${i+1} of ${LESSONS.length}</span><span>${l.min} minutes</span>${l.hands?`<span>${l.hands} more to practise on a real server</span>`:''}</p></header>${body}${foot(of(''))}</section>
  ${l.lab?`<section class="v-lab" id="the-lab">${crumb}<h2 class="big">Lab: ${l.labName}</h2><p>Work through these steps in the lab below. Try each one before you open its answer.</p>${ul(l.steps.map(([q,a])=>`${q}<details class="ans"><summary>Show answer</summary><p>${a}</p></details>`),'ol')}<p class="full"><a href="${root}labs/${l.lab}.html" target="_blank" rel="noopener">Open the lab in its own tab</a></p><iframe id="lab" data-src="${root}labs/${l.lab}.html" title="${l.labName}"></iframe>${foot(of('lab'))}</section>`:''}
  <section class="v-quiz" id="the-quiz">${crumb}<h2 class="big">${of('quiz').t}</h2>${l.ex?`<h3>Exercises</h3><p>Think first, then open the answer.</p>${l.ex.map(([q,a])=>`<details><summary>${q}</summary><div>${text(a)}</div></details>`).join('')}<h3>Quiz</h3>`:''}<div id="quiz">${l.quiz.map((q,k)=>`<fieldset><legend>${q.q}</legend>${q.o.map((o,j)=>`<label class="opt" for="q${k}-${j}"><input type="radio" id="q${k}-${j}" name="q${k}" value="${j}"><span>${o}</span></label>`).join('')}<p class="fb" id="fb${k}" aria-live="polite"></p></fieldset>`).join('')}</div>${foot(of('quiz'))}</section></article>${toc}</div>`;
}
const glossary=()=>`<div class="page"><article><header><h1>Glossary</h1><p class="lead">The terms this course uses, in plain words.</p></header><dl>${GLOSSARY.map(([t,d])=>`<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl></article></div>`;
return Object.assign(id=>{const l=LESSONS.find(x=>x.id===id);return l?lesson(l):id==='glossary'?glossary():home()},{nav,keys:id=>{const l=LESSONS.find(x=>x.id===id);return l?steps(l).map(s=>s.key):[]}});
};
const pageTitle=id=>{const i=LESSONS.findIndex(x=>x.id===id);return i>=0?`${LESSONS[i].t} | vLLM tutorial, lesson ${i+1}`:id==='glossary'?'vLLM and GPU glossary in plain words | Learn vLLM':'Learn vLLM: a free vLLM tutorial for beginners'};
