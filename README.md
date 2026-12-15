# OneDay: try a career for a day

A career and university guide for students in grades 9-11 in Kazakhstan, in English, Russian and Kazakh.
Built for **Ryze Hacks 2026**, Accessible Education track.

> **Demo data: values are examples for the prototype.**
> Tuition fees, scores, deadlines and step timing are sample values. Do not use them to plan a real application.
> University names, career descriptions, UNT profile subject pairs and the general admission steps are based on real information, but rules change every year: always check official websites.

## The problem

Students in Kazakhstan choose a major at 15-17, often without knowing what the job looks like. Information about careers, UNT (the national entrance test) subjects and admission, especially abroad, is scattered across many websites and often exists in only one language.

## Features

- **One day in a career (AI simulator).** Pick a career and live through 5 work situations from morning to evening. Make decisions, get instant feedback, say how each moment felt and find out whether the job suits you, with an explanation.
- **Career catalog.** 10 careers in plain words: what the specialist does, typical tasks, the UNT subject pair and where to study.
- **University cards.** 8 universities in Kazakhstan and 5 abroad (Turkey, South Korea, Czechia, China, Hungary). Foreign universities include a step-by-step admission plan for citizens of Kazakhstan: language exam, documents, scholarships, timing and visa.
- **Three languages.** All interface and content is available in English, Russian and Kazakh. The simulator also answers in the selected language.
- **Works without AI too.** If the API key is missing or the AI fails, the simulator explains what happened and offers an example day written in advance.

## Tech stack

Next.js (App Router), TypeScript, Tailwind CSS, Zod and the OpenAI API. All content is stored in local JSON files, there is no database.

## Run locally

You need Node.js 20.9 or newer.

```bash
npm install
cp .env.example .env.local   # then add your OpenAI API key
npm run dev
```

Open http://localhost:3000. The site also runs without a key, only AI generation is disabled.

| Variable | Required | Meaning |
| --- | --- | --- |
| `OPENAI_API_KEY` | for the AI simulator | OpenAI API key, used only on the server |
| `OPENAI_MODEL` | no | Overrides the default model |
| `LLM_PROVIDER` | no | Provider id, `openai` by default |

To deploy on Vercel, import the repository and add `OPENAI_API_KEY` in the project's environment variables.

## How the simulator works

1. The server asks the LLM for a short plot of the day, then for all 5 scenes in parallel, with options and feedback included. The story stays connected, the wait is short and feedback is instant during the game.
2. Every response must match a JSON schema and is validated with Zod before it reaches the browser.
3. The match level is calculated in code from the student's choices and feelings. Enjoying the work counts twice as much as choosing like a professional, because skills can be learned.
4. The LLM explains the result using the student's own choices.

To use another LLM, implement the `LLMProvider` interface and register it in `src/lib/llm/index.ts`.

## Project structure

```
src/
  app/[lang]/          pages: home, careers, universities, simulator
  app/api/simulator/   server-only LLM endpoint
  components/          UI components
  data/                careers, subjects, universities and the example day (JSON)
  i18n/                interface texts in three languages
  lib/                 data access, simulator logic, prompts, LLM providers
```
