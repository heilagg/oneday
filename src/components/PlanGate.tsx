"use client";

import { useRouter } from "next/navigation";
import { studentText } from "@/i18n/student";
import { AuthForm, useStudent } from "./Student";

/** Shown instead of an admission plan to visitors who are not signed in. */
export function PlanGate({ server }: { server?: "no" | "unavailable" }) {
  const { lang, unavailable } = useStudent();
  const router = useRouter();
  const t = studentText[lang];
  return (
    <section className="grid gap-6 rounded-3xl border border-line p-5 sm:p-8 md:grid-cols-2">
      <div>
        <h2 className="text-2xl font-bold">🔒 {t.gate}</h2>
        <p className="mt-3 leading-relaxed">{t.gateText}</p>
        {(server === "unavailable" || unavailable) && <p className="mt-3 rounded-xl bg-exam-soft p-3">{t.unavailable}</p>}
      </div>
      {/* The server decides what a guest may see, so reload it after signing in. */}
      <AuthForm onLogin={() => router.refresh()} />
    </section>
  );
}
