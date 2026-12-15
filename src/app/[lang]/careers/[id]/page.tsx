import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getI18n } from "@/i18n";
import { careers, getCareer, subjects, universitiesFor } from "@/lib/data";

type Props = PageProps<"/[lang]/careers/[id]">;

export const dynamicParams = false;

export function generateStaticParams() {
  return careers.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang: langParam, id } = await params;
  const { lang } = getI18n(langParam);
  const career = getCareer(id);
  return career ? { title: career.title[lang], description: career.summary[lang] } : {};
}

export default async function CareerPage({ params }: Props) {
  const { lang: langParam, id } = await params;
  const { lang, t } = getI18n(langParam);
  const career = getCareer(id);
  if (!career) notFound();
  // Creative programmes have exams at the university instead of UNT profile subjects.
  const isCreative = career.entSubjects.length === 0;

  return (
    <>
      <Link href={`/${lang}/careers`} className="inline-block py-2 font-medium text-brand hover:underline">
        ← {t.careers.back}
      </Link>

      <div className="mt-2 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
        <span aria-hidden className="flex size-20 items-center justify-center rounded-2xl bg-mist text-5xl">
          {career.icon}
        </span>
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">{career.title[lang]}</h1>
          <p className="mt-2 text-lg text-muted">{career.summary[lang]}</p>
        </div>
      </div>

      <div className="mt-8 flex flex-col gap-4 rounded-2xl bg-sun p-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-medium">{t.careers.tryText}</p>
        <Link
          href={`/${lang}/simulator/${career.id}`}
          className="shrink-0 rounded-full bg-ink px-6 py-3 text-center font-bold text-white hover:bg-brand-dark"
        >
          {t.careers.try}
        </Link>
      </div>
      <Link
        href={`/${lang}/careers/${career.id}/roadmap`}
        className="mt-3 flex items-center justify-between gap-4 rounded-2xl border border-line p-5 transition-colors hover:border-brand hover:bg-mist"
      >
        <span>
          <span className="block text-lg font-bold">{t.roadmap.link}</span>
          <span className="block text-muted">{t.roadmap.linkText}</span>
        </span>
        <span aria-hidden className="text-2xl text-brand">
          →
        </span>
      </Link>

      <div className="mt-10 grid gap-10 md:grid-cols-[3fr_2fr]">
        <div className="space-y-10">
          <section>
            <h2 className="text-2xl font-bold">{t.careers.what}</h2>
            <p className="mt-3 text-lg leading-relaxed">{career.description[lang]}</p>
          </section>
          <section>
            <h2 className="text-2xl font-bold">{t.careers.tasks}</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-lg marker:text-brand">
              {career.tasks.map((task) => (
                <li key={task.en}>{task[lang]}</li>
              ))}
            </ul>
          </section>
        </div>

        <div className="space-y-10">
          <section>
            <h2 className="text-2xl font-bold">{t.careers.subjects}</h2>
            <p className="mt-3 flex flex-wrap items-center gap-2 text-lg font-bold text-brand-dark">
              {career.entSubjects.map((subject, i) => (
                <span key={subject} className="contents">
                  {i > 0 && <span className="text-muted">+</span>}
                  <span className="rounded-lg bg-mist px-3 py-2">{subjects[subject][lang]}</span>
                </span>
              ))}
              {isCreative && <span className="rounded-lg bg-mist px-3 py-2">{t.careers.creativeExams}</span>}
            </p>
            {career.entNote && <p className="mt-3">{career.entNote[lang]}</p>}
            <p className="mt-3 text-muted">{isCreative ? t.careers.compulsoryCreative : t.careers.compulsory}</p>
          </section>
          <section>
            <h2 className="text-2xl font-bold">{t.careers.where}</h2>
            <ul className="mt-3 divide-y divide-line border-y border-line">
              {universitiesFor(career).map((university) => (
                <li key={university.id}>
                  <Link href={`/${lang}/universities/${university.id}`} className="block py-3 hover:text-brand">
                    <span className="block font-semibold">{university.name[lang]}</span>
                    <span className="text-sm text-muted">
                      {university.city[lang]}, {t.universities.countries[university.country]}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </>
  );
}
