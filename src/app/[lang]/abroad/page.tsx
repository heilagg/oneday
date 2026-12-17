import type { Metadata } from "next";
import { AbroadGuide, type AbroadProgramme } from "@/components/AbroadGuide";
import { PageTitle } from "@/components/PageTitle";
import { abroadCountries } from "@/data/abroad";
import { admissions } from "@/data/admissions";
import { getI18n } from "@/i18n";
import { abroadText } from "@/i18n/abroad";
import { tuitionPerYear } from "@/lib/abroad";
import { universities } from "@/lib/data";

type Props = PageProps<"/[lang]/abroad">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = getI18n((await params).lang);
  return { title: abroadText[lang].title, description: abroadText[lang].lead };
}

export default async function AbroadPage({ params }: Props) {
  const { lang, t } = getI18n((await params).lang);
  // Tuition comes from the university cards, where every fee has its own source.
  const schools = Object.fromEntries(abroadCountries.map(({ university }) => {
    const u = universities.find((x) => x.id === university)!;
    const intake = admissions[university];
    const programmes: AbroadProgramme[] = (intake?.programmes ?? []).map((p) => ({
      id: p.id,
      name: typeof p.name === "string" ? p.name : p.name[lang],
      perYear: p.fee === undefined ? null : tuitionPerYear(p.fee, intake.period),
      currency: intake.currency,
    }));
    return [university, { id: u.id, name: u.name[lang], programmes }];
  }));
  return (
    <>
      <PageTitle title={abroadText[lang].title} lead={abroadText[lang].lead} />
      <AbroadGuide lang={lang} countryNames={t.universities.countries} schools={schools} />
    </>
  );
}
