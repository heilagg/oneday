import { studentText } from "@/i18n/student";
import { calculator } from "@/i18n/calculator";
import Link from "next/link";
import type { Dictionary, Lang } from "@/i18n";
import { LanguageSwitcher } from "./LanguageSwitcher";

export function Header({ lang, t }: { lang: Lang; t: Dictionary }) {
  return (
    <header className="border-b border-line">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-8 px-4 py-2 sm:px-6">
        <Link href={`/${lang}`} className="font-display py-2 text-lg font-bold">
          One<span className="rounded-md bg-sun px-1">Day</span>
        </Link>
        <nav className="order-last flex w-full flex-wrap gap-x-4 text-sm font-medium lg:order-none lg:w-auto lg:flex-1 lg:gap-x-5 lg:text-base">
          <Link href={`/${lang}/careers`} className="py-2.5 hover:text-brand">
            {t.nav.careers}
          </Link>
          <Link href={`/${lang}/universities`} className="py-2.5 hover:text-brand">
            {t.nav.universities}
          </Link>
          <Link href={`/${lang}/roadmap`} className="py-2.5 font-bold text-brand-dark hover:underline">
            {t.nav.roadmap}
          </Link>
          <Link href={`/${lang}/calculator`} className="py-2.5 font-bold text-brand-dark hover:underline">
            {calculator[lang].nav}
          </Link>
          <Link href={`/${lang}/account`} className="py-2.5 font-bold hover:text-brand">
            {studentText[lang].title}
          </Link>
        </nav>
        <LanguageSwitcher lang={lang} label={t.nav.language} />
      </div>
      <p className="bg-sun-soft px-4 py-2 text-center text-sm font-medium">{t.intakeNotice}</p>
    </header>
  );
}
