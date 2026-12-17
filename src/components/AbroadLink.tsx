import Link from "next/link";
import type { Lang } from "@/i18n";
import { abroadText } from "@/i18n/abroad";

/** Entry to the abroad guide from university cards, the catalogue and the roadmap. */
export function AbroadLink({ lang, country, className = "" }: { lang: Lang; country?: string; className?: string }) {
  const t = abroadText[lang];
  return (
    <Link href={`/${lang}/abroad${country ? `?country=${country}` : ""}`}
      className={`block rounded-2xl border border-brand bg-study-soft p-4 transition-colors hover:bg-mist ${className}`}>
      <span className="text-lg font-bold">✈️ {t.promo} →</span>
      <span className="mt-1 block text-muted">{t.promoText}</span>
    </Link>
  );
}
