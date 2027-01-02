# Learn vLLM

**[Open the course](https://vfolk30.github.io/learn-vllm/)**

A free, hands-on course on how vLLM serves language models: the request path, the KV cache, GPU sizing, parallelism, load testing, answer quality, gateways, security, deployment and monitoring.

There are 23 lessons, a glossary, 17 interactive labs and 4 notebooks. Plan about 10 hours, plus 4 to practise on a real server. These are estimates. The labs run in the browser and need no GPU. To run a real vLLM server without your own GPU, use the [Google Colab notebook](https://colab.research.google.com/github/vfolk30/learn-vllm/blob/main/notebooks/first-vllm-server.ipynb).

## Start

Open https://vfolk30.github.io/learn-vllm/ in your browser.

To run the course on your own computer, download this repository and start a small web server in its folder:

```bash
python3 -m http.server 8080
```

Then open http://localhost:8080.

## Lessons

New to this? Start at lesson 1 and go in order. Each lesson says what you should know first.

You do not need all of it. Choose a path, and the menu shows only the lessons that you need:

- [Just curious](https://vfolk30.github.io/learn-vllm/lessons/just-curious.html): how a chatbot writes its answer. 3 lessons, about 70 minutes.
- [Run a model](https://vfolk30.github.io/learn-vllm/lessons/run-a-model.html): start a server, test it and choose a GPU. 9 lessons, about 3 hours.
- [Choose GPUs](https://vfolk30.github.io/learn-vllm/lessons/choose-gpus.html): which GPUs a model needs, how many, and what they cost. 9 lessons, about 4 hours. One of them, a full plan with TP, PP and copies, is not in the numbered course.
- [vLLM engine](https://vfolk30.github.io/learn-vllm/lessons/vllm-engine.html): how the engine works and how to tune it. 9 lessons, about 4 hours. One of them, about the startup log and the settings, is not in the numbered course.
- [Gateway](https://vfolk30.github.io/learn-vllm/lessons/share-models.html): give each team a key, set limits and decide where data may go. 9 lessons, about 3 hours. One of them, a full plan for three teams, is not in the numbered course.

**Beginner**

1. Start here: models, tokens and GPUs
2. Follow one prompt from text to answer
3. Run your first vLLM server
4. Choose and download a model
5. Find what limits the speed
6. Schedule requests and manage the cache
7. Load test and set a target
8. Test the quality of the answers

**Choosing GPUs**

9. Size a model for your GPUs
10. Look inside a GPU server
11. Split a model across GPUs

**Serving many users**

12. Use vLLM in a real app
13. Put a gateway in front
14. Decide where each request runs
15. Own, rent or use an API?
16. Secure the server

**Running it in production**

17. Deploy with Docker and Kubernetes
18. Monitor the service and set alerts
19. Share GPUs between teams
20. Upgrade drivers without downtime
21. Fix eight broken systems

**Advanced and final project**

22. Separate prefill from decode
23. Final project: design a service

## Notebooks

Each one runs a real vLLM server on a GPU in Google Colab.

| Notebook | Lesson | What you do |
| --- | --- | --- |
| [Run your first vLLM server](https://colab.research.google.com/github/vfolk30/learn-vllm/blob/main/notebooks/first-vllm-server.ipynb) | 3 | Install vLLM, download a model, ask it questions and measure it |
| [Fill the KV cache](https://colab.research.google.com/github/vfolk30/learn-vllm/blob/main/notebooks/fill-the-cache.ipynb) | 6 | Calculate how many requests fit, then watch preemption |
| [Measure prefix caching](https://colab.research.google.com/github/vfolk30/learn-vllm/blob/main/notebooks/prefix-caching.ipynb) | 6 | See how much time a shared prompt saves |
| [Compare a model with its 4-bit version](https://colab.research.google.com/github/vfolk30/learn-vllm/blob/main/notebooks/compare-quality.ipynb) | 8 | Score 100 answers and tell a real difference from chance |

## Files

| File | Purpose |
| --- | --- |
| `lessons.js` | All lesson text, exercises, quizzes and the glossary |
| `pages.js`, `course.js`, `course.css` | Page templates, behaviour and style |
| `index.html`, `404.html`, `lessons/`, `sitemap.xml` | Made by `node build.js`. Run it after you change `lessons.js`, and do not edit these by hand |
| `notebooks/` | The four Colab notebooks |
| `labs/` | The interactive labs, one HTML file each |

## Accuracy

Unless a lesson says that a number was measured, speeds, cache sizes, simulated output, prices and some model sizes are made-up or rounded examples. vLLM changes quickly, so check defaults against the [vLLM documentation](https://docs.vllm.ai) for your version.

This is an independent learning project. It is not affiliated with the vLLM project, NVIDIA or LiteLLM.

## Licence

[MIT](LICENSE). You may use, change and share this course if you keep the copyright notice.
