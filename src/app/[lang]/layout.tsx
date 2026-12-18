import { StudentProvider } from "@/components/Student";
import type { Metadata } from "next";
import { Onest, Unbounded } from "next/font/google";
import { Header } from "@/components/Header";
import { ComfortBoot } from "@/components/ComfortBoot";
import { SpeechBar } from "@/components/Listen";
import { OfflineStatus } from "@/components/Offline";
import { getI18n, LANGS } from "@/i18n";
import { comfortText } from "@/i18n/comfort";
import { basePath } from "@/lib/site";
import "../globals.css";

// cyrillic-ext contains the letters specific to Kazakh.
const onest = Onest({ subsets: ["latin", "cyrillic", "cyrillic-ext"], variable: "--font-onest" });
const unbounded = Unbounded({ subsets: ["latin"], variable: "--font-unbounded" });

export const dynamicParams = false;

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang, t } = getI18n((await params).lang);
  return {
    title: { default: t.meta.title, template: "%s | OneDay" },
    description: t.meta.description,
    // Lets phones add the site to the home screen as an app.
    manifest: `${basePath}/manifest-${lang}.json`,
    icons: { icon: `${basePath}/icon.svg`, apple: `${basePath}/app-icon-apple.png` },
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang, t } = getI18n((await params).lang);

  return (
    // The inline script adds the reading settings to <html> before React starts.
    <html lang={lang} className={`${onest.variable} ${unbounded.variable} antialiased`} suppressHydrationWarning>
      <body className="flex min-h-dvh flex-col">
        <ComfortBoot />
        <a href="#main" className="sr-only z-50 rounded-xl bg-ink px-5 py-3 font-bold text-white focus:not-sr-only focus:absolute focus:top-2 focus:left-2">{comfortText[lang].skip}</a>
        <StudentProvider lang={lang}>
        <OfflineStatus lang={lang} />
        <Header lang={lang} t={t} />
        <main id="main" tabIndex={-1} className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-12">{children}</main>
        <footer className="border-t border-line px-4 py-6 text-center text-sm text-muted">{t.footer}</footer>
        <SpeechBar lang={lang} />
        </StudentProvider>
      </body>
    </html>
  );
}
