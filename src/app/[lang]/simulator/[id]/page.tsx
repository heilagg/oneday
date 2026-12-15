import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Simulator } from "@/components/Simulator";
import { getI18n, type Lang } from "@/i18n";
import { careers, getCareer, type Career } from "@/lib/data";
import { getSample } from "@/lib/sample";

type Props = PageProps<"/[lang]/simulator/[id]">;

export const dynamicParams = false;

export function generateStaticParams() {
  return careers.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang: langParam, id } = await params;
  const { lang, t } = getI18n(langParam);
  const career = getCareer(id);
  return career ? { title: `${career.title[lang]}: ${t.sim.label}`, description: t.sim.intro } : {};
}

const toInfo = (career: Career, lang: Lang) => ({ id: career.id, icon: career.icon, title: career.title[lang] });

export default async function SimulatorPage({ params }: Props) {
  const { lang: langParam, id } = await params;
  const { lang, t } = getI18n(langParam);
  const career = getCareer(id);
  const sampleCareer = getCareer("programmer");
  if (!career || !sampleCareer) notFound();

  return (
    <Simulator
      lang={lang}
      t={t.sim}
      career={toInfo(career, lang)}
      sampleCareer={toInfo(sampleCareer, lang)}
      sample={getSample(lang)}
    />
  );
}
