import Link from "next/link";
import { abroadText } from "@/i18n/abroad";
import { CareerGrid } from "@/components/CareerGrid";
import { OfflinePack } from "@/components/Offline";
import { getI18n } from "@/i18n";

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang, t } = getI18n((await params).lang);
  const start = [
    { href: `/${lang}/trainer`, icon: "📝", title: t.home.trainerTitle, text: t.home.trainerText },
    { href: `/${lang}/test`, icon: "🧭", title: t.home.testTitle, text: t.home.testText },
    { href: `/${lang}/calculator`, icon: "🎯", title: t.home.calcTitle, text: t.home.calcText },
    { href: `/${lang}/abroad`, icon: "✈️", title: abroadText[lang].title, text: abroadText[lang].promoText },
  ];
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
        <h2 className="mb-5 text-2xl font-bold sm:text-3xl">{t.home.start}</h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {start.map(({ href, icon, title, text }) => (
            <li key={href}>
              <Link href={href} className="flex h-full flex-col rounded-2xl border border-line p-5 transition-colors hover:border-brand hover:bg-mist">
                <span aria-hidden className="text-3xl">{icon}</span>
                <span className="mt-2 text-lg font-bold">{title} →</span>
                <span className="mt-1 text-muted">{text}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="mb-5 text-2xl font-bold sm:text-3xl">{t.home.pick}</h2>
        <CareerGrid lang={lang} section="simulator" />
      </section>

      <OfflinePack lang={lang} />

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
