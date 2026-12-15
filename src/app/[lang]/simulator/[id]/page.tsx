import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Simulator } from "@/components/Simulator";
import { getI18n } from "@/i18n";
import { careers, getCareer } from "@/lib/data";
import { getStories, getTraitTexts } from "@/lib/stories";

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

export default async function SimulatorPage({ params }: Props) {
  const { lang: langParam, id } = await params;
  const { lang, t } = getI18n(langParam);
  const career = getCareer(id);
  if (!career) notFound();

  return (
    <Simulator
      lang={lang}
      t={t.sim}
      career={{ id, icon: career.icon, title: career.title[lang] }}
      stories={getStories(id, lang)}
      traits={getTraitTexts(lang)}
    />
  );
}
