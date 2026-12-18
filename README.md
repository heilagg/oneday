# OneDay: prepare for the UNT and try a career for a day

Free exam practice, career days and admission plans for students in grades 9-11 in Kazakhstan: in Kazakh, Russian and English, readable aloud, adjustable for dyslexia and low vision, and usable without internet.
Built for a **Hackathon**, Accessible Education track.

**Live demo:** https://azhakenov.kz/malika/ (static version, accounts are switched off)

## Accessible by design

| Barrier | What OneDay does |
|---|---|
| **Reading is hard** (dyslexia, tired eyes) | Reads questions, answers, explanations, career days and whole pages aloud and marks each sentence and word. Wider spacing, larger text, a cream background and a reading ruler. |
| **Low vision** | Text up to 150%, high contrast on black, both on every page. |
| **No mouse or no screen** | Answers can be chosen with arrows, letters or numbers. Results are announced to screen readers. Canvas pictures are decoration: the text tells the whole story. |
| **Weak or no internet** | One button saves the site to the phone: about 11 MB with pictures, 2 MB without. The trainer, career test, career days, universities and the plan then open offline. |
| **More time needed** | Mock tests can run one and a half times longer. |
| **Language and money** | Everything is in three languages and free, with no account for most features. |

**Known limits.** Reading aloud uses the voices of the device. Many devices have no Kazakh voice: the site then says so and never reads Kazakh with a Russian voice. The word being read is marked only when the voice reports it, otherwise the whole sentence is. The reading ruler does not work inside career days. The trainer has been tested with a keyboard in Chrome. There has been no full screen reader pass and no testing with blind or dyslexic students yet.

> **2027/28 admissions.** University cards show selected programmes and groups for school leavers from Kazakhstan. Each fee or score links to its source. Earlier intakes and undated figures are for reference only. Grant eligibility and historical cutoffs are separate fields.
> **Dates are real only when they have a source link.** They were compared with official pages on 16 December 2026 for students who finish school in 2027; the universities added later (Tomsk State University, MIT, Queen Mary University of London and TUM) were compared on 17 December 2026. Where nothing is announced, the site says "No date yet".
> **For Hackathon judges.** The personal admission roadmap is temporarily open without an account, so every feature can be tried even without the account server. Saving a plan and ticking off steps still need an account. In the released app the roadmap is only available after signing in; the switch is `OPEN_ROADMAP_FOR_JUDGING` in `src/lib/judging.ts`.
> University names, career descriptions, UNT profile subject pairs and the general admission steps are based on real information, but rules change every year: always check official websites.

## The problem

Students in Kazakhstan choose a major at 15-17, often without knowing what the job looks like. Information about careers, UNT (the national entrance test) subjects and admission, especially abroad, is scattered across many websites and often exists in only one language.

## Features

- **UNT trainer.** Practice for the three compulsory UNT subjects: mathematical literacy (generated tasks for all 10 topics of the specification, checked by independent solvers in the tests), reading literacy (6 texts of three sizes) and history of Kazakhstan (70 questions based on the national testing centre's list of key dates, including contextual tasks). Practice by topic with an explanation after every answer, mock tests in the official format (number of tasks, time, pass threshold), spaced review of mistakes and weak topics. Progress stays in the browser. Research notes and resources: `docs/RESEARCH-UNT-RU.md`.
- **Student account.** Register with a nickname and email, verify the address and sign in. Passwords are 8-128 characters; common passwords, simple sequences and passwords that contain the nickname or email are refused, and sign-in attempts are rate-limited. Save universities, programmes, the last 100 distinct consecutive UNT results and up to 60 career or programme roadmaps. Check off preparation tasks and documents. A saved programme plan keeps its own score snapshot until explicitly updated. The separate comparison list and guest document checklists remain browser-local.

- **One day in a career.** Pick one of 10 careers and live through a working day. Short stories have 5-6 situations and take about 5 minutes. Every career also has a long day: 35 situations, small tasks and decisions that come back later, about 30 minutes, with progress saved in the browser. The day is a small pixel-art game on one screen, with no scrolling: people talk in speech bubbles and answer your choices, patient cards and documents can be picked up and read, and objects in the room can be examined. Every choice shows what happened next and an honest detail about the job. At the end you see your strengths, whether the career suits you, and what to read or improve.
- **Career compass.** A 15-minute test that combines five signals instead of only asking what you like: interests (RIASEC), evidence of success (school marks, achievements, what others ask you for help with), eight short ability tasks, forced-choice work values and practical conditions (study length, shifts, UNT subjects). Results show the top careers with reasons and concerns, and link to the career day and the roadmap. Answers stay in the browser. Research notes: `docs/RESEARCH-CAREER-TEST-RU.md`.
- **Applying abroad.** For each of the nine foreign universities: whether a Kazakh school certificate (11 years) is enough, with the exact rule and source; a budget calculator for the whole study (tuition from the university card, living costs, application and exam fees, apostille, passport, insurance) in each currency, converted to tenge with rates the student enters; how much money the visa requires; and a document checklist split into steps done in Kazakhstan (passport, grades, apostille on eGov, translation) and steps for the chosen country. Where no official figure exists, the student enters their own. Research notes: `docs/RESEARCH-ABROAD-RU.md`.
- **Personal admission roadmap** (requires an account; open to guests during Hackathon judging). Pick your grade (9, 10 or 11) and goal (state grant, paid study or study abroad) and get a month-by-month timeline from today to enrolment: subjects to improve, olympiads, exams, applications, scholarships and a document checklist. Every date says how certain it is and links to its source. Missed tasks move to "catch up now", and missed deadlines get a warning. The plan is shareable by link.
- **Career catalog.** 10 careers in plain words: what the specialist does, typical tasks, the UNT subject pair and where to study.
- **University cards.** 8 universities in Kazakhstan and 9 abroad (Turkey, South Korea, Czechia, China, Hungary, Russia, the USA, the UK, Germany). Foreign universities include a step-by-step admission plan for citizens of Kazakhstan: language exam, documents, scholarships, deadlines and visa.
- **Three languages.** All interface and content is available in English, Russian and Kazakh. Kazakh texts are marked as AI-assisted translation.
- **Open without an account.** Career days, the career compass, the UNT trainer, the university catalogue and the score calculator work for guests. Only the admission roadmap (open during judging) and saved lists need an account, and the open pages keep working when the account server is not configured.
- **Works instantly and for free.** All stories and results are written in advance: no API keys, no waiting, the same experience for everyone.

## Tech stack

Next.js (App Router), TypeScript, Tailwind CSS and Canvas. Catalogue content lives in JSON and TypeScript. Better Auth and PostgreSQL store accounts, sessions and student records.

## Run locally

Use Node.js 22.18+ and PostgreSQL tools (initdb and pg_ctl on PATH). On first setup with no existing .env.local, run the following in a private working directory.

```bash
npm install
npm run db:init
npm run dev
```

Open http://localhost:3000/ru/account. Local registration and password reset write a private test message to `.oneday/mail/`. Open the link from the latest matching text file in your browser. Verification links expire in an hour and reset links after 15 minutes. Keep that directory, logs and .env.local private. Do not use real student data in development.

The database runs independently of Next.js. Use `npm run db:stop` to shut it down and `npm run db:start` after a reboot. The private cluster uses a Unix socket in .oneday, SCRAM and a separate database operator role. For updates run `npm run db:migrate`. Run `node --test tests/*.test.mjs` for unit tests. With the local server running, `node --env-file=.env.local tests/account.mjs` checks signup, verification, account isolation, conflicts, recovery and sign-out with temporary records. Repeated runs share local rate limits.

## How reading aloud and offline work

- `src/lib/comfort.ts` keeps the reading settings in the browser. They are attributes of `<html>`, and `globals.css` changes sizes, spacing and colours. A short inline script sets them before the first paint.
- `src/lib/speech.ts` reads elements of the page with the Web Speech API and marks words with the CSS Custom Highlight API, so the page itself does not change. `src/lib/spoken.ts` turns signs such as `×` or `₸` into words.
- `scripts/sw.js` is the service worker. `npm run build:static` adds it together with `offline.json`, the list of files to save. Pages come from the network first, so dates and fees stay fresh; the saved copy opens when there is no connection or it takes longer than 4 seconds. Offline work exists only in the static build and needs HTTPS.

## Static hosting without accounts

For hosting that only serves files (shared hosting, FTP), run `npm run build:static`, or `npm run build:static -- /folder` when the site opens at `domain/folder/`. Upload everything inside `out/` and nothing else: no source code, `node_modules`, `.next`, `.env.local` or `.oneday`. Everything works except accounts: there is no server, so a short note about the demo replaces the sign-in form.

## Production setup

1. Provision a dedicated PostgreSQL database, encrypted backups and a non-owner login named `oneday_app` without administrative privileges. Run `npm run db:migrate` in a migration job with `MIGRATION_DATABASE_URL` set to the schema owner connection with TLS certificate validation. Keep the migration credentials out of the app environment.
2. Set `DATABASE_URL` for oneday_app with a trusted TLS certificate, `BETTER_AUTH_URL` to the HTTPS origin without a trailing slash, and `BETTER_AUTH_SECRET` to a fresh cryptographically random secret (at least 32 random bytes). Configure `RESEND_API_KEY` and `MAIL_FROM` using a verified sender. Keep all variables server-side. Never upload .oneday or .env.local. Build and run with `npm run build` and `npm start`.
3. Terminate HTTPS at a trusted proxy, restrict direct access to the app, and have the proxy overwrite X-Real-IP with the connecting client IP for rate limiting. Exclude auth URLs, tokens, credentials, cookies and request bodies from logs and analytics. Enable HSTS at the proxy. Prevent CDN caching of /api/* and reset callbacks.
4. Verify delivery, session revocation, backups and restore in staging. Before collecting real student information, have the operator review hosting location, email processing, applicable consent and retention requirements, account deletion procedures and security controls. This repository does not certify compliance.

## How the roadmap works

The roadmap is rule-based: the same answers on the same day always give the same plan, instantly.

1. `src/data/roadmap.json` holds about 90 tasks. Each has a type (study, exam, documents), the grades, months and, if known, days when it is relevant, and conditions: goal, country, career, subject or creative programme.
2. `src/lib/roadmap.ts` picks the tasks for a career when the page is built.
3. `src/lib/timeline.ts` applies the grade, goal and country in the browser and places tasks on the timeline from today.

### Choosing and comparing programmes

Filter the university catalogue by a UNT subject pair, creative exams or separate admission. Each university also has a programme selector. The URL retains the profile and selected programme across language changes. Up to four comparison choices are saved locally using university and programme IDs, independent of language.

### Updating university cards

Edit `src/data/admissions.ts` to update programme fees and thresholds. Keep programme IDs stable within each university. The profile field determines the subject filter. Set programmeIds on dates or notes that apply only to certain programmes. An empty list keeps a general notice out of individual selections. Each reference uses the first calendar year of the intake or null when the source provides no year. Override feeRef per programme where necessary. Preserve the original billing period, currency and applicant category. Leave missing values undefined. Use result and rural only for completed grant competitions. Update individual deadlines in `universities.json`, related tasks in `roadmap.json` and annual national rules in `admission-rules.json`.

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
  app/[lang]/          pages: home, careers, roadmap, universities, simulator, calculator, test, trainer, abroad, account
  components/          UI components
  data/                careers, stories, traits, stages, subjects, universities, admission rules and roadmap tasks (JSON)
  i18n/                interface texts in three languages
  lib/                 data access, roadmap rules, simulator logic, stage engine, compass scoring, trainer, abroad budget and password rules
public/stage/          pixel-art characters and places
scripts/               one-time drawing of the pictures
```
