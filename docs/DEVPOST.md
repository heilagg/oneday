# Devpost submission text

Everything below is ready to paste into the Devpost form, section by section. Only two things are not in this file, because they exist only in your own accounts: the Submission ID from your Hackathon registration and the link to the video.

---

**Project name:** OneDay

**Tagline (under 200 characters):** Free exam prep and career days for students in Kazakhstan who cannot afford a tutor: in their own language, read aloud, and without internet.

**Track:** Accessible Education. Opt in to: Best Accessible Education Project, Best Design.

**Team:** solo entry.

**Submission ID:** paste the code from your Hackathon registration.

**Link ("Try it out"):** https://azhakenov.kz/malika/

**Video:** paste the YouTube or Vimeo link (up to 3 minutes).

---

## Note for judges

For judging, the personal admission roadmap is open without an account, so you can try every feature without registering. The online demo is a static copy without the account server, so sign-in and saving a plan are switched off there; everything else works. Accounts run in the full version, which needs a server and a database. The video was also recorded without signing in. In the released app the roadmap is only available after signing in, to keep each student's plan and progress private to them.

## Inspiration

In Kazakhstan you choose your future at 15 or 16. In grade 10 you pick two profile subjects for the UNT, the national entrance test, and that pair decides which majors stay open. Most students make the choice without ever seeing what the job is like.

The information that should help is scattered: university rules on dozens of websites, admission dates that change every year, scholarship rules in one language only. For studying abroad it is harder still. According to DAAD's 2026 data sheet on Kazakhstan, 75,396 students from Kazakhstan study abroad, about 12% of all students, and the top destinations are Russia, Turkey, Czechia, Kyrgyzstan and the USA. Yet a school leaver has to find out alone whether an 11-year Kazakh school certificate is even accepted, what the full cost is and which documents to start preparing a year ahead.

Families who can pay for a tutor and an education agency get this help. Everyone else meets barriers one after another: no money, no good connection in the village, materials in the wrong language, or long texts that are hard to read with dyslexia or low vision. OneDay is built to remove these barriers.

## What it does

OneDay helps a student study for the exam, see what the exam is for, and plan the way there:

- **UNT trainer.** The three compulsory subjects: mathematical literacy (generated tasks for all 10 topics of the specification), reading literacy and history of Kazakhstan, with an explanation after every answer, mock tests in the official format and spaced review of mistakes.
- **Career compass.** A 15-minute test that combines five signals instead of only asking what you like: interests, real school results and achievements, eight short ability tasks, work values and practical conditions such as shifts or study length. It shows the best-fitting careers with reasons and possible concerns.
- **One day in a career.** 10 careers, each playable as a small pixel-art game: people talk in speech bubbles, you make decisions, and every choice shows what happened next and an honest detail about the job. Short days take about 5 minutes; every career also has a long day of 35 situations where earlier decisions come back.
- **Score calculator.** Compares a UNT score with programme thresholds at 8 universities in Kazakhstan. Every fee and score shows its year and links to its official source.
- **Applying abroad.** For 9 universities in Turkey, South Korea, Czechia, China, Hungary, Russia, the USA, the UK and Germany: whether a Kazakh school certificate is enough (with the exact rule), a budget for the whole study converted to tenge (tuition, living, visa, apostille, exams), how much money the visa requires and a document checklist split into steps done in Kazakhstan and steps for the chosen country.
- **Personal admission roadmap.** Pick a career, grade and goal (state grant, paid study or abroad) and get a month-by-month plan from today to enrolment, built from 93 tasks. Every date says how certain it is: confirmed for this year, set by annual rules, or not announced yet.

Accessibility features work across the site:

- **Read aloud.** Questions, answers, explanations, career days and whole pages can be heard, with the current sentence and word marked. A student can do the trainer by ear: new questions are read automatically if they choose so.
- **Reading settings for dyslexia and low vision.** Text up to 150%, wider spacing between letters, words and lines, a cream or high-contrast black background and a reading ruler.
- **Without internet.** One button saves the site to the phone, about 11 MB with pictures or 2 MB without. The trainer, the test, career days, universities and the plan then open with no connection. A broken download continues where it stopped.
- **Without a mouse.** Answers can be chosen with arrows, letters or numbers, and results are announced to screen readers.
- **More time.** Mock tests can run one and a half times longer.
- **Three languages.** Everything is available in Kazakh, Russian and English. Most career resources exist in only one of them.
- **Built for phones.** Pages are designed for a narrow screen first.
- **Free and instant.** Nothing is generated at runtime, so there are no API costs, no waiting and the same quality for every student.
- **No account needed for most of it.** Career days, the test, the trainer, the calculator and the university catalogue work for guests. An account is only needed to keep a roadmap and saved lists. (During judging, the roadmap itself is open to guests too.)
- **Honest data.** A figure is shown as real only when it has an official source. Where nothing official exists, the site says so and lets the student enter their own number instead of guessing.

## How I built it

- **Next.js 16 (App Router), React 19, TypeScript and Tailwind CSS 4.** Content pages are generated in advance.
- **Career days run on a small stage engine on an HTML canvas.** Stories are data files with conditions, so a decision in the morning can change what happens in the afternoon.
- **The roadmap is rule-based.** Each task knows its grades, months, days when known, and conditions such as goal, country, career or subject. The browser places the tasks on a timeline from today. Missed tasks move to "catch up now", and missed deadlines get a warning.
- **Accounts use Better Auth and PostgreSQL.** They have email verification, rate limiting and a password check that refuses common, predictable and personal passwords. Stored data is validated with zod on the server.
- **All research is written up with sources.** Admission rules, fees and dates were collected from official university and government pages, and the research notes are in the repository. 46 unit tests check the data and logic, including that every abroad figure has a source and that the budget math matches official totals (for example, MIT's 92,760 USD cost of attendance).

## Challenges I ran into

- **Official information is hard to reach.** Some official pages block automated reading. Some PDFs are scanned, and some prices exist only in university orders. Tomsk State University's prices, for example, were inside a 2026 tuition order with separate columns for Russian citizens, neighbouring countries and other foreigners. When a fact could not be confirmed, I marked it as unknown rather than publish a number from a blog.
- **Rules change every year.** A date from 2026 is not a date for 2027. Every date therefore carries its certainty level and the day it was checked.
- **Three languages and one source of truth.** Every text, from career descriptions to visa rules, exists in three languages. Tests fail if a translation is missing.

- **Voices differ on every device.** Some report each word they read and some do not, and many devices have no Kazakh voice at all. The site marks the word when it can and the sentence when it cannot. When there is no Kazakh voice, it says so instead of reading Kazakh with a Russian one.

## Accomplishments that I'm proud of

- **It opens with the network switched off.** In a test with the server stopped completely, the saved trainer, career days, universities and the plan still opened.
- **The whole path in one place.** A student can go from choosing a career to a dated admission plan, including studying abroad.
- **Career days that feel like a day, not a quiz.** They also show the less glamorous parts of each job.
- **Honesty.** Every number is either sourced or clearly marked as unknown.

## What I learned

- **How admission really works.** It differs across nine countries, and an "11-year vs 12-year school" rule can decide everything for a student from Kazakhstan.
- **A deadline is not a fact unless it has a year and a source.**
- **Trust comes from showing uncertainty.** Hiding it does not build trust.

## What's next

- **Review by native speakers.** The Kazakh translations should be checked by a native speaker.
- **Testing with real students.** I want to test the site with students in grades 9-11 in different regions, including blind students and students with dyslexia. So far the trainer has been tested with a keyboard, but not by them and not with a full screen reader pass.
- **Recorded Kazakh audio.** A native speaker reading the texts would help on devices without a Kazakh voice.
- **More careers and universities.** I also want to update the data for the 2027/28 admission rules as they are published.
- **School counsellor view.** It would let a school counsellor follow a class's plans.

## Built with

web-speech-api · service-worker · nextjs · react · typescript · tailwindcss · canvas · better-auth · postgresql · zod · node.js

## How AI was used

- **My part.** The idea, the audience and the product decisions are mine: which careers, countries and features to build and in what order, the rules for data (every fact needs an official source, and anything unconfirmed is marked as unknown), the security rules (no secrets in the code, no AI calls while the site runs) and the three languages. I tested the site myself and asked for fixes where something was wrong or unclear.
- **Coding assistant.** Claude Code, an AI coding assistant, wrote most of the code and the tests under my direction. It also helped find official sources for admission rules, fees and dates and cross-check them.
- **Kazakh translation.** The Kazakh texts are AI-assisted translations and are marked as such on the site. They still need review by a native speaker.
- **Pictures.** The pixel-art people and places in the career days were generated with AI image models from written descriptions (`scripts/stage-prompts.json`). Scripts in the repository then cut out the backgrounds and line up the poses. They are not hand-drawn.
- **No AI while the site runs.** OneDay does not call any AI service. All stories, results and plans are written in advance.
