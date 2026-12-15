"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Lang } from "@/i18n";

const LABELS: Record<Lang, { short: string; full: string }> = {
  en: { short: "EN", full: "English" },
  ru: { short: "RU", full: "Русский" },
  kk: { short: "ҚАЗ", full: "Қазақша" },
};

export function LanguageSwitcher({ lang, label }: { lang: Lang; label: string }) {
  // Keep the user on the same page: only the first URL segment changes.
  const rest = usePathname().split("/").slice(2).join("/");

  return (
    <nav aria-label={label} className="flex rounded-full bg-mist p-1 text-sm font-semibold">
      {(Object.keys(LABELS) as Lang[]).map((code) => (
        <Link
          key={code}
          href={`/${code}${rest ? `/${rest}` : ""}`}
          hrefLang={code}
          lang={code}
          aria-label={LABELS[code].full}
          aria-current={code === lang ? "true" : undefined}
          className={`flex h-9 min-w-11 items-center justify-center rounded-full px-2.5 ${
            code === lang ? "bg-ink text-white" : "text-muted hover:text-ink"
          }`}
        >
          {LABELS[code].short}
        </Link>
      ))}
    </nav>
  );
}
