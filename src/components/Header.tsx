import { studentText } from "@/i18n/student";
import { calculator } from "@/i18n/calculator";
import { compassText } from "@/i18n/compass";
import { trainerText } from "@/i18n/trainer";
import Link from "next/link";
import type { Dictionary, Lang } from "@/i18n";
import { Comfort } from "./Comfort";
import { LanguageSwitcher } from "./LanguageSwitcher";

export function Header({ lang, t }: { lang: Lang; t: Dictionary }) {
  return (
    <header className="border-b border-line">
      <div className="relative mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-8 px-4 py-2 sm:px-6">
        <Link href={`/${lang}`} className="font-display py-2 text-lg font-bold">
          One<span className="rounded-md bg-sun px-1">Day</span>
        </Link>
        {/* On phones the menu is one row that scrolls sideways, so it does not push the page down. */}
        <nav className="order-last -mx-4 flex w-[calc(100%+2rem)] gap-x-4 overflow-x-auto px-4 text-sm font-medium whitespace-nowrap sm:mx-0 sm:w-full sm:flex-wrap sm:px-0 lg:order-none lg:w-auto lg:flex-1 lg:gap-x-5 lg:text-base">
          {[
            { href: "careers", label: t.nav.careers },
            { href: "test", label: compassText[lang].nav },
            { href: "trainer", label: trainerText[lang].nav },
            { href: "universities", label: t.nav.universities },
            { href: "calculator", label: calculator[lang].nav },
            { href: "roadmap", label: t.nav.roadmap },
            { href: "account", label: studentText[lang].title },
          ].map(({ href, label }) => (
            <Link key={href} href={`/${lang}/${href}`} className="py-2.5 hover:text-brand">
              {label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <LanguageSwitcher lang={lang} label={t.nav.language} />
          <Comfort lang={lang} />
        </div>
      </div>
      <p className="bg-sun-soft px-4 py-2 text-center text-sm font-medium">{t.intakeNotice}</p>
    </header>
  );
}
