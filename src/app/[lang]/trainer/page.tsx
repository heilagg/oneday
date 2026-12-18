import type { Metadata } from "next";
import { PageTitle } from "@/components/PageTitle";
import { OfflinePack } from "@/components/Offline";
import { Trainer } from "@/components/Trainer";
import { getI18n } from "@/i18n";
import { trainerText } from "@/i18n/trainer";

type Props = PageProps<"/[lang]/trainer">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = getI18n((await params).lang);
  return { title: trainerText[lang].title, description: trainerText[lang].lead };
}

export default async function TrainerPage({ params }: Props) {
  const { lang } = getI18n((await params).lang);
  return (
    <>
      <PageTitle title={trainerText[lang].title} lead={trainerText[lang].lead} />
      <Trainer lang={lang} />
      <OfflinePack lang={lang} />
    </>
  );
}
