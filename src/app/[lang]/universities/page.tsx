import { getPairs, getSchools } from "@/lib/programmes";
import type { Metadata } from "next";
import { AbroadLink } from "@/components/AbroadLink";
import { PageTitle } from "@/components/PageTitle";
import { UniversityList } from "@/components/UniversityList";
import { getI18n } from "@/i18n";
import { universities } from "@/lib/data";

type Props = PageProps<"/[lang]/universities">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { t } = getI18n((await params).lang);
  return { title: t.universities.title, description: t.universities.lead };
}

export default async function UniversitiesPage({ params }: Props) {
  const { lang, t } = getI18n((await params).lang);
  const { all, kz, abroad, countries } = t.universities;

  return (
    <>
      <PageTitle title={t.universities.title} lead={t.universities.lead} />
      <AbroadLink lang={lang} className="mb-8 max-w-2xl" />
      <UniversityList
        labels={{ all, kz, abroad }}
        lang={lang}
        schools={getSchools(lang)}
        pairs={getPairs(lang)}
        descriptions={Object.fromEntries(universities.map(u => [u.id, {
          place: `${u.city[lang]}, ${countries[u.country]}`,
          about: u.about[lang],
        }]))}
      />
    </>
  );
}
