import Link from "next/link";
import { CareerGrid } from "@/components/CareerGrid";
import { getI18n } from "@/i18n";

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang, t } = getI18n((await params).lang);
  const links = [
    { href: `/${lang}/careers`, title: t.home.careersTitle, text: t.home.careersText },
    { href: `/${lang}/universities`, title: t.home.universitiesTitle, text: t.home.universitiesText },
  ];

  return (
    <>
      <section className="sky-day rounded-3xl p-6 sm:p-12">
        <h1 className="max-w-3xl text-4xl font-extrabold tracking-tight sm:text-6xl">{t.home.title}</h1>
        <p className="mt-4 max-w-xl text-lg leading-relaxed">{t.home.lead}</p>
      </section>

      <section className="mt-10">
        <h2 className="mb-5 text-2xl font-bold sm:text-3xl">{t.home.pick}</h2>
        <CareerGrid lang={lang} section="simulator" />
      </section>

      <section className="mt-12 grid gap-x-10 border-t border-line sm:grid-cols-2">
        {links.map(({ href, title, text }) => (
          <Link key={href} href={href} className="group py-6">
            <span className="text-xl font-bold text-brand group-hover:underline">{title} →</span>
            <span className="mt-1 block text-muted">{text}</span>
          </Link>
        ))}
      </section>
    </>
  );
}
