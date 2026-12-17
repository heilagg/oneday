import { getPairs, getSchools } from "@/lib/programmes";
import { Admissions, ForProgrammes } from "@/components/Admissions";
import type { Metadata } from "next";
import { AbroadLink } from "@/components/AbroadLink";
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
  const deadlines = deadlinesOf(university);
  const { dates } = t.roadmap;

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

      <a href="#deadlines" className="ml-5 inline-block py-2 font-semibold text-brand hover:underline">
        {labels.deadline} ↓
      </a>
      <Admissions id={id} lang={lang} schools={getSchools(lang)} pairs={getPairs(lang)}>

        <section id="deadlines" className="mt-10 scroll-mt-5">
          <h2 className="text-2xl font-bold">{labels.deadline}</h2>
          <ul className="mt-4 divide-y divide-line rounded-2xl border border-line">
            {deadlines.map(({ label, certainty, date, source, checked, programmeIds }) => (
              <ForProgrammes key={label.en} ids={programmeIds}>
                <li className="p-5">
                  <p className="text-muted">{label[lang]}</p>
                  <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-lg font-bold">
                    {date?.[lang]} <CertaintyTag value={certainty} labels={dates.certainty} />
                  </p>
                  <DateSource href={source} checked={checked} labels={checked ? dates : { ...dates, source: labels.website }} />
                </li>
              </ForProgrammes>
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
            {university.country !== "KZ" && <AbroadLink lang={lang} country={university.country} className="mt-4" />}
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
                    {deadlines
                      .filter((deadline) => deadline.step === step.type)
                      .map(({ label, certainty, date, programmeIds }) => (
                        <ForProgrammes key={label.en} ids={programmeIds}>
                          <p className="mt-1 text-muted">
                            {label[lang]}: {date && <strong className="text-ink">{date[lang]}</strong>}{" "}
                            <CertaintyTag value={certainty} labels={dates.certainty} />
                          </p>
                        </ForProgrammes>
                      ))}
                  </div>
                </li>
              ))}
            </ol>
          </section>
        )}
      </Admissions>
    </>
  );
}
