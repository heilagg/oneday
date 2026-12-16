import type { Metadata } from "next";
import { UntCalculator } from "@/components/UntCalculator";
import { getI18n } from "@/i18n";
import { calculator } from "@/i18n/calculator";
import { getPairs, getSchools } from "@/lib/programmes";

type Props = PageProps<"/[lang]/calculator">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = getI18n((await params).lang);
  return { title: calculator[lang].nav, description: calculator[lang].lead };
}

export default async function CalculatorPage({ params }: Props) {
  const { lang, t } = getI18n((await params).lang);
  return <UntCalculator roadmapLabels={t.roadmap} lang={lang} schools={getSchools(lang)} pairs={getPairs(lang)} />;
}
