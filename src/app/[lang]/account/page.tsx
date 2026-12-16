import { Suspense } from "react";
import { getI18n } from "@/i18n";
import { studentText } from "@/i18n/student";
import { getPairs, getSchools } from "@/lib/programmes";
import { careers } from "@/lib/data";
import { Account } from "@/components/Account";

type Props = PageProps<"/[lang]/account">;

export async function generateMetadata({ params }: Props) {
  const { lang } = getI18n((await params).lang);
  return { title: studentText[lang].title, robots: { index: false }, referrer: "no-referrer" as const };
}
export default async function Page({ params }: Props) {
  const { lang, t } = getI18n((await params).lang);
  return <Suspense fallback={<p>{studentText[lang].loading}</p>}>
    <Account lang={lang} schools={getSchools(lang)} pairs={getPairs(lang)} roadmap={t.roadmap}
      careers={careers.map(c => ({ id: c.id, title: c.title[lang] }))} />
  </Suspense>;
}
