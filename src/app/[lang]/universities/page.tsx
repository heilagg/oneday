import type { Metadata } from "next";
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
      <UniversityList
        labels={{ all, kz, abroad }}
        items={universities.map((u) => ({
          id: u.id,
          href: `/${lang}/universities/${u.id}`,
          name: u.name[lang],
          place: `${u.city[lang]}, ${countries[u.country]}`,
          about: u.about[lang],
          abroad: u.country !== "KZ",
        }))}
      />
    </>
  );
}
