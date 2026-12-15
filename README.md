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
- **Animated working day.** For 5 careers (doctor, programmer, maths teacher, architect, journalist) the day is a small pixel-art game: the hero walks between places, works on a laptop and meets visitors while the clock moves from 8:00 to 18:00. The other careers play the same day as text.
- **Personal admission roadmap.** Pick your grade (9, 10 or 11) and goal (state grant, paid study or study abroad) and get a month-by-month timeline from today to enrolment: subjects to improve, olympiads, exams, applications, scholarships and a document checklist. Missed tasks move to "catch up now", and missed deadlines get a warning. The plan is shareable by link.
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

## How the roadmap works

The roadmap does not use AI: the same answers in the same month always give the same plan, instantly.

1. `src/data/roadmap.json` holds about 65 tasks. Each has a type (study, exam, documents), the grades and months when it is relevant, and conditions: goal, country, career, subject or creative programme.
2. `src/lib/roadmap.ts` picks the tasks for a career when the page is built.
3. `src/lib/timeline.ts` applies the grade, goal and country in the browser and places tasks on the timeline from the current month.

Dates that change every year are marked as approximate and link to the official source, for example the National Testing Center (testcenter.kz). Exact dates and scores are demo values.

## How the simulator works

1. The server asks the LLM for a short plot of the day, then for all 5 scenes in parallel, with options and feedback included. The story stays connected, the wait is short and feedback is instant during the game.
2. Every response must match a JSON schema and is validated with Zod before it reaches the browser.
3. The match level is calculated in code from the student's choices and feelings. Enjoying the work counts twice as much as choosing like a professional, because skills can be learned.
4. The LLM explains the result using the student's own choices.

### The animated stage

- The pictures are static files in `public/stage`: for each career one hero, two visitors and three places. They were drawn once with `scripts/generate-stage.mjs` from the descriptions in `scripts/stage-prompts.json`, so playing the game never waits for an image.
- `src/data/stages.json` lists the places and visitors. The LLM picks their ids for every scene and cannot return an unknown one, because the JSON schema contains only existing ids.
- `src/lib/stage-engine.ts` draws the scene on a canvas: walking, sitting, talking, camera and evening light. It is decoration only: if pictures fail to load, the day continues as text.
- With "reduce motion" enabled, characters do not move and the text appears at once. Screen readers get the full text without waiting for typing.

To use another LLM, implement the `LLMProvider` interface and register it in `src/lib/llm/index.ts`.

## Project structure

```
src/
  app/[lang]/          pages: home, careers, roadmap, universities, simulator
  app/api/simulator/   server-only LLM endpoint
  components/          UI components
  data/                careers, subjects, universities, roadmap tasks, stages and the example day (JSON)
  i18n/                interface texts in three languages
  lib/                 data access, roadmap rules, simulator logic, stage engine, prompts, LLM providers
public/stage/          pixel-art characters and places
scripts/               one-time drawing of the pictures
```
