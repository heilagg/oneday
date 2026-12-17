import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageTitle } from "@/components/PageTitle";
import { Roadmap } from "@/components/Roadmap";
import { getI18n } from "@/i18n";
import { careers, getCareer } from "@/lib/data";
import { getRoadmap } from "@/lib/roadmap";
import { PlanGate } from "@/components/PlanGate";
import { signedIn } from "@/lib/session";
import { OPEN_ROADMAP_FOR_JUDGING } from "@/lib/judging";

type Props = PageProps<"/[lang]/careers/[id]/roadmap">;

export const dynamicParams = false;

export function generateStaticParams() {
  return careers.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang: langParam, id } = await params;
  const { lang, t } = getI18n(langParam);
  const career = getCareer(id);
  return career ? { title: `${t.roadmap.title}: ${career.title[lang]}`, description: t.roadmap.lead } : {};
}

export default async function RoadmapPage({ params }: Props) {
  const { lang: langParam, id } = await params;
  const { lang, t } = getI18n(langParam);
  const career = getCareer(id);
  if (!career) notFound();
  // The plan needs an account: guests get the sign-in form and no plan data (open during judging).
  const state = OPEN_ROADMAP_FOR_JUDGING ? "yes" : await signedIn();

  return (
    <>
      <Link
        href={`/${lang}/careers/${career.id}`}
        className="mb-2 inline-block py-2 font-medium text-brand hover:underline"
      >
        ← {t.roadmap.back}
      </Link>
      <p className="font-semibold text-brand-dark">
        <span aria-hidden>{career.icon}</span> {career.title[lang]}
      </p>
      <PageTitle title={t.roadmap.title} lead={t.roadmap.lead} />
      {state !== "yes" ? <PlanGate server={state} /> : (
      /* The choice lives in the URL, which is only known in the browser. */
      <Suspense fallback={<div className="min-h-96" />}>
        <Roadmap
          t={t.roadmap}
          countryNames={t.universities.countries}
          careerId={career.id}
          {...getRoadmap(career, lang)}
        />
      </Suspense>)}
    </>
  );
}
