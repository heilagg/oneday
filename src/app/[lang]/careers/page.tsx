import type { Metadata } from "next";
import { CareerGrid } from "@/components/CareerGrid";
import { PageTitle } from "@/components/PageTitle";
import { getI18n } from "@/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/careers">): Promise<Metadata> {
  const { t } = getI18n((await params).lang);
  return { title: t.careers.title, description: t.careers.lead };
}

export default async function CareersPage({ params }: PageProps<"/[lang]/careers">) {
  const { lang, t } = getI18n((await params).lang);

  return (
    <>
      <PageTitle title={t.careers.title} lead={t.careers.lead} />
      <CareerGrid lang={lang} section="careers" />
    </>
  );
}
