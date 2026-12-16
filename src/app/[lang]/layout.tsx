import { StudentProvider } from "@/components/Student";
import type { Metadata } from "next";
import { Onest, Unbounded } from "next/font/google";
import { Header } from "@/components/Header";
import { getI18n, LANGS } from "@/i18n";
import "../globals.css";

// cyrillic-ext contains the letters specific to Kazakh.
const onest = Onest({ subsets: ["latin", "cyrillic", "cyrillic-ext"], variable: "--font-onest" });
const unbounded = Unbounded({ subsets: ["latin"], variable: "--font-unbounded" });

export const dynamicParams = false;

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { t } = getI18n((await params).lang);
  return {
    title: { default: t.meta.title, template: "%s | OneDay" },
    description: t.meta.description,
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang, t } = getI18n((await params).lang);

  return (
    <html lang={lang} className={`${onest.variable} ${unbounded.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col">
        <StudentProvider lang={lang}>
        <Header lang={lang} t={t} />
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-12">{children}</main>
        <footer className="border-t border-line px-4 py-6 text-center text-sm text-muted">{t.footer}</footer>
        </StudentProvider>
      </body>
    </html>
  );
}
