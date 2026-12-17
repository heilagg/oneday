"use client";

import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { Lang } from "@/i18n";
import { studentText } from "@/i18n/student";
import { emptyStudent, toggle, type Student } from "@/lib/student";
import { checkPassword, MAX_PASSWORD, MIN_PASSWORD } from "@/lib/password";
import { isStatic } from "@/lib/site";

type Account = { id: string; name: string; email: string; revision: number; data: Student };
type Context = {
  lang: Lang; account: Account | null; data: Student; loading: boolean; busy: boolean; unavailable: boolean;
  save: (next: Student) => Promise<void>; refresh: () => Promise<void>;
};
const tab = typeof window === "undefined" ? "" : window.crypto.randomUUID?.() ?? String(Math.random());
const StudentContext = createContext<Context | null>(null);
export const useStudent = () => useContext(StudentContext)!;
export const primary = "inline-flex min-h-11 items-center justify-center rounded-xl bg-brand px-4 py-2 font-bold text-white hover:bg-brand-dark cursor-pointer disabled:opacity-60";
export const secondary = "min-h-11 cursor-pointer text-sm font-bold text-brand-dark hover:underline";

export async function authRequest(path: string, body: object) {
  return fetch("/api/auth/" + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
}

export function StudentProvider({ children, lang }: { children: ReactNode; lang: Lang }) {
  const [account, setAccount] = useState<Account | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [unavailable, setUnavailable] = useState(false);
  const generation = useRef(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const t = studentText[lang];
  const refresh = useCallback(async () => {
    const ticket = ++generation.current;
    try {
      if (isStatic) throw Error();
      const res = await fetch("/api/student", { cache: "no-store" });
      if (!res.ok && res.status !== 401) throw Error();
      const next = res.ok ? await res.json() : null;
      if (generation.current !== ticket) return;
      setAccount(next);
      setUnavailable(false);
    } catch {
      // Pages that need the account say so themselves; the rest of the site stays quiet.
      if (generation.current === ticket) { setAccount(null); setUnavailable(true); }
    }
    finally { setLoading(false); }
  }, []);
  useEffect(() => {
    const channel = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel("oneday-auth") : null;
    if (channel) channel.onmessage = event => { if (event.data !== tab) void refresh(); };
    const resume = (event: PageTransitionEvent) => { if (event.persisted) void refresh(); };
    window.addEventListener("pageshow", resume);
    const timer = setTimeout(refresh, 0);
    return () => { clearTimeout(timer); channel?.close(); window.removeEventListener("pageshow", resume); };
  }, [refresh]);
  async function save(next: Student) {
    if (busy || loading) return;
    if (!account) { dialog.current?.showModal(); return; }
    const ticket = ++generation.current;
    setBusy(true);
    try {
      const res = await fetch("/api/student", {
        method: "PUT", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: account.id, revision: account.revision, data: next }),
      });
      if (ticket !== generation.current) return;
      if (res.status === 401) { setAccount(null); dialog.current?.showModal(); return; }
      if (!res.ok) { setError(res.status === 409 ? t.conflict : res.status === 503 ? t.offline : t.failed); return; }
      const { revision } = await res.json();
      if (ticket !== generation.current) return;
      setAccount({ ...account, data: next, revision });
      setError("");
    } catch { setError(t.failed); }
    finally { setBusy(false); }
  }
  return <StudentContext.Provider value={{ lang, account, data: account?.data ?? emptyStudent, loading, busy, unavailable, save, refresh }}>
    {children}
    {error && <div role="alert" className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-lg rounded-xl bg-exam-soft px-4 shadow-lg">
      {error} <button className={secondary} onClick={() => location.reload()}>{t.retry}</button>
      <button className={secondary + " ml-3"} onClick={() => setError("")}>{t.close}</button>
    </div>}
    <dialog ref={dialog} className="m-auto max-h-[90dvh] w-[min(94vw,28rem)] rounded-3xl p-5 text-ink backdrop:bg-ink/60">
      <button className={secondary} onClick={() => dialog.current?.close()}>← {t.close}</button>
      {!account && <AuthForm onLogin={() => dialog.current?.close()} />}
    </dialog>
  </StudentContext.Provider>;
}

export function announceAuth() {
  if (typeof BroadcastChannel === "undefined") return;
  const channel = new BroadcastChannel("oneday-auth");
  channel.postMessage(tab);
  channel.close();
}

type AuthProps = { token?: string; message?: string; onLogin?: () => void };

export function AuthForm(props: AuthProps) {
  return isStatic ? <DemoNotice /> : <SignInForm {...props} />;
}

/** The static build has no account server: a form there would look broken and could not work. */
function DemoNotice() {
  const { lang } = useStudent();
  const t = studentText[lang];
  return <div className="mx-auto max-w-md space-y-4">
    <h2 className="text-2xl font-bold">{t.demo}</h2>
    <p className="leading-relaxed">{t.demoText}</p>
    <Link href={`/${lang}/roadmap`} className={primary + " w-full text-center"}
      onClick={event => event.currentTarget.closest("dialog")?.close()}>{t.demoLink} →</Link>
  </div>;
}

function SignInForm({ token, message, onLogin }: AuthProps) {
  const { lang, refresh, unavailable } = useStudent();
  const t = studentText[lang];
  const [mode, setMode] = useState<"login" | "signup" | "send" | "reset">(token ? "reset" : "login");
  const [notice, setNotice] = useState(message);
  const [pending, setPending] = useState(false);
  const field = "mt-1 block min-h-12 w-full rounded-xl border border-line bg-white px-3";
  return <form className="mx-auto max-w-md space-y-4" onSubmit={async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const { name, email, password } = Object.fromEntries(new FormData(form));
    const url = "/" + lang + "/account";
    if ((mode === "signup" || mode === "reset") && checkPassword(String(password), { email: String(email ?? ""), name: String(name ?? "") })) {
      setNotice(t.weak); return;
    }
    setPending(true);
    try {
      const res = await (mode === "login" ? authRequest("sign-in/email", { email, password }) :
        mode === "signup" ? authRequest("sign-up/email", { name, email, password, callbackURL: url + "?verified=1" }) :
        mode === "send" ? authRequest("request-password-reset", { email, redirectTo: url }) :
        authRequest("reset-password", { token, newPassword: password }));
      if (!res.ok) {
        const code = (await res.json().catch(() => null))?.code;
        setNotice(res.status === 429 ? t.limited : res.status === 503 ? t.unavailable : code === "WEAK_PASSWORD" ? t.weak : t.error);
        return;
      }
      form.reset();
      if (mode === "login") {
        await refresh(); onLogin?.(); announceAuth();
      } else {
        if (mode === "reset") { window.history.replaceState(null, "", url); await refresh(); announceAuth(); }
        setNotice(mode === "reset" ? t.changed : t.mail);
        setMode("login");
      }
    } catch { setNotice(t.error); }
    finally { setPending(false); }
  }}>
    <h2 className="text-2xl font-bold">{t[mode]}</h2>
    {unavailable && <p role="status" className="rounded-xl bg-exam-soft p-3 text-sm">{t.unavailable}</p>}
    {notice && <p role="status" className="rounded-xl bg-sun-soft p-3 text-sm">{notice}</p>}
    {mode === "signup" && <label className="block">{t.name}<input className={field} autoComplete="nickname" name="name" required maxLength={48} pattern=".*\S.*" /></label>}
    {mode !== "reset" && <label className="block">Email<input className={field} type="email" autoComplete="email" name="email" required maxLength={254} /></label>}
    {mode !== "send" && <label className="block">{t.password}<input className={field} type="password" name="password" required minLength={MIN_PASSWORD} maxLength={MAX_PASSWORD} autoComplete={mode === "login" ? "current-password" : "new-password"} />
      {mode !== "login" && <span className="text-sm text-muted">{t.hint}</span>}</label>}
    <button className={primary + " w-full"} disabled={pending}>{pending ? t.loading : t[mode]}</button>
    <div className="flex flex-wrap justify-between gap-2">
      {(["login","signup","send"] as const).filter(m => m !== mode).map(m => <button key={m} type="button" disabled={pending} className={secondary}
        onClick={() => { setMode(m); setNotice(""); }}>{m === "send" ? t.forgot : t[m]}</button>)}
    </div>
    {process.env.NODE_ENV === "development" && <p className="text-xs text-muted">{t.dev}</p>}
  </form>;
}

export function Favorite({ id, programme, label }: { id: string; programme?: string; label: string }) {
  const { lang, data, save, busy, loading } = useStudent();
  const t = studentText[lang];
  const field = programme ? "programmes" : "schools";
  const key = programme ? id + "/" + programme : id;
  const active = data[field].includes(key);
  const text = active ? t.favoriteOn : t.favorite;
  return <button type="button" aria-pressed={active} disabled={loading || busy} aria-label={text + " · " + label}
    className={secondary + " rounded-full px-3 aria-pressed:bg-sun-soft"}
    onClick={() => save({ ...data, [field]: toggle(data[field], key) })}>
    {active ? "★ " : "☆ "}{text}
  </button>;
}
