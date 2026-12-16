import type { Metadata } from "next";
import { Compass } from "@/components/Compass";
import { PageTitle } from "@/components/PageTitle";
import { getI18n } from "@/i18n";
import { compassText } from "@/i18n/compass";
import { careers } from "@/lib/data";

type Props = PageProps<"/[lang]/test">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = getI18n((await params).lang);
  return { title: compassText[lang].title, description: compassText[lang].lead };
}

export default async function TestPage({ params }: Props) {
  const { lang } = getI18n((await params).lang);
  const t = compassText[lang];
  return (
    <>
      <PageTitle title={t.title} lead={t.lead} />
      <Compass lang={lang} careers={careers.map((c) => ({ id: c.id, icon: c.icon, title: c.title[lang] }))} />
    </>
  );
}
