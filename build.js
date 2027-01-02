/* Writes index.html, one page for each lesson, the glossary page and sitemap.xml.
   Run "node build.js" after every change to lessons.js or pages.js. */
const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8');
process.chdir(__dirname);
const SITE='https://vfolk30.github.io/learn-vllm/';
const {LESSONS,EXTRA,TOPICS,byId,topicOf,pages,pageTitle,icon}=new Function(read('lessons.js')+read('pages.js')+';return{LESSONS,EXTRA,TOPICS,byId,topicOf,pages,pageTitle,icon}')();
/* The text that search engines show under the title. */
const ABOUT={
home:'A free vLLM tutorial for beginners: 23 lessons, browser labs and Colab notebooks on the KV cache, batching, GPU sizing, load testing and Kubernetes.',
basics:'What is a language model, a token and a weight? Learn the difference between training and inference, why models need GPUs and what vLLM does.',
'prompt-journey':'Follow one prompt through vLLM: tokens, queue, prefill, KV cache and decode, with a lab that shows each step.',
'first-server':'Install vLLM and run your first server on a free Google Colab T4 GPU or on your own NVIDIA GPU, then send it a question.',
'choose-model':'Base, instruct, reasoning or embedding model? Learn to read a model name, check size and licence, and serve a Hugging Face model with vLLM.',
'memory-bound':'Why is LLM decode memory-bound and prefill compute-bound? See why batching helps, with real vLLM numbers from a free T4 GPU.',
scheduler:'How vLLM schedules requests: continuous batching, KV cache blocks, prefix caching and preemption, explained in simple words.',
loadtest:'Load test a vLLM server: time to first token, p95, request rate and Little\'s law. Find how many users one server can hold.',
quality:'Is a 4-bit model still good enough? Test the answer quality of a quantised model before you use it, with a Colab notebook.',
sizing:'How much GPU memory does an LLM need? Work out the weights, the KV cache, the number of users and the cost, with a calculator.',
'gpu-node':'Look inside an 8-GPU server: GPU memory, NVLink, PCIe and the network, and how fast data moves between them.',
parallelism:'Tensor, pipeline, data and expert parallelism in vLLM: what each one does and when to split a model across GPUs.',
features:'Use vLLM in a real app: JSON answers with a schema, tool calling, LoRA adapters and speculative decoding.',
gateway:'Put a LiteLLM gateway in front of vLLM to give each team its own key, limits and a fallback model.',
routing:'How an LLM gateway chooses a model server: data rules first, then health, load and cost, with an interactive lab.',
cost:'Own GPUs, rented GPUs or an LLM API: calculate the monthly cost and the break-even point, and check a provider, with an interactive lab.',
security:'Secure a vLLM server: what an API key protects, what it leaves open, and how to close the other doors.',
deploy:'Deploy vLLM with Docker and Kubernetes: a service that starts, recovers and grows by itself, with a manifest explained.',
monitoring:'Monitor vLLM: which metrics to collect, how to read them together and which alerts to set.',
operations:'Share GPUs between teams on Kubernetes: queues, idle GPUs, failures, cost and isolation, practised in a lab.',
upgrade:'Upgrade NVIDIA GPU drivers without downtime: a canary, waves and a rollback, practised in a simulator.',
troubleshooting:'Fix eight broken GPU and vLLM systems from their commands and logs, in a safe browser lab.',
dynamo:'Separate prefill from decode: how NVIDIA Dynamo coordinates many vLLM engines, and when it is worth it.',
project:'Design a complete LLM service in one written plan: load, memory, GPUs, security, deployment and monitoring.',
'just-curious':'How does a chatbot write its answer? Three short lessons with labs on tokens, models, GPUs and why the text appears word by word.',
'run-a-model':'Run your own language model with vLLM: nine lessons to start a server, choose a model, test it and pick the right GPU.',
'choose-gpus':'Which GPUs does a language model need, and how many? A free path of 9 lessons on memory, H200 servers, TP, PP, copies and cost.',
'plan-gpus':'Plan the GPUs for a large language model in five steps: tensor parallelism, pipeline parallelism, copies, GPUs and servers, with a lab.',
'share-models':'Share one language model between teams: a free path of 9 lessons on LiteLLM, API keys, rate limits, budgets, data rules and security.',
'plan-gateway':'Plan an LLM gateway for three teams with LiteLLM: model names for data rules, rate limits from a load test, budgets, fallbacks and tests.',
'vllm-engine':'How the vLLM engine works: a free path of 9 short lessons with labs on the scheduler, the KV cache, the startup log and the settings.',
'tune-engine':'Read the vLLM startup log and choose max-model-len, max-num-seqs and other engine settings, with a lab that has four broken servers.',
glossary:'Short, plain explanations of vLLM, GPU and LLM inference words, from batching and KV cache to TTFT and weights.'};
const q=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
const search=read('index.html').match(/<meta name="claude:search"[^>]*>/)[0];
const make=(root,id)=>pages(root,{},topicOf(id,''));
const url=id=>SITE+(id==='home'?'':`lessons/${id}.html`);
function page(id,root=id==='home'?'':'../',body=''){
  const t=q(pageTitle(id)),d=q(ABOUT[id]),a=k=>`href="${root}${k==='home'?'index.html':`lessons/${k}.html`}" data-id="${k}"`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${t}</title>
${id==='home'?search+'\n':''}<meta name="description" content="${d}">
<link rel="canonical" href="${url(id)}">
<meta property="og:type" content="website">
<meta property="og:title" content="${t}">
<meta property="og:description" content="${d}">
<meta property="og:url" content="${url(id)}">
<link rel="icon" href="${root}favicon.svg" type="image/svg+xml">
<meta name="theme-color" content="#00463c">
<script>document.documentElement.dataset.js=1;try{const t=self===top&&localStorage.getItem('learn-vllm-theme');if(t)document.documentElement.dataset.theme=t}catch(e){}</script>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap">
<link rel="stylesheet" href="${root}course.css">
</head>
<body data-page="${id}" data-root="${root}">
<a class="skip" href="#view">Skip to the text</a>
<header class="top"><button class="ic" id="menu" type="button" aria-label="Lessons" aria-expanded="false" aria-controls="side">${icon('<path d="M4 7h16M4 12h16M4 17h16"/>')}</button><a ${a('home')} class="brand"><img src="${root}favicon.svg" alt="" width="28" height="28">Learn vLLM</a>
<button id="find" type="button" aria-label="Search">${icon('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',18)}<span>Search</span><kbd>/</kbd></button>
<nav aria-label="Main"><a ${a('home')}>Lessons</a><a ${a('glossary')}>Glossary</a><a href="https://github.com/vfolk30/learn-vllm">GitHub</a></nav><button class="ic" id="theme" type="button" aria-label="Switch between light and dark">${icon('<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17a8.5 8.5 0 0 0 0-17z" fill="currentColor"/>')}</button></header>
<div id="shade"></div>
<div class="shell"><nav id="side" tabindex="-1" aria-label="Lessons">${make(root,id).nav(id)}</nav>
<main id="view" tabindex="-1">${body||make(root,id)(id)}</main></div>
<dialog id="search" aria-label="Search the course"><form><input id="q" type="search" placeholder="Search lessons and words" aria-label="Search lessons and words" autocomplete="off"><button class="x" type="button">Close</button></form><div id="hits" aria-live="polite"></div></dialog>
<footer class="foot"><p>${FOOT}</p></footer>
<script src="${root}lessons.js"></script>
<script src="${root}pages.js"></script>
<script src="${root}course.js"></script>
</body>
</html>
`;
}
const FOOT=read('index.html').match(/<footer class="foot"><p>([\s\S]*?)<\/p>/)[1];
const ids=['home',...LESSONS.map(l=>l.id),...TOPICS.map(t=>t.id),...EXTRA.map(l=>l.id),'glossary'];
for(const id of ids)if(!ABOUT[id])throw Error('No description for '+id);
/* Lesson numbers in the text must follow the order of the lessons. "needs" lists what each later lesson builds on. */
const needs={routing:['gateway'],cost:['sizing','parallelism','routing'],security:['first-server','gateway','routing'],deploy:['first-server','security'],monitoring:['scheduler','loadtest','deploy'],operations:['scheduler','deploy'],upgrade:['deploy'],troubleshooting:['scheduler','deploy','upgrade'],dynamo:['prompt-journey','memory-bound','gateway']};
for(const [id,want] of Object.entries(needs)){const nr=x=>LESSONS.findIndex(l=>l.id===x)+1,has=(LESSONS[nr(id)-1].pre.match(/\d+/g)||[]).map(Number);
  if(want.map(nr).join()!==has.join())throw Error(`Lesson "${id}" names lessons ${has}, but should name ${want.map(nr)}`)}
/* A path must use lessons that exist, in the order of the course. */
for(const t of TOPICS){const n=t.items.map(([id])=>{if(!byId(id))throw Error('No lesson '+id+' in topic '+t.id);return LESSONS.findIndex(l=>l.id===id)}).filter(i=>i>=0);
  if(n.some((x,i)=>i&&x<n[i-1]))throw Error('The lessons of topic '+t.id+' are not in order')}
fs.mkdirSync('lessons',{recursive:true});
const out=Object.fromEntries(ids.map(id=>[id==='home'?'index.html':`lessons/${id}.html`,page(id)]));
for(const [f,s] of Object.entries(out))fs.writeFileSync(f,s);
/* GitHub Pages shows this for an address that does not exist. */
fs.writeFileSync('404.html',page('home',new URL(SITE).pathname,'<div class="page"><article><header><h1>Page not found</h1><p class="lead">This address does not exist. Choose a lesson from the menu, or go to the start.</p></header><p><a class="btn" href="'+SITE+'">All lessons</a></p></article></div>').replace('data-page="home"','data-page="404"').replace(/<title>.*<\/title>/,'<title>Page not found | Learn vLLM</title>\n<meta name="robots" content="noindex">').replace(/<link rel="canonical".*\n|<meta property="og.*\n/g,''));
fs.writeFileSync('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${ids.map(id=>`<url><loc>${url(id)}</loc></url>`).join('\n')}
</urlset>
`);
console.log(ids.length+' pages written');
