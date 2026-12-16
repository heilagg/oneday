"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useSyncExternalStore } from "react";
import type { Dictionary } from "@/i18n";
import type { getRoadmap, RoadmapTask } from "@/lib/roadmap";
import {
  buildTimeline,
  GOALS,
  GRADES,
  matchesChoice,
  type Certainty,
  type Choice,
  type Entry,
  type Period,
  type TaskType,
} from "@/lib/timeline";
import { Checklist } from "./Checklist";
import { DateSource } from "./DateSource";

type Labels = Dictionary["roadmap"];
type Props = {
  t: Labels;
  countryNames: Record<string, string>;
  careerId: string;
} & ReturnType<typeof getRoadmap>;

const TYPE_STYLE: Record<TaskType, { icon: string; card: string; tag: string }> = {
  study: { icon: "📘", card: "border-l-study", tag: "bg-study-soft text-study" },
  exam: { icon: "📝", card: "border-l-exam", tag: "bg-exam-soft text-exam" },
  documents: { icon: "📄", card: "border-l-documents", tag: "bg-documents-soft text-documents" },
};

const externalLink = "inline-block py-2 font-semibold text-brand hover:underline";

// The server does not know the visitor's date, so the plan is drawn only in the browser.
const subscribe = () => () => {};
const getToday = () => new Date().toDateString();

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

const fill = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (_, name) => String(values[name]));

// Month names come from our dictionary: some browsers have none for Kazakh.
const monthsText = ({ from, to }: Period, { months }: Labels) =>
  from === to ? months[from - 1] : `${months[from - 1]} - ${months[to - 1]}`;

/** "13 - 20 July", "by 15 May 2027", "from 12 October 2026" or just the months when no day is known. */
function periodText({ period, year, certainty }: Entry<RoadmapTask>, t: Labels, time?: string) {
  const { from, to, days } = period;
  const { dates } = t;
  // Dates set by rules are the same every year, so a year is shown only for announced ones.
  const withYear = (text: string, y = year) =>
    certainty === "confirmed" ? fill(dates.withYear, { date: text, year: y }) : text;
  const day = (d: number, month: number) => `${d} ${dates.monthsOf[month - 1]}`;

  if (!days) {
    return certainty === "unknown" ? fill(dates.guide, { months: monthsText(period, t) }) : withYear(monthsText(period, t));
  }
  const [first, last] = days;
  if (last === null) return fill(dates.from, { date: withYear(day(first ?? 1, from), from > to ? year - 1 : year) });
  const end = withYear(first === null || from !== to ? day(last, to) : `${first} - ${day(last, to)}`);
  const text =
    first === null ? fill(dates.until, { date: end }) : from === to ? end : `${day(first, from)} - ${end}`;
  return time ? `${text}, ${fill(dates.time, { time })}` : text;
}

/** Reads the answers from the URL, so a plan can be shared and survives a language change. */
function useChoice(countries: string[]): Partial<Choice> {
  const params = useSearchParams();
  const country = params.get("country") ?? "";
  return {
    grade: GRADES.find((grade) => String(grade) === params.get("grade")),
    goal: GOALS.find((goal) => goal === params.get("goal")),
    // With a single option there is nothing to choose.
    country: countries.length === 1 ? countries[0] : countries.find((code) => code === country),
  };
}

function choose(name: string, value: string) {
  const params = new URLSearchParams(window.location.search);
  params.set(name, value);
  window.history.replaceState(null, "", `?${params}`);
}

export function Roadmap({ t, countryNames, careerId, tasks, checklist, bolashak, universities }: Props) {
  const today = useSyncExternalStore(subscribe, getToday, () => null);
  const countries = [...new Set(universities.map((u) => u.country))].filter((code) => code !== "KZ");
  const { grade, goal, country } = useChoice(countries);
  const ready = grade && goal && (goal !== "abroad" || country);

  return (
    <>
      <div className="space-y-6 rounded-3xl bg-mist p-5 sm:p-8">
        <Question
          label={t.grade}
          name="grade"
          value={grade && String(grade)}
          options={GRADES.map((n) => ({ value: String(n), label: t.gradeOption.replace("{n}", String(n)) }))}
        />
        <Question
          label={t.goal}
          name="goal"
          value={goal}
          options={GOALS.map((value) => ({ value, label: t.goals[value] }))}
        />
        {goal === "abroad" && (
          <Question
            label={t.country}
            name="country"
            value={country}
            options={countries.map((value) => ({ value, label: countryNames[value] }))}
          />
        )}
      </div>

      {today === null || !ready ? (
        <p className="mt-10 text-center text-lg text-muted">{t.choose}</p>
      ) : (
        <Plan
          key={`${grade}-${goal}-${country}`}
          choice={{ grade, goal, country }}
          today={new Date(today)}
          {...{ t, careerId, tasks, checklist, bolashak, universities }}
        />
      )}
    </>
  );
}

type QuestionProps = {
  label: string;
  name: string;
  value?: string;
  options: { value: string; label: string }[];
};

function Question({ label, name, value, options }: QuestionProps) {
  return (
    <fieldset>
      <legend className="text-lg font-bold">{label}</legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={value === option.value}
            onClick={() => choose(name, option.value)}
            className={`min-h-11 cursor-pointer rounded-full px-5 py-2 font-semibold ${
              value === option.value ? "bg-ink text-white" : "bg-white hover:text-brand"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

type PlanProps = Omit<Props, "countryNames"> & { choice: Choice; today: Date };

function Plan({ t, careerId, choice, today, tasks, checklist, bolashak, universities }: PlanProps) {
  const months = buildTimeline(tasks, choice, {
    year: today.getFullYear(),
    month: today.getMonth() + 1,
    day: today.getDate(),
  });
  const target = choice.goal === "abroad" ? choice.country : "KZ";

  return (
    <div className="rise">
      <section id="where" className="mt-8">
        <h2 className="font-bold">{t.where}</h2>
        <ul className="mt-2 flex flex-wrap gap-x-5">
          {universities
            .filter((u) => u.country === target)
            .map((u) => (
              <li key={u.href}>
                <Link href={u.href} className={externalLink}>
                  {u.name}
                </Link>
              </li>
            ))}
        </ul>
      </section>

      <ul className="mt-6 flex flex-wrap gap-2">
        {(Object.keys(TYPE_STYLE) as TaskType[]).map((type) => (
          <li key={type}>
            <TypeTag type={type} t={t} />
          </li>
        ))}
      </ul>

      <ol className="mt-8">
        {months.map(({ year, month, grade, entries }, i) => (
          <li key={`${year}-${month}`}>
            {(i === 0 || months[i - 1].grade !== grade) && (
              <h2 className={`mb-5 text-2xl font-bold ${i > 0 ? "pt-4" : ""}`}>
                {grade > 11 ? t.after : t.gradeOption.replace("{n}", String(grade))}
              </h2>
            )}
            <div className="relative border-l-2 border-line pb-10 pl-6 sm:ml-2 sm:pl-8">
              <span
                aria-hidden
                className={`absolute top-1 -left-[0.6875rem] size-5 rounded-full border-4 border-white ${
                  i === 0 ? "bg-sun ring-4 ring-sun" : "bg-brand"
                }`}
              />
              <h3 className="flex flex-wrap items-center gap-3 text-xl font-bold">
                {capitalize(t.months[month - 1])} {year}
                {i === 0 && <span className="rounded-full bg-sun px-3 py-1 text-sm">📍 {t.here}</span>}
              </h3>
              {entries.length === 0 && <p className="mt-3 text-muted">{t.empty}</p>}
              <ul className="mt-4 space-y-3">
                {entries.map((entry) => (
                  <TaskCard key={entry.task.id} entry={entry} isPaid={choice.goal === "paid"} t={t} />
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ol>

      <p className="rounded-3xl bg-sun p-6 text-center text-2xl font-extrabold">🎓 {t.finish}</p>

      <section className="mt-12">
        <h2 className="text-2xl font-bold">{t.checklist}</h2>
        <p className="mt-2 text-muted">{t.checklistText}</p>
        <Checklist
          storageKey={`checklist-${careerId}`}
          items={checklist.filter((item) => matchesChoice(item, choice))}
          readyLabel={t.ready}
        />
      </section>

      <section className="sky-dusk mt-12 rounded-3xl p-6 sm:p-8">
        <h2 className="text-2xl font-bold">{bolashak.title}</h2>
        <p className="mt-3 max-w-3xl text-lg leading-relaxed">{bolashak.text}</p>
        <a href={bolashak.link} target="_blank" rel="noreferrer" className="mt-2 inline-block py-2 font-bold underline">
          {t.source} ↗
        </a>
      </section>
    </div>
  );
}

function TypeTag({ type, t }: { type: TaskType; t: Labels }) {
  const { icon, tag } = TYPE_STYLE[type];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-bold ${tag}`}>
      <span aria-hidden>{icon}</span> {t.types[type]}
    </span>
  );
}

type TaskCardProps = { entry: Entry<RoadmapTask>; isPaid: boolean; t: Labels };

const CERTAINTY_STYLE: Record<Certainty, string> = {
  confirmed: "bg-brand text-white",
  annual: "bg-mist text-ink",
  unknown: "bg-sun-soft text-ink",
};

function TaskCard({ entry, isPaid, t }: TaskCardProps) {
  const { task, certainty, status, repeated } = entry;
  const known = certainty === "confirmed" || certainty === "annual";
  const when = periodText(entry, t, task.dates?.time);
  const exampleTag = (
    <span className="rounded bg-sun-soft px-1.5 py-0.5 text-xs font-semibold whitespace-nowrap">{t.example}</span>
  );

  return (
    <li className={`rounded-2xl border border-l-8 border-line p-4 sm:p-5 ${TYPE_STYLE[task.type].card}`}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted">
        <TypeTag type={task.type} t={t} />
        {status === "catch-up" ? (
          <span className="font-bold text-ink">{t.catchUp}</span>
        ) : (
          <span className={known ? "font-bold text-ink" : undefined}>
            {repeated ? `${t.again}: ${when}` : capitalize(when)}
          </span>
        )}
        {certainty && (
          <span className={`rounded px-1.5 py-0.5 text-xs font-semibold ${CERTAINTY_STYLE[certainty]}`}>
            {t.dates.certainty[certainty]}
          </span>
        )}
      </div>
      <h4 className={repeated ? "mt-2 font-bold" : "mt-2 text-lg font-bold"}>{task.title}</h4>

      {/* A task that continues in the next grade was already explained above. */}
      {!repeated && (
        <>
          {status === "late" && certainty && (
            <p className="mt-2 rounded-xl bg-sun-soft p-3 font-semibold">{t.dates.over[certainty]}</p>
          )}
          <p className="mt-1 leading-relaxed">{task.text}</p>
          {known && task.dates?.details && <p className="mt-2 rounded-xl bg-mist p-3">{task.dates.details}</p>}
          {task.list && (
            <ul className="mt-2 list-disc space-y-1 pl-5 marker:text-brand">
              {task.list.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
          {task.demo && (
            <p className="mt-2 font-semibold">
              {task.demo} {exampleTag}
            </p>
          )}
          {task.minScore && (
            <p className="mt-2">
              {isPaid ? t.minScorePaid : t.minScore}: <strong>{task.minScore}</strong> {exampleTag}
            </p>
          )}
          {known && task.dates && (
            <DateSource href={task.dates.source} checked={task.dates.checked} labels={t.dates} />
          )}
          {task.link && task.link !== (known && task.dates?.source) && (
            <a href={task.link} target="_blank" rel="noreferrer" className={externalLink}>
              {certainty === "unknown" ? t.checkDates : t.source} ↗
            </a>
          )}
          {certainty === "unknown" && !task.link && (
            <a href="#where" className={externalLink}>
              {t.dates.seeUniversities} ↑
            </a>
          )}
        </>
      )}
    </li>
  );
}
