import Link from "next/link";
import { Suspense } from "react";
import { PageTitle } from "@/components/PageTitle";
import { RoadmapBuilder } from "@/components/RoadmapBuilder";
import { getI18n } from "@/i18n";
import { studentText } from "@/i18n/student";
import { PlanGate } from "@/components/PlanGate";
import { signedIn } from "@/lib/session";
import { OPEN_ROADMAP_FOR_JUDGING } from "@/lib/judging";

type Props = PageProps<"/[lang]/roadmap">;

export async function generateMetadata({ params }: Props) {
  const { t } = getI18n((await params).lang);
  return { title: t.roadmap.title, description: t.roadmap.intro };
}

export default async function RoadmapPage({ params }: Props) {
  const { lang, t } = getI18n((await params).lang);
  // The plan needs an account: guests get the sign-in form and no plan data (open during judging).
  const state = OPEN_ROADMAP_FOR_JUDGING ? "yes" : await signedIn();
  if (state !== "yes") return <><PageTitle title={t.roadmap.title} lead={t.roadmap.intro} /><PlanGate server={state} /></>;
  return (
    <>
      <PageTitle title={t.roadmap.title} lead={t.roadmap.intro} />
      <div className="mb-6 flex flex-wrap items-center gap-x-5 gap-y-2">
        <Link href={`/${lang}/calculator`} className="rounded-xl bg-study-soft px-4 py-3 font-bold text-brand-dark hover:underline">
          {t.roadmap.byScore} →
        </Link>
        <Link href={`/${lang}/account`} className="py-3 font-bold text-brand-dark hover:underline">
          {studentText[lang].plans} →
        </Link>
      </div>
      <Suspense fallback={<p>{studentText[lang].loading}</p>}>
        <RoadmapBuilder lang={lang} t={t.roadmap} countryNames={t.universities.countries} />
      </Suspense>
    </>
  );
}
