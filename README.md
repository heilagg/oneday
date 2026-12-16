# OneDay: try a career for a day

A career and university guide for students in grades 9-11 in Kazakhstan, in English, Russian and Kazakh.
Built for **Ryze Hacks 2026**, Accessible Education track.

> **Tuition fees and scores are examples for the prototype.** Values with the "example" label are samples. Do not use them to plan a real application.
> **Dates are real only when they have a source link.** They were compared with official pages on 16 December 2026 for students who finish school in 2027. Where nothing is announced, the site says "No date yet".
> University names, career descriptions, UNT profile subject pairs and the general admission steps are based on real information, but rules change every year: always check official websites.

## The problem

Students in Kazakhstan choose a major at 15-17, often without knowing what the job looks like. Information about careers, UNT (the national entrance test) subjects and admission, especially abroad, is scattered across many websites and often exists in only one language.

## Features

- **One day in a career.** Pick one of 10 careers and live through a working day. Short stories have 5-6 situations and take about 5 minutes. Careers with all pictures drawn also have a long day (now the doctor, the programmer, the teacher and the journalist): 35 situations, small tasks and decisions that come back later, about 30 minutes, with progress saved in the browser. The day is a small pixel-art game on one screen, with no scrolling: people talk in speech bubbles and answer your choices, patient cards and documents can be picked up and read, and objects in the room can be examined. Every choice shows what happened next and an honest detail about the job. At the end you see your strengths, whether the career suits you, and what to read or improve.
- **Personal admission roadmap.** Pick your grade (9, 10 or 11) and goal (state grant, paid study or study abroad) and get a month-by-month timeline from today to enrolment: subjects to improve, olympiads, exams, applications, scholarships and a document checklist. Every date says how certain it is and links to its source. Missed tasks move to "catch up now", and missed deadlines get a warning. The plan is shareable by link.
- **Career catalog.** 10 careers in plain words: what the specialist does, typical tasks, the UNT subject pair and where to study.
- **University cards.** 8 universities in Kazakhstan and 5 abroad (Turkey, South Korea, Czechia, China, Hungary). Foreign universities include a step-by-step admission plan for citizens of Kazakhstan: language exam, documents, scholarships, deadlines and visa.
- **Three languages.** All interface and content is available in English, Russian and Kazakh. Kazakh texts are marked as AI-assisted translation.
- **Works instantly and for free.** All stories and results are written in advance: no API keys, no waiting, the same experience for everyone.

## Tech stack

Next.js (App Router), TypeScript, Tailwind CSS and Canvas. All content is stored in local JSON files, there is no database.

## Run locally

You need Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000. The site needs no API keys or environment variables, so it can be deployed on Vercel as is.

## How the roadmap works

The roadmap is rule-based: the same answers on the same day always give the same plan, instantly.

1. `src/data/roadmap.json` holds about 80 tasks. Each has a type (study, exam, documents), the grades, months and, if known, days when it is relevant, and conditions: goal, country, career, subject or creative programme.
2. `src/lib/roadmap.ts` picks the tasks for a career when the page is built.
3. `src/lib/timeline.ts` applies the grade, goal and country in the browser and places tasks on the timeline from today.

### How dates work

Every official date has one of three labels:

| Label | Meaning | In `roadmap.json` |
|---|---|---|
| confirmed | Announced for one year | `days` and `year` in `when` |
| annual dates by the rules | Set by law or by the organiser for every year, the announcement may be narrower | `days` without `year` |
| No date yet | Only the usual month is known | `dated` without `days` |

- `dates` keeps the source link, the day it was checked, the closing time in Astana and details.
- A confirmed date is never moved to another year. A student who finishes school in 2028 sees "No date yet" until the new date is added.
- A step is called missed only after its confirmed or annual date. Without a date the plan asks to check the official website.
- University cards use the same labels: `deadlines` in `src/data/universities.json`, and the common rules of Kazakhstan in `src/data/admission-rules.json`.

To update the dates for a new year, open the source, change `days`, `year` and `checked`, and edit all three languages together.

## How the simulator works

1. `src/data/stories/<career>.json` holds the stories of a career in three languages. Every scene has 2-3 options, and every option has the visitor's `reply`, feedback on what happened next, an honest fact about the job and the traits it shows.
2. Scenes can use three more things:
   - `sets` on an option remembers the choice. Later scenes check it with `if` and `unless`: in `echoes` (a line about the consequence) or on a whole scene, which then has a second version.
   - `card` puts something on the stage to tap: separate cards with faces (`cards`) or a document with lines (`page`). `items` on an option says which of them choose it, and `right` marks the answer of a small task. A wrong answer gives a hint and another try, but only the first answer counts for the result.
   - `src/lib/saved-day.ts` keeps an unfinished day in the browser.
3. `src/data/traits.json` describes 8 common traits: attention to detail, analytical thinking, empathy, communication, resilience, responsibility, decisiveness and creativity.
4. `getResult` in `src/lib/simulator.ts` builds the result. Half of the match is how many key traits of the career the player showed, the other half is how much they liked the whole day, because skills can be learned. The texts for strengths, advice and the match are ready-made.
5. `src/lib/stories.ts` checks the data: a missing translation, an unknown picture or trait, or a consequence that is checked before it can happen stops the build.

### The game screen

- `src/components/Game.tsx` shows a scene step by step: story, words of the visitor, choice, reply, consequence. Long texts are split into short pages, so everything fits on a phone too.
- Every scene names its place and visitor by picture id. `src/data/stages.json` lists them together with the details to examine in every place, the files are in `public/stage/<career>`.
- `src/lib/stage-engine.ts` draws the scene on a canvas: walking, sitting, talking, camera and evening light. It tells the page where the camera is, so speech bubbles and buttons follow the characters. If pictures fail to load, the day continues without them.
- With "reduce motion" enabled, characters do not move and the text appears at once. Screen readers get the full text without waiting for typing.
- The pictures were drawn once with `scripts/generate-stage.mjs` from the descriptions in `scripts/stage-prompts.json`. Only this script needs an `OPENAI_API_KEY`; the site never uses it.
- Pictures can also be drawn by hand in any image tool. `node scripts/art-inbox.mjs prepare <career>` writes one message with the descriptions of all missing pictures and style samples to `art-inbox/<career>`, and `node scripts/art-inbox.mjs import <career>` cuts out the background, aligns the poses and saves the result to `public/stage`. A story is shown only when all its pictures are in `public/stage`, so a finished story can wait there for its pictures.

## Project structure

```
src/
  app/[lang]/          pages: home, careers, roadmap, universities, simulator
  components/          UI components
  data/                careers, stories, traits, stages, subjects, universities, admission rules and roadmap tasks (JSON)
  i18n/                interface texts in three languages
  lib/                 data access, roadmap rules, simulator logic, stage engine
public/stage/          pixel-art characters and places
scripts/               one-time drawing of the pictures
```
