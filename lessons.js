/* Course content. Edit the text here; course.js draws it.
   Each lesson: id, part, t(itle), min(utes), sum(mary), pre(requisites), goals, body (HTML, ``` for code), lab, steps, ex(ercises), quiz (a = index of the right option), recap, mistake (optional: a common mistake).
   EXTRA holds lessons outside the numbered course, and TOPICS the paths through the lessons. */
const PARTS=[
  "Part 1: Beginner",
  "Part 2: Choosing GPUs",
  "Part 3: Serving many users",
  "Part 4: Running it in production",
  "Part 5: Advanced and final project"];
const PART_NOTES=[
  "Start here and go in order. Each lesson uses the words from the one before.",
  "For anyone who chooses hardware or plans capacity.",
  "For anyone who offers a model to several teams or applications.",
  "For people who look after the servers.",
  "Lesson 22 is optional. The project uses what you learned in lessons 1 to 18."];
const LESSONS=[
{id:"basics",part:PARTS[0],t:"Start here: models, tokens and GPUs",min:20,
sum:"Learn the few words that the rest of the course is built on.",
pre:"Nothing. This is the starting point.",
goals:[
  "Tell training from inference",
  "Explain what a language model does when it answers",
  "Work out the size of a model from its number format",
  "Say why it needs a GPU and why memory matters",
  "Describe the job that vLLM does"],
body:`<h2>Try it first</h2><p>See a real model answer your own question before you read how it works. This is optional and free. You need a computer and a Google account. Do not worry about words that you do not know yet.</p><ol><li><a href="https://colab.research.google.com/github/vfolk30/learn-vllm/blob/main/notebooks/first-vllm-server.ipynb">Open the notebook in Colab</a>.</li><li>In the menu at the top, open <b>Runtime &gt; Change runtime type</b>, choose <b>T4 GPU</b> and save.</li><li>Scroll down to step 6, <b>Ask a question</b>, and type your own question in the box.</li><li>Choose <b>Runtime &gt; Run all</b>. If Colab warns that Google did not write the notebook, choose <b>Run anyway</b>.</li></ol><p>The answer appears below step 6 after about 5 minutes. Keep the tab open and read on here while you wait. The model is small, so its answer can be wrong. Lesson 3 explains each step.</p>
<h2>What is a model?</h2><p>A <b>model</b> is a very large set of numbers that has learned patterns from examples. A <b>language model</b> has learned them from a huge amount of text. You give it some text, and it uses the patterns to continue it.</p>
<h2>It predicts the next piece of text</h2><p>A language model reads some text and predicts what comes next. It adds that piece to the text and predicts again, until the answer is complete. This is why answers appear a little at a time.</p>
<h2>Tokens</h2><p>The pieces are called <b>tokens</b>. A token is often a short word or part of a longer one. The model reads and writes numbers, so every token has its own number. Speed is measured in tokens per second.</p>
<h2>Weights</h2><p>What the model has learned is stored as billions of numbers, called <b>weights</b>. A "7B" model has about 7 billion of them. How much memory they need depends on how precisely each number is stored.</p>
<h2>How much memory does one weight need?</h2><p>A weight can be stored in different <b>formats</b>, such as FP16 or FP8. The number in the name tells you how many <b>bits</b> each weight uses. Memory is counted in <b>bytes</b>, and 8 bits make 1 byte, so divide by 8.</p><p>For example, FP16 uses 16 bits, and 16 / 8 = 2 bytes for each weight. A 7B model has 7 billion weights, so it needs 7 x 2 = 14 GB.</p>
<div class="scroll"><table><tr><th>Format</th><th>Bits</th><th>Bytes per weight</th><th>7B model</th></tr><tr><td>FP32</td><td>32</td><td>32 / 8 = 4</td><td>28 GB</td></tr><tr><td>FP16, BF16</td><td>16</td><td>16 / 8 = 2</td><td>14 GB</td></tr><tr><td>FP8, INT8</td><td>8</td><td>8 / 8 = 1</td><td>7 GB</td></tr><tr><td>FP4, INT4</td><td>4</td><td>4 / 8 = 0.5</td><td>3.5 GB</td></tr></table></div>
<p class="f">weights in GB = billions of weights x bytes per weight</p>
<p><b>FP</b> means floating point, a number with a decimal point. <b>INT</b> means a whole number, which is scaled back when it is used. <b>BF16</b> also has 16 bits, but covers a wider range of values with less detail than FP16.</p>
<h2>Quantisation: storing weights with fewer bits</h2><p>More bits keep more detail. Think of rounding 3.14159 to 3.14, then to 3: each step is shorter and less exact. Many models are published in FP16 or BF16. Storing them with fewer bits is called <b>quantisation</b>. It saves memory and often makes answers faster, but can cost some quality. FP8 usually stays very close to the original, while 4-bit models can lose more.</p><p>Real 4-bit files are a little larger than the table says, because they also store scaling values.</p>
<h2>Why a GPU</h2><p>Every new token needs a calculation with the weights. A <b>GPU</b> does thousands of calculations at once and has very fast memory of its own. Two questions follow you through this course:</p><ul><li><b>Does it fit?</b> The weights must fit in GPU memory, with room left to work.</li><li><b>Is it fast enough?</b> The GPU must read the weights again and again.</li></ul>
<h2>Training and inference</h2><p>Two very different kinds of work are done with a model. First it learns, and then it is used:</p>
<div class="scroll"><table><tr><th>Work</th><th>What happens</th><th>The weights</th></tr><tr><td><b>Training</b></td><td>The model learns from examples. A large model needs many GPUs for weeks.</td><td>Change all the time</td></tr><tr><td><b>Fine-tuning</b></td><td>A finished model learns a little more, for one task or style.</td><td>Change a little</td></tr><tr><td><b>Inference</b></td><td>The model answers questions. This is what users see.</td><td>Stay the same</td></tr></table></div>
<p>Think of a student. Training is the years at school. Inference is answering questions afterwards. This course is about <b>inference</b>, because that is what vLLM does.</p>
<p>Inference is used in two ways:</p><ul><li><b>Live:</b> a person waits for the answer, as in a chat. The first word must come quickly.</li><li><b>Batch job:</b> a program sends many tasks, such as 10,000 documents to summarise overnight. Nobody waits for a single answer, so only the total time matters.</li></ul><p>The same model can do both.</p>
<h2>What vLLM does</h2><p>A model file cannot answer anyone by itself. Something has to load it, turn text into tokens, share the GPU between users and send words back. <b>vLLM</b> is a popular open-source program that does all of this. It has two parts:</p><ul><li><b>The engine</b> loads the model and runs it on the GPU. It decides which requests are worked on together.</li><li><b>The server</b> receives questions over the network and sends the answers back.</li></ul><p>This is why vLLM is called an <b>inference engine</b> or an <b>inference server</b>. It is built to serve many users at once.</p><p>Think of a kitchen. The GPU is the team of cooks. The weights are the ingredients that they need for every dish. vLLM is the head chef who decides which orders are cooked together.</p>`,
ex:[
  ["A model has 8 billion weights in FP16. How many GB is that? And in FP8 and 4 bits?",
  `<p>FP16 is 2 bytes, so 8 x 2 = 16 GB. FP8 is 8 x 1 = 8 GB, and 4 bits is 8 x 0.5 = 4 GB.</p>`],
  ["Your GPU has 16 GB of memory. Can it run that model in FP16? And in FP8?",
  `<p><b>FP16: no.</b> The weights alone take all 16 GB. vLLM must also keep the text of each user in GPU memory, and there is no room left for it.</p><p><b>FP8: yes.</b> The weights take 8 GB, and most of the other 8 GB is free for the text of the users.</p>`],
  ["You copied a model file to a computer with a GPU. Why can it not answer questions yet?",
  `<p>The file only holds the weights. Something must load them into GPU memory, turn your question into tokens, run the calculation for each new token, and turn the tokens back into words. That is the work of an inference server such as vLLM.</p>`]],
mistake:"Calling vLLM a model. vLLM is the program that runs a model. The model is a set of files that you choose.",
quiz:[
  {"q":"A company uses a finished model to summarise 10,000 documents overnight. What kind of work is this?","o":["Training","Inference, as a batch job","Fine-tuning"],"a":1,"why":"The model is used and its weights do not change. Nobody waits for a single answer, so it is a batch job."},
  {"q":"What does a language model produce at each step?","o":["The next token","The next full sentence","The complete answer at once"],"a":0,"why":"It repeats this until the answer is complete."},
  {"q":"What are the weights?","o":["The questions that users have sent","The numbers that a model has learned","The numbers of the tokens in a prompt"],"a":1,"why":"They must be loaded into GPU memory before the model can answer."},
  {"q":"Why does an FP16 weight take 2 bytes?","o":["It is stored twice in case of errors","It has 2 digits after the decimal point","It has 16 bits, and a byte is 8 bits"],"a":2,"why":"16 / 8 = 2. In the same way, FP8 takes 1 byte and 4 bits take half a byte."},
  {"q":"What is vLLM?","o":["A program that serves language models","A language model with open weights","A cloud service that rents out GPUs"],"a":0,"why":"You choose the model. vLLM runs it."}],
recap:[
  "Training sets the weights. Inference uses them. vLLM does inference.",
  "A model writes one token at a time.",
  "Bits / 8 = bytes. FP32 is 4, FP16 is 2, FP8 is 1 and 4-bit is 0.5.",
  "The weights must fit in GPU memory, with room to spare.",
  "vLLM loads the model and shares the GPU between users."]},

{id:"prompt-journey",part:PARTS[0],t:"Follow one prompt from text to answer",min:25,
sum:"See each stage a question passes through, one step at a time.",
pre:"Lesson 1: tokens, weights and GPUs.",
goals:[
  "Name the three workers inside vLLM and what each one does",
  "Explain prefill and decode",
  "Say what sets the time to the first token"],
body:`<h2>Why does a chatbot pause, and then write quickly?</h2><p>You ask a question. Nothing happens for a moment, and then the words arrive one after another. The pause and the writing are two different kinds of work. This is the path that every prompt takes:</p>
<figure><svg viewBox="24 4 404 388" role="img" aria-label="The path of a prompt: text to tokens, queue, prefill, decode, tokens to text. Time to first token covers everything up to the end of prefill. Prefill fills the KV cache, and decode reads it and adds to it." font-size="14" fill="currentColor"><defs><marker id="pj-a" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L8 4L0 8z" fill="currentColor"/></marker></defs><rect x="96" y="10" width="166" height="48" rx="6" fill="none" stroke="currentColor"/><text x="179" y="30" text-anchor="middle" font-weight="600">Text to tokens</text><text x="179" y="47" text-anchor="middle" font-size="13">frontend</text><line x1="179" y1="58" x2="179" y2="90" stroke="currentColor" marker-end="url(#pj-a)"/><text x="190" y="79" font-size="13">prompt tokens</text><rect x="96" y="92" width="166" height="48" rx="6" fill="none" stroke="currentColor"/><text x="179" y="112" text-anchor="middle" font-weight="600">Queue</text><text x="179" y="129" text-anchor="middle" font-size="13">engine core</text><line x1="179" y1="140" x2="179" y2="172" stroke="currentColor" marker-end="url(#pj-a)"/><text x="190" y="161" font-size="13">there is room</text><rect x="96" y="174" width="166" height="48" rx="6" fill="none" stroke="currentColor"/><text x="179" y="194" text-anchor="middle" font-weight="600">Prefill</text><text x="179" y="211" text-anchor="middle" font-size="13">GPU, reads the prompt</text><line x1="179" y1="222" x2="179" y2="254" stroke="currentColor" marker-end="url(#pj-a)"/><text x="190" y="243" font-size="13">first token</text><rect x="96" y="256" width="166" height="48" rx="6" fill="none" stroke="currentColor"/><text x="179" y="276" text-anchor="middle" font-weight="600">Decode</text><text x="179" y="293" text-anchor="middle" font-size="13">GPU, one token per step</text><line x1="179" y1="304" x2="179" y2="336" stroke="currentColor" marker-end="url(#pj-a)"/><text x="190" y="325" font-size="13">each new token</text><rect x="96" y="338" width="166" height="48" rx="6" fill="none" stroke="currentColor"/><text x="179" y="358" text-anchor="middle" font-weight="600">Tokens to text</text><text x="179" y="375" text-anchor="middle" font-size="13">frontend</text><path d="M84 12H74V220H84" fill="none" stroke="var(--link)" stroke-width="2"/><text x="66" y="121" text-anchor="end" font-weight="600" fill="var(--link)">TTFT</text><path d="M84 258H74V302H84" fill="none" stroke="var(--link)" stroke-width="2"/><text x="66" y="285" text-anchor="end" font-weight="600" fill="var(--link)">ITL</text><rect x="346" y="174" width="80" height="130" rx="6" fill="var(--soft)" stroke="currentColor"/><text x="386" y="235" text-anchor="middle" font-weight="600">KV</text><text x="386" y="253" text-anchor="middle" font-weight="600">cache</text><line x1="262" y1="198" x2="346" y2="198" stroke="currentColor" marker-end="url(#pj-a)"/><text x="303" y="191" text-anchor="middle" font-size="13">fills</text><line x1="262" y1="280" x2="346" y2="280" stroke="currentColor" marker-start="url(#pj-a)" marker-end="url(#pj-a)"/><text x="303" y="273" text-anchor="middle" font-size="13">reads, adds</text></svg><figcaption><b>TTFT</b> is the wait until the first word. <b>ITL</b> is the time for each word after it. Decode repeats, and every new token is sent to the user at once. The sections below explain each part.</figcaption></figure>
<h2>Three workers</h2><ul><li><b>The frontend</b> handles text. It checks the key, applies the chat template (marks that show who is speaking), turns text into tokens, and turns tokens back into text.</li><li><b>The engine core</b> decides. Its scheduler picks which requests run, and its cache manager hands out memory.</li><li><b>The GPU worker</b> computes. It runs the model and picks the next token.</li></ul><p>These are separate programs that run at the same time. With one GPU there is one GPU worker. With more GPUs, there is one for each.</p>
<h2>Prefill, then decode</h2><p>Every answer is made in two phases:</p>
<ul><li><b>Prefill</b> reads the prompt. The GPU works on all the prompt tokens together, and at the end it produces the first token of the answer.</li><li><b>Decode</b> writes the rest of the answer, one token per step, until the answer is complete.</li></ul>
<p>So a longer prompt means more work in prefill, and a longer answer means more decode steps.</p>
<p>The two phases are also slow for different reasons. Prefill has a lot to calculate, so it waits for the arithmetic: it is <b>compute-bound</b>. Decode calculates little but reads the whole model for every token, so it waits for the memory: it is <b>memory-bound</b>. You will see both words in the lab, and lesson 5 explains them with numbers.</p>
<h2>Why there is a KV cache</h2><p>To write each new token, the model looks back at everything before it. Recomputing that every time would be very slow, so the engine stores the results, called keys and values, in the <b>KV cache</b>. Prefill fills the cache and each decode step adds a little.</p><p>The cache is handed out in fixed-size pieces called <b>blocks</b>. A request gets another block when its last one is full. In the lab, one block holds 16 tokens. Lesson 6 explains why this saves memory.</p>
<h2>What the user feels: TTFT and ITL</h2><p>The two phases give two kinds of waiting:</p>
<ul><li><b>Time to first token (TTFT)</b> is the wait before the first word appears. It is the time in the queue plus prefill, so a busy server or a long prompt makes it longer.</li><li><b>Inter-token latency (ITL)</b> is the gap between one word and the next. It depends on the speed of decode.</li></ul>
<p class="f">total time = TTFT + decode steps x ITL</p>
<p>With a TTFT of 0.3 seconds, 100 decode steps and 0.02 seconds for each step, the total is 0.3 + 100 x 0.02 = 2.3 seconds.</p><p>In a chat, a short TTFT makes the service feel quick, even when the full answer takes several seconds. Lesson 7 shows how to measure both and set a target.</p>
<h2>An example</h2><p>The lab of this lesson follows the question "What is the capital of India?". With the chat markers, the prompt has 16 tokens. The answer has 9: the 8 you can see in "The capital of India is New Delhi." and a hidden end mark that tells the engine to stop.</p>
<div class="scroll"><table><tr><th>Phase</th><th>Reads</th><th>Writes</th></tr><tr><td>Prefill, 1 pass</td><td>All 16 prompt tokens</td><td>Answer token 1</td></tr><tr><td>Decode, 8 steps</td><td>The newest token and the KV cache</td><td>Answer tokens 2 to 9</td></tr></table></div>
<p>Prefill has already written the first answer token, so decode needs one step fewer than the length of the answer.</p>
<h2>Common mistakes</h2><div class="scroll"><table><tr><th>What people think</th><th>What happens</th></tr><tr><td>Prefill writes nothing</td><td>It produces the first token of the answer</td></tr><tr><td>The KV cache stores finished answers</td><td>It stores results for tokens that the model has already processed</td></tr><tr><td>A long prompt delays only the first word</td><td>It also takes up cache until the answer is finished, which leaves less for others</td></tr></table></div>`,
lab:"vllm-prompt-journey",labName:"the journey of one prompt",
steps:[
  ["Press Next until you reach the first streamed word. Which lanes lit up on the way?",
   "The frontend first (check the key, make tokens), then the engine core (queue and memory), then the GPU worker (prefill), and the frontend again to stream the word."],
  ["At decode step 1, watch the KV cache. Why is a second block needed exactly here?",
   "The 16 prompt tokens filled the first block completely. The first answer token has no free place, so the cache manager gives the request a second block."],
  ["Go to the last step. What happens to the memory when the answer is complete?",
   "Both blocks go back to the free pool, and the next request can use them."]],
ex:[
  ["An answer has a TTFT of 0.3 seconds and 100 decode steps of 0.02 seconds. Which would you improve first?",
  `<p>It depends on the use. Decode takes 2 of the 2.3 seconds, so a program that needs the full answer gains most from faster decode. A person who reads along notices the pause more, and 0.3 seconds is already short. If TTFT were 5 seconds, a chat should fix that first.</p>`],
  ["The lab assumes 50 tokens per second. How long is one decode step, and how long are the 8 steps of its answer?",
  `<p>1 / 50 = 0.02 seconds, or 20 ms. Eight decode steps take about 0.16 seconds.</p>`],
  ["A user pastes a 50-page document and asks for one word. Which phase dominates?",
  `<p>Prefill. There are many tokens to read and almost none to write, so the user feels a long time to first token.</p>`]],
mistake:"Thinking that a long prompt only delays the first word. It also takes room in the KV cache until the answer ends, so fewer other users fit.",
quiz:[
  {"q":"Which phase produces the first token of the answer?","o":["Decode","Prefill","Turning text into tokens"],"a":1,"why":"Prefill ends by choosing the first token. Decode writes the ones after it."},
  {"q":"What does the KV cache save?","o":["Finished answers to the same question","The weights of the layers used most","Results for tokens that were already read"],"a":2,"why":"Each new token looks back at the stored keys and values."},
  {"q":"Words arrive steadily, but the first takes 10 seconds. Where do you look first?","o":["The queue and prefill","The speed of decode","The length of the answer"],"a":0,"why":"Time to first token is queue wait plus prefill."}],
recap:[
  "Text becomes tokens, then prefill, then decode, then text again.",
  "Prefill sets the wait. Decode sets the pace.",
  "Every token in an active request occupies KV cache."]},

{id:"first-server",part:PARTS[0],t:"Run your first vLLM server",min:15,hands:30,
sum:"Install vLLM, start a model and send it a question.",
pre:"Lesson 2: the path of a prompt. You need a browser and a Google account, or your own Linux machine with an NVIDIA GPU.",
goals:[
  "Start an OpenAI-compatible server with one command",
  "Send a chat request and read the token usage",
  "Find the numbers that vLLM reports about itself"],
body:`<h2>Start a real server</h2><p>You have seen how a prompt travels through vLLM. Now start a server and send it the same question. A program sends its question through an <b>API</b>: a fixed way for one program to ask another for something. vLLM uses the same format as the OpenAI API, so a program written for OpenAI usually works with vLLM after you change the address, the key and the model name.</p>
<h2>Way 1: free, in your browser</h2><p><b>Google Colab</b> is a website that runs Python on Google's computers, often with a free GPU. A <b>notebook</b> is a page of explanations and code. You press play and see the result below it.</p><p><a class="btn" href="https://colab.research.google.com/github/vfolk30/learn-vllm/blob/main/notebooks/first-vllm-server.ipynb">Open the notebook in Colab</a></p><ol><li>Colab warns that the notebook was not written by Google. It shows this for every notebook from GitHub. Choose <b>Run anyway</b>.</li><li>In the menu at the top, open <b>Runtime &gt; Change runtime type</b>, choose <b>T4 GPU</b> and save.</li><li>Press play on each step, from top to bottom. Wait until one has finished before you start the next.</li></ol><p> The notebook installs vLLM, downloads a small model, asks a question and measures the speed. Free GPUs are limited and not always available, and the machine is deleted when your session ends.</p>
<h2>Way 2: on your own GPU</h2><p>This way is for people who have used a terminal before. Otherwise, skip to the next lesson. You need Linux, Python 3.11 to 3.14 and an NVIDIA GPU with a recent driver. The commands use <a href="https://docs.astral.sh/uv/">uv</a>, as the vLLM quickstart does. The notebook runs almost the same commands.</p>
\`\`\`
uv venv --python 3.12 --seed
source .venv/bin/activate
uv pip install vllm --torch-backend=auto
\`\`\`
<p>Start a small model. The key is any secret you choose, and the short served name keeps later commands simple.</p>
\`\`\`
export VLLM_API_KEY=my-test-key
vllm serve Qwen/Qwen2.5-1.5B-Instruct --served-model-name vllm-learn
\`\`\`
<p>Starting can take several minutes. Wait until the log says that startup is complete.</p>
<h2>What happens while it starts?</h2><ol><li><b>Download.</b> Only the first time, vLLM gets the model from the internet.</li><li><b>Load.</b> It copies the weights from the disk to the GPU.</li><li><b>Measure.</b> It does a trial run to see how much memory the model needs. The KV cache gets most of what is left.</li><li><b>Warm up.</b> It prepares the GPU for the work to come. For example, it records common steps as <b>CUDA graphs</b>, so that the GPU can repeat them faster.</li></ol><p>The server takes requests only after the warm-up, so the first users do not have to wait for this work. Later starts skip the download, but do the other steps again.</p>
<h2>Ask a question</h2><p><code>curl</code> is a small program that sends a web request from the terminal. Open a second terminal and run:</p>
\`\`\`
export VLLM_API_KEY=my-test-key
curl -s http://localhost:8000/v1/chat/completions \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer $VLLM_API_KEY" \\
  -d '{"model":"vllm-learn","max_tokens":32,"temperature":0,"messages":[{"role":"user","content":"What is the capital of India?"}]}'
\`\`\`
<p>The request holds the key, the model name, the question and two settings. <code>max_tokens</code> is the longest answer you allow. <code>temperature</code> sets how much chance is used to pick each word, and 0 means always the most likely one.</p><p>In the answer, <code>finish_reason</code> says why the text ended: <code>stop</code> means the model was finished, and <code>length</code> means it reached your limit. Now find <code>usage</code>. <code>prompt_tokens</code> is what went in and <code>completion_tokens</code> is what came out. Your prompt count will be higher than the number of words, because the model's chat template adds tokens around your question.</p>
<h2>Look at the metrics</h2>
\`\`\`
curl -s http://localhost:8000/metrics | grep -E "num_requests|kv_cache_usage|preemptions"
\`\`\`
<p>These lines show how many requests run and wait, and how full the cache is. You will learn to read them in lesson 6. This endpoint answers without the key here, so do not expose it to the internet.</p>`,
ex:[
  ["Way 2 only: send the request with a wrong key. What happens, and does the GPU do any work?",
  `<p>You get a 401 error. The API server rejects the request before it reaches the engine, so the GPU does nothing.</p>`],
  ["Set <code>max_tokens</code> to 3 and send it again. What does <code>finish_reason</code> say? In Colab, use the box in step 6 and read \"Why it stopped\".",
  `<p>It says <code>length</code>: the answer was cut off by your limit. When the model ends by itself it says <code>stop</code>.</p>`]],
mistake:"Restarting the server because the GPU memory looks full while nobody uses it. vLLM reserves the memory for the cache when it starts. This is normal.",
quiz:[
  {"q":"Why can many OpenAI client programs talk to vLLM?","o":["vLLM passes the requests on to OpenAI","vLLM uses the same request format","The client contains a copy of the model"],"a":1,"why":"Only the address, key and model name change."},
  {"q":"What does max_tokens do?","o":["It sets the exact length of the answer","It limits the length of the prompt","It limits the length of the answer"],"a":2,"why":"It is a cap. The model may stop earlier."}],
recap:[
  "<code>vllm serve</code> starts an OpenAI-compatible server.",
  "<code>usage</code> tells you the tokens in and out.",
  "<code>/metrics</code> shows what the engine is doing."]},

{id:"choose-model",part:PARTS[0],t:"Choose and download a model",min:15,hands:15,
sum:"Find a model that suits your task and your GPU, then run it with vLLM.",
pre:"Lesson 1: weights and quantisation. Lesson 3: a running server, in Colab or on your own GPU.",
goals:[
  "Choose the right kind of model for a task",
  "Read a model name and know what it tells you",
  "Check licence, size and support before you download",
  "Download a model and serve it with vLLM"],
body:`<h2>Where models live</h2><p>Most open models are shared on <a href="https://huggingface.co/models">Hugging Face</a>, a website for models and datasets. Each one has a page, called a <b>model card</b>, that says what it is for, how big it is and what you may do with it. vLLM can download from there by name.</p>
<h2>Kinds of models</h2><p>Models are made for different tasks. These are the kinds you will meet most often:</p>
<div class="scroll"><table><tr><th>Kind</th><th>What it does</th><th>Use it for</th></tr><tr><td><b>Base</b></td><td>Only continues the text you give it</td><td>A starting point for fine-tuning</td></tr><tr><td><b>Instruct</b> or chat</td><td>Follows instructions and answers questions</td><td>Chats, summaries, most apps</td></tr><tr><td><b>Reasoning</b></td><td>Writes out its thinking before the answer, so it uses more tokens and time</td><td>Maths, planning, difficult code</td></tr><tr><td><b>Vision</b></td><td>Reads images as well as text</td><td>Photos, scans, charts</td></tr><tr><td><b>Embedding</b></td><td>Turns text into a list of numbers instead of an answer</td><td>Searching for similar texts</td></tr></table></div><p>vLLM supports many models of each kind. This course uses instruct models.</p>
<h2>What a model name tells you</h2><p>Take <code>Qwen/Qwen2.5-7B-Instruct-AWQ</code>:</p><div class="scroll"><table><tr><th>Part</th><th>Meaning</th></tr><tr><td>Qwen/</td><td>Who published it</td></tr><tr><td>Qwen2.5</td><td>The model family and version</td></tr><tr><td>7B</td><td>About 7 billion weights</td></tr><tr><td>Instruct</td><td>The kind of model, from the table above</td></tr><tr><td>AWQ</td><td>A kind of quantisation, here with 4 bits per weight</td></tr></table></div>
<h2>Four checks before you download</h2><ol><li><b>Task.</b> Choose an instruct or chat model if you want to ask questions.</li><li><b>Size.</b> The weights are in files that end in <code>.safetensors</code>. Open the Files tab of the model page and add up their sizes. As a first rule, they should take less than three quarters of your GPU memory. Lesson 9 gives you an exact method.</li><li><b>Support.</b> Look for the model type in <a href="https://docs.vllm.ai/en/latest/models/supported_models.html">vLLM's list of supported models</a>.</li><li><b>Licence.</b> Read it, above all if you want to use the model at work or in a product.</li></ol>
<h2>Good first models</h2><div class="scroll"><table><tr><th>Model</th><th>Download, about</th><th>Runs on</th></tr><tr><td>Qwen/Qwen2.5-0.5B-Instruct</td><td>1 GB</td><td>Almost any supported GPU</td></tr><tr><td>Qwen/Qwen2.5-1.5B-Instruct</td><td>3 GB</td><td>8 GB or more</td></tr><tr><td>Qwen/Qwen2.5-7B-Instruct-AWQ</td><td>6 GB</td><td>16 GB, such as a T4 in Colab</td></tr></table></div><p>New models appear every month, so treat this as a place to start.</p>
<h2>Download and run</h2><p>In Colab, change the model in step 3 of <a href="https://colab.research.google.com/github/vfolk30/learn-vllm/blob/main/notebooks/first-vllm-server.ipynb">the notebook</a> and run the next steps again. On your own machine, in the environment from lesson 3:</p>
\`\`\`
hf download Qwen/Qwen2.5-0.5B-Instruct
vllm serve Qwen/Qwen2.5-0.5B-Instruct --served-model-name vllm-learn --max-model-len 4096
\`\`\`
<p>The first command is optional, because <code>vllm serve</code> also downloads a missing model. <code>--max-model-len</code> sets the <b>context</b>: the most tokens that one request may use, prompt and answer together. Files are kept in <code>~/.cache/huggingface</code>. Set <code>HF_HOME</code> if you want them on a bigger disk.</p>
<h2>Models that ask for permission</h2><p>Some models are <b>gated</b>: you must accept the licence on the model page first. Then create a read token in your Hugging Face settings and run <code>hf auth login</code>. Treat the token like a password. Never put it in a notebook cell, a chat or a public repository. Keep it in a <b>secrets store</b>, a protected place for passwords. In Colab, that is the Secrets panel (the key icon).</p>`,
ex:[
  ["Your GPU has 16 GB. Which fits better: an 8B model in FP16, or the same model in 4 bits?",
  `<p>FP16 needs 8 x 2 = 16 GB for the weights alone, so it does not fit. In 4 bits it needs 8 x 0.5 = 4 GB, and real files are a little larger. That leaves most of the 16 GB for the KV cache.</p>`],
  ["Run two models of different sizes and ask both the same three questions. What do you notice?",
  `<p>The smaller one usually answers faster and makes more mistakes. Write down the speed and the quality, because you need both to choose well.</p>`]],
quiz:[
  {"q":"You want a model that answers questions. Which one do you choose?","o":["An instruct model","A base model","An embedding model"],"a":0,"why":"Instruct models are trained to follow requests. Base models only continue text."},
  {"q":"What should you check before you use a model in a product?","o":["Its number of downloads","Its licence","Its release date"],"a":1,"why":"Some licences limit commercial use."},
  {"q":"Where should you keep a Hugging Face token?","o":["In a private notebook cell","In a file in your repository","In a secrets store"],"a":2,"why":"Anyone who has the token can act as you."}],
recap:[
  "The name tells you the family, the size, the type and often the format.",
  "Check task, size, support and licence before you download.",
  "Keep tokens out of notebooks and repositories."]},

{id:"memory-bound",part:PARTS[0],t:"Find what limits the speed",min:25,
sum:"Learn why writing tokens waits on memory, and why batching helps.",
pre:"Lesson 2: prefill and decode.",
goals:[
  "Tell compute-bound work from memory-bound work",
  "Estimate the top decode speed of a GPU",
  "Explain why serving many users together is efficient"],
body:`<h2>Two jobs for every token</h2><p>To produce tokens, a GPU does two things:</p>
<ol><li><b>Read:</b> it brings the weights of the model from GPU memory to the parts that calculate.</li><li><b>Calculate:</b> it does the arithmetic with them.</li></ol>
<p>Both happen at the same time, so the slower one decides the speed. Think of a kitchen. The chefs do the arithmetic, and a truck brings the ingredients from the store.</p>
<ul><li><b>Compute-bound:</b> the ingredients are there, but the chefs cannot cook any faster. The arithmetic is the limit.</li><li><b>Memory-bound:</b> the chefs stand and wait for the truck. Reading from memory is the limit.</li></ul>
<p>The speed of the truck is the <b>memory bandwidth</b>: how many gigabytes the GPU can read per second. Memory-bound does not mean that the memory is full. It means that reading it is too slow.</p>
<h2>Why prefill and decode differ</h2><p><b>Prefill</b> has all the prompt tokens at once. It reads the weights one time and uses them for every token, so there is a lot of arithmetic for each read. It is usually compute-bound.</p><p><b>Decode</b> has one new token per user. It must read all the weights again, only to calculate that one token. With few users it is memory-bound.</p>
<h2>An example with numbers</h2><p>The model has 4 GB of weights, and the GPU reads 400 GB per second. One read takes 4 / 400 = 0.01 seconds, or 10 milliseconds (ms). On this example GPU, the arithmetic for one token takes 0.8 ms.</p>
<figure><svg viewBox="0 0 400 262" role="img" aria-label="Time for two kinds of work. Decode, one token: reading the weights takes 10 milliseconds and the arithmetic 0.8. Prefill, 100 tokens: reading takes 10 milliseconds and the arithmetic 80." fill="currentColor" font-family="Inter,system-ui,sans-serif"><text x="0" y="16" font-size="14" font-weight="600">Decode: 1 token</text><rect x="0" y="28" width="42" height="24" fill="var(--link)"/><text x="52" y="45" font-size="14">read the weights, 10 ms</text><rect x="0" y="58" width="3.5" height="24" fill="#ff6f59"/><text x="14" y="75" font-size="14">arithmetic, 0.8 ms</text><text x="0" y="106" font-size="14" fill="var(--mute)">The arithmetic waits: memory-bound</text><text x="0" y="148" font-size="14" font-weight="600">Prefill: 100 tokens together</text><rect x="0" y="160" width="42" height="24" fill="var(--link)"/><text x="52" y="177" font-size="14">read the weights, 10 ms</text><rect x="0" y="190" width="336" height="24" fill="#ff6f59"/><text x="12" y="207" font-size="14" fill="#2b0f0a">arithmetic, 80 ms</text><text x="0" y="238" font-size="14" fill="var(--mute)">The memory waits: compute-bound</text></svg><figcaption>The reading time is the same in both. Only the amount of arithmetic changes.</figcaption></figure>
<div class="scroll"><table><tr><th></th><th>Prefill</th><th>Decode, one user</th></tr><tr><td>Tokens for each read</td><td>Many</td><td>One</td></tr><tr><td>Limit</td><td>Arithmetic</td><td>Memory bandwidth</td></tr><tr><td>The user feels it as</td><td>TTFT</td><td>ITL</td></tr><tr><td>What helps</td><td>A GPU that calculates faster, a shorter prompt</td><td>Faster memory, smaller weights, more users together</td></tr></table></div>
<h2>A useful estimate for decode</h2><p>Because decode waits for memory, you can estimate its top speed without knowing anything about the arithmetic:</p><p class="f">top decode speed for one user = memory bandwidth / size of the weights</p><p>For the same example, that is 400 / 4, or 100 tokens per second at best. Real speed is always lower than this ceiling, because it ignores cache reads, scheduling and other overhead.</p><p>Some large models are a <b>mixture of experts (MoE)</b>: they use only some of their weights for each token. Then the two questions have different answers:</p><ul><li><b>Does it fit?</b> Count all the weights.</li><li><b>How fast is one user?</b> Count only the weights used for one token.</li></ul><p>For example, a model has 100 GB of weights and uses 10 GB of them for each token. The GPU needs room for 100 GB. With a bandwidth of 4,800 GB/s, the ceiling for one user is 4,800 / 10 = 480 tokens per second, not 48. With many users, each token may need different experts, so the GPU reads more and this gain gets smaller.</p>
<h2>Why batching works</h2><p><b>Batching</b> means working on several requests together. When eight users are served together, one read of the weights produces eight tokens.</p><p><b>Why eight?</b> In each step, every user gets <b>one</b> new token of their own answer. Eight users means eight new tokens, one for each. The GPU needs the same weights for all of them, so it reads the weights only once:</p><div class="scroll"><table><tr><th>Users in the step</th><th>Read the weights</th><th>Arithmetic</th><th>New tokens</th><th>For all users together</th></tr><tr><td>1</td><td>10 ms</td><td>0.8 ms</td><td>1</td><td>100 tokens per second</td></tr><tr><td>8</td><td>10 ms</td><td>8 x 0.8 = 6.4 ms</td><td>8</td><td>800 tokens per second</td></tr></table></div><p>These are the numbers from the example above. Reading and arithmetic happen at the same time, so both steps take 10 ms. Each user still gets 100 tokens per second at best, but the GPU writes eight times as many tokens in the same time. The total number of tokens per second for all users is called <b>throughput</b>. vLLM uses <b>continuous batching</b>: a new request can join at any step and a finished one leaves at once.</p>
<p>Below, six requests wait for the GPU, and each needs a different number of tokens. Move the slider to let the GPU run more of them together:</p>
<div class="sim"><label for="slots">Requests the GPU runs together: <span id="slots-v"></span></label><input id="slots" type="range" min="1" max="6" value="1"><div id="bars"></div><p id="sim-t" aria-live="polite"></p><p>Dotted: waiting. White: prefill. Green: decode, with the number of steps.</p></div>
<p>When one request finishes, the next one takes its place at once. It does not wait for the whole group. This small model counts steps only, and treats every step as equally long.</p><p>Batching has a limit. In the example, one read takes 10 ms and the arithmetic takes 0.8 ms per user. 10 / 0.8 = 12.5, so with about 12 users the arithmetic takes as long as the read. With more users, decode becomes compute-bound too. The cache can also run out of room. In both cases, each user's words come more slowly.</p>`,
lab:"memory-bound-explained",labName:"memory, pipe and workers",
steps:[
  ["The lab opens with one user. How busy are the workers?",
   "Only 8%. The pipe is 100% in use, so the workers wait for data. This is memory-bound."],
  ["In section 2, compare doubling the worker speed with doubling the memory speed.",
   "Faster workers bring no gain, because they were already waiting. Faster memory doubles the speed."],
  ["Choose 8 users, then 64 users. At which one does the limit change to compute?",
   "At 64. With 8 users the workers are 58% busy and the pipe is still full. With 64 they are 100% busy and the pipe is only 22% used."]],
ex:[
  ["A GPU has 4,800 GB/s of bandwidth and the weights are 70 GB. What is the ceiling for one user?",
  `<p>4,800 / 70 = about 69 tokens per second.</p>`],
  ["Your model is memory-bound and too slow for one user. Name two changes that help.",
  `<p>Use a GPU with faster memory, or make the weights smaller with quantisation. Splitting the model over several GPUs also adds bandwidth. A chip with faster arithmetic alone does not help.</p>`]],
mistake:"Buying a GPU that calculates faster to speed up one user. That user waits for memory. Faster memory or smaller weights help.",
quiz:[
  {"q":"A colleague says that decode is memory-bound. What does that mean?","o":["The GPU memory is full","The model does not fit on the GPU","The arithmetic waits while data is read from memory"],"a":2,"why":"It is about the speed of reading memory, not about how full the memory is."},
  {"q":"Decode for a single user is usually limited by…","o":["Memory bandwidth","Arithmetic speed","Network speed"],"a":0,"why":"The weights are read again for every token."},
  {"q":"Why does batching raise total throughput?","o":["The weights take less space in memory","One read of the weights serves many users","Each user skips the prefill phase"],"a":1,"why":"The cost of reading the weights is shared."}],
recap:[
  "Bandwidth divided by weight size gives the decode ceiling.",
  "Quantisation helps speed as well as fit.",
  "Batching shares each read of the weights between users."]},

{id:"scheduler",part:PARTS[0],t:"Schedule requests and manage the cache",min:25,hands:35,
sum:"See how queues, cache blocks and preemption decide who waits.",
pre:"Lessons 2 and 5: the KV cache, and why batching helps.",
goals:[
  "Describe one step of the scheduler",
  "Calculate how many requests fit in the cache",
  "Read the four metrics that show trouble"],
body:`<h2>Who goes next?</h2><p>Many requests can arrive at once, but the cache has room for only some of them. The others wait in a queue. The <b>scheduler</b> is the part of vLLM that decides who runs. It decides again before every step of the GPU, which is many times per second.</p><p>At each step it first serves the requests that are already running. Then it uses what is left of the step to let waiting ones in. With <b>chunked prefill</b>, on by default where possible, a long prompt is split over several steps so that it does not freeze everybody else.</p>
<h2>How much work fits in one step?</h2><p>Each step has a <b>token budget</b>: the highest number of tokens it may process. Each running answer uses 1 token of it. Prompts can use the rest.</p><p>For example, the budget is 2,048 and 48 answers are running. Then 2,000 tokens are left for prompts. A new prompt of 5,000 tokens needs three steps: 2,000 + 2,000 + 1,000.</p><p>You set the budget with <code>--max-num-batched-tokens</code>:</p><div class="scroll"><table><tr><th>Budget</th><th>Better</th><th>Worse</th></tr><tr><td>Smaller</td><td>Running answers stay smooth (ITL)</td><td>Long prompts wait longer for their first token</td></tr><tr><td>Larger</td><td>First tokens come sooner (TTFT)</td><td>Running answers can slow down when a long prompt arrives</td></tr></table></div><p>vLLM chooses a value for your GPU. In version 0.36.0, that is 2,048 for most smaller GPUs and 8,192 for a large data-centre GPU such as the NVIDIA H100. Change it only if a load test shows a problem.</p>
<h2>How the cache is shared</h2><p>vLLM divides the KV cache into fixed-size blocks and gives a request more as it grows. This way of storing the cache is called <b>PagedAttention</b>, and it made vLLM known. No large area has to be reserved for an answer that may never come. If no block is free, the scheduler <b>preempts</b> a running request, by default the newest. Its cache is dropped and recomputed later. The user sees a slower answer, not an error.</p>
<figure><svg viewBox="-2 0 408 196" role="img" aria-label="Two views of a cache with 12 blocks. First, requests A, B and C hold four blocks each and the cache is full. Then C, the newest request, is preempted: A takes one of its blocks and three become free." font-size="13" fill="currentColor"><defs><marker id="sc-a" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L8 4L0 8z" fill="currentColor"/></marker></defs><text x="88" y="20" text-anchor="middle" font-size="13" font-weight="600">1. The cache is full</text><rect x="0" y="34" width="40" height="40" rx="5" fill="var(--soft)" stroke="currentColor"/><text x="20" y="59" text-anchor="middle" font-size="15" font-weight="600">A</text><rect x="45" y="34" width="40" height="40" rx="5" fill="var(--soft)" stroke="currentColor"/><text x="65" y="59" text-anchor="middle" font-size="15" font-weight="600">A</text><rect x="90" y="34" width="40" height="40" rx="5" fill="var(--soft)" stroke="currentColor"/><text x="110" y="59" text-anchor="middle" font-size="15" font-weight="600">A</text><rect x="135" y="34" width="40" height="40" rx="5" fill="var(--soft)" stroke="currentColor"/><text x="155" y="59" text-anchor="middle" font-size="15" font-weight="600">A</text><rect x="0" y="79" width="40" height="40" rx="5" fill="none" stroke="currentColor"/><text x="20" y="104" text-anchor="middle" font-size="15" font-weight="600">B</text><rect x="45" y="79" width="40" height="40" rx="5" fill="none" stroke="currentColor"/><text x="65" y="104" text-anchor="middle" font-size="15" font-weight="600">B</text><rect x="90" y="79" width="40" height="40" rx="5" fill="none" stroke="currentColor"/><text x="110" y="104" text-anchor="middle" font-size="15" font-weight="600">B</text><rect x="135" y="79" width="40" height="40" rx="5" fill="none" stroke="currentColor"/><text x="155" y="104" text-anchor="middle" font-size="15" font-weight="600">B</text><rect x="0" y="124" width="40" height="40" rx="5" fill="none" stroke="currentColor"/><text x="20" y="149" text-anchor="middle" font-size="15" font-weight="600">C</text><rect x="45" y="124" width="40" height="40" rx="5" fill="none" stroke="currentColor"/><text x="65" y="149" text-anchor="middle" font-size="15" font-weight="600">C</text><rect x="90" y="124" width="40" height="40" rx="5" fill="none" stroke="currentColor"/><text x="110" y="149" text-anchor="middle" font-size="15" font-weight="600">C</text><rect x="135" y="124" width="40" height="40" rx="5" fill="none" stroke="currentColor"/><text x="155" y="149" text-anchor="middle" font-size="15" font-weight="600">C</text><text x="314" y="20" text-anchor="middle" font-size="13" font-weight="600">2. C is preempted</text><rect x="226" y="34" width="40" height="40" rx="5" fill="var(--soft)" stroke="currentColor"/><text x="246" y="59" text-anchor="middle" font-size="15" font-weight="600">A</text><rect x="271" y="34" width="40" height="40" rx="5" fill="var(--soft)" stroke="currentColor"/><text x="291" y="59" text-anchor="middle" font-size="15" font-weight="600">A</text><rect x="316" y="34" width="40" height="40" rx="5" fill="var(--soft)" stroke="currentColor"/><text x="336" y="59" text-anchor="middle" font-size="15" font-weight="600">A</text><rect x="361" y="34" width="40" height="40" rx="5" fill="var(--soft)" stroke="currentColor"/><text x="381" y="59" text-anchor="middle" font-size="15" font-weight="600">A</text><rect x="226" y="79" width="40" height="40" rx="5" fill="none" stroke="currentColor"/><text x="246" y="104" text-anchor="middle" font-size="15" font-weight="600">B</text><rect x="271" y="79" width="40" height="40" rx="5" fill="none" stroke="currentColor"/><text x="291" y="104" text-anchor="middle" font-size="15" font-weight="600">B</text><rect x="316" y="79" width="40" height="40" rx="5" fill="none" stroke="currentColor"/><text x="336" y="104" text-anchor="middle" font-size="15" font-weight="600">B</text><rect x="361" y="79" width="40" height="40" rx="5" fill="none" stroke="currentColor"/><text x="381" y="104" text-anchor="middle" font-size="15" font-weight="600">B</text><rect x="226" y="124" width="40" height="40" rx="5" fill="var(--soft)" stroke="var(--link)" stroke-width="2.5"/><text x="246" y="149" text-anchor="middle" font-size="15" font-weight="600">A</text><rect x="271" y="124" width="40" height="40" rx="5" fill="none" stroke="currentColor" stroke-dasharray="4 3"/><text x="291" y="148" text-anchor="middle" font-size="12">free</text><rect x="316" y="124" width="40" height="40" rx="5" fill="none" stroke="currentColor" stroke-dasharray="4 3"/><text x="336" y="148" text-anchor="middle" font-size="12">free</text><rect x="361" y="124" width="40" height="40" rx="5" fill="none" stroke="currentColor" stroke-dasharray="4 3"/><text x="381" y="148" text-anchor="middle" font-size="12">free</text><line x1="182" y1="99" x2="219" y2="99" stroke="currentColor" marker-end="url(#sc-a)"/><text x="88" y="188" text-anchor="middle" font-size="13">A needs one more block</text><text x="314" y="188" text-anchor="middle" font-size="13">A continues, C waits</text></svg><figcaption>Each square is one block, and each letter is a request. C is the newest, so it gives its blocks back. When there is room again, its cache is recomputed and it continues.</figcaption></figure>
<h2>How many requests fit?</h2><p class="f">requests = tokens the cache can hold / tokens per request</p><p>Suppose the cache holds 80,000 tokens. With requests of 2,000 tokens, 80,000 / 2,000 is 40 at once.</p><p>How much memory is that? One token takes a different amount in each model:</p><p class="f">bytes per token = 2 x layers x KV heads x head size x bytes per number</p><p>For Mistral 7B that is 2 x 32 x 8 x 128 x 2 = 131,072 bytes for each token. The first 2 is there because the cache stores a key and a value. The last 2 is the bytes for one FP16 number. Layers, KV heads and head size describe how the model is built. You do not need to know more about them here. The other numbers are in the <code>config.json</code> file on the model page. So 80,000 tokens need 80,000 x 131,072 bytes, or about 10.5 GB.</p><p>Some newer models <b>compress</b> the cache. Instead of a key and a value for each head, they store one short list of numbers per layer. Then the formula is:</p><p class="f">bytes per token = layers x (compressed size + position size) x bytes per number</p><p>In <code>config.json</code> these two sizes are called <code>kv_lora_rank</code> and <code>qk_rope_head_dim</code>. DeepSeek-V3 has 61 layers, and the sizes are 512 and 64. That is 61 x (512 + 64) x 2 = 70,272 bytes for each token. It is far bigger than Mistral 7B, but needs only about half of the cache per token.</p><p>If you find these names in the file, use the second formula. vLLM also does this calculation for you: when it starts, look for "KV cache size" in its log.</p>
<h2>Reuse the start of a prompt</h2><p><b>Prefix caching</b>, on by default, keeps full blocks after a request ends. A later prompt that begins with the same tokens can skip that part of prefill. Put fixed instructions at the start of a prompt and the changing part at the end.</p>
<p class="ver"><b>Depends on your version.</b> The labs use 16-token blocks, as older versions did. The current vLLM source uses 64 by default. The cache metric was called <code>vllm:gpu_cache_usage_perc</code> in older versions and is now <code>vllm:kv_cache_usage_perc</code>. On NVIDIA GPUs, the current documentation says to leave <code>gpu_memory_utilization</code> unset, because vLLM measures free memory itself. Many older guides suggest 0.85 or 0.9.</p>
<h2>Four numbers to watch</h2><p>vLLM reports these at <code>/metrics</code>:</p><div class="scroll"><table><tr><th>Metric</th><th>What it tells you</th><th>Trouble when</th></tr><tr><td><code>vllm:num_requests_running</code></td><td>Requests that the GPU works on now</td><td>It stays at the limit</td></tr><tr><td><code>vllm:num_requests_waiting</code></td><td>Requests in the queue</td><td>It keeps growing</td></tr><tr><td><code>vllm:kv_cache_usage_perc</code></td><td>How full the cache is, from 0 to 1</td><td>It stays close to 1</td></tr><tr><td><code>vllm:num_preemptions_total</code></td><td>Preemptions since the start</td><td>It keeps rising</td></tr></table></div><p>Two things limit how many requests run together: the free cache, and the option <code>--max-num-seqs</code>, which sets a highest number. The number of requests at the same time is also called <b>concurrency</b>.</p><h2>Do it on a real GPU</h2><p>The lab of this lesson is a simulation. These two notebooks show the same things on a real server, in Colab:</p><ul><li><a href="https://colab.research.google.com/github/vfolk30/learn-vllm/blob/main/notebooks/fill-the-cache.ipynb">Fill the KV cache</a>: calculate how many requests fit, go past the limit and watch preemption.</li><li><a href="https://colab.research.google.com/github/vfolk30/learn-vllm/blob/main/notebooks/prefix-caching.ipynb">Measure prefix caching</a>: see how much time a shared prompt saves, and how one changing line loses it.</li></ul>`,
lab:"vllm-request-flow",labName:"queues, blocks and preemption",
steps:[
  ["Press \"Add 4 requests\" twice.",
   "Eleven requests now wait: the three from the start and your eight. Nothing runs until you press Step."],
  ["Press Step until a request is preempted. Which one was it?",
   "The newest running request. The orange line in the log names it. The requests have random sizes, so you may see a different letter each time."],
  ["Keep stepping until it returns. How many tokens had to be recomputed?",
   "Its prompt plus the tokens it had already written. Read the number under \"tokens recomputed\", often between 9 and 20 here. No text is lost, but the work is done twice."],
  ["Match each counter to the real metric in the table below the simulator.",
   "Running, waiting, cache use and preemptions each have a metric. You will watch these four on a real server in lesson 18."]],
ex:[
  ["Create load on your own server and watch it.",
  `<p>With the server from lesson 3 running, install the test tool's extra packages:</p>\`\`\`
uv pip install "vllm[bench]"
\`\`\`<p>Start the load in one terminal:</p>\`\`\`
export OPENAI_API_KEY=my-test-key
vllm bench serve --model Qwen/Qwen2.5-1.5B-Instruct \\
  --served-model-name vllm-learn \\
  --dataset-name random --random-input-len 512 --random-output-len 128 \\
  --num-prompts 200 --max-concurrency 32
\`\`\`<p>Watch the metrics in another:</p>\`\`\`
watch -n1 'curl -s localhost:8000/metrics | grep -E "^vllm:(num_requests_(running|waiting)|kv_cache_usage_perc|num_preemptions)"'
\`\`\`<p>Raise the concurrency and note when throughput stops growing.</p><p>Colab users can run step 7 of the notebook instead. One run on a free T4 gave 19 tokens per second for 1 user, 151 for 8 and 554 for 32. The last user waited 7.4 seconds instead of 6.6.</p>`],
  ["Metrics show many waiting requests, a cache at 98% and rising preemptions. What do you try?",
  `<p>The cache is the limit. Allow less concurrency (<code>--max-num-seqs</code>), shorten the context (<code>--max-model-len</code>), give vLLM more GPU memory if you limited it with <code>--gpu-memory-utilization</code>, or add a GPU.</p>`]],
mistake:"Treating a full cache alone as a fault. A busy, healthy server can fill its cache. It is a problem when the queue or the preemptions keep rising too.",
quiz:[
  {"q":"Running answers slow down each time a long prompt arrives. What could you try?","o":["A smaller token budget per step","A longer context for each user","A second model on the same GPU"],"a":0,"why":"Each step then takes a smaller part of the long prompt, so the running answers wait less. The long prompt itself takes longer."},
  {"q":"The cache is full and a running request needs a block. What does vLLM do by default?","o":["It returns an error to the newest user","It moves some of the weights to the CPU","It preempts one and recomputes it later"],"a":2,"why":"Users see slower answers rather than errors."},
  {"q":"Which prompt layout gets the most from prefix caching?","o":["Fixed instructions first, then the question","The date and user name first, then the rest","The question first, then fixed instructions"],"a":0,"why":"Only an identical beginning can be reused."},
  {"q":"A cache holds 100,000 tokens and each request needs 4,000. About how many fit?","o":["25","40","400"],"a":0,"why":"100,000 / 4,000 = 25."}],
recap:[
  "Running requests go first, then waiting ones are admitted.",
  "Cache size sets how many requests fit.",
  "Watch running, waiting, cache usage and preemptions together."]},

{id:"loadtest",part:PARTS[0],t:"Load test and set a target",min:25,hands:15,
sum:"Decide what fast enough means, then find how many users a server can hold.",
pre:"Lessons 3 and 6: a running server, and the queue and cache.",
goals:[
  "Read p50, p95 and p99",
  "Work out how many requests are in progress",
  "Find the highest load that still meets your target"],
body:`<h2>Why the average misleads</h2><p>Ten users wait for the first word. Nine wait 0.2 seconds and one waits 8 seconds. The average is about 1 second, which describes nobody. Use <b>percentiles</b> instead:</p>
<div class="scroll"><table><tr><th>Name</th><th>Meaning</th></tr><tr><td>p50</td><td>Half of the requests are faster than this. It is the usual experience.</td></tr><tr><td>p95</td><td>95 of 100 requests are faster. Use it for most targets.</td></tr><tr><td>p99</td><td>99 of 100 are faster. It shows the rare bad cases, and needs many requests to be reliable.</td></tr></table></div>
<h2>Write a target</h2><p>A target needs a measure, a percentile, a limit and a load. For example: "p95 time to first token is under 1 second at 5 requests per second." Without the load, the promise means nothing.</p><p>For a chat, choose a target for the <b>first token</b> and one for the <b>time per output token (TPOT)</b>, the average gap between tokens in one answer. For a batch job at night, total throughput is enough.</p>
<h2>How many requests are in progress?</h2><p class="f">requests in progress = requests per second x seconds per request</p><p>A shop with 2 new visitors per minute who stay 10 minutes has 20 people inside. A server is the same. With 5 requests per second and 8 seconds each, 40 are in progress. This is <b>Little's law</b>. It gives the number to use for cache size in lesson 9.</p>
<h2>Two kinds of test</h2><ul><li><b>Fixed rate</b> (<code>--request-rate 5</code>): requests keep arriving even when the server is slow, as real users do. Use it to check a target.</li><li><b>Fixed concurrency</b> (<code>--max-concurrency 32</code>): a new request starts only when another ends. Use it to find the highest throughput.</li></ul>
<h2>What happens as the load grows</h2><p>As the rate rises, waiting time stays low for a long while and then climbs suddenly. The bend is where requests arrive faster than the server can finish them. Plan to run well below it, so that a busy hour does not push you over. Many services run several <b>copies</b>: servers with the same model that share the requests. Then one copy can fail and the others must still stay below the bend.</p>
<h2>Make the test honest</h2><ul><li>Use prompt and answer lengths like those of your users.</li><li>Ignore the first minute, when the server is still warming up.</li><li>Do not send the same prompt again and again. Prefix caching would make the result too good.</li><li>Run the load from another machine, so that it does not take CPU from the server.</li><li>Write down the model, the vLLM version, the GPU and the options.</li></ul>`,
lab:"load-test-simulator",labName:"find the bend",
steps:[
  ["Start at 3 requests per second. Then raise the rate one step at a time until p95 misses the target.",
   "The target is still met at 8 per second (p95 is 0.81 s) and missed at 8.5 (1.85 s). The change is sudden."],
  ["At 9 requests per second, compare the average with p99. Which one would a user complain about?",
   "The average is 1.7 seconds and p99 is 4.8 seconds. The users who wait almost 5 seconds complain, and the average hides them."],
  ["Set two copies. What is the highest rate that meets the target now?",
   "At least 16 per second, the highest rate in this lab. Two copies carry about twice the load."],
  ["Go back to one copy and double the answer length to 400. What happens to the bend, and why?",
   "It moves from about 8 down to about 3 requests per second. Each request stays longer, so its place becomes free later."],
  ["Set the answer length back to 200. At 3 requests per second, calculate the requests in progress with the formula from this lesson, and compare it with the number that the lab counts.",
   "The formula gives 6.9 and the test counts 6. They stay close while the server keeps up."]],
ex:[
  ["Test your own server against a target.",
  `<p>Colab users can run step 8 of the notebook. On your own machine, install the test tool's extra packages:</p>\`\`\`
uv pip install "vllm[bench]"
\`\`\`<p>Then send 4 requests per second. The last line sets two limits in milliseconds: the first token within 1,000, and 50 for each token after it. <code>--ignore-eos</code> makes every answer full length, so that the runs can be compared:</p>\`\`\`
export OPENAI_API_KEY=my-test-key
vllm bench serve --model Qwen/Qwen2.5-1.5B-Instruct \\
  --served-model-name vllm-learn \\
  --dataset-name random --random-input-len 512 --random-output-len 128 \\
  --num-prompts 200 --request-rate 4 --ignore-eos \\
  --percentile-metrics ttft,tpot,e2el --metric-percentiles 50,95,99 \\
  --goodput ttft:1000 tpot:50
\`\`\`<p>Compare "Request throughput" with "Request goodput". Goodput counts only the requests that met both limits. Repeat with rates of 8, 16 and 32, and find the bend.</p>`],
  ["A service gets 12 requests per second and each takes 10 seconds. One copy handles 40 at once within the target. How many copies do you need, if one of them may fail?",
  `<p>12 x 10 = 120 in progress. 120 / 40 = 3 copies must always work. One of them may fail, so run one more: 4 copies.</p>`]],
mistake:"Testing with one user and calling the result the speed of the server. It only shows the best case.",
quiz:[
  {"q":"p95 time to first token is 2 seconds. What does that mean?","o":["The average request starts after 2 seconds","95 of 100 requests start within 2 seconds","95 requests start in every 2 seconds"],"why":"One request in twenty waits longer than that.","a":1},
  {"q":"There are 3 requests per second and each takes 20 seconds. How many are in progress?","o":["7","23","60"],"why":"3 x 20 = 60.","a":2},
  {"q":"Which test behaves most like independent users?","o":["A fixed concurrency","A single long request","A fixed request rate"],"why":"Real users do not wait for others to finish before they send a request.","a":2}],
recap:[
  "Set targets on p95, not on the average.",
  "Requests in progress = rate x time per request.",
  "Run below the bend, and keep a spare."]},

{id:"quality",part:PARTS[0],t:"Test the quality of the answers",min:20,hands:25,
sum:"Find out whether a faster or smaller model is still good enough.",
pre:"Lessons 4 and 7: how to choose a model, and how to test its speed.",
goals:[
  "Build a small test set for your own task",
  "Compare two models in a fair way",
  "Tell a real difference from chance"],
body:`<h2>Fast is not enough</h2><p>A load test tells you how quickly the answers come. It does not tell you whether they are right. A server can meet every speed target and still give bad answers, and none of the metrics will show it.</p><p>Test the answers again whenever one of these changes:</p><ul><li>the model, or its quantisation</li><li>the vLLM version</li><li>the chat template or the fixed instructions</li><li>settings such as <code>temperature</code> and <code>max_tokens</code></li></ul>
<h2>Make a test set</h2><p>A <b>test set</b> is a list of questions with known good answers. Start with 50 to 100 questions from your real task. Include easy ones, hard ones, and some that should be refused. Remove personal data first.</p><p>Public tests are useful for a first choice between models. They do not tell you how a model does <b>your</b> work.</p>
<h2>Three ways to score</h2><div class="scroll"><table><tr><th>Way</th><th>Good for</th><th>Watch out</th></tr><tr><td><b>A program</b> checks the answer</td><td>Numbers, names, labels, JSON</td><td>Decide the rule before you see the answers</td></tr><tr><td><b>People</b> read the answers</td><td>Tone, summaries, difficult cases</td><td>Slow. Hide which model wrote which answer</td></tr><tr><td><b>Another model</b> judges</td><td>Many long answers</td><td>Judges make mistakes. Check a sample by hand</td></tr></table></div><p>Use a program where you can. It is cheap, and it gives the same score every time.</p>
<h2>Compare fairly</h2><p>Change one thing at a time. Use the same questions, the same instructions and the same settings for both models. Set <code>temperature</code> to 0, so that the model always picks its most likely token. Small changes between two runs can still happen, because the rounding depends on which requests share a batch.</p>
<h2>Is the difference real?</h2><p>Every test set is a sample, so a small difference can be luck. Look at the questions where only <b>one</b> of the two models is right:</p><p class="f">could be chance up to = 2 x square root of (only A right + only B right)</p><p>If the difference is smaller than this, the test cannot tell the models apart. This is a rule of thumb, and it works best with 20 or more such questions.</p>
<h2>An example</h2><p>You want to replace an FP16 model with its 4-bit version. On 100 questions, FP16 gets 86 right and the 4-bit version 80. FP16 alone is right on 10 questions, and the 4-bit version alone on 4.</p><p>The difference is 10 - 4 = 6. Chance can explain up to 2 x square root of 14, or about 7.5. So you do not know yet.</p><p>Now ask 1,000 questions and see the same pattern: 100 against 40. The difference is 60, and chance explains only about 24. The loss is real.</p>
<figure><svg viewBox="0 0 400 218" role="img" aria-label="Difference and possible chance, in points out of 100. With 100 questions the difference is 6 and chance can explain 7.5. With 1,000 questions the difference is 6 and chance can explain 2.4." fill="currentColor" font-family="Inter,system-ui,sans-serif"><text x="0" y="16" font-size="14" font-weight="600">100 questions</text><rect x="0" y="28" width="156" height="22" fill="var(--link)"/><text x="166" y="44" font-size="14">difference: 6 points</text><rect x="0" y="54" width="195" height="22" fill="#ff6f59"/><text x="205" y="70" font-size="14">chance: up to 7.5</text><text x="0" y="98" font-size="14" fill="var(--mute)">Chance is bigger: too close to call</text><text x="0" y="134" font-size="14" font-weight="600">1,000 questions</text><rect x="0" y="146" width="156" height="22" fill="var(--link)"/><text x="166" y="162" font-size="14">difference: 6 points</text><rect x="0" y="172" width="62" height="22" fill="#ff6f59"/><text x="72" y="188" font-size="14">chance: up to 2.4</text><text x="0" y="214" font-size="14" fill="var(--mute)">The difference is bigger: it is real</text></svg><figcaption>Both tests show a loss of 6 points out of 100. Only the bigger test proves it.</figcaption></figure>
<h2>Decide before you test</h2><p>Write down what the new version must reach, for example:</p><ul><li>It loses no more than 2 points in the test set.</li><li>It passes every safety question.</li><li>It meets the speed target from lesson 7.</li></ul><p>If it fails one line, it does not go live. Then nobody can move the goal after seeing the result.</p>
<h2>Do it on a real GPU</h2><p>This notebook asks a model and its 4-bit version the same 100 questions, scores them with a program and applies the rule above.</p><p><a class="btn" href="https://colab.research.google.com/github/vfolk30/learn-vllm/blob/main/notebooks/compare-quality.ipynb">Open the notebook in Colab</a></p>`,
ex:[
  ["Write five test questions for a task that you know well. How will a program check each one?",
   "<p>Good questions have one clear answer: a number, a name, a label or a yes or no. For example: \"Which category fits this email: invoice, complaint or order?\" If you cannot write the rule, the question needs a person or a judge model.</p>"],
  ["Model A alone is right on 18 questions and model B alone on 7. Is A better?",
   "<p>The difference is 11. Chance can explain up to 2 x square root of 25 = 10. So A is probably better, but only just. Add questions before you make an expensive decision.</p>"],
  ["The new version scores the same, but it fails two safety questions that the old one passed. Do you release it?",
   "<p>No. The total hides it. Give questions that must never fail their own line, as in the list above.</p>"]],
quiz:[
  {"q":"The load test passes after you change to a 4-bit model. What do you still need to know?","o":["Whether the answers are still good","Whether the first token is fast enough","How many requests per second fit"],"a":0,"why":"A load test measures time, not correctness."},
  {"q":"On the same 50 questions, one model gets 40 right and the other 41. What is the best conclusion?","o":["The higher one is better","The test cannot tell them apart","Both models are equally good"],"a":1,"why":"The difference is a single answer. That can easily be chance, and it does not prove that they are equal."},
  {"q":"When should you decide what counts as a pass?","o":["After you have read the answers","When the two scores are known","Before you run the test"],"a":2,"why":"Otherwise it is easy to choose a rule that fits the result you want."}],
recap:[
  "Test speed and quality separately, and test both after every change.",
  "Use your own questions, and let a program score them where possible.",
  "Look at the questions where the models disagree before you trust a difference."]},
{id:"sizing",part:PARTS[1],t:"Size a model for your GPUs",min:30,
sum:"Work out whether a model fits, how many users it serves and what it costs.",
pre:"Lessons 5 to 7: weight size, tokens in the cache, and requests in progress.",
goals:[
  "Calculate the memory for weights and cache",
  "Decide how many GPUs you need",
  "Compare your own GPUs with a paid API"],
body:`<h2>Two things share the memory</h2><p>GPU memory holds the weights and the KV cache. The weights always take the same space. The cache grows with every user. So you calculate in this order: the weights, what is left for the cache, how many users that serves, and what it costs.</p>
<h2>Step 1: how big are the weights?</h2><p class="f">weights in GB = parameters in billions x bytes per parameter</p><p><b>Parameters</b> is another word for weights. Model pages use both. From lesson 1: FP16 uses 2 bytes, FP8 uses 1 and 4-bit about 0.5. A model with 70 billion parameters needs 140 GB in FP16 and 70 GB in FP8.</p>
<h2>Step 2: how much is left for the cache?</h2><p class="f">cache = GPUs x usable memory per GPU - weights</p><p>vLLM cannot use every GB, because its programs and calculations need some. This course plans with 90% of the memory, minus 5 GB of overhead. An H200 is a large NVIDIA GPU for data centres, with 141 GB. Here that gives 141 x 0.9 - 5 = 121.9 GB. This is a planning margin, not a vLLM setting.</p>
<h2>Step 3: how many users fit?</h2><p>Take the 70B model in FP8 on one H200. The cache gets 121.9 - 70 = 51.9 GB. With the formula from lesson 6, Llama 3.3 70B needs 2 x 80 layers x 8 KV heads x 128 x 2 = 327,680 bytes per token. 51.9 GB / 327,680 bytes is about 158,000 tokens. If each user has a context of 8,192 tokens, 158,000 / 8,192 is 19 users.</p><p>Compare this with the requests in progress from lesson 7. If you expect 40 at peak, one GPU is not enough.</p><p>A model that fits is not yet a model that serves. Leave room for the cache.</p>
<h2>Step 4: what does it cost?</h2><p class="f">cost per million tokens = GPU cost per hour / millions of tokens per hour</p><p>For example, a GPU costs $4 per hour and writes 1,000 tokens per second. That is 3.6 million tokens per hour, so a million tokens cost 4 / 3.6 = $1.11.</p><p>The result depends heavily on how busy the GPUs are. An idle GPU costs the same as a busy one, so low use favours a paid API, where another company runs the model and you pay for each token. Steady high use favours your own hardware. The share of time that a GPU is busy is called <b>utilisation</b>.</p>`,
lab:"model-gpu-fit-calculator",labName:"fit and cost planner",
steps:[
  ["The lab opens with a small model on one GPU. Read the weights and the number of users.",
   "The weights are 14 GB, so 107 GB is left for the cache. That is room for 400 users with 2,048 tokens each."],
  ["Choose Llama 3.3 70B. Does it fit on one GPU in FP16?",
   "No. The weights need 141 GB, because the exact size is 70.6 billion parameters. One H200 gives 141 x 0.9 = 127 GB, or 122 GB after the overhead."],
  ["Change the weights to FP8. How many users fit?",
   "19 users, the same result as in step 3 of the lesson. The weights are now 71 GB, so 51 GB is left for the cache."],
  ["Double the context to 16,384 tokens. What happens to the number of users?",
   "It halves, from 19 to about 10. Each user now needs twice the cache."],
  ["Open the cost tab and move utilisation from 50% to 10%. Which option becomes cheapest?",
   "It changes from owned GPUs to the API. At 10% the API costs $6,450 a month, owned GPUs $6,570 and rented GPUs $10,950. The prices are examples, but the pattern is real: idle GPUs are expensive."],
  ["Do five questions in the math drill.",
   "The drill checks each answer and shows the steps. If one goes wrong, look at the formula in the lesson and try a new question."]],
ex:[
  ["Does a 32-billion-parameter model in FP16 fit on one 80 GB GPU? Plan with 90% of the memory, minus 5 GB.",
  `<p>Weights: 32 x 2 = 64 GB. Usable: 80 x 0.9 - 5 = 67 GB. It fits, but only 3 GB is left for the cache, so it would serve very few users. Use FP8 or a second GPU.</p>`],
  ["A server costs $40 per hour and writes 5,000 tokens per second. What does a million tokens cost if it is always busy? And if it is busy half of the time?",
  `<p>5,000 x 3,600 = 18 million tokens per hour. 40 / 18 = $2.22 if it is always busy. If it is busy half of the time, it writes 9 million tokens for the same $40, so a million cost $4.44.</p>`]],
mistake:"Planning with the number on the box. An H200 has 141 GB, but the model cannot use all of it. Subtract the margin first, or every later step is too optimistic.",
quiz:[
  {"q":"How much memory do the weights of a 13B model need in FP16?","o":["6.5 GB","13 GB","26 GB"],"a":2,"why":"13 x 2 bytes = 26 GB."},
  {"q":"You double the context per user. What happens to the number of users that fit?","o":["It halves","It stays the same","It doubles"],"a":0,"why":"Each user takes twice as many cache tokens."},
  {"q":"Which figure most changes the cost per token of a GPU you already pay for?","o":["How old it is","How busy it is","How much memory it has"],"a":1,"why":"The hourly cost is fixed, so more tokens per hour makes each one cheaper."}],
recap:[
  "Weights first, cache second, users third.",
  "Model sizes and prices change. Check the model card and today's prices.",
  "Utilisation decides whether owning GPUs pays off."]},

{id:"gpu-node",part:PARTS[1],t:"Look inside a GPU server",min:20,
sum:"Learn the parts of an 8-GPU node and how fast data moves between them.",
pre:"Lesson 9: how many GPUs a model needs.",
goals:[
  "Name the parts of an 8-GPU server",
  "Rank its links by speed",
  "Predict which path some traffic takes"],
body:`<h2>Why the wiring matters</h2><p>A big GPU server often holds 8 GPUs. One such server is called a <b>node</b>. When a model is split over GPUs, they must exchange results while they work. The link between them can then limit the speed, just as memory did in lesson 5.</p>
<h2>What is in the box</h2><div class="scroll"><table><tr><th>Part</th><th>Job</th></tr><tr><td>8 GPUs</td><td>Do the model's work. Each has its own fast memory (HBM).</td></tr><tr><td>NVSwitch chips</td><td>Connect every GPU to every other one over NVLink</td></tr><tr><td>2 CPUs and their memory</td><td>Run the API server, the tokeniser and the operating system</td></tr><tr><td>PCIe switches</td><td>Connect GPUs, network cards and disks</td></tr><tr><td>Network cards</td><td>Connect this node to others. A big node has one for each GPU.</td></tr><tr><td>NVMe disks</td><td>Hold the model files, so that a start does not wait for the network</td></tr></table></div>
<h2>The links, fastest first</h2><div class="scroll"><table><tr><th>Link</th><th>Connects</th><th>About, each way</th></tr><tr><td>HBM memory</td><td>A GPU to its own memory</td><td>4,800 GB/s in total</td></tr><tr><td>NVLink</td><td>GPUs inside one node</td><td>450 GB/s per GPU</td></tr><tr><td>PCIe Gen5 x16</td><td>GPU, network card and CPU</td><td>64 GB/s</td></tr><tr><td>InfiniBand 400G</td><td>One node to another</td><td>50 GB/s per card</td></tr></table></div>
<p>Watch the units. Network speeds are quoted in bits, so 400 Gb/s is 50 GB/s. NVLink is often quoted as 900 GB/s, which adds both directions. Like for like, NVLink is about 9 times faster than a 400G card.</p>
<p>The figures are for an H200-class reference design. Vendors differ, so check the datasheet of your server.</p>
<h2>Why it matters: one example</h2><p>Suppose GPUs must exchange 1 GB. NVLink needs about 1 / 450 of a second, or 2 milliseconds. One 400G card needs 1 / 50, or 20 milliseconds. If a token should take 30 milliseconds in total, the second path uses most of that time. Real exchanges are often smaller, but they happen in every layer.</p>
<h2>Not every server has NVLink</h2><p>Many servers hold separate PCIe cards. They cost less and work well when each GPU runs its own copy of a model. For a model split over GPUs, ask the vendor how the GPUs are connected.</p>`,
lab:"h200-node-layout",labName:"map of an 8-GPU node",
steps:[
  ["Click a GPU, an NVSwitch and a network card, and read why each matters.",
   "The GPU does the work and holds the model. The NVSwitch joins the GPUs inside the node. The network card joins this node to others."],
  ["Play \"TP8 all-reduce\", where 8 GPUs add up their results. Then play \"Send to another node\". Which links light up each time?",
   "First the NVLink lines between the GPUs and the NVSwitches. Then a PCIe line and the network line, because the data leaves the node."],
  ["Play \"GPUDirect RDMA\", a fast way to send data from a GPU to another node. Which part is not on the path?",
   "The CPU. The network card reads the GPU memory directly, so there is no copy through CPU memory."],
  ["Open the bandwidth ladder and compare NVLink with InfiniBand.",
   "450 against 50 GB/s in each direction, so NVLink is about 9 times faster."]],
ex:[
  ["See how the GPUs in a real server are connected.",
  `<p>On a Linux machine with NVIDIA GPUs, run:</p>\`\`\`
nvidia-smi topo -m
\`\`\`<p>The table shows the path between each pair. <code>NV</code> and a number means NVLink. <code>PIX</code> and <code>PXB</code> stay on PCIe switches. <code>PHB</code> and <code>NODE</code> pass through one CPU, and <code>SYS</code> crosses between the two CPUs, which is the longest path. A machine with one GPU, such as Colab, shows only <code>X</code>.</p>`],
  ["How long does it take to load 1,400 GB of weights at 10 GB/s?",
  `<p>1,400 / 10 = 140 seconds, a little over two minutes. The slowest link in the chain sets the time, so measure your disk or network storage.</p>`]],
mistake:"Buying a server for a split model without asking how its GPUs are connected. Without NVLink, the GPUs can spend much of their time waiting for each other.",
quiz:[
  {"q":"A network card is rated at 200 Gb/s. How many GB/s is that?","o":["25","200","1,600"],"a":0,"why":"There are 8 bits in a byte: 200 / 8 = 25."},
  {"q":"Which link carries traffic between GPUs in the same node?","o":["InfiniBand","Ethernet","NVLink"],"a":2,"why":"Every GPU reaches every other through the NVSwitch chips."}],
recap:[
  "Traffic inside a node is far faster than traffic between nodes.",
  "Check whether a number is in bits or bytes, and one way or both.",
  "Keep heavy traffic on the fastest link."]},

{id:"parallelism",part:PARTS[1],t:"Split a model across GPUs",min:45,
sum:"Choose between tensor, pipeline, data and expert parallelism.",
pre:"Lesson 10: which links are fast and which are slow.",
goals:[
  "Explain the main ways to split work",
  "Match each one to the right link",
  "Turn a plan into vLLM options"],
body:`<h2>Why use more than one GPU?</h2><p>There are two reasons. The model may be <b>too big</b> for one GPU, so you must split it. Or it fits, but you have <b>too many users</b>, so you need more copies. Each reason has its own solution.</p>
<h2>Five ways to share the work</h2><div class="scroll"><table><tr><th>Method</th><th>What is split</th><th>Use it when</th></tr><tr><td>Tensor (TP)</td><td>Every layer, into slices</td><td>The model is too big for one GPU but fits one node</td></tr><tr><td>Pipeline (PP)</td><td>The layers, into stages</td><td>The model needs more than one node</td></tr><tr><td>Data (DP)</td><td>Nothing: full copies</td><td>You need more throughput</td></tr><tr><td>Expert (EP)</td><td>The experts of a mixture-of-experts (MoE) model, which uses only some of its parts for each token</td><td>The model is a large MoE and the network is fast</td></tr><tr><td>Context (CP)</td><td>One very long prompt, into pieces</td><td>One prompt is too long for the cache of one GPU. This is rare, and the other plans in this course do not use it</td></tr></table></div>
<figure><svg viewBox="-2 0 408 224" role="img" aria-label="A model with four layers on two GPUs in three ways. Tensor: each GPU holds half of every layer and they exchange data in every layer. Pipeline: GPU 1 holds layers 1 and 2, GPU 2 holds layers 3 and 4, with one handover. Data: each GPU holds all four layers and nothing is exchanged." font-size="13" fill="currentColor"><defs><marker id="pa-a" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L8 4L0 8z" fill="currentColor"/></marker></defs><text x="62" y="18" text-anchor="middle" font-size="13" font-weight="600">Tensor (TP)</text><rect x="0" y="28" width="52" height="150" rx="5" fill="none" stroke="currentColor"/><text x="26" y="196" text-anchor="middle" font-size="12">GPU 1</text><rect x="6" y="36" width="40" height="28" rx="5" fill="var(--soft)" stroke="currentColor"/><text x="26" y="55" text-anchor="middle" font-size="13">1a</text><rect x="6" y="71" width="40" height="28" rx="5" fill="var(--soft)" stroke="currentColor"/><text x="26" y="90" text-anchor="middle" font-size="13">2a</text><rect x="6" y="106" width="40" height="28" rx="5" fill="var(--soft)" stroke="currentColor"/><text x="26" y="125" text-anchor="middle" font-size="13">3a</text><rect x="6" y="141" width="40" height="28" rx="5" fill="var(--soft)" stroke="currentColor"/><text x="26" y="160" text-anchor="middle" font-size="13">4a</text><rect x="72" y="28" width="52" height="150" rx="5" fill="none" stroke="currentColor"/><text x="98" y="196" text-anchor="middle" font-size="12">GPU 2</text><rect x="78" y="36" width="40" height="28" rx="5" fill="var(--soft)" stroke="currentColor"/><text x="98" y="55" text-anchor="middle" font-size="13">1b</text><rect x="78" y="71" width="40" height="28" rx="5" fill="var(--soft)" stroke="currentColor"/><text x="98" y="90" text-anchor="middle" font-size="13">2b</text><rect x="78" y="106" width="40" height="28" rx="5" fill="var(--soft)" stroke="currentColor"/><text x="98" y="125" text-anchor="middle" font-size="13">3b</text><rect x="78" y="141" width="40" height="28" rx="5" fill="var(--soft)" stroke="currentColor"/><text x="98" y="160" text-anchor="middle" font-size="13">4b</text><line x1="47" y1="50" x2="77" y2="50" stroke="currentColor" marker-end="url(#pa-a)" marker-start="url(#pa-a)"/><line x1="47" y1="85" x2="77" y2="85" stroke="currentColor" marker-end="url(#pa-a)" marker-start="url(#pa-a)"/><line x1="47" y1="120" x2="77" y2="120" stroke="currentColor" marker-end="url(#pa-a)" marker-start="url(#pa-a)"/><line x1="47" y1="155" x2="77" y2="155" stroke="currentColor" marker-end="url(#pa-a)" marker-start="url(#pa-a)"/><text x="62" y="216" text-anchor="middle" font-size="13">every layer</text><text x="202" y="18" text-anchor="middle" font-size="13" font-weight="600">Pipeline (PP)</text><rect x="140" y="28" width="52" height="150" rx="5" fill="none" stroke="currentColor"/><text x="166" y="196" text-anchor="middle" font-size="12">GPU 1</text><rect x="146" y="36" width="40" height="28" rx="5" fill="var(--soft)" stroke="currentColor"/><text x="166" y="55" text-anchor="middle" font-size="13">1</text><rect x="146" y="71" width="40" height="28" rx="5" fill="var(--soft)" stroke="currentColor"/><text x="166" y="90" text-anchor="middle" font-size="13">2</text><rect x="212" y="28" width="52" height="150" rx="5" fill="none" stroke="currentColor"/><text x="238" y="196" text-anchor="middle" font-size="12">GPU 2</text><rect x="218" y="106" width="40" height="28" rx="5" fill="var(--soft)" stroke="currentColor"/><text x="238" y="125" text-anchor="middle" font-size="13">3</text><rect x="218" y="141" width="40" height="28" rx="5" fill="var(--soft)" stroke="currentColor"/><text x="238" y="160" text-anchor="middle" font-size="13">4</text><path d="M186 85H202V120H216" fill="none" stroke="currentColor" marker-end="url(#pa-a)"/><text x="202" y="216" text-anchor="middle" font-size="13">one handover</text><text x="342" y="18" text-anchor="middle" font-size="13" font-weight="600">Data (DP)</text><rect x="280" y="28" width="52" height="150" rx="5" fill="none" stroke="currentColor"/><text x="306" y="196" text-anchor="middle" font-size="12">GPU 1</text><rect x="286" y="36" width="40" height="28" rx="5" fill="var(--soft)" stroke="currentColor"/><text x="306" y="55" text-anchor="middle" font-size="13">1</text><rect x="286" y="71" width="40" height="28" rx="5" fill="var(--soft)" stroke="currentColor"/><text x="306" y="90" text-anchor="middle" font-size="13">2</text><rect x="286" y="106" width="40" height="28" rx="5" fill="var(--soft)" stroke="currentColor"/><text x="306" y="125" text-anchor="middle" font-size="13">3</text><rect x="286" y="141" width="40" height="28" rx="5" fill="var(--soft)" stroke="currentColor"/><text x="306" y="160" text-anchor="middle" font-size="13">4</text><rect x="352" y="28" width="52" height="150" rx="5" fill="none" stroke="currentColor"/><text x="378" y="196" text-anchor="middle" font-size="12">GPU 2</text><rect x="358" y="36" width="40" height="28" rx="5" fill="var(--soft)" stroke="currentColor"/><text x="378" y="55" text-anchor="middle" font-size="13">1</text><rect x="358" y="71" width="40" height="28" rx="5" fill="var(--soft)" stroke="currentColor"/><text x="378" y="90" text-anchor="middle" font-size="13">2</text><rect x="358" y="106" width="40" height="28" rx="5" fill="var(--soft)" stroke="currentColor"/><text x="378" y="125" text-anchor="middle" font-size="13">3</text><rect x="358" y="141" width="40" height="28" rx="5" fill="var(--soft)" stroke="currentColor"/><text x="378" y="160" text-anchor="middle" font-size="13">4</text><text x="342" y="216" text-anchor="middle" font-size="13">no exchange</text></svg><figcaption>One model with four layers on two GPUs. The arrows show how often the GPUs exchange data. In TP, "1a" and "1b" are the two halves of layer 1. Expert and context parallelism are not shown.</figcaption></figure>
<p>Tensor parallelism makes the GPUs combine results in every layer, so keep it on NVLink inside a node. Pipeline parallelism passes on a small result once per stage, so it tolerates a slower network.</p>
<p class="f">GPUs = TP x PP x copies</p><p>The number after the letters says how many parts there are. TP8 splits every layer over 8 GPUs, and PP2 makes 2 stages. TP8 with PP2 needs 8 x 2 = 16 GPUs for one copy.</p>
<h2>Which one do you need?</h2><ol><li>Does the model fit one GPU with room for the cache? Use one GPU for each copy.</li><li>If not, does it fit 2, 4 or 8 GPUs in one node? Use TP with the smallest number that fits.</li><li>If not, use TP inside each node and PP between nodes.</li><li>Need more users? Add copies of that plan.</li></ol><p>Splitting has a price. TP2 is rarely twice as fast as one GPU, because the GPUs also spend time on the exchange. Two copies give about twice the throughput, but each copy needs memory for all the weights.</p>
<h2>Check the plan with numbers</h2><p>First check that each GPU can hold its part of the weights:</p><p class="f">weights per GPU = weights / (TP x PP)</p><p>The result must be smaller than the usable memory of one GPU. What is left over on all GPUs of the copy is the cache <b>of that copy</b>. Copies do not share their cache.</p><p>For example, the weights are 70 GB and a GPU has 67 GB usable. With TP2, each GPU holds 70 / 2 = 35 GB, so it fits. The cache of one copy is 2 x 67 - 70 = 64 GB.</p><p>Then calculate the number of copies. A load test tells you how much one copy can do within your target. Plan to use only 70% of that, because queues grow quickly near the limit:</p><p class="f">copies = peak load / (load one copy can do x 0.7), rounded up</p><p>For example, the peak is 6 requests per second, and one copy can do 2. That is 6 / (2 x 0.7) = 4.3, so you need 5 copies. Add 1 spare, so that one can fail: 6 copies. With TP2, that is 12 GPUs. The 70% is a starting point, not a rule of vLLM.</p>
<h2>The options in vLLM</h2><p>One model over four GPUs in one node:</p>
\`\`\`
vllm serve <model> --tensor-parallel-size 4
\`\`\`
<p>vLLM then starts one GPU worker for each GPU, so four here. Each one holds its own part of every layer. In every layer they must exchange results, and the fastest one waits for the slowest. One slow GPU therefore slows the whole copy, and if one worker fails, the copy stops.</p>
<p>For two nodes with eight GPUs each, the usual plan is <code>--tensor-parallel-size 8 --pipeline-parallel-size 2</code>. This also needs the nodes to be joined first, which the vLLM guide to parallelism and scaling describes.</p>
<p>Every model has a number of attention heads, which you find in its <code>config.json</code> file. vLLM divides them over the GPUs, so the number must be divisible by the tensor parallel size. That is why 2, 4 and 8 are common and 3 usually fails.</p>`,
lab:"parallelism-on-gpu-nodes",labName:"traffic on two nodes",
steps:[
  ["Choose TP8 and note how busy each link is.",
   "NVLink is heavy inside each node. The network between the nodes is idle."],
  ["Choose TP16. Which link now slows every layer?",
   "InfiniBand. The GPUs combine results after every layer, and half of them are now on the other node."],
  ["Compare it with PP. Why does the same slow link cause less trouble?",
   "PP sends one small result from one stage to the next. TP must exchange data in every layer."],
  ["Choose DP. How much do the copies talk to each other?",
   "Not at all while they serve. Each copy answers its own requests."]],
ex:[
  ["Your model fits on one GPU, but you have four and need more throughput. TP4 or four copies?",
  `<p>Usually four copies. They need no communication, and one can fail without stopping the rest. Choose TP if you need more speed for each user or more cache for long contexts.</p>`],
  ["A model needs 1,400 GB for its weights. Plan it on nodes with 8 x 121.9 GB usable.",
  `<p>One node has 975 GB, which is too little. Two nodes have 1,950 GB. Use TP8 inside each node and PP2 between them. Check: 1,400 / (8 x 2) = 87.5 GB on each GPU, which is less than 121.9. About 550 GB is left for the cache.</p>`],
  ["<b>Halfway project.</b> Plan a service on one page, using lessons 1 to 11.",
  `<p><b>The brief:</b> a help desk needs 2 requests per second at peak. Each request has 3,000 tokens in and 300 out, and takes about 12 seconds. The model has 32 billion parameters in FP8, and needs 262,144 bytes of cache per token. You can buy GPUs with 80 GB. Plan with 90% of the memory, minus 5 GB, and make sure that one GPU can fail. Write down the weights, the requests in progress, the cache, the number of GPUs and one target. Then read on.</p><ol><li><b>Weights:</b> 32 x 1 = 32 GB.</li><li><b>In progress:</b> 2 x 12 = 24.</li><li><b>Cache:</b> each request uses 3,000 + 300 = 3,300 tokens. 24 x 3,300 x 262,144 bytes = about 21 GB.</li><li><b>GPUs:</b> usable memory is 80 x 0.9 - 5 = 67 GB, and 32 + 21 = 53 GB. One GPU has enough memory. Buy two, so that one can fail.</li><li><b>Target:</b> for example, p95 first token under 2 seconds at 2 requests per second. A load test must confirm that one GPU can do it.</li></ol><p>If your numbers match, you are ready for part 3. If the cache was the hard part, look at lesson 6 again.</p>`]],
mistake:"Adding copies because the model does not fit. Every copy needs all the weights. Split the model first, then add copies.",
quiz:[
  {"q":"Why keep tensor parallelism inside one node?","o":["The GPUs exchange data in every layer","The GPUs must share one power supply","The weights are copied to each GPU"],"a":0,"why":"Frequent exchanges need the fastest link."},
  {"q":"How many GPUs does TP8 with PP2 and three copies need?","o":["13","24","48"],"a":2,"why":"8 x 2 x 3 = 48."},
  {"q":"The peak is 9 requests per second. One copy can do 3, and you plan to use 70% of that. How many copies do you need before you add a spare?","o":["3","4","5"],"a":2,"why":"9 / (3 x 0.7) = 4.3. Always round up, so 5."}],
recap:[
  "TP inside a node, PP between nodes, DP for more users.",
  "Use the simplest split that fits.",
  "Measure before you add complexity."]},

{id:"features",part:PARTS[2],t:"Use vLLM in a real app",min:20,hands:25,
sum:"Get JSON answers, call tools, add small adapters and speed up decode.",
pre:"Lesson 3: a running server. Lesson 5: why decode waits for memory. Lesson 8: how to test answers.",
goals:[
  "Get answers that a program can read",
  "Explain who runs a tool, and who only asks for it",
  "Decide when adapters and speculative decoding help"],
body:`<h2>More than chat</h2><p>A person can read any answer. An app needs more: data in a fixed form, a way to look things up, and sometimes a special style for each team. vLLM has a feature for each need:</p><div class="scroll"><table><tr><th>You need</th><th>Feature</th></tr><tr><td>An answer in an exact format</td><td>Structured output</td></tr><tr><td>Live data or an action</td><td>Tool calling</td></tr><tr><td>One model with several specialities</td><td>LoRA adapters</td></tr><tr><td>Faster decode for each user</td><td>Speculative decoding</td></tr></table></div>
<h2>Structured output</h2><p>You can ask for JSON in the prompt, but sometimes the model adds a sentence around it and your program breaks. With <b>structured output</b> you send a <b>schema</b>, which describes the fields. At every step, vLLM blocks the tokens that would break it, so the model can only write text that fits.</p><p>This Python code uses the OpenAI client. In Colab, run it at the end of <a href="https://colab.research.google.com/github/vfolk30/learn-vllm/blob/main/notebooks/first-vllm-server.ipynb">the first notebook</a>, before you stop the server, and write <code>API_KEY</code> without quotes instead of <code>"my-test-key"</code>:</p>
\`\`\`
from openai import OpenAI

client = OpenAI(base_url="http://localhost:8000/v1", api_key="my-test-key")
schema = {
    "type": "object",
    "properties": {"order": {"type": "integer"}, "item": {"type": "string"}, "urgent": {"type": "boolean"}},
    "required": ["order", "item", "urgent"],
    "additionalProperties": False,
}
reply = client.chat.completions.create(
    model="vllm-learn", temperature=0, max_tokens=200,
    messages=[{"role": "user", "content": "Return JSON with order, item and urgent. "
               "Message: Order 4471, two blue mugs, please send them today!"}],
    response_format={"type": "json_schema", "json_schema": {"name": "order", "schema": schema}},
)
print(reply.choices[0].finish_reason, reply.choices[0].message.content)
\`\`\`
<p>Two things can still go wrong:</p><ul><li><b>The answer is cut off.</b> If <code>finish_reason</code> is <code>length</code>, the JSON is incomplete. Always check this before you read it. Describe the fields in the prompt too, so that the model knows what you want.</li><li><b>The values are wrong.</b> The schema controls the form, not the truth. Test the values as in lesson 8.</li></ul>
<h2>Tool calling</h2><p>A model does not know your orders or today's weather. With <b>tool calling</b> you give it a list of functions, and it can ask for one of them. The model <b>never runs anything</b>. It only writes the name and the arguments, and your app decides what to do.</p>
<figure><svg viewBox="0 0 400 290" role="img" aria-label="Tool calling in four messages between your app and vLLM. The app sends a question and a list of tools. vLLM answers: call order_status with order 4471. Your app runs the tool and sends the result, shipped. vLLM writes the final answer." fill="currentColor" font-family="Inter,system-ui,sans-serif"><rect x="1" y="1" width="118" height="32" rx="6" fill="none" stroke="var(--link)" stroke-width="2"/><text x="60" y="22" font-size="14" font-weight="600" text-anchor="middle">Your app</text><path d="M60 33V286" stroke="var(--mute)" stroke-dasharray="3 4"/><rect x="281" y="1" width="118" height="32" rx="6" fill="none" stroke="var(--link)" stroke-width="2"/><text x="340" y="22" font-size="14" font-weight="600" text-anchor="middle">vLLM</text><path d="M340 33V286" stroke="var(--mute)" stroke-dasharray="3 4"/><text x="200" y="62" font-size="14" text-anchor="middle">1. question + list of tools</text><path d="M70 72H330" stroke="currentColor" stroke-width="1.5" fill="none"/><path d="M330 72l-8 -5v10z"/><text x="200" y="108" font-size="14" text-anchor="middle">2. "call order_status(4471)"</text><path d="M330 118H70" stroke="currentColor" stroke-width="1.5" fill="none"/><path d="M70 118l8 -5v10z"/><rect x="1" y="136" width="166" height="32" rx="6" fill="var(--link)"/><text x="84" y="157" font-size="14" fill="var(--bg)" text-anchor="middle">your code runs the tool</text><text x="200" y="198" font-size="14" text-anchor="middle">3. result: "shipped"</text><path d="M70 208H330" stroke="currentColor" stroke-width="1.5" fill="none"/><path d="M330 208l-8 -5v10z"/><text x="200" y="244" font-size="14" text-anchor="middle">4. "Your order is on its way."</text><path d="M330 254H70" stroke="currentColor" stroke-width="1.5" fill="none"/><path d="M70 254l8 -5v10z"/></svg><figcaption>One question needs two requests to vLLM. The tool itself runs in your app, between them.</figcaption></figure>
<p>Every model family writes tool calls in its own way, so vLLM needs a <b>parser</b> that fits: the part that finds the tool call in the text of the model. For the Qwen2.5 model from lesson 3 it is <code>hermes</code>:</p>
\`\`\`
vllm serve Qwen/Qwen2.5-1.5B-Instruct --served-model-name vllm-learn \\
  --enable-auto-tool-choice --tool-call-parser hermes
\`\`\`
<p>Treat the arguments like text from a stranger, because a user can influence them. Check them, allow only the tools that are needed, and ask a person before anything is paid, sent or deleted. Small models often choose the wrong tool, so include tool calls in your test set.</p>
<h2>LoRA adapters</h2><p>Suppose three teams each want their own version of a model. Three full copies would need three times the memory. A <b>LoRA adapter</b> is a small file with changes to a model, made by training it further on examples. It is often only a few percent of the size, and one server can use several on the same weights.</p>
\`\`\`
vllm serve Qwen/Qwen2.5-1.5B-Instruct --served-model-name vllm-learn \\
  --enable-lora --max-lora-rank 16 --lora-modules support=/adapters/support
\`\`\`
<p>A request with <code>"model": "support"</code> uses the adapter, and <code>"model": "vllm-learn"</code> uses the plain model. <code>--max-lora-rank</code> must be at least the rank of the adapter, which is the number <code>r</code> in its <code>adapter_config.json</code> file. An adapter only works with the model that it was trained on. If you only need a different tone or fixed rules, try a better prompt first.</p>
<h2>Speculative decoding</h2><p>In lesson 5, decode for one user was memory-bound: vLLM reads all the weights to write one token. <b>Speculative decoding</b> guesses the next few tokens in a cheap way, and then checks all the guesses with one read of the weights. Right guesses are kept. The first wrong one is replaced by the model's own token, so the model still decides every token.</p><p>In lesson 5, one read took 10 ms. If 2 of 4 guesses are right on average, each read gives 2 + 1 = 3 tokens instead of 1.</p><p>The simplest kind, <b>n-gram</b>, guesses by copying from the text so far. That works well when the answer repeats the prompt, as in editing or summaries:</p>
\`\`\`
vllm serve Qwen/Qwen2.5-1.5B-Instruct --served-model-name vllm-learn \\
  --speculative-config '{"method":"ngram","num_speculative_tokens":4,"prompt_lookup_max":4}'
\`\`\`
<p>It is not free. Wrong guesses waste arithmetic, so on a busy, compute-bound server it can make everything slower. Compare <code>vllm:spec_decode_num_accepted_tokens_total</code> with <code>vllm:spec_decode_num_draft_tokens_total</code>, and run your load test with and without it.</p>
<p class="ver"><b>Depends on your version.</b> The commands were checked with vLLM 0.36.0. Option names and parsers change, so look at the <a href="https://docs.vllm.ai/en/latest/features/tool_calling.html">vLLM documentation</a> for your version and model.</p>`,
ex:[
  ["Run the JSON example, then set <code>max_tokens</code> to 5. What happens?",
   "<p><code>finish_reason</code> changes to <code>length</code>, and the text is only the beginning of the JSON. A program that reads it without checking would fail.</p>"],
  ["Try tool calling. Start the server with the two tool options, then ask for the status of an order.",
   "<p>In the first notebook, start the server again with <code>start_server(MODEL, \"--enable-auto-tool-choice\", \"--tool-call-parser\", \"hermes\")</code>. Then run this, after the first two lines of the JSON example:</p>\`\`\`\nimport json\n\ndef order_status(order):\n    return {\"4471\": \"shipped\"}.get(str(order), \"not found\")\n\ntools = [{\"type\": \"function\", \"function\": {\n    \"name\": \"order_status\", \"description\": \"Look up the status of an order\",\n    \"parameters\": {\"type\": \"object\", \"properties\": {\"order\": {\"type\": \"integer\"}}, \"required\": [\"order\"]}}}]\nmessages = [{\"role\": \"user\", \"content\": \"Where is my order 4471?\"}]\n\nfirst = client.chat.completions.create(model=\"vllm-learn\", messages=messages, tools=tools, temperature=0).choices[0].message\nif first.tool_calls:\n    call = first.tool_calls[0]\n    print(\"The model asks for:\", call.function.name, call.function.arguments)\n    if call.function.name == \"order_status\":\n        result = order_status(json.loads(call.function.arguments)[\"order\"])\n        messages += [first, {\"role\": \"tool\", \"tool_call_id\": call.id, \"content\": result}]\n        print(client.chat.completions.create(model=\"vllm-learn\", messages=messages, tools=tools, temperature=0).choices[0].message.content)\nelse:\n    print(\"No tool was used:\", first.content)\n\`\`\`<p>You should see the request for the tool first, and then an answer that uses \"shipped\". If the model answers without the tool, that is a normal mistake of a small model. Try a clearer question.</p>"],
  ["Your chat service is quiet at night and full during the day. When would speculative decoding help?",
   "<p>At night. With few users, decode is memory-bound and there is arithmetic to spare for guesses. During the day the arithmetic is busy, so wrong guesses take time from other users. Test it at your real load.</p>"]],
mistake:"Testing speculative decoding with one user only. With many users, the GPU has little arithmetic to spare, and the gain can disappear.",
quiz:[
  {"q":"What does a JSON schema guarantee when the answer is complete?","o":["The values are correct","The form is correct","The answer is short"],"a":1,"why":"The model can still put a wrong order number in the right field."},
  {"q":"Who runs the tool in tool calling?","o":["Your app","The model","The GPU worker"],"a":0,"why":"The model only writes the name of the tool and its arguments."},
  {"q":"Four teams each have a LoRA adapter for the same model. What does the server keep in memory?","o":["Four full models","Only the four adapters","One full model and the adapters"],"a":2,"why":"All adapters use the same weights, so the extra memory is small."},
  {"q":"When is speculative decoding most likely to help?","o":["The prompts are very long","Few users, and decode waits for memory","The arithmetic is already busy"],"a":1,"why":"It uses spare arithmetic to get more tokens from each read of the weights."}],
recap:[
  "A schema fixes the form of an answer. Check <code>finish_reason</code>, and test the values.",
  "The model asks for a tool. Your app checks the request and runs it.",
  "Adapters save memory. Speculative decoding can save time on a quiet server."]},
{id:"gateway",part:PARTS[2],t:"Put a gateway in front",min:25,hands:15,
sum:"Give each team a key, limits and a fallback with LiteLLM.",
pre:"Lesson 3: what a request to vLLM looks like. Lesson 6: why too many requests must wait.",
goals:[
  "Explain what a gateway adds to vLLM",
  "Follow a request through keys, limits, routing and logging",
  "Describe what happens when a server fails"],
body:`<h2>Why you need a gateway</h2><p>vLLM checks keys, but it does not give each team a budget, limit how much each one sends or move traffic to another server. A gateway does. It is a small service between the applications and the model servers. This lesson uses LiteLLM, which is open source.</p>
<figure><svg viewBox="-2 0 408 274" role="img" aria-label="Three teams send requests with their own keys to one gateway. The gateway checks the key, applies limits, chooses a server and logs. It sends each request to one of two vLLM servers." font-size="13" fill="currentColor"><defs><marker id="gw-a" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L8 4L0 8z" fill="currentColor"/></marker></defs><rect x="10" y="8" width="116" height="36" rx="5" fill="none" stroke="currentColor"/><text x="68" y="31" text-anchor="middle" font-size="13" font-weight="600">Team A</text><line x1="68" y1="44" x2="68" y2="94" stroke="currentColor" marker-end="url(#gw-a)"/><rect x="144" y="8" width="116" height="36" rx="5" fill="none" stroke="currentColor"/><text x="202" y="31" text-anchor="middle" font-size="13" font-weight="600">Team B</text><line x1="202" y1="44" x2="202" y2="94" stroke="currentColor" marker-end="url(#gw-a)"/><rect x="278" y="8" width="116" height="36" rx="5" fill="none" stroke="currentColor"/><text x="336" y="31" text-anchor="middle" font-size="13" font-weight="600">Team C</text><line x1="336" y1="44" x2="336" y2="94" stroke="currentColor" marker-end="url(#gw-a)"/><text x="211" y="74" text-anchor="start" font-size="12">own key</text><rect x="10" y="94" width="384" height="64" rx="5" fill="var(--soft)" stroke="currentColor"/><text x="202" y="120" text-anchor="middle" font-size="14" font-weight="600">Gateway</text><text x="202" y="142" text-anchor="middle" font-size="13">checks the key, applies limits, chooses, logs</text><rect x="10" y="214" width="180" height="52" rx="5" fill="none" stroke="currentColor"/><text x="100" y="236" text-anchor="middle" font-size="13" font-weight="600">vLLM server 1</text><text x="100" y="255" text-anchor="middle" font-size="12">same model name</text><line x1="100" y1="158" x2="100" y2="214" stroke="currentColor" marker-end="url(#gw-a)"/><rect x="214" y="214" width="180" height="52" rx="5" fill="none" stroke="currentColor"/><text x="304" y="236" text-anchor="middle" font-size="13" font-weight="600">vLLM server 2</text><text x="304" y="255" text-anchor="middle" font-size="12">same model name</text><line x1="304" y1="158" x2="304" y2="214" stroke="currentColor" marker-end="url(#gw-a)"/><text x="202" y="191" text-anchor="middle" font-size="12">a healthy server</text></svg><figcaption>Applications know only the address of the gateway. You can add, replace or stop a server behind it without changing them. A request over the limit is refused here and never reaches a GPU.</figcaption></figure>
<h2>A minimal configuration</h2><p>Save this as <code>config.yaml</code>. Two entries with the same <code>model_name</code> form a group, and the gateway shares traffic between them. <code>hosted_vllm/</code> tells LiteLLM that the server is vLLM, and <code>os.environ/</code> reads the key from the environment, so that it is not in the file.</p>
\`\`\`
model_list:
  - model_name: vllm-learn
    litellm_params:
      model: hosted_vllm/vllm-learn
      api_base: http://server-1:8000/v1
      api_key: os.environ/VLLM_API_KEY
  - model_name: vllm-learn
    litellm_params:
      model: hosted_vllm/vllm-learn
      api_base: http://server-2:8000/v1
      api_key: os.environ/VLLM_API_KEY

router_settings:
  num_retries: 2
\`\`\`
<p>Then install the gateway and start it:</p>
\`\`\`
uv pip install "litellm[proxy]"
litellm --config config.yaml
\`\`\`
<p>The gateway listens on port 4000. Before anyone else uses it, set a <b>master key</b>, the key of the administrator. Per-team keys and budgets also need a database. The LiteLLM documentation covers both.</p>
<h2>Which limits to set</h2><p>Three limits do different jobs:</p><div class="scroll"><table><tr><th>Limit</th><th>Protects against</th></tr><tr><td>Requests per minute</td><td>A program that calls in a loop</td></tr><tr><td>Tokens per minute</td><td>A few very long prompts that fill the cache</td></tr><tr><td>Budget per month</td><td>A surprise bill</td></tr></table></div><p>Set the total of all teams near what your load test showed. When a team reaches its limit, the gateway answers with code 429, and a good client waits and tries again.</p>
<h2>Use retries with care</h2><p>A retry helps when one server fails. When every server is overloaded, retries add still more work. Keep them low, and let clients wait a little longer before each new try.</p>
<h2>What a gateway costs you</h2><p>A gateway is one more step for each request, and one more service to secure and keep running. Every streamed token passes through it, so it can become the bottleneck. If you have only one gateway and it stops, everything stops.</p>
<h2>Run more than one gateway</h2><ul><li><b>Several copies.</b> Run at least two gateways, with a <b>load balancer</b> in front: a program that gives each request to one of them.</li><li><b>Shared counters.</b> Each gateway counts requests by itself, so a team could use its limit twice. Let them share the counts in <b>Redis</b>, a small and fast database.</li><li><b>Shared keys.</b> Keys and budgets are stored in one PostgreSQL database that all gateways use.</li><li><b>Rest for a broken server.</b> After several errors, the gateway stops using a server for a short time. This is called a <b>cooldown</b>. In LiteLLM, <code>allowed_fails</code> sets the number of errors and <code>cooldown_time</code> the seconds.</li></ul><p>Redis and PostgreSQL can fail too, so include them in your alerts.</p>
<h2>Which models may a team use?</h2><p>In LiteLLM, you can put models in an <b>access group</b> and give a key access to that group. This decides which model names the key may ask for. It does not decide which server answers. If two servers share one model name, the gateway may use either of them. So give a model for restricted data its own name, with only approved servers behind it.</p>`,
lab:"litellm-gateway-journey",labName:"one request through the gateway",
steps:[
  ["Step through \"A normal request\". At which stage would a bad key stop?",
   "At stage 1, Auth, with a 401 error. The GPU never sees the request."],
  ["Open \"A backend fails\". What does the user notice, and what must the operator notice? The lab calls each copy of the server a replica.",
   "The user gets one slow answer and no error. The operator must see in the logs that replica 1 failed and replica 2 did the work, because the gateway hides the problem."],
  ["Open \"Limits and keys\". Why is it good that the extra requests never reach vLLM?",
   "They would fill the queue and the cache for everybody. The gateway answers them at once with a 429 error, and the other teams notice nothing."]],
ex:[
  ["See a failure that users never notice.",
  `<p>Use the configuration above, but write <code>http://localhost:8000/v1</code> for the first server and <code>http://localhost:8001/v1</code> for the second. Start only the first server, with the key from lesson 3. The second does not exist. Then start the gateway:</p>\`\`\`
export VLLM_API_KEY=my-test-key
export LITELLM_MASTER_KEY=sk-my-gateway-key
litellm --config config.yaml --port 4000
\`\`\`<p>Send ten requests from another terminal:</p>\`\`\`
for i in $(seq 10); do
  curl -s -o /dev/null -w "%{http_code} " localhost:4000/v1/chat/completions \\
    -H "Authorization: Bearer sk-my-gateway-key" -H "Content-Type: application/json" \\
    -d '{"model": "vllm-learn", "max_tokens": 5, "messages": [{"role": "user", "content": "Hi"}]}'
done
\`\`\`<p>You should see ten times 200, although half of your servers are missing. That is good for users, and it is why you need an alert.</p>`],
  ["Should confidential requests fall back to a public cloud API when your servers are down?",
  `<p>Not automatically. A fallback also moves the data. Allow it only for data that is approved for that provider, and let the rest wait or fail with a clear message.</p>`]],
quiz:[
  {"q":"A team sends far too many requests. Where should they be stopped?","o":["In the vLLM queue","At the gateway","On the GPU"],"a":1,"why":"The gateway answers 429 and the GPU does no work."},
  {"q":"What is the risk of retries that hide failures from users?","o":["The model may forget the conversation","The answers may become less accurate","Nobody may notice the broken server"],"a":2,"why":"Alert on retries and unhealthy servers."}],
recap:[
  "Keys, limits, routing, retries and logs belong in a gateway.",
  "A fallback is also a decision about data.",
  "Monitor the gateway like any other server."]},

{id:"routing",part:PARTS[2],t:"Decide where each request runs",min:20,
sum:"Route by data rules first, then health, then load and cost.",
pre:"Lesson 13: what a gateway does.",
goals:[
  "Put routing rules in a safe order",
  "Design overflow for busy periods",
  "Know when to queue instead"],
body:`<h2>Which server should answer?</h2><p>You may have three places to run a model:</p><ul><li><b>On-prem:</b> your own GPUs, in your own building or data centre.</li><li><b>Rented GPUs</b> from a cloud company. You run vLLM on them.</li><li><b>A paid API</b>, also called a serverless API. Another company runs the model and sees your prompts. With a <b>zero-retention</b> contract, it promises not to store them.</li></ul><p> For each request, ask in this order:</p><ol><li><b>What data is it?</b> The key of the team tells you.</li><li><b>Where may that data go?</b> This removes options and nothing later can add them back.</li><li><b>Which of those are healthy?</b></li><li><b>Which is cheapest or least busy?</b></li></ol>
<p>If cost came first, a busy evening could send confidential data to an outside service.</p>
<h2>Write the rules in a table</h2><p>Write the rules down before you configure anything:</p><div class="scroll"><table><tr><th>Data</th><th>Allowed</th><th>If those are full or down</th></tr><tr><td>Public</td><td>Own, rented, API</td><td>Take the cheapest that is healthy</td></tr><tr><td>Internal</td><td>Own, rented under contract, API only with a zero-retention contract</td><td>Queue, then return an error</td></tr><tr><td>Restricted</td><td>Own only</td><td>Queue, then return an error</td></tr><tr><td>Unknown</td><td>Treat it as restricted</td><td>Queue, then return an error</td></tr></table></div><p>The class must come from the key of the team, or from a list that you control. Never take it from the request itself, because anyone who sends a request could write "public" in it.</p><p>Your legal or security team decides the second column. You decide the third.</p>
<h2>When your servers are full</h2><p>Queues grow quickly as a server nears its limit, so send work elsewhere before it is full. The lab moves traffic at 70% load. That is a starting point. Find your own number with a load test.</p><p>If nothing allowed is available, queue for a limited time and then return a clear error.</p>`,
lab:"llm-gateway-router",labName:"choose the backend",
steps:[
  ["Choose the restricted workload and tick \"On-prem down\". Where does it go?",
   "Nowhere. It waits in a queue and is then rejected with a clear error. Restricted data never leaves your network, even in an outage."],
  ["Untick it. Choose the public chatbot and raise the load above 70%.",
   "The gateway sends the request to the serverless API. A person is waiting, so it needs capacity at once."],
  ["Compare it with the nightly batch at the same load. Why is the choice different?",
   "The batch goes to the rented GPUs. Nobody is waiting for it, so the lower price matters more than speed."],
  ["Stay above 70%. For the internal assistant, tick the zero-retention contract and watch what becomes allowed.",
   "Without the contract it goes to the rented GPUs. With it the API is allowed too, and the gateway chooses the API."]],
ex:[
  ["Write the routing rule for a payroll assistant. Salaries are restricted data.",
  `<p>One good answer: restricted data may only use on-prem servers, as in the table. Try another healthy on-prem server, then queue for a fixed time, such as 30 seconds, then return an error. Never use an outside service.</p>`],
  ["Your servers handle 10 requests per second. You send overflow away at 70% load. At a peak of 13 per second, how much public traffic goes outside?",
  `<p>70% of 10 is 7 per second, so 13 - 7 = 6 per second go outside. That is 21,600 requests per hour. Multiply by the tokens per request and the price before you agree to the plan. It also works only if at least 6 per second are public.</p>`]],
quiz:[
  {"q":"Which check comes first?","o":["The class of the data","The load on each server","The price per token"],"a":0,"why":"Rules about data limit every later choice."},
  {"q":"Restricted data, and every allowed server is down. What now?","o":["Use the public API for this one request","Queue for a time, then return an error","Queue without a limit until one is back"],"a":1,"why":"It is better to fail than to leak."},
  {"q":"A new team has a key, but nobody has recorded the class of its data. How do you treat its requests?","o":["As public, until somebody complains","As restricted, until it is recorded","As the class written in the request"],"a":1,"why":"The strictest rule is the safe choice. A sender could write anything in the request."}],
recap:[
  "Data rules, health, then cost and load.",
  "Overflow before you are full.",
  "Failing clearly is a valid outcome."]},

{id:"cost",part:PARTS[2],t:"Own, rent or use an API?",min:30,
sum:"Compare the monthly cost of three places, and ask a provider the right questions.",
pre:"Lesson 9: cost per token. Lesson 11: number of copies. Lesson 14: where data may go.",
goals:[
  "Calculate the monthly cost of all three choices",
  "Find the point where your own GPUs become cheaper",
  "Check a provider before you send it data"],
body:`<h2>Data first, then money</h2><p>Lesson 14 decides where the data <b>may</b> go. This lesson compares only the places that are left. A cheap place that is not allowed is not a choice.</p>
<div class="scroll"><table><tr><th></th><th>You pay for</th><th>Good when</th><th>Watch out</th></tr><tr><td><b>API</b></td><td>Each token</td><td>Use is low, or goes up and down a lot</td><td>The bill grows with every request</td></tr><tr><td><b>Rent</b></td><td>Each GPU hour</td><td>You need GPUs soon, or only for some time</td><td>An idle GPU costs the same as a busy one</td></tr><tr><td><b>Own</b></td><td>The servers, power, space and people</td><td>Use is high and steady for years</td><td>Buying takes months, and you cannot give them back</td></tr></table></div>
<h2>The example</h2><p>A public chatbot gets 100,000 requests per day. Each has 2,000 tokens in and 400 out. The peak is 3 times the average. All prices here are made up, so use your own.</p>
<div class="scroll"><table><tr><th>What</th><th>Example value</th></tr><tr><td>API, input</td><td>$0.50 per million tokens</td></tr><tr><td>API, output</td><td>$1.50 per million tokens</td></tr><tr><td>Rented GPU</td><td>$3.00 per hour</td></tr><tr><td>Own GPU, all costs included</td><td>$1.80 per hour</td></tr><tr><td>One copy on one GPU, from a load test</td><td>1 request per second</td></tr></table></div>
<h2>Step 1: the API</h2><p>Input and output have different prices, so calculate them separately:</p><p class="f">API cost per month = input tokens x input price + output tokens x output price</p><p>In 30 days there are 3 million requests. That is 6,000 million tokens in and 1,200 million out. 6,000 x $0.50 + 1,200 x $1.50 = $3,000 + $1,800 = <b>$4,800</b>.</p>
<h2>Step 2: the GPUs</h2><p>GPUs must be ready for the peak, not for the average. The peak is 100,000 / 86,400 x 3 = 3.5 requests per second. With the formula from lesson 11, 3.5 / (1 x 0.7) = 5 copies. With 1 spare, that is 6 GPUs.</p><p class="f">GPU cost per month = GPUs x price per hour x 730</p><p>A month has about 730 hours.</p><ul><li><b>Rent:</b> 6 x $3.00 x 730 = <b>$13,140</b></li><li><b>Own:</b> 6 x $1.80 x 730 = <b>$7,884</b></li></ul>
<figure><svg viewBox="0 0 400 118" role="img" aria-label="Cost per month in the example: API 4,800 dollars, own GPUs 7,884 dollars, rented GPUs 13,140 dollars." fill="currentColor" font-family="Inter,system-ui,sans-serif" font-size="14"><text x="0" y="22">API</text><rect x="50" y="6" width="95" height="24" fill="var(--link)"/><text x="153" y="23">$4,800</text><text x="0" y="62">Own</text><rect x="50" y="46" width="156" height="24" fill="var(--link)"/><text x="214" y="63">$7,884</text><text x="0" y="102">Rent</text><rect x="50" y="86" width="260" height="24" fill="var(--link)"/><text x="318" y="103">$13,140</text></svg><figcaption>Cost per month in this example. With other prices or more traffic, the order can change.</figcaption></figure>
<p>Here the API is cheapest. The six GPUs can answer far more than they are asked, because they wait for the peak.</p>
<h2>Step 3: how busy must a GPU be?</h2><p>The <b>break-even point</b> is where two choices cost the same. For one GPU, compare its cost with the price of the same work on the API:</p><p class="f">break-even use = GPU cost per month / API price of all the work it could do in a month</p><ol><li>One request on the API costs 2,000 x $0.50 / 1,000,000 + 400 x $1.50 / 1,000,000 = $0.0016.</li><li>One GPU can answer 1 request per second. In a month, that is 3,600 x 730 = 2.6 million requests. On the API they cost about $4,200.</li><li>Your own GPU costs 1.80 x 730 = $1,314. 1,314 / 4,200 = <b>31%</b>.</li><li>A rented GPU costs 3 x 730 = $2,190. 2,190 / 4,200 = <b>52%</b>.</li></ol><p>In the example, the six GPUs do 3 million of the 15.8 million requests they could do: 19%. That is less than 31%, so the API wins. This agrees with step 2.</p><p>There is no fixed percentage that is right for everybody. It changes with each price and each load test. So keep the formula, not the number.</p>
<h2>What does your own GPU cost per hour?</h2><p class="f">cost per GPU hour = (price of the server + all costs to run it) / (GPUs x hours of use)</p><p>For example, a server with 8 GPUs costs $300,000. Power, space, repairs and people cost $78,400 in 3 years. Three years have 26,280 hours. 378,400 / (8 x 26,280) = $1.80. People are often forgotten here, and can cost more than the power.</p>
<h2>Mix them</h2><p>You do not have to choose only one. A common plan is to own what is always busy, and rent the rest when it is needed.</p><p>Suppose 2 GPUs are enough for most of the day, and all 6 are needed for 10 hours. Own 2: 2 x $1.80 x 730 = $2,628. Rent 4 for 300 hours a month: 4 x $3.00 x 300 = $3,600. Together that is $6,228, less than owning all 6. It works only if the data may go there, and if the rented GPUs start before the busy hours begin.</p><p>Some clouds sell <b>spot</b> GPUs. They are cheaper, but the provider can take them back at any time. Use them for batch jobs that save their progress and can start again, not for a chat with people waiting.</p>
<h2>Check the provider</h2><p>Ask these questions before you rent GPUs or use an API. Get the answers in the contract, not only on a web page.</p><div class="scroll"><table><tr><th>Topic</th><th>Ask</th></tr><tr><td>Place</td><td>In which country are the data stored and processed?</td></tr><tr><td>Storage</td><td>Are prompts and answers stored? For how long, and who can read them?</td></tr><tr><td>Training</td><td>Will our data be used to train a model?</td></tr><tr><td>Rules</td><td>Which security checks by outside auditors can you show? Who else handles our data?</td></tr><tr><td>Access</td><td>Can we connect over a private network? Who holds the encryption keys?</td></tr><tr><td>GPUs</td><td>Which GPU, how much memory, and how are the GPUs linked? Are they really available when we need them?</td></tr><tr><td>Leaving</td><td>How do we get our data out and deleted, and what does it cost?</td></tr></table></div><p>Data that leaves a cloud is called <b>egress</b>, and many clouds charge for each GB. Text is small, so prompts and answers cost little. Model files, images and copies of logs can cost much more. For example, at $0.10 per GB, moving 140 GB of weights costs $14 each time.</p><p>Egress is also a question of safety. Allow your servers to send data only to the addresses they need.</p>`,
lab:"model-gpu-fit-calculator",labName:"cost and placement",
steps:[
  ["Open tab 2, \"Cost and break-even\". Move the tokens per month to 1,000 million, and then to 2,000 million. Which choice is cheapest?",
   "At 1,000 million it is the API, with $2,150 a month. At 2,000 million the API costs $4,300, and owned GPUs cost $2,190. The cost of the GPU did not change, but the API bill doubled."],
  ["Go to 7,000 million tokens. Why does the cost of owned GPUs jump?",
   "One GPU is no longer enough at 50% utilisation, so the tool adds a second one. The cost goes from $2,190 to $4,380. GPUs are bought in whole pieces."],
  ["Open tab 3, \"Placement and router\", and keep \"Internal code assistant\". Which choices are not allowed, and why?",
   "Rented GPUs and the API. The data is restricted, so it must stay on your own servers. The price does not matter here."],
  ["Choose \"Nightly document summaries\". What does the tool suggest?",
   "Use your own GPUs up to their limit, and send the rest to rented GPUs. Nobody waits for this work at night, so cheap capacity is good enough."],
  ["Open tab 4 and read the questions. Which two could you not answer for a project you know?",
   "There is no single right answer. Often it is the peak per second and the price in the contract. Find these two first, because they change the result most."]],
ex:[
  ["A tool gets 10,000 requests per day, with 1,000 tokens in and 200 out. Use the prices from the example. What does the API cost in 30 days?",
  `<p>300,000 requests are 300 million tokens in and 60 million out. 300 x $0.50 + 60 x $1.50 = $150 + $90 = $240 per month. One owned GPU costs $1,314, so use the API if the data may go there.</p>`],
  ["The price of the API falls by half. What happens to the break-even use of your own GPU?",
  `<p>It doubles. The same work on the API now costs about $2,100 a month, and 1,314 / 2,100 = 63%. Your GPU must be busier to be worth it. This is why you should repeat the calculation when a price changes.</p>`],
  ["A colleague says: \"Our GPUs are 25% used, so owning them was a mistake.\" What do you ask?",
  `<p>Ask what the rules for the data are. If the data must stay in your building, the API was never a choice. Then ask for the peak: GPUs that wait for busy hours are not a mistake. Last, ask if batch jobs could use the quiet hours.</p>`]],
mistake:"Comparing the price of a GPU hour with the price of an API, without asking how busy the GPU will be.",
quiz:[
  {"q":"You decide how many GPUs to rent for a chat. Which load do you use?","o":["The load at the peak","The average of the month","The load during the night"],"a":0,"why":"People also ask at the busiest time. If you plan for the average, they wait."},
  {"q":"Which job fits spot GPUs?","o":["A chat with customers","A nightly job that saves its progress","A gateway for all teams"],"a":1,"why":"The provider can take the GPU back. A job that saves its progress can start again."},
  {"q":"The API is cheapest, but the data must stay in your building. What do you choose?","o":["The API with a small discount","Rented GPUs in the same country","Your own GPUs"],"a":2,"why":"The rules for the data come first. The price compares only what is allowed."}],
recap:[
  "First the data rules, then the cost.",
  "An API bill grows with use. A GPU costs the same, busy or idle.",
  "Calculate the break-even with your own prices. Do not copy a percentage."]},

{id:"security",part:PARTS[2],t:"Secure the server",min:15,hands:10,
sum:"Close the doors that an API key leaves open.",
pre:"Lessons 3, 13 and 14: API keys, the gateway and data rules.",
goals:[
  "Explain what a vLLM key protects and what it does not",
  "Publish only the addresses that users need",
  "Check a model before you load it"],
body:`<h2>An API key is not enough</h2><p>With a key set, vLLM checks it for addresses that begin with <code>/v1</code> and a few other prefixes. Other addresses on the same port stay open. This is what vLLM 0.36.0 answered in a test without a key:</p>
<div class="scroll"><table><tr><th>Address</th><th>Result</th><th>Why it matters</th></tr><tr><td><code>/v1/chat/completions</code></td><td>401, refused</td><td>The key works here</td></tr><tr><td><code>/invocations</code></td><td>200, <b>answered</b></td><td>Anyone who reaches it can use your GPU</td></tr><tr><td><code>/metrics</code></td><td>200, open</td><td>Shows your model and traffic</td></tr><tr><td><code>/tokenize</code></td><td>200, open</td><td>Uses CPU without a key</td></tr><tr><td><code>/health</code></td><td>200, open</td><td>Harmless, and Kubernetes needs it</td></tr></table></div>
<h2>Four layers of protection</h2><ol><li><b>Network.</b> Keep vLLM on a private address. Only the gateway and the monitoring system should reach it.</li><li><b>Proxy.</b> A proxy is a program that stands in front of a server and passes requests on. Let it publish a list of allowed addresses, and block the rest.</li><li><b>HTTPS.</b> Encrypt the traffic, or prompts and keys can be read on the way.</li><li><b>Identity.</b> One key per team at the gateway, so that you can limit or cancel one without the others.</li></ol>
<p>nginx is a widely used proxy. This example publishes only <code>/v1/</code> over HTTPS:</p>
\`\`\`
server {
    listen 443 ssl;
    server_name llm.example.com;
    ssl_certificate     /etc/ssl/llm/cert.pem;
    ssl_certificate_key /etc/ssl/llm/key.pem;

    location /v1/ {
        proxy_pass http://127.0.0.1:8000;
        proxy_buffering off;        # send each token at once
        proxy_read_timeout 600s;    # long answers take time
    }
    location / {
        return 404;
    }
}
\`\`\`
<h2>Check a model before you load it</h2><ul><li>Prefer <b>safetensors</b> files. Older pickle files can run code when they are opened.</li><li><code>--trust-remote-code</code> runs Python from the model's page on your server. Use it only after you have read that code.</li><li>Fix the version with <code>--revision</code> and a commit ID, the number of one exact version of the files, so that the files cannot change under you.</li></ul>
<h2>Protect the prompts</h2><ul><li>Prompts often hold personal data. Decide who can read the logs, and delete them after a set time.</li><li>Users of one server share its cache. By measuring speed, one could guess the start of another's prompt. A <code>cache_salt</code>, a secret text that is added to each request of one customer, reduces this. Separate servers are safer.</li><li>If the model reads images from web addresses, limit them with <code>--allowed-media-domains</code>. Otherwise a user can make your server call private addresses.</li></ul>
<p class="ver"><b>Several nodes?</b> The traffic between them is not encrypted or checked. Put them on an isolated network. Never set <code>VLLM_SERVER_DEV_MODE=1</code> on a public service, because it opens powerful control addresses.</p>`,
ex:[
  ["Test the doors of your own server.",
  `<p>With the server from lesson 3 running, send requests <b>without</b> a key:</p>\`\`\`
for path in health metrics version v1/models; do
  curl -s -o /dev/null -w "$path %{http_code}\\n" localhost:8000/$path
done
\`\`\`<p>200 means open and 401 means refused. Only <code>v1/models</code> should be refused. In Colab, put <code>%%bash</code> on the first line of a new cell.</p>`],
  ["A team starts vLLM with <code>--host 0.0.0.0 --api-key ...</code> on a machine with a public address. This makes vLLM answer on every network of the machine. Name three problems.",
  `<p>The other addresses work without a key. The traffic, including the key, is not encrypted. One shared key cannot be limited or cancelled for one user. Move it to a private address behind a proxy with HTTPS, and give out keys at the gateway.</p>`],
  ["A colleague wants a new model that needs <code>--trust-remote-code</code>. What do you ask?",
  `<p>Who publishes it? Does your vLLM version support it without the option? Has somebody read the code? Which commit was read? If the answers are good, fix that commit with <code>--revision</code> and run it without access to other systems.</p>`]],
quiz:[
  {"q":"You set <code>--api-key</code>. Which address still answers without a key?","o":["/v1/models","/v1/chat/completions","/metrics"],"why":"The key covers /v1 and a few other prefixes, not the whole port.","a":2},
  {"q":"What is the safest way to publish vLLM?","o":["A proxy that allows only listed addresses","A long key and a public port number","A port number that nobody has heard of"],"why":"Anything that is not on the list stays closed, including addresses added by later versions.","a":0},
  {"q":"Why fix a model to one commit?","o":["The model answers in fewer tokens","The files cannot change without your decision","The weights need less GPU memory"],"why":"You run exactly what you checked.","a":1}],
recap:[
  "A key protects some addresses, not the port.",
  "Private network, allow list, HTTPS, one key per team.",
  "Treat a model like any software you download."]},

{id:"deploy",part:PARTS[3],t:"Deploy with Docker and Kubernetes",min:30,hands:30,
sum:"Turn a command into a service that starts, recovers and grows by itself.",
pre:"Lessons 3 and 16: starting a server, and keeping it private. No Kubernetes experience is needed.",
goals:[
  "Run vLLM in a container with a fixed version",
  "Read a Kubernetes manifest line by line",
  "Set health checks that do not kill a slow start"],
body:`<h2>Why a container?</h2><p>A <b>container image</b> packs vLLM with the libraries it needs, so that it runs the same way on every machine. Only the GPU driver comes from the machine itself.</p>
\`\`\`
docker run --gpus all --ipc=host \\
  -v ~/.cache/huggingface:/root/.cache/huggingface \\
  -p 127.0.0.1:8000:8000 -e VLLM_API_KEY=my-test-key \\
  vllm/vllm-openai:v0.36.0 \\
  --model Qwen/Qwen2.5-1.5B-Instruct --served-model-name vllm-learn
\`\`\`
<p>The <code>-v</code> line keeps the model on your disk, so the next start does not download it again. Write a version such as <code>v0.36.0</code>, not <code>latest</code>, or one day a restart will bring you a different vLLM. <code>--gpus</code> needs the NVIDIA Container Toolkit on the machine. <code>--ipc=host</code> lets the parts of vLLM share memory with each other.</p>
<h2>Kubernetes in twelve words</h2><p>Many teams run GPU servers with Kubernetes, a system that starts programs on a group of machines and keeps them running.</p>
<div class="scroll"><table><tr><th>Word</th><th>Meaning</th></tr><tr><td>Node</td><td>One machine</td></tr><tr><td>Cluster</td><td>All the machines together</td></tr><tr><td>Pod</td><td>One running copy of a program, such as a vLLM server</td></tr><tr><td>Replica</td><td>One of several identical pods</td></tr><tr><td>Deployment</td><td>The description of which pods should run, and how many</td></tr><tr><td>Manifest</td><td>The file that holds such a description</td></tr><tr><td>Service</td><td>One fixed address in front of the replicas</td></tr><tr><td>Secret</td><td>A place for keys and passwords</td></tr><tr><td>Volume</td><td>Disk space for a pod. A PersistentVolumeClaim (PVC) asks for space that survives a restart.</td></tr><tr><td>Probe</td><td>A regular check of a pod's health</td></tr><tr><td>Namespace</td><td>A separate area for one team or project</td></tr><tr><td>Taint</td><td>A mark that keeps pods off a node unless they accept it</td></tr></table></div>
<figure><svg viewBox="-2 0 408 356" role="img" aria-label="A Service sends requests to two pods, each on its own node with one GPU, a key from a Secret and a model from a Volume. A Deployment keeps the two pods running." font-size="13" fill="currentColor"><defs><marker id="k8-a" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L8 4L0 8z" fill="currentColor"/></marker></defs><rect x="122" y="8" width="160" height="44" rx="5" fill="var(--soft)" stroke="currentColor"/><text x="202" y="27" text-anchor="middle" font-size="13" font-weight="600">Service</text><text x="202" y="44" text-anchor="middle" font-size="12">one fixed address</text><rect x="10" y="104" width="180" height="146" rx="5" fill="none" stroke="currentColor" stroke-dasharray="4 3"/><text x="22" y="124" text-anchor="start" font-size="13" font-weight="600">Node 1</text><rect x="22" y="134" width="156" height="104" rx="5" fill="none" stroke="currentColor"/><text x="100" y="154" text-anchor="middle" font-size="13" font-weight="600">Pod 1: vLLM</text><text x="100" y="176" text-anchor="middle" font-size="13">1 GPU</text><text x="100" y="197" text-anchor="middle" font-size="13">key from a Secret</text><text x="100" y="218" text-anchor="middle" font-size="13">model from a Volume</text><line x1="170" y1="52" x2="120" y2="133" stroke="currentColor" marker-end="url(#k8-a)"/><line x1="170" y1="304" x2="120" y2="239" stroke="currentColor" marker-end="url(#k8-a)"/><rect x="214" y="104" width="180" height="146" rx="5" fill="none" stroke="currentColor" stroke-dasharray="4 3"/><text x="382" y="124" text-anchor="end" font-size="13" font-weight="600">Node 2</text><rect x="226" y="134" width="156" height="104" rx="5" fill="none" stroke="currentColor"/><text x="304" y="154" text-anchor="middle" font-size="13" font-weight="600">Pod 2: vLLM</text><text x="304" y="176" text-anchor="middle" font-size="13">1 GPU</text><text x="304" y="197" text-anchor="middle" font-size="13">key from a Secret</text><text x="304" y="218" text-anchor="middle" font-size="13">model from a Volume</text><line x1="234" y1="52" x2="284" y2="133" stroke="currentColor" marker-end="url(#k8-a)"/><line x1="234" y1="304" x2="284" y2="239" stroke="currentColor" marker-end="url(#k8-a)"/><text x="202" y="86" text-anchor="middle" font-size="12">requests</text><text x="202" y="264" text-anchor="middle" font-size="12">keeps 2 running</text><rect x="122" y="304" width="160" height="44" rx="5" fill="var(--soft)" stroke="currentColor"/><text x="202" y="323" text-anchor="middle" font-size="13" font-weight="600">Deployment</text><text x="202" y="340" text-anchor="middle" font-size="12">replicas: 2</text></svg><figcaption>Users talk to the Service, not to a pod. If a pod stops, the Deployment starts a new one, and the Service sends requests to the pod that still works.</figcaption></figure>
<h2>A complete manifest</h2><p>Save this as <code>vllm.yaml</code>. It expects a Secret named <code>vllm-key</code> and a PVC named <code>models</code>, which the first exercise creates.</p>
\`\`\`
apiVersion: apps/v1
kind: Deployment
metadata:
  name: vllm-learn
spec:
  replicas: 1
  strategy:
    rollingUpdate: {maxSurge: 0, maxUnavailable: 1}
  selector:
    matchLabels: {app: vllm-learn}
  template:
    metadata:
      labels: {app: vllm-learn}
    spec:
      terminationGracePeriodSeconds: 90
      containers:
        - name: vllm
          image: vllm/vllm-openai:v0.36.0
          args:
            - --model=Qwen/Qwen2.5-1.5B-Instruct
            - --served-model-name=vllm-learn
            - --shutdown-timeout=60
          env:
            - name: VLLM_API_KEY
              valueFrom:
                secretKeyRef: {name: vllm-key, key: api-key}
          ports:
            - containerPort: 8000
          resources:
            requests: {cpu: "6"}
            limits: {nvidia.com/gpu: "1"}
          startupProbe:
            httpGet: {path: /health, port: 8000}
            periodSeconds: 10
            failureThreshold: 120
          readinessProbe:
            httpGet: {path: /health, port: 8000}
          livenessProbe:
            httpGet: {path: /health, port: 8000}
            periodSeconds: 10
            failureThreshold: 6
          volumeMounts:
            - {name: models, mountPath: /root/.cache/huggingface}
            - {name: shm, mountPath: /dev/shm}
      volumes:
        - name: models
          persistentVolumeClaim: {claimName: models}
        - name: shm
          emptyDir: {medium: Memory, sizeLimit: 2Gi}
---
apiVersion: v1
kind: Service
metadata:
  name: vllm-learn
spec:
  selector: {app: vllm-learn}
  ports:
    - port: 8000
\`\`\`
<h2>The lines that cause trouble</h2><ul><li><b>startupProbe</b> gives the model time to load: 120 checks x 10 seconds is 20 minutes. Without it, the liveness probe can stop a server that is still loading, again and again.</li><li><b>readinessProbe</b> decides whether a pod receives traffic. <b>livenessProbe</b> decides whether it is restarted.</li><li><b>maxSurge: 0</b> stops the old pod before the new one starts, and <code>maxUnavailable: 1</code> allows one pod to be missing in the meantime. By default Kubernetes starts the new one first, and it stays Pending if no GPU is free. With one replica, this means a short break. For no break, run two replicas or keep a free GPU.</li><li><b>--shutdown-timeout=60</b> lets running answers finish. The grace period must be longer, or Kubernetes stops the pod first.</li><li><b>shm</b> is shared memory, which vLLM needs when it splits a model over GPUs.</li></ul>
<h2>Give vLLM enough CPU</h2><p>The GPU does the calculations, but the CPU must feed it. The parts from lesson 2 are separate programs, and each needs its own CPU core:</p><p class="f">CPU cores = 2 + number of GPUs</p><p>That is one for the frontend, one for the engine core and one for each GPU worker. It is the minimum from the vLLM documentation, so give more if you can.</p><p>Kubernetes and most clouds count <b>vCPUs</b>. Usually, two vCPUs are one real core, so double the number. One GPU needs 2 + 1 = 3 cores, or 6 vCPUs. That is the line <code>cpu: "6"</code> in the file. Four GPUs need 6 cores, or 12 vCPUs.</p><p>With too little CPU, the GPU waits for work. You see slow answers while the GPU is not busy, and more GPUs do not help. If the frontend is the slow part, <code>--api-server-count</code> starts more of them. Each one needs another core.</p>
<h2>Growing with the load</h2><p>An autoscaler can add replicas. CPU use is a poor signal for vLLM. Use <b>waiting requests</b> or time to first token. A tool such as KEDA can read these from Prometheus, which the next lesson explains.</p><p>Growth is slow, because a new pod must find a GPU, get the image and load the model. This can take minutes. So add replicas early, keep one spare, and set a maximum so that a traffic peak cannot empty your budget.</p>`,
ex:[
  ["Run it on a cluster with a GPU.",
  `<p>Create the Secret and the storage, then start the server:</p>\`\`\`
kubectl create secret generic vllm-key --from-literal=api-key=my-test-key
\`\`\`\`\`\`
kubectl apply -f - <<'EOF'
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: models
spec:
  accessModes: [ReadWriteOnce]
  resources:
    requests:
      storage: 20Gi
EOF
\`\`\`\`\`\`
kubectl apply -f vllm.yaml
\`\`\`\`\`\`
kubectl get pods -w
\`\`\`<p>When the pod is ready, <code>kubectl port-forward service/vllm-learn 8000:8000</code> gives you the same address as in lesson 3. The key here is an example. Use a long random one for real work.</p>`],
  ["Loading a model takes 9 minutes. The startup probe checks every 10 seconds and allows 30 failures. What happens, and how many failures should you allow?",
  `<p>30 x 10 = 300 seconds, or 5 minutes. Kubernetes stops the pod before it is ready and starts again, without end. 9 minutes is 540 seconds, so at least 54 checks are needed. Use about 100, to leave room for a slow day.</p>`],
  ["You have 2 GPUs and 2 replicas, with one GPU each. You must update without a break. How?",
  `<p>Use maxSurge 0 and maxUnavailable 1. One replica is replaced while the other serves. For those minutes you have half the capacity, so do it at a quiet time or add a third GPU.</p>`]],
quiz:[
  {"q":"Which probe protects a model that loads slowly?","o":["The liveness probe","The readiness probe","The startup probe"],"why":"The other probes begin only after the startup probe has passed.","a":2},
  {"q":"All GPUs are in use and you update one replica with the default settings. What happens?","o":["The new pod waits for a free GPU","The two pods share one GPU","The old pod moves to the CPU"],"why":"By default the new pod starts before the old one stops, so it needs a GPU of its own.","a":0},
  {"q":"A pod uses 2 GPUs. How many real CPU cores does it need at least?","o":["2","4","8"],"a":1,"why":"One for the frontend, one for the engine core and one for each of the 2 GPU workers."},
  {"q":"Which signal should add a vLLM replica?","o":["GPU memory that is in use","Requests that wait in the queue","CPU use of the vLLM pod"],"why":"A growing queue means that demand is higher than capacity. Memory is full from the start.","a":1}],
recap:[
  "Fix the image version.",
  "Give a slow start its own probe.",
  "Scale on waiting requests, early and with a maximum."]},

{id:"monitoring",part:PARTS[3],t:"Monitor the service and set alerts",min:25,hands:20,
sum:"Collect the metrics, read them together and be told before users complain.",
pre:"Lessons 6, 7 and 17: the metrics, the targets and the deployment.",
goals:[
  "Collect vLLM metrics with Prometheus",
  "Choose alerts that point to a real problem",
  "Find a cause by reading several charts together"],
body:`<h2>How monitoring works</h2><p>You want to know about a problem before your users tell you. vLLM already counts what it does, at <code>/metrics</code>. You need something that collects these numbers, something that draws them, and something that calls you.</p><p><b>Prometheus</b> visits <code>/metrics</code> every few seconds and stores the numbers. <b>Grafana</b> draws them. An <b>alert rule</b> is a question that Prometheus asks again and again. When the answer stays bad, the alert fires, and a tool such as Alertmanager sends the message.</p>
<p>This file tells Prometheus where vLLM is and how often to ask:</p>
\`\`\`
# prometheus.yml
global:
  scrape_interval: 15s
  evaluation_interval: 15s
rule_files: [alerts.yml]
scrape_configs:
  - job_name: vllm
    static_configs:
      - targets: ["localhost:8000"]
\`\`\`
<h2>Six questions for the dashboard</h2>
<div class="scroll"><table><tr><th>Question</th><th>Metric</th></tr><tr><td>Do users wait?</td><td><code>vllm:time_to_first_token_seconds</code>, p95</td></tr><tr><td>Do answers flow?</td><td><code>vllm:inter_token_latency_seconds</code>, p95</td></tr><tr><td>Is there a queue?</td><td><code>vllm:num_requests_waiting</code> and <code>vllm:num_requests_running</code></td></tr><tr><td>Is memory the limit?</td><td><code>vllm:kv_cache_usage_perc</code> (0 to 1) and <code>vllm:num_preemptions_total</code></td></tr><tr><td>How much work is done?</td><td><code>vllm:prompt_tokens_total</code> and <code>vllm:generation_tokens_total</code></td></tr><tr><td>Is the GPU healthy?</td><td>Temperature, errors and compute use, from NVIDIA's DCGM exporter</td></tr></table></div>
<p>Names that end in <code>_total</code> only go up, so ask for their <code>rate</code>. Percentiles come from a <code>_bucket</code> metric:</p>
\`\`\`
histogram_quantile(0.95, sum by (le) (rate(vllm:time_to_first_token_seconds_bucket[5m])))
\`\`\`<p>Read it from the inside: take the last 5 minutes, add up all servers, and give the time that 95 of 100 requests stay below.</p>
<h2>When to alert somebody</h2><p>Alert on what users feel, and use the other metrics to find the cause. High GPU use is not a problem in itself.</p>
\`\`\`
# alerts.yml
groups:
  - name: vllm
    rules:
      - alert: ServerDown
        expr: up{job="vllm"} == 0 or absent(up{job="vllm"})
        for: 1m
      - alert: SlowFirstToken
        expr: histogram_quantile(0.95, sum by (le) (rate(vllm:time_to_first_token_seconds_bucket[5m]))) > 2
        for: 5m
      - alert: QueueGrowing
        expr: sum(vllm:num_requests_waiting) > 20
        for: 5m
      - alert: Preempting
        expr: sum(rate(vllm:num_preemptions_total[5m])) > 0.1
        for: 10m
\`\`\`
<p><code>up</code> is 1 when Prometheus could read the server and 0 when it could not. <code>absent</code> is true when there is no data at all. The numbers 2, 20 and 0.1 are examples. Take yours from the target and the load test in lesson 7. The <code>for</code> line stops a short peak from waking anybody.</p>
<h2>Find the cause</h2>
<div class="scroll"><table><tr><th>Waiting</th><th>Running</th><th>Cache</th><th>Likely cause, and first step</th></tr><tr><td>High</td><td>At its limit</td><td>Has room</td><td>The limit is too low. Raise <code>--max-num-seqs</code> and test again.</td></tr><tr><td>High</td><td>Falling</td><td>Full</td><td>Memory. Shorten the context, lower the limit or add a copy.</td></tr><tr><td>Zero</td><td>Low</td><td>Low</td><td>If users say it is slow, look in front of vLLM.</td></tr><tr><td>No data</td><td>No data</td><td>No data</td><td>The server is down or cannot be reached.</td></tr></table></div>`,
lab:"read-the-dashboard",labName:"six situations, six causes",
steps:[
  ["Open situation A. Would you wake somebody for this?",
   "No. Nothing waits and the first token takes 0.5 seconds. A GPU at 95% is doing its job."],
  ["Compare B and C. Both have a queue. Which chart tells them apart?",
   "Cache in use. In B it is about 45%, and running requests stop at the limit of 32. In C it is 99% and requests are preempted."],
  ["In D, what repeats, and how often?",
   "A short jump in waiting requests, cache use and first-token time, every 15 minutes. Very long prompts arrive in groups."],
  ["Solve E, then name the next place to measure.",
   "vLLM is quick and has spare room, so the delay is outside it. Measure the same request at the gateway and at the client."],
  ["Solve F. Which alert above would have fired?",
   "ServerDown. The server sends no data, so only a rule that looks for a missing server can fire. An alert on a value stays silent."]],
ex:[
  ["Collect metrics from your own server.",
  `<p>Download Prometheus from its website. Save the two files above in one folder, then check them and start it:</p>\`\`\`
promtool check config prometheus.yml
\`\`\`\`\`\`
prometheus --config.file=prometheus.yml --web.listen-address=127.0.0.1:9090
\`\`\`<p>Open <code>localhost:9090</code>, enter <code>vllm:num_requests_running</code> and choose Graph. Run the load test from lesson 7 and watch the line. Then stop vLLM, and see ServerDown on the Alerts page after a minute or two.</p>`],
  ["Which of these should wake a person at night: GPU at 98%, p95 first token above target for 10 minutes, one preemption?",
  `<p>Only the slow first token, because users feel it. A busy GPU is good value. One preemption can wait until the morning.</p>`]],
quiz:[
  {"q":"Waiting grows, running stays at its limit and the cache is at 45%. What do you try first?","o":["Lower the limit on running requests","Shorten the context for every user","Raise the limit on running requests"],"why":"The cache has room, so more requests can run together.","a":2},
  {"q":"Which alert tells you most about what users feel?","o":["p95 first token above the target","GPU compute use above 90%","GPU memory use above 90%"],"why":"vLLM is meant to keep the GPU busy and its memory reserved.","a":0},
  {"q":"All charts stop at 14:05 and show no data. What does it mean?","o":["Every user has gone home","The server cannot be reached","The cache has been cleared"],"why":"No users would show zero. No data means that nobody answered.","a":1}],
recap:[
  "Alert on what users feel.",
  "Read waiting, running and cache together.",
  "No data is an alert too."]},

{id:"operations",part:PARTS[3],t:"Share GPUs between teams",min:25,
sum:"Practise queues, idle GPUs, failures, cost and isolation.",
pre:"Lessons 6 and 17: why vLLM reserves memory, and the Kubernetes words.",
goals:[
  "Explain quotas, borrowing and preemption",
  "Tell reserved GPUs from used GPUs",
  "Choose isolation that matches trust"],
body:`<h2>A full GPU can be idle</h2><p>Kubernetes counts the GPUs that pods ask for, not the work they do. vLLM adds to the confusion: it takes most of the GPU memory at startup, so memory looks full with no users. To find idle GPUs, look at compute use and at running requests, not at memory.</p><p>With the monitoring from lesson 18, this query finds servers that had no running request for a day:</p>
\`\`\`
max_over_time(vllm:num_requests_running[1d]) == 0
\`\`\`
<h2>Share GPUs fairly</h2><p>Give each team a <b>guaranteed quota</b>. Let others <b>borrow</b> what is idle, and let the owner <b>take it back</b>. This works only if borrowed jobs save checkpoints, because they can be stopped. A <b>checkpoint</b> is a saved state from which a job can continue.</p><p>Example: team A is guaranteed 8 GPUs and team B 8. A uses 4, so B may borrow 4 and run on 12. When A returns, B's newest borrowed job stops and A gets its 4 back. This is also called preemption. In lesson 6, vLLM paused one request. Here, Kubernetes stops a whole job. Without that last step, A's guarantee is only a promise.</p>
<h2>How well must teams be separated?</h2><p>Teams in one company may accept shared nodes. Customers who do not know each other need stronger walls, such as whole GPUs, separate clusters, or MIG, which cuts one NVIDIA GPU into parts with their own memory.</p><div class="scroll"><table><tr><th>Who shares</th><th>A sensible wall</th></tr><tr><td>One team</td><td>A namespace</td></tr><tr><td>Teams in one company</td><td>Namespaces, quotas and network rules</td></tr><tr><td>Customers</td><td>Their own GPUs or MIG parts, on their own nodes</td></tr><tr><td>Strict legal rules</td><td>Their own cluster</td></tr></table></div>`,
lab:"gpu-scenario-lab",labName:"eight operating scenarios",
steps:[
  ["In \"Queues and preemption\", run scenario 1, then scenario 2. Compare the work lost.",
   "18 GPU-minutes in scenario 1 and 54 in scenario 2. The job without a checkpoint starts again from zero."],
  ["In \"Idle GPUs\", use memory as the signal and press Step nine times. Do the same with compute. Which one finds the idle pods?",
   "Compute. It flags both notebooks and the test pod. Memory finds only the test pod, because the notebooks still hold memory. The two idle services are left alone in both cases, because services are exempt."],
  ["In \"Inference memory\", choose the RTX 4090 and set two replicas at 0.85, so that each one asks for 85% of the GPU memory. What happens? Then try the 70B models with one replica on each GPU. Which ones can run them?",
   "The second replica fails to start: together they need 41.6 GiB on a 24 GiB card. (A GiB is a slightly larger GB: 1 GiB is 1.07 GB.) The 4-bit 70B model runs on the H100 and the H200. In FP8 it needs the H200. It also starts on the H100, but with room for only one full-length request."],
  ["In \"Tenant isolation\", find a combination that suits untrusted tenants.",
   "A dedicated cluster for each tenant, with MIG or whole GPUs. A virtual cluster (one that runs inside a bigger cluster) with its own nodes comes close but needs extra controls. The lab is strict: it also counts objects that a whole cluster shares."]],
ex:[
  ["A GPU shows 90% memory used and 0% compute for an hour, with vLLM on it. Is it safe to reclaim?",
  `<p>Not on that evidence alone. The memory is a reservation and the service may simply have no users now. Check its request history and ask the owner. Scaling it down may be right, but switching off a live service is not.</p>`]],
quiz:[
  {"q":"Which signal shows best that a vLLM server is idle?","o":["Most of the GPU memory is in use","The pod was started weeks ago","No running requests for a long time"],"a":2,"why":"Memory stays reserved even with no users."},
  {"q":"What makes borrowed GPUs safe to take back?","o":["Regular checkpoints","A higher priority","More GPU memory"],"a":0,"why":"The job can continue from its last checkpoint."}],
recap:[
  "Measure use, not only allocation.",
  "Borrowing needs a way to take back.",
  "Choose isolation by how much you trust the tenants."]},

{id:"upgrade",part:PARTS[3],t:"Upgrade drivers without downtime",min:20,
sum:"Roll out a new GPU driver with a canary, waves and a rollback.",
pre:"Lesson 17: nodes, pods and replicas.",
goals:[
  "Explain how driver and CUDA versions relate",
  "Plan a rollout in waves",
  "Stop and roll back safely"],
body:`<h2>The driver and CUDA must match</h2><p>vLLM reaches the GPU through two layers of NVIDIA software. The <b>driver</b> controls the card. <b>CUDA</b> runs the calculations.</p><p>The <b>driver</b> is installed on the machine. The <b>CUDA runtime</b> is inside the container image. As a simple rule, the driver must be new enough for the runtime in the image. NVIDIA also offers compatibility options, so check its release notes before you decide.</p>
<p>To see both on a machine with Docker, run these two commands. The first shows the driver of the machine. The second shows the CUDA version inside the image.</p>
\`\`\`
nvidia-smi --query-gpu=name,driver_version --format=csv
\`\`\`
\`\`\`
docker run --rm --entrypoint python3 vllm/vllm-openai:v0.36.0 -c "import torch; print(torch.version.cuda)"
\`\`\`
<h2>Upgrade a few machines at a time</h2><ol><li><b>Check</b> every image against the new driver.</li><li><b>Canary:</b> upgrade one or two nodes first, as a test. Include every type of hardware and every version of the kernel, the core of the operating system.</li><li><b>Drain</b> each node: move its work to other nodes first.</li><li><b>Validate</b> with a real model before it takes traffic.</li><li><b>Wait</b>, look at errors and latency, then start the next wave.</li><li><b>Stop</b> at the first failure and roll back.</li></ol>
<p>In Kubernetes, a PodDisruptionBudget (PDB) says how many replicas must stay up. If it asks for all of them, no node can ever be drained. Run at least one more replica than the minimum.</p>
<h2>Decide when to stop</h2><p>Write down when you will stop, while nobody is under pressure. For example:</p><ul><li>A node fails its test with a real model.</li><li>p95 first token is 20% worse than before the change.</li><li>Any new GPU error appears in the logs.</li></ul><p>Also write the rollback as commands, and try it once on a canary node. A rollback that nobody has tried is only a hope.</p>
<h2>Upgrade vLLM in the same way</h2><p>A new vLLM version can change defaults, metric names and speed. Read the release notes, start one replica with the new image, repeat the load test from lesson 7, and run the test set from lesson 8. Then continue in waves.</p>`,
lab:"gpu-upgrade-simulator",labName:"upgrade a 16-node cluster",
steps:[
  ["Run scenario 1 and approve each gate.",
   "All 16 nodes move to the new driver in three waves, and all 6 inference replicas serve again at the end. You approve twice: after the canary and after wave 2."],
  ["Run scenario 3. Why did the canary miss the problem?",
   "Both canary nodes have kernel group A. The driver fails on group B, which comes only in wave 3. A canary must include every type of node."],
  ["Run scenario 4. Fix the budget and resume.",
   "The budget asks for 6 of 6 replicas, so the drain times out. The fix lowers it to 4 of 6. One node can then be emptied while the others serve."],
  ["Run scenario 5, but read the pre-flight table first. What does it warn you about?",
   "The vLLM image is built with CUDA 12.8, but driver 560 supports only 12.6. The table shows it before any node is touched."]],
ex:[
  ["You run 4 replicas and need at least 3. How many can be drained at once?",
  `<p>One. With a budget of 4 out of 4 you could drain none.</p>`],
  ["You have 16 nodes. Draining and upgrading takes 40 minutes per node, and you may take 2 out at a time. How long is the work, without the waiting between waves?",
  `<p>16 / 2 = 8 rounds, and 8 x 40 = 320 minutes, or about 5 hours and 20 minutes. Add the canary wait and the checks, and plan it over at least two days.</p>`]],
quiz:[
  {"q":"The canary passes, but half of the fleet fails. What is the likely cause?","o":["The canary ran for too many days","The canary missed one type of node","The fleet had too many replicas"],"a":1,"why":"A canary only proves the kinds of node it includes."},
  {"q":"An image needs a newer CUDA version than the driver supports. When should you find out?","o":["When the canary node fails","After the last wave","Before you touch any node"],"a":2,"why":"A check against every image is cheap and early."}],
recap:[
  "Check, canary, drain, validate, wait, continue.",
  "Cover every type of node in the canary.",
  "Keep a spare replica and a tested rollback."]},

{id:"troubleshooting",part:PARTS[3],t:"Fix eight broken systems",min:40,hands:10,
sum:"Diagnose realistic incidents from commands and logs.",
pre:"Lessons 6 and 17 to 20. This lab combines them.",
goals:[
  "Follow a fixed routine under pressure",
  "Match an error message to its cause",
  "Fix the cause and not only the symptom"],
body:`<h2>A routine that works</h2><ol><li>Read the report. What changed, and when?</li><li>List the pods and their state: <code>kubectl get pods</code>.</li><li>Describe the failing pod and read its Events: <code>kubectl describe pod POD</code>.</li><li>Read the logs: <code>kubectl logs POD</code>.</li><li>Compare a healthy case with the broken one.</li><li>Change one thing, then verify.</li></ol>
<h2>New words in this lab</h2><div class="scroll"><table><tr><th>Word</th><th>Meaning</th></tr><tr><td>Toleration</td><td>A line in a manifest that accepts a node's taint</td></tr><tr><td>Registry</td><td>The server that stores container images</td></tr><tr><td>Air-gapped</td><td>Without a connection to the internet. Images must come from an internal registry.</td></tr><tr><td>NFS export</td><td>A shared folder on a storage server, with a list of the networks that may use it</td></tr><tr><td>Subnet</td><td>A range of network addresses, such as 203.0.113.0/24</td></tr><tr><td>Service account</td><td>The identity that a program uses inside the cluster</td></tr><tr><td>RBAC, Role, RoleBinding</td><td>The rules for who may do what. A role lists the rights, and a binding gives them to somebody.</td></tr><tr><td>ConfigMap</td><td>A settings file that is stored in the cluster</td></tr></table></div>
<h2>Where to look first</h2><div class="scroll"><table><tr><th>What you see</th><th>Look at</th></tr><tr><td>Pending</td><td>Events: free GPUs, taints, quota</td></tr><tr><td>ImagePullBackOff</td><td>Image name, registry, network</td></tr><tr><td>ContainerCreating for minutes</td><td>Volume mounts</td></tr><tr><td>CrashLoopBackOff</td><td>Logs: driver, memory, arguments</td></tr><tr><td>Running but slow</td><td>Queue, cache, then the gateway</td></tr></table></div>
<h2>One case, step by step</h2><p>"The chat is down since 10:00."</p><ol><li><code>kubectl get pods</code> shows CrashLoopBackOff, with 6 restarts.</li><li><code>kubectl logs POD --previous</code> shows the output from <b>before</b> the last restart. It ends with an out-of-memory error from the GPU.</li><li>What changed at 10:00? <code>kubectl rollout history deployment/vllm-learn</code> shows a new revision with a longer context.</li><li>First help the users: <code>kubectl rollout undo deployment/vllm-learn</code>.</li><li>Then fix the cause: calculate the cache for the longer context, as in lesson 9, and test it before the next rollout.</li></ol><p>Notice the order. Restore the service first, and look for the full explanation after that.</p>`,
lab:"broken-gpu-lab",labName:"eight incidents",
steps:[
  ["Start with \"vLLM will not start\". Run every command before you answer.",
   "The memory share is 0.06, a typing mistake. That is about 1.4 GiB for weights of 4 GiB. Set it back, for example to 0.85, as used in this lab."],
  ["Solve \"Crash loop on one node only\" using what you learned in the last lesson.",
   "The image needs CUDA 12.6, and this node still has driver 535, which supports up to 12.2. Finish the driver upgrade on this node, and keep the new image off it until then."],
  ["Finish with \"The new server gets no work\".",
   "The name of the new server has a typing mistake: vllm-lern, not vllm-learn. So the gateway does not put the two servers in one group. Correct the name, restart the gateway, and check that both servers have work."],
  ["Solve the rest. Before you read the explanation, say the cause aloud in one sentence.",
   "Team B: another team holds all the GPUs, and nothing can take them back. Pods Pending: the toleration is missing. ContainerCreating: the storage server does not allow the new network. ImagePullBackOff: the image is on a public registry that the cluster cannot reach. Forbidden: the role that may create jobs is missing."]],
ex:[
  ["Break your own server on purpose.",
  `<p>Stop the server from lesson 3 and start it with far too little memory:</p>\`\`\`
vllm serve Qwen/Qwen2.5-1.5B-Instruct --gpu-memory-utilization 0.05
\`\`\`<p>On most GPUs it fails, because nothing is left for the cache. Read the error, explain it, then remove the option.</p>`]],
quiz:[
  {"q":"A pod is Pending. What do you read first?","o":["Its Events","Its logs","The gateway logs"],"a":0,"why":"Kubernetes writes there why it cannot place the pod."},
  {"q":"GPUs are 45% busy and nothing waits in vLLM, but users see slow answers. What is likely?","o":["The GPUs are too small for the model","Something in front of vLLM is slow","The KV cache is full"],"a":1,"why":"The engine has spare capacity, so look at the gateway or network."}],
recap:[
  "Events for Pending, logs for crashes, metrics for slowness.",
  "Compare healthy with broken.",
  "Change one thing at a time."]},

{id:"dynamo",part:PARTS[4],t:"Separate prefill from decode",min:15,
sum:"See how NVIDIA Dynamo coordinates many engines, and when it is worth it.",
pre:"Lessons 2, 5 and 13: prefill, decode and routing.",
goals:[
  "Explain why prefill and decode disturb each other",
  "Follow the cache from one GPU to another",
  "Decide whether you need this"],
body:`<h2>Long prompts slow everybody down</h2><p>Prefill is compute-bound and decode is memory-bound. On a shared GPU, a long prompt can slow the words of everyone else. Chunked prefill softens this. At large scale you can go further and run the two phases on different GPUs. This is called <b>disaggregated serving</b>.</p>
<h2>What Dynamo adds</h2><p>Dynamo is an open-source layer above engines such as vLLM. It does not replace them.</p><ul><li>A <b>router</b> prefers the worker that already holds the matching cache, weighed against its load. In the lab, the cost of a worker is the tokens it must still compute plus the load that already waits there. The lowest cost wins.</li><li><b>NIXL</b> moves the KV cache from a prefill GPU to a decode GPU.</li><li>A <b>planner</b> scales the two groups separately.</li></ul>
<h2>When to use it</h2><p>Consider it with many GPUs, long prompts and strict latency targets. With one GPU there is nothing to separate. With a few, ordinary copies behind a gateway are simpler and often enough.</p>`,
lab:"dynamo-prompt-journey",labName:"one prompt through Dynamo",
steps:[
  ["Follow question 1 to the transfer over NIXL. What exactly moves?",
   "The KV cache of the 16 prompt tokens. It goes from prefill worker 1 straight to decode worker 1, from GPU to GPU."],
  ["Go to question 2. Why does the router choose prefill worker 1 although it is busier?",
   "It already holds 16 of the 37 tokens. So it must compute only 21, and its load is 8: the cost is 21 + 8 = 29. Worker 2 must compute all 37 and has a load of 5: 37 + 5 = 42."],
  ["Compare the tokens computed in prefill for the two questions.",
   "16 for the first question and 21 for the second. Without the cache, the second would need all 37."]],
ex:[
  ["A follow-up prompt has 37 tokens and 16 match a cached block. How many are computed?",
  `<p>37 - 16 = 21. Only full blocks can be reused, so larger blocks may give fewer matches on short prompts.</p>`]],
quiz:[
  {"q":"What does Dynamo do with vLLM?","o":["It replaces vLLM with a faster engine","It trains the models that vLLM serves","It coordinates several vLLM engines"],"a":2,"why":"It is a layer above the engines."},
  {"q":"What is the price of separating the phases?","o":["The cache must move between GPUs","The answers become less accurate","Each prompt is read twice"],"a":0,"why":"The cache has to travel from the prefill GPU to the decode GPU."}],
recap:[
  "Separate phases stop long prompts from slowing other users.",
  "Cache-aware routing avoids repeated prefill.",
  "Use it for scale, not by default."]},

{id:"project",part:PARTS[4],t:"Final project: design a service",min:60,
sum:"Bring everything together in one written plan.",
pre:"Lessons 1 to 18. Lesson 22 is optional.",
goals:[
  "Size, split and place a real workload",
  "State your assumptions",
  "Plan for failure"],
body:`<h2>The brief</h2><p>A company wants an internal assistant.</p><ul><li>80,000 requests per day, 2,000 tokens in and 400 out</li><li>Peak traffic is 3 times the average</li><li>Internal data: company servers only</li><li>A 70B model in FP8, 70 GB of weights, 327,680 bytes of cache per token</li><li>Servers with 8 H200 GPUs, 121.9 GB usable each</li></ul>
<h2>Write a one-page plan</h2><ol><li>Average and peak tokens per second</li><li>Requests in progress at peak</li><li>Cache they need, and whether one GPU is enough</li><li>How you split or copy the model</li><li>Keys, limits and what happens when a server is down</li><li>Four metrics to alert on</li><li>How you keep it private and how you deploy it</li><li>A target for speed and one for quality, and how you will test both before launch</li></ol><p>Assume that a request takes 16 seconds. Try it on paper before you open the answer.</p>`,
ex:[
  ["Show one worked answer",
  `<ol><li><b>Load.</b> 80,000 x 2,400 = 192 million tokens per day. Divided by 86,400, that is 2,222 per second on average and 6,667 at peak. Most are input tokens.</li><li><b>In progress.</b> 80,000 / 86,400 x 3 = 2.8 requests per second at peak. Times 16 seconds, that is 44.4, so plan for 45 at once. Always round needs up.</li><li><b>Cache.</b> 45 x 2,400 x 327,680 bytes = about 35 GB. One GPU has 121.9 - 70 = 51.9 GB, so the cache fits.</li><li><b>Layout.</b> Memory allows one GPU, but speed may not. Start with several one-GPU copies, or copies of TP2 if each user needs more speed. Let a load test choose the number. Suppose one copy can do 1 request per second within your target. Then 2.8 / (1 x 0.7) = 4 copies, plus 1 spare: 5.</li><li><b>Keys and failure.</b> One key per team, with limits. If a server fails, use another copy on company servers, then queue, then return an error. No outside API.</li><li><b>Alerts.</b> Waiting requests, cache usage, preemptions and time to first token.</li><li><b>Security and deployment.</b> vLLM on a private network, only <code>/v1/</code> published over HTTPS, a fixed image version, a startup probe that is longer than the slowest load.</li><li><b>Target and test.</b> For example, p95 first token under 2 seconds at 3 requests per second. Use realistic prompts at 1, 2 and 3 times the average load. Stop one copy during the test. For quality, use 100 real questions with known answers, and write down the pass rule first.</li></ol><p>Your plan can differ. What matters is that each number has a source and each assumption is written down.</p>`],
  ["Score your own plan",
  `<p>Give each line 0, 1 or 2 points: 0 if it is missing, 1 if it is there without numbers or reasons, and 2 if another person could act on it.</p><div class="scroll"><table><tr><th>Part</th><th>2 points if</th></tr><tr><td>Load</td><td>Average and peak are calculated, not guessed</td></tr><tr><td>In progress</td><td>The formula is used, and the 16 seconds is marked as an assumption</td></tr><tr><td>Memory</td><td>Weights and cache are compared with usable memory</td></tr><tr><td>Layout</td><td>Memory and speed are treated separately, and there is a spare</td></tr><tr><td>Keys and failure</td><td>It says what happens when a server is down, and no data leaves</td></tr><tr><td>Alerts</td><td>At least one alert is on what users feel</td></tr><tr><td>Security and deployment</td><td>Private address, HTTPS, fixed version, health checks</td></tr><tr><td>Target and test</td><td>The speed target has a percentile, a limit and a load, and there is a test set for quality</td></tr></table></div><p>12 or more out of 16 is a plan you can discuss with a team. Below that, go back to the lessons for the lines with 0.</p>`]],
quiz:[
  {"q":"The cache fits on one GPU. Is one GPU enough?","o":["Yes, because all the data fits in memory","Not certain: speed must be tested too","No, a 70B model always needs two GPUs"],"a":1,"why":"Memory and speed are separate limits, and you also need a spare."},
  {"q":"Which assumption should you test first?","o":["The exact number of employees in the company","The price of the servers after three years","The throughput of one copy with real prompts"],"a":2,"why":"It decides how many copies you need."}],
recap:[
  "Give every number a source.",
  "Check memory and speed separately.",
  "Test failure before your users do."]}
];
/* Lessons that belong to a topic but not to the numbered course. */
const EXTRA=[
{id:"tune-engine",part:"Extra lesson",t:"Read the startup log and choose the settings",min:25,
sum:"See what vLLM worked out about your GPU, then change the one setting that fixes your problem.",
pre:"Lesson 6: the KV cache and the scheduler. Lesson 7: how to test a server under load.",
goals:[
  "Find the weights, the cache and the start time in the log",
  "Check the log against your own calculation",
  "Choose which of five settings to change, and in which direction"],
body:`<h2>What the log tells you</h2><p>When vLLM starts, it writes messages in the terminal: the <b>startup log</b>. Most lines do not matter to you. These four do. The example is a calculated one, for Mistral 7B in FP16 on a GPU with 24 GiB of memory:</p>
\`\`\`
Model loading took 13.5 GiB memory and 41.236502 seconds
Available KV cache memory: 8.0 GiB
GPU KV cache size: 65,536 tokens, Maximum concurrency for 8,192 tokens per request: 8.00x
init engine (profile, create kv cache, warmup model) took 38.10 s
\`\`\`
<p>The log counts in <b>GiB</b>. One GiB is 1,073,741,824 bytes, a little more than a GB (1,000,000,000 bytes).</p>
<div class="scroll"><table><tr><th>In the log</th><th>What it means</th><th>Check it yourself</th></tr><tr><td>Model loading took</td><td>Memory for the weights</td><td>7.25 billion weights x 2 bytes = 14.5 GB, which is 13.5 GiB</td></tr><tr><td>Available KV cache memory</td><td>What is left for the cache</td><td>24 - 13.5 = 10.5 GiB. Here, 2.5 GiB of that is needed for other work, so 8 GiB is left</td></tr><tr><td>GPU KV cache size</td><td>How many tokens fit in the cache</td><td>8 GiB / 131,072 bytes per token (lesson 6) = 65,536 tokens</td></tr><tr><td>Maximum concurrency</td><td>How many requests of the longest length fit</td><td>65,536 / 8,192 = 8</td></tr><tr><td>init engine took</td><td>The part of a start after the weights are loaded</td><td>Add the loading time to see what a restart costs you</td></tr></table></div>
<p>If your own result is very different, one of your assumptions is wrong. Find out which one before you buy a GPU.</p>
<h2>8.00x does not mean 8 users</h2><p>It means 8 requests that each use the full 8,192 tokens. Most requests are shorter. If yours use 2,000 tokens, 65,536 / 2,000 = 32.8, so 32 fit at the same time.</p>
<h2>Five settings that matter</h2><div class="scroll"><table><tr><th>Setting</th><th>What it sets</th><th>If you leave it out</th></tr><tr><td><code>--max-model-len</code></td><td>The longest request: prompt and answer together</td><td>The longest length the model was made for</td></tr><tr><td><code>--max-num-seqs</code></td><td>The most requests that run at the same time</td><td>256 on most smaller GPUs, 1,024 on an H100</td></tr><tr><td><code>--max-num-batched-tokens</code></td><td>The token budget of one step</td><td>2,048 on most smaller GPUs, 8,192 on an H100</td></tr><tr><td><code>--gpu-memory-utilization</code></td><td>The share of GPU memory that vLLM may use</td><td>On NVIDIA GPUs, vLLM measures what is free and uses it</td></tr><tr><td><code>--tensor-parallel-size</code></td><td>The number of GPUs that share one model</td><td>1</td></tr></table></div>
<p>A shorter <code>--max-model-len</code> does <b>not</b> make the cache bigger. The cache still holds 65,536 tokens. Only the longest request that you allow gets shorter.</p>
<p>Leave <code>--gpu-memory-utilization</code> out, unless another program needs memory on the same GPU. A lower value takes memory away from the cache.</p>
<h2>Which one should I change?</h2><p>Start from what you see, not from the setting:</p><div class="scroll"><table><tr><th>What you see</th><th>Why</th><th>Try first</th></tr><tr><td>The server stops with "No available memory for the cache blocks"</td><td>The weights take all the memory</td><td>FP8 or 4-bit weights, a bigger GPU, or two GPUs</td></tr><tr><td>The server stops with "To serve at least one request with the model's max seq len..."</td><td>One request of the longest length is bigger than the cache</td><td>A lower <code>--max-model-len</code>. With <code>auto</code>, vLLM chooses the longest length that fits</td></tr><tr><td>Preemptions keep rising</td><td>Too many requests run for this cache</td><td>A lower <code>--max-num-seqs</code>, so that new requests wait in the queue. To serve more users, make room: smaller weights or another copy</td></tr><tr><td>Requests wait, but the cache is half empty</td><td>The limit on running requests is too low</td><td>A higher <code>--max-num-seqs</code></td></tr><tr><td>Answers stutter when a long prompt arrives</td><td>The prompt takes most of each step</td><td>A lower <code>--max-num-batched-tokens</code></td></tr></table></div>
<h2>Change one thing at a time</h2><ol><li>Write down the settings and the result of your load test.</li><li>Change <b>one</b> setting.</li><li>Run the same load test again.</li><li>Keep the change only if you are closer to your target.</li></ol><p>If you change three settings at once, you will not know which one helped.</p>
<p class="ver"><b>Depends on your version.</b> The messages and the values were checked in the source code of vLLM 0.36.0. Other versions can use other words, and the order of the lines can differ.</p>`,
mistake:"Setting <code>--gpu-memory-utilization</code> to 0.9 because an older guide says so. On an NVIDIA GPU, the current version then gives you a smaller cache than with no setting at all.",
lab:"tune-the-engine",labName:"repair four servers",
steps:[
  ["Choose problem 1. The server does not start. Which setting do you change?","Lower the longest request to 65,536 tokens or less. The cache is 8 GiB and holds 65,536 tokens, but one request of 131,072 tokens would need 16 GiB."],
  ["Choose problem 2. Why does a shorter request not help here?","The weights alone need 13.5 of the 16 GiB, and the other work needs the rest. There is no room for any cache. Smaller weights help: FP8 or 4-bit."],
  ["Choose problem 3. First stop the preemptions. Then find a way to serve all 60 users at once.","With at most 32 running requests, the preemptions stop, but 28 users wait. FP8 weights make room for 60 requests. Set the limit to 64 or more, so that they may all run."],
  ["Choose problem 4. The cache is half empty, but users wait. What is the limit?","The highest number of running requests, 16. Raise it to 32 and all 30 users run."]],
ex:[
  ["The log says 131,072 tokens and a longest length of 16,384. Which number stands before the x?","131,072 / 16,384 = 8, so the log says 8.00x."],
  ["In the same server, a normal request uses 3,000 tokens. How many fit at the same time?","131,072 / 3,000 = 43.7, so 43. Always round down."]],
quiz:[
  {q:"The log says \"Maximum concurrency for 8,192 tokens per request: 8.00x\". What does it mean?",o:["The server accepts only 8 users","8 requests of the longest length fit in the cache","The server is 8 times faster"],a:1,why:"Shorter requests need less cache, so more of them fit."},
  {q:"You lower --max-model-len from 8,192 to 4,096. What happens to the cache?",o:["It holds twice as many tokens","It holds half as many tokens","It holds the same number of tokens"],a:2,why:"The memory for the cache does not change. Only the longest allowed request is shorter."},
  {q:"Preemptions keep rising. What do you try first, without new hardware?",o:["Lower --max-num-seqs","Raise --max-num-seqs","Restart the server every hour"],a:0,why:"Fewer requests run together, so the cache no longer runs out. The others wait in the queue."}],
recap:[
  "The startup log shows the weights, the cache in tokens and how many of the longest requests fit.",
  "Calculate the same numbers yourself and compare.",
  "Start from what you see, change one setting, and test again."]},
{id:"plan-gpus",part:"Extra lesson",t:"Plan the GPUs from start to finish",min:30,
sum:"Take one large model and turn it into a plan: TP, PP, copies, GPUs and servers.",
pre:"Lesson 9: weights, cache and users. Lesson 11: TP, PP and copies.",
goals:[
  "Plan a deployment in five steps",
  "Choose TP, PP and the number of copies for a given GPU",
  "Tell whether memory or speed sets the number of GPUs"],
body:`<h2>The plan in one line</h2><p class="f">GPUs = TP x PP x copies</p><p><b>TP</b> and <b>PP</b> make one copy of the model fit. The <b>copies</b> serve more people. Copies are also called <b>data parallelism (DP)</b>. So there are two separate questions, and you answer them in this order:</p><ol><li>What does <b>one copy</b> need? This gives TP and PP.</li><li>How many copies does the <b>traffic</b> need?</li></ol>
<h2>The example</h2><p>The model is DeepSeek-V3. It has 671 billion parameters in FP8, so the weights need 671 GB. The server has 8 H200 GPUs. As in lesson 9, 121.9 GB of each one is usable.</p><p>The service gets 172,800 requests per day. A day has 86,400 seconds, so that is 2 requests per second on average. At the busiest time it is 3 times as many, so the peak is <b>6 requests per second</b>.</p><p>Each request has 4,000 tokens in and 500 out, and takes 20 seconds. The traffic numbers and the load test result below are made up.</p>
<h2>Step 1: does it fit?</h2><p class="f">weights per GPU = weights / (TP x PP)</p><div class="scroll"><table><tr><th>Plan</th><th>Weights per GPU</th><th>Usable</th><th>Result</th></tr><tr><td>TP4</td><td>671 / 4 = 167.8 GB</td><td>121.9 GB</td><td>Does not fit</td></tr><tr><td>TP8</td><td>671 / 8 = 83.9 GB</td><td>121.9 GB</td><td>Fits</td></tr></table></div><p>TP8 uses all GPUs of one server, and they exchange their results over the fast NVLink. PP is not needed, so PP is 1.</p>
<h2>Step 2: how much cache is left?</h2><p class="f">cache = GPUs of one copy x usable memory - weights</p><p>8 x 121.9 - 671 = <b>304 GB</b>. In lesson 6, one token of this model needed 70,272 bytes. So the cache holds about 4.3 million tokens.</p>
<h2>Step 3: how much cache do the users need?</h2><p class="f">requests in progress = requests per second x seconds per request</p><p>6 x 20 = 120 requests at the same time. Each one holds 4,000 + 500 = 4,500 tokens. 120 x 4,500 x 70,272 bytes = <b>38 GB</b>.</p><p>One copy has 304 GB, so memory is not the problem here. The number of copies depends on speed.</p>
<h2>Step 4: how many copies?</h2><p class="f">copies = peak load / (load one copy can do x 0.7), rounded up</p><p>Suppose a load test shows that one copy can do 4 requests per second within your target. 6 / (4 x 0.7) = 2.1, so you need 3 copies. Add 1 spare, so that one can fail: <b>4 copies</b>.</p>
<h2>Step 5: count the GPUs and servers</h2><p>TP8 × PP1 × 4 copies = <b>32 GPUs</b>. With 8 GPUs in each server, that is <b>4 servers</b>, one for each copy. If one server fails, three copies still answer.</p>
<h2>When do you need PP?</h2><p>Now use a server with 8 smaller GPUs of 80 GB. By the same rule, 80 x 0.9 - 5 = 67 GB of each one is usable. With TP8, each GPU would hold 83.9 GB, and that does not fit. You need two servers for one copy. There are two ways:</p><div class="scroll"><table><tr><th>Plan</th><th>Weights per GPU</th><th>What crosses the network</th><th>Result</th></tr><tr><td>TP16</td><td>41.9 GB</td><td>Results of every layer</td><td>Fits, but is slow</td></tr><tr><td>TP8 with PP2</td><td>41.9 GB</td><td>One result from the first server to the second</td><td>The usual choice</td></tr></table></div><p>Both need 16 GPUs and leave the same cache. The difference is only how often the slow network is used.</p>
<h2>Memory or speed?</h2><div class="scroll"><table><tr><th>What you find</th><th>What limits you</th><th>What helps</th></tr><tr><td>The users need more cache than the copies have</td><td>Memory</td><td>Shorter requests, smaller weights, more GPUs for each copy, or more copies</td></tr><tr><td>There is cache left, but the load test misses the target</td><td>Speed</td><td>More copies, or faster GPUs</td></tr></table></div>
<h2>Check your arithmetic</h2><p>These mistakes are easy to make, and the wrong answer can still look right:</p><div class="scroll"><table><tr><th>Mistake</th><th>Correct</th></tr><tr><td>Dividing the weights by the copies</td><td>Divide by TP x PP. Every copy holds all the weights</td></tr><tr><td>Planning for the average</td><td>Plan for the peak</td></tr><tr><td>Rounding the wrong way</td><td>Round users down. Round copies, GPUs and servers up</td></tr><tr><td>Mixing gigabits (Gb) and gigabytes (GB)</td><td>Divide gigabits by 8. A 400 Gb/s network card moves 50 GB/s</td></tr><tr><td>Comparing a speed in both directions with a speed in one</td><td>Use one direction for both: NVLink has 450 GB/s and the network card 50 GB/s</td></tr></table></div>
<p class="ver"><b>A plan is a first answer.</b> The 0.9, the 5 GB and the 0.7 are planning margins of this course. Before you buy, rent the same GPUs for a day. Then read the cache size in the startup log and run a load test.</p>`,
mistake:"Using the weights to calculate the number of copies. The weights decide TP and PP. The traffic decides the copies.",
lab:"plan-the-gpus",labName:"plan four services",
steps:[
  ["Choose service 1. One GPU has room for 19 users, but 40 are needed. What is the plan with the fewest GPUs?","TP2 with one copy. Two GPUs share one set of weights, so there is room for 64 users. Three copies would also work, but each copy stores all the weights again, so they need 3 GPUs."],
  ["Choose service 2. Find the smallest TP that fits.","TP8. With TP4, each GPU would hold 167.8 GB, but only 121.9 GB is usable."],
  ["Choose service 3. Try TP16 first, and then TP8 with PP2. What changes?","The memory is the same. With TP16, every layer waits for the network between the servers. With PP2, only one result crosses it."],
  ["Choose service 4. How many copies do you need, so that one can fail?","4 copies. Three are needed for the peak, because 6 / (4 x 0.7) = 2.1, and one is the spare. That is 32 GPUs in 4 servers."]],
ex:[
  ["A model has 300 GB of weights. Plan one copy on H200 GPUs with 121.9 GB usable each.","TP2 gives 150 GB per GPU, which does not fit. TP4 gives 75 GB, which fits. The cache is 4 x 121.9 - 300 = 187.6 GB. One server has room for two such copies."],
  ["The users need 500 GB of cache at peak. One copy has 187.6 GB. How many copies do you need for the memory?","500 / 187.6 = 2.7, so 3 copies. Calculate the copies for the speed too, and use the higher number."]],
quiz:[
  {q:"What does DP4 mean?",o:["The model is cut into 4 slices","There are 4 full copies of the model","4 servers share one copy"],a:1,why:"Each copy holds all the weights and answers its own requests."},
  {q:"One copy needs two servers. Which plan is the usual choice?",o:["TP16","TP8 with PP2","TP8 with 2 copies"],a:1,why:"TP stays on NVLink inside each server. Only one small result crosses the network. Two copies would not help, because each needs all the weights."},
  {q:"A plan uses TP4, PP1 and 6 copies. How many servers with 8 GPUs is that?",o:["3","4","6"],a:0,why:"4 x 1 x 6 = 24 GPUs, and 24 / 8 = 3."}],
recap:[
  "First make one copy fit with TP and PP. Then calculate the copies from the traffic.",
  "TP inside a server, PP between servers.",
  "Check memory and speed. The one that needs more copies decides."]},
{id:"plan-gateway",part:"Extra lesson",t:"Plan the gateway for three teams",min:30,
sum:"Turn data rules, limits, budgets and failures into one plan, and test it.",
pre:"Lessons 13 and 14: what a gateway does, and where data may go. Lesson 7: what a load test tells you.",
goals:[
  "Write a gateway plan for several teams on one page",
  "Calculate fair limits from a load test",
  "Test that the gateway refuses what it should refuse"],
body:`<h2>The example</h2><p>A company has three vLLM servers of its own, all with the same model. Three teams want to use them. All numbers in this example are made up.</p><div class="scroll"><table><tr><th>Team</th><th>What it does</th><th>Data</th><th>Normal use</th></tr><tr><td>Website</td><td>A chatbot for visitors</td><td>Public</td><td>120 requests per minute</td></tr><tr><td>Support</td><td>Answers questions of staff</td><td>Internal</td><td>60 requests per minute</td></tr><tr><td>Legal</td><td>Reads contracts</td><td>Restricted</td><td>10 requests per minute</td></tr></table></div><p>A plan answers five questions: where may the data go, how much may each team send, how much may it spend, what happens when a server fails, and how do you test it?</p>
<h2>Step 1: one model name for each kind of data</h2><p>A team asks for a model by its name, and the gateway decides which servers are behind that name. So give each kind of data its own name:</p><div class="scroll"><table><tr><th>Name</th><th>Team with access</th><th>Servers behind it</th><th>If they all fail</th></tr><tr><td><code>chat-public</code></td><td>Website</td><td>Our own</td><td>Use an outside API</td></tr><tr><td><code>chat-internal</code></td><td>Support</td><td>Our own</td><td>Return an error</td></tr><tr><td><code>chat-restricted</code></td><td>Legal</td><td>Our own</td><td>Return an error</td></tr></table></div><p>All three names use the same servers, so you need no extra GPUs. Only the rules differ. This is what it looks like in LiteLLM, with one server for each name. Write <code>chat-internal</code> like <code>chat-restricted</code>, and add one more entry for each other server:</p>
\`\`\`
model_list:
  - model_name: chat-public
    litellm_params:
      model: hosted_vllm/vllm-learn
      api_base: http://server-1:8000/v1
      api_key: os.environ/VLLM_API_KEY
      input_cost_per_token: 0.0000005    # \$0.50 per million
      output_cost_per_token: 0.0000005
  - model_name: chat-public-outside
    litellm_params:
      model: openai/name-of-the-model
      api_base: https://api.example.com/v1
      api_key: os.environ/OUTSIDE_API_KEY
  - model_name: chat-restricted
    litellm_params:
      model: hosted_vllm/vllm-learn
      api_base: http://server-1:8000/v1
      api_key: os.environ/VLLM_API_KEY
      input_cost_per_token: 0.0000005
      output_cost_per_token: 0.0000005

router_settings:
  num_retries: 1
  fallbacks:
    - chat-public: [chat-public-outside]

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
  database_url: os.environ/DATABASE_URL
\`\`\`
<p>A <b>fallback</b> is a second choice when the first one fails. Only the public name has one. The fallback starts when a server fails, not when it is busy, because a busy vLLM server normally lets requests wait.</p>
<h2>Step 2: share the capacity</h2><p>All teams use the same servers, so one team can slow down the others. Limits prevent that. Start with a load test: one server can do 3 requests per second within the target. A request has about 1,000 tokens in and 200 out.</p><p class="f">limit for all teams = servers that must be enough x load one server can do x 0.7</p><p>One of the three servers may fail, so two must be enough. 2 x 3 x 0.7 = 4.2 requests per second, or <b>252 per minute</b>. Divide that between the teams, with more than their normal use:</p><div class="scroll"><table><tr><th>Team</th><th>Normal use</th><th>Requests per minute</th><th>Tokens per minute</th></tr><tr><td>Website</td><td>120</td><td>150</td><td>150 x 1,200 = 180,000</td></tr><tr><td>Support</td><td>60</td><td>80</td><td>80 x 1,200 = 96,000</td></tr><tr><td>Legal</td><td>10</td><td>20</td><td>20 x 1,200 = 24,000</td></tr><tr><td>Together</td><td>190</td><td>250</td><td>300,000</td></tr></table></div><p><b>Why two limits?</b> 20 requests sound harmless. But if each one holds a contract of 15,000 tokens, that is 300,000 tokens, as much as all teams together. Only the token limit stops this.</p>
<h2>Step 3: set a budget</h2><p>LiteLLM knows the price of many paid APIs. It does not know what your own server costs, so without a price it counts \$0, and the budget never stops anybody. That is why our own servers have a price in the configuration above. If LiteLLM does not know the outside model, give it a price too.</p><p>Support sends about 10,000 requests per day. 10,000 x 1,200 tokens x 30 days = 360 million tokens per month. At \$0.50 per million that is \$180, so a budget of \$250 leaves some room.</p>
<h2>Step 4: create the teams and the keys</h2><p>With the master key, create a team, and then a key for it. Do this for each team:</p>
\`\`\`
curl http://localhost:4000/team/new \\
  -H "Authorization: Bearer \$LITELLM_MASTER_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"team_alias": "support", "models": ["chat-internal"],
       "rpm_limit": 80, "tpm_limit": 96000,
       "max_budget": 250, "budget_duration": "30d"}'

curl http://localhost:4000/key/generate \\
  -H "Authorization: Bearer \$LITELLM_MASTER_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"team_id": "the team_id from the first answer"}'
\`\`\`
<p><code>rpm</code> means requests per minute and <code>tpm</code> tokens per minute. The website team needs access to <code>chat-public</code> and to <code>chat-public-outside</code>. Legal gets only <code>chat-restricted</code>.</p>
<h2>Step 5: test what must be refused</h2><p>A gateway that answers is not yet a safe gateway. Try what should fail. We ran this test with LiteLLM 1.115.1 and small programs in place of the model servers:</p><div class="scroll"><table><tr><th>Test</th><th>Answer of the gateway</th></tr><tr><td>A wrong key</td><td>401</td></tr><tr><td>Support asks for <code>chat-public</code></td><td>403, this team may not use the model</td></tr><tr><td>More requests than the limit</td><td>429, with the time when it may try again</td></tr><tr><td>More tokens than the limit</td><td>429</td></tr><tr><td>The budget is used up</td><td>422. The request that goes over the budget is still answered, and the next one is refused</td></tr><tr><td>Our server is down, website asks</td><td>200, answered by the outside API</td></tr><tr><td>Our server is down, legal asks</td><td>500, an error. Nothing goes outside</td></tr></table></div><p>In this test, the gateway also skipped the fallback for a key without access to the outside model. That is a second lock on the door. Do not use it as the only one: do not write a fallback for restricted data at all.</p>
<p class="ver"><b>Other versions can give other codes.</b> Run the same tests on your own gateway, and again after each update.</p>`,
mistake:"Testing only that the gateway answers. Its job is also to refuse, so test that with a wrong key, a wrong model and a stopped server.",
lab:"repair-the-gateway",labName:"repair five gateways",
steps:[
  ["Repair gateway 1. Why is 20 requests per minute not a good limit for the website?","It protects the others, but the website normally sends 120 per minute. Most visitors would be refused. 150 leaves room for normal use."],
  ["Repair gateway 2. Why does the limit on requests not help?","Legal sends only 20 requests, which is allowed. But each one has 15,000 tokens. The token limit measures the real work."],
  ["Repair gateway 3. Which two changes are needed, and why is an error better than the fallback?","Two own servers behind the name, and no fallback. If everything fails, an error is annoying, but data that has left the company cannot be taken back."],
  ["Repair gateway 4. Why can the team send 160 requests when its limit is 80?","Each gateway counts only the requests it sees, so each one allows 80. With a shared counter in Redis, they count together."],
  ["Repair gateway 5. The budget is set. Why does it not work?","The model has no price, so each request costs $0. Give the model a price, and the budget starts to count."]],
ex:[
  ["Four servers, and one may fail. One server can do 5 requests per second. What is the limit for all teams together?","3 x 5 x 0.7 = 10.5 requests per second, or 630 per minute."],
  ["A new team wants to analyse job applications. Write its row in the plan: kind of data, model name, fallback.","Applications contain personal data, so treat them as restricted until your legal team decides. The model name is <code>chat-restricted</code>. There is no fallback: when all own servers are down, the team gets an error."]],
quiz:[
  {q:"Two teams have different data rules but use the same servers. What do you give them?",o:["The same model name and a note in the manual","A different model name for each rule","Separate GPUs in every case"],a:1,why:"The name decides which servers and which fallback are used. The servers themselves can be shared."},
  {q:"A team sends few requests, but the servers are slow because its prompts are very long. Which limit helps?",o:["Requests per minute","Tokens per minute","Budget per month"],a:1,why:"Tokens measure the work. The number of requests does not show how long they are."},
  {q:"Your own server has no price in the gateway. What does a monthly budget do?",o:["It stops the team after 30 days","It uses the price of the nearest API","Nothing, because every request costs $0"],a:2,why:"The gateway adds up cost. Without a price there is nothing to add."}],
recap:[
  "One model name for each kind of data.",
  "Limits come from a load test, with one server missing.",
  "Limit requests and tokens, and give your own model a price.",
  "Test what the gateway must refuse."]}
];
/* Paths through the course for one goal. The home page shows a card for each one. Each item is a lesson and the reason it is in the path.
   notes fill the gap when a lesson needs something from a lesson that the path skips. */
const TOPICS=[
{id:"just-curious",t:"Just curious",who:"Just curious",h:"How a chatbot writes its answer",
sum:"Find out how a chatbot writes its answer, one word at a time.",
goals:["Explain what a language model is","Follow a question from your keyboard to the answer","Say why the answer appears word by word"],
items:[
  ["basics","What a model is, and why it needs a GPU."],
  ["prompt-journey","What happens to your question, step by step."],
  ["memory-bound","Why the answer appears word by word, and what makes it slow."]],
notes:{}},
{id:"run-a-model",t:"Run a model",who:"I want to run a model",h:"Run your own model with vLLM",
sum:"Start a server, test it and choose a GPU.",
goals:["Start a vLLM server and ask it questions","Choose a model that fits your task and your GPU","Test its speed and the quality of its answers","Calculate which GPU you need"],
items:[
  ["basics","The few words you need first."],
  ["prompt-journey","What the server does with a question."],
  ["first-server","Start a real server, free in your browser."],
  ["choose-model","Find a model that fits your task."],
  ["memory-bound","Why answers are slow, and what helps."],
  ["scheduler","What happens when many people ask at once."],
  ["loadtest","How many people your server can serve."],
  ["quality","Whether a smaller model is still good enough."],
  ["sizing","Which GPU you need."]],
notes:{}},
{id:"choose-gpus",t:"Choose GPUs",who:"I want to choose GPUs",h:"Choose the GPUs for a model",
sum:"Find out which GPUs you need, how many, and what they cost.",
goals:["Calculate the memory for the weights and the users","Name the links in a GPU server, such as one with 8 H200 GPUs","Choose between TP, PP and copies (DP)","Turn a model and its traffic into a number of GPUs and servers","Compare buying, renting and an API"],
items:[
  ["basics","What weights are, and how big they get."],
  ["prompt-journey","What the GPU does for each request."],
  ["memory-bound","Why the speed of the memory matters so much."],
  ["scheduler","How much memory each user needs."],
  ["sizing","Which GPU fits your model and your users."],
  ["gpu-node","What is inside a server with 8 H200 GPUs."],
  ["parallelism","TP, PP and copies: how several GPUs share the work."],
  ["plan-gpus","A full plan, from the model to the number of servers."],
  ["cost","What the plan costs, and when an API is cheaper."]],
notes:{
  sizing:"<b>This path skips lesson 7.</b> You need two things from it. A <b>load test</b> sends many requests to a server, to find out how much it can do while the answers are still fast enough. <b>Requests in progress</b> = requests per second x seconds per request.",
  cost:"<b>This path skips lesson 14.</b> You need one thing from it: secret or personal data may not be allowed to leave your own servers. Decide that before you compare prices."}},
{id:"vllm-engine",t:"vLLM engine",who:"I want to understand the engine",h:"How the vLLM engine works",
sum:"Follow a prompt through the engine, find its limits and tune it.",
goals:["Explain what happens between a prompt and its answer","Calculate how many requests fit on a GPU","Read the startup log and the metrics","Choose the right setting when the server is slow or does not start"],
items:[
  ["basics","The few words you need first."],
  ["prompt-journey","The parts of the engine, and what each one does."],
  ["first-server","Start the engine yourself and see it answer."],
  ["memory-bound","Why writing an answer is slow, and why more users help."],
  ["scheduler","Who runs, who waits, and how the memory is shared."],
  ["loadtest","How to measure the engine before you change it."],
  ["tune-engine","What the engine tells you at the start, and what you can change."],
  ["parallelism","What the engine does when one GPU is not enough."],
  ["features","Exact formats, tools, adapters and faster answers."]],
notes:{
  parallelism:"<b>This path skips lessons 9 and 10.</b> You need three things from them. A <b>node</b> is one server, often with 8 GPUs. <b>NVLink</b> is the fast connection between the GPUs inside a node, and the network between nodes is much slower. <b>Usable memory</b> is the part of a GPU that is left for weights and cache.",
  features:"<b>This path skips lesson 8.</b> You need one thing from it: a <b>test set</b> is a fixed list of questions with known answers. Run it before and after every change."}},
{id:"share-models",t:"Gateway",who:"I want to share a model with teams",h:"Share a model safely with a gateway",
sum:"Give each team a key, set limits and decide where data may go.",
goals:["Explain what a gateway does between the users and the GPUs","Calculate limits that protect every team","Keep restricted data on your own servers, even when they fail","Write a plan for several teams and test it"],
items:[
  ["basics","The few words you need first."],
  ["prompt-journey","What one request costs the GPU."],
  ["first-server","What a request to vLLM looks like, and what its key does."],
  ["scheduler","Why requests wait when too many people ask."],
  ["loadtest","How much one server can do. The limits come from this."],
  ["gateway","Keys, limits, retries and budgets in one place."],
  ["routing","Which data may go to which server."],
  ["security","How to close the doors around the gateway."],
  ["plan-gateway","A full plan for three teams, with tests."]],
notes:{
  scheduler:"<b>This path skips lesson 5.</b> You need one thing from it: to write a token, the GPU must read all the weights. It can use one read for many users together, so serving them together is much faster than one after the other. This is called <b>batching</b>."}}
];
const GLOSSARY=[
  ["Access group","A named set of models in LiteLLM that a key may use."],
  ["Alert rule","A condition that Prometheus checks again and again, so that people are told when it stays true."],
  ["API","A fixed way for one program to ask another for something."],
  ["Bandwidth","How much data moves per second."],
  ["Base model","A model that only continues text. It is not trained to follow instructions."],
  ["Batch job","Many tasks sent together, where nobody waits for a single answer. Not the same as batching on the GPU."],
  ["Batching","Running several requests in the same GPU step."],
  ["Bit and byte","A bit is a 0 or a 1. Eight bits make a byte."],
  ["Block","A fixed-size piece of the KV cache. Requests receive blocks as they grow."],
  ["Break-even point","The amount of use at which two choices cost the same."],
  ["Canary","The first machine or copy that receives a change, so that a problem stays small."],
  ["Chat template","Markers that wrap a question in the format the model was trained on."],
  ["Checkpoint","A saved state from which a stopped job can continue."],
  ["Chunked prefill","Splitting a long prompt over several steps so that others are not held up."],
  ["Colab","A Google website that runs Python notebooks, often with a free GPU."],
  ["Compute-bound","The arithmetic is the slowest part of the work. Prefill is usually like this."],
  ["Concurrency","The number of requests that are worked on at the same time."],
  ["Container image","A package with a program and the libraries it needs."],
  ["Context","The most tokens that one request may use, prompt and answer together."],
  ["Continuous batching","Letting requests join and leave the batch at every step."],
  ["Cooldown","A short time in which the gateway does not use a server that has failed several times."],
  ["Copy (replica)","One of several servers that run the same model and share the requests."],
  ["CUDA graph","A recording of GPU work that can be repeated faster. vLLM makes them while it starts."],
  ["Decode","The phase that writes the answer, one token per step."],
  ["Disaggregated serving","Running prefill and decode on different GPUs."],
  ["Drain","Moving work away from a machine before maintenance."],
  ["Egress","Data that leaves a cloud or a network. Many clouds charge for it."],
  ["Embedding model","A model that turns text into a list of numbers, used to search for similar texts."],
  ["Engine","The part of vLLM that loads the model and runs it on the GPU. The server around it receives questions and sends answers."],
  ["Fallback","The second choice that a gateway uses when the first server or model fails."],
  ["Fine-tuning","Training a finished model a little more, for one task or style."],
  ["FP32, FP16, FP8","Number formats that use 4, 2 and 1 bytes. Divide the bits by 8."],
  ["Goodput","The requests or work that meet the target, not counting the rest."],
  ["Hugging Face","A website where open models and datasets are shared."],
  ["Inference","Using a finished model to get answers. The weights do not change."],
  ["Instruct model","A model trained to follow instructions and chat. A base model only continues text."],
  ["Inter-token latency (ITL)","The time between two tokens of an answer."],
  ["Judge model","A model that scores the answers of another model."],
  ["Kubernetes","A system that starts programs on a group of machines and keeps them running."],
  ["KV cache","Stored results for earlier tokens, used to write the next one."],
  ["KV heads","The number of key and value sets in each layer. Fewer heads mean a smaller cache."],
  ["Little's law","Requests in progress = requests per second x seconds per request."],
  ["Load balancer","A program that shares requests between several copies of a service."],
  ["LoRA adapter","A small file with changes to a model. Several adapters can share the same weights."],
  ["Memory-bound","Reading data from memory is the slowest part of the work, and the arithmetic waits. Decode with few users is like this. It does not mean that the memory is full."],
  ["MIG","A way to divide some NVIDIA GPUs into isolated parts."],
  ["Mixture of experts (MoE)","A model that uses only some of its parts, called experts, for each token."],
  ["Model","A large set of numbers that has learned patterns from examples."],
  ["NVLink","The fast link between GPUs inside a server."],
  ["On-prem","Your own servers, in your own building or data centre."],
  ["PagedAttention","The method of vLLM to store the KV cache in small blocks that are handed out as a request grows."],
  ["Percentile (p50, p95, p99)","A value that this share of requests stays under. p95 covers 95 of 100."],
  ["Preemption","Stopping a running request or job to free space for others."],
  ["Prefill","The phase that reads the prompt and produces the first token."],
  ["Prefix caching","Reusing cache for prompts that begin with the same tokens."],
  ["Probe","A regular health check of a pod."],
  ["Prometheus and Grafana","Tools that collect metrics and draw them as charts."],
  ["Quantisation","Storing weights with fewer bits to save memory."],
  ["Rate limit","The most requests or tokens that a team may send in one minute."],
  ["RDMA","Letting a network card read and write memory directly, without the CPU."],
  ["Reasoning model","A model that writes out its thinking before it gives the answer."],
  ["Redis","A small and fast database, often used to share counters between programs."],
  ["Reverse proxy","A server in front of another that decides which requests may pass."],
  ["Safetensors","A file format for weights that cannot run code when it is opened."],
  ["Speculative decoding","Guessing the next few tokens cheaply and checking them together in one step."],
  ["Spot GPU","A cheaper rented GPU that the provider can take back at any time."],
  ["Structured output","Making the model write only text that fits a schema, such as JSON."],
  ["Temperature","How much chance is used to pick each token. 0 means always the most likely one."],
  ["Tensor parallelism","Splitting every layer across several GPUs."],
  ["Test set","Questions with known good answers, used to measure quality."],
  ["Throughput","Total tokens per second for all users."],
  ["Time per output token (TPOT)","The average time for each token after the first."],
  ["Time to first token (TTFT)","The wait between sending a request and seeing the first token."],
  ["Token","A piece of text that the model reads or writes, often part of a word."],
  ["Token budget","The highest number of tokens that vLLM processes in one step."],
  ["Tool calling","Letting the model ask your app to run a function. The app decides and runs it."],
  ["Training","Teaching a model from examples. This sets its weights."],
  ["Utilisation","The share of time that a GPU is busy."],
  ["vCPU","The unit in which clouds count CPU. Usually, two are one real core."],
  ["Weights","The learned numbers that make up a model."]];
