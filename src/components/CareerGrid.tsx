import Link from "next/link";
import { getI18n, type Lang } from "@/i18n";
import { careers } from "@/lib/data";
import { hasStories } from "@/lib/stories";

/** Career tiles. `section` decides where a tile leads. */
export function CareerGrid({ lang, section }: { lang: Lang; section: "careers" | "simulator" }) {
  const { t } = getI18n(lang);
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {careers.map((career) => (
        <li key={career.id}>
          <Link
            href={`/${lang}/${section}/${career.id}`}
            className="flex h-full items-start gap-4 rounded-2xl border border-line p-4 transition-colors hover:border-brand hover:bg-mist"
          >
            <span aria-hidden className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-mist text-3xl">
              {career.icon}
            </span>
            <span>
              <span className="block text-lg font-bold">{career.title[lang]}</span>
              <span className="mt-1 block text-muted">{career.summary[lang]}</span>
              {section === "simulator" && (
                <span
                  className={`mt-2 inline-block rounded-full px-3 py-1 text-sm font-semibold ${
                    hasStories(career.id) ? "bg-sun" : "bg-mist text-muted"
                  }`}
                >
                  {hasStories(career.id) ? `🎮 ${t.sim.animated}` : t.sim.soon}
                </span>
              )}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
