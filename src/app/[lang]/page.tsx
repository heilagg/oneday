import { getI18n } from "@/i18n";

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { t } = getI18n((await params).lang);

  return (
    <section className="max-w-2xl">
      <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl">{t.home.title}</h1>
      <p className="mt-4 text-lg text-muted">{t.home.lead}</p>
    </section>
  );
}
