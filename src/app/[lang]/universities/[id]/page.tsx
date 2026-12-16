import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getI18n } from "@/i18n";
import { CertaintyTag } from "@/components/CertaintyTag";
import { DateSource } from "@/components/DateSource";
import { careersAt, deadlinesOf, getUniversity, universities } from "@/lib/data";

type Props = PageProps<"/[lang]/universities/[id]">;

export const dynamicParams = false;

export function generateStaticParams() {
  return universities.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang: langParam, id } = await params;
  const { lang } = getI18n(langParam);
  const university = getUniversity(id);
  return university ? { title: university.name[lang], description: university.about[lang] } : {};
}

export default async function UniversityPage({ params }: Props) {
  const { lang: langParam, id } = await params;
  const { lang, t } = getI18n(langParam);
  const university = getUniversity(id);
  if (!university) notFound();

  const labels = t.universities;
  const facts = [
    { label: labels.tuition, value: university.demo.tuition[lang] },
    { label: labels.score, value: university.demo.score[lang] },
  ];
  const deadlines = deadlinesOf(university);
  const { dates } = t.roadmap;
  const demoTag = (
    <span className="rounded bg-sun-soft px-1.5 py-0.5 text-xs font-semibold text-ink">{labels.example}</span>
  );

  return (
    <>
      <Link href={`/${lang}/universities`} className="inline-block py-2 font-medium text-brand hover:underline">
        ← {labels.back}
      </Link>

      <p className="mt-4 font-semibold text-brand-dark">
        {university.city[lang]}, {labels.countries[university.country]}
      </p>
      <h1 className="mt-1 max-w-3xl text-3xl font-extrabold tracking-tight sm:text-5xl">{university.name[lang]}</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed">{university.about[lang]}</p>
      <a
        href={university.website}
        target="_blank"
        rel="noreferrer"
        className="mt-3 inline-block py-2 font-semibold text-brand hover:underline"
      >
        {labels.website} ↗
      </a>

      <dl className="mt-6 grid divide-y divide-line rounded-2xl border border-line sm:grid-cols-2 sm:divide-x sm:divide-y-0">
        {facts.map(({ label, value }) => (
          <div key={label} className="p-5">
            <dt className="flex flex-wrap items-center gap-2 text-sm text-muted">
              {label} {demoTag}
            </dt>
            <dd className="mt-1 text-lg font-bold">{value}</dd>
          </div>
        ))}
      </dl>

      <section className="mt-10">
        <h2 className="text-2xl font-bold">{labels.deadline}</h2>
        <ul className="mt-4 divide-y divide-line rounded-2xl border border-line">
          {deadlines.map(({ label, certainty, date, source, checked }) => (
            <li key={label.en} className="p-5">
              <p className="text-muted">{label[lang]}</p>
              <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-lg font-bold">
                {date?.[lang]} <CertaintyTag value={certainty} labels={dates.certainty} />
              </p>
              <DateSource href={source} checked={checked} labels={checked ? dates : { ...dates, source: labels.website }} />
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-bold">{labels.programs}</h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          {careersAt(university).map((career) => (
            <li key={career.id}>
              <Link
                href={`/${lang}/careers/${career.id}`}
                className="flex min-h-11 items-center gap-2 rounded-full bg-mist px-4 font-semibold hover:text-brand"
              >
                <span aria-hidden>{career.icon}</span> {career.title[lang]}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {university.admissionSteps && (
        <section className="mt-12 max-w-3xl">
          <h2 className="text-2xl font-bold">{labels.plan}</h2>
          <p className="mt-2 text-muted">{labels.planText}</p>
          <ol className="mt-6">
            {university.admissionSteps.map((step, i) => (
              <li key={step.type} className="relative flex gap-4 pb-8 last:pb-0">
                {i < university.admissionSteps!.length - 1 && (
                  <span aria-hidden className="absolute top-10 bottom-0 left-5 w-0.5 -translate-x-1/2 bg-line" />
                )}
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand font-bold text-white">
                  {i + 1}
                </span>
                <div className="pt-1.5">
                  <h3 className="text-xl font-bold">{labels.steps[step.type]}</h3>
                  <p className="mt-1 text-lg leading-relaxed">{step.text[lang]}</p>
                  {step.type === "funding" && university.scholarshipUrl && (
                    <a
                      href={university.scholarshipUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-block py-2 font-semibold text-brand hover:underline"
                    >
                      {labels.scholarship} ↗
                    </a>
                  )}
                  {step.demoTiming && (
                    <p className="mt-1 text-muted">
                      {labels.timing}: {step.demoTiming[lang]} {demoTag}
                    </p>
                  )}
                  {deadlines
                    .filter((deadline) => deadline.step === step.type)
                    .map(({ label, certainty, date }) => (
                      <p key={label.en} className="mt-1 text-muted">
                        {label[lang]}: {date && <strong className="text-ink">{date[lang]}</strong>}{" "}
                        <CertaintyTag value={certainty} labels={dates.certainty} />
                      </p>
                    ))}
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}
    </>
  );
}
