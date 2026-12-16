import { betterAuth } from "better-auth";
import { Pool } from "pg";
import { resolve } from "node:path";
import { mkdir, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { MAX_PASSWORD, MIN_PASSWORD } from "./password";

const local = process.env.NODE_ENV !== "production" && !!process.env.ONEDAY_LOCAL_PASSWORD;
export const origin = process.env.BETTER_AUTH_URL;
// Keep TLS verification enabled even if a supplied connection URL specifies sslmode.
function runtimeURL() {
  if (!process.env.DATABASE_URL) return;
  const url = new URL(process.env.DATABASE_URL);
  for (const name of ["ssl", "sslmode", "sslcert", "sslkey", "sslrootcert"]) url.searchParams.delete(name);
  return url.toString();
}
const shared = globalThis as typeof globalThis & { onedayPool?: Pool };
export const pool = shared.onedayPool ??= new Pool({
  ...(local ? {
    host: resolve(".oneday"), user: "oneday_app", database: "oneday",
    password: process.env.ONEDAY_LOCAL_PASSWORD,
  } : { connectionString: runtimeURL(), ssl: { rejectUnauthorized: true } }),
  max: 6, connectionTimeoutMillis: 4000,
});

async function mail(to: string, url: string, reset: boolean) {
  const subject = reset ? "OneDay · Құпиясөзді өзгерту / Смена пароля / Reset password"
    : "OneDay · Поштаны растау / Подтверждение почты / Verify email";
  const text = subject + "\n\n" + url;
  if (local) {
    await mkdir(".oneday/mail", { mode: 0o700, recursive: true });
    await writeFile(`.oneday/mail/${Date.now()}-${randomUUID()}.txt`, to + "\n" + text, { mode: 0o600, flag: "wx" });
    return;
  }
  const result = await fetch("https://api.resend.com/emails", {
    method: "POST", headers: { Authorization: "Bearer " + process.env.RESEND_API_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.MAIL_FROM, to, subject, text }),
    signal: AbortSignal.timeout(8000),
  });
  if (!result.ok) throw Error("Email delivery failed");
}

function createAuth() {
  if (!origin || !process.env.BETTER_AUTH_SECRET || process.env.BETTER_AUTH_SECRET.length < 32 ||
      (local ? origin !== "http://localhost:3000" : (!origin.startsWith("https://") || !process.env.DATABASE_URL ||
        !process.env.RESEND_API_KEY || !process.env.MAIL_FROM))) throw Error("Missing OneDay server configuration");
  return betterAuth({
    appName: "OneDay", database: pool, baseURL: origin, trustedOrigins: [origin],
    secret: process.env.BETTER_AUTH_SECRET,
    emailAndPassword: {
      enabled: true, requireEmailVerification: true, minPasswordLength: MIN_PASSWORD, maxPasswordLength: MAX_PASSWORD,
      revokeSessionsOnPasswordReset: true, resetPasswordTokenExpiresIn: 900,
      sendResetPassword: async ({ user, url }) => mail(user.email, url, true),
    },
    emailVerification: {
      sendOnSignUp: true, sendOnSignIn: true, expiresIn: 3600,
      sendVerificationEmail: async ({ user, url }) => mail(user.email, url, false),
    },
    verification: { storeIdentifier: "hashed" },
    session: { expiresIn: 604800, updateAge: 86400 },
    advanced: {
      useSecureCookies: !local, cookiePrefix: "oneday",
      defaultCookieAttributes: { httpOnly: true, sameSite: "lax" },
      ipAddress: { ipAddressHeaders: local ? [] : ["x-real-ip"] },
    },
    rateLimit: {
      enabled: true, storage: "database", window: 60, max: 80,
      customRules: { "/sign-in/email": { window: 60, max: 8 }, "/sign-up/email": { window: 60, max: 4 },
        "/request-password-reset": { window: 60, max: 3 } },
    },
  });
}
let instance: ReturnType<typeof createAuth> | undefined;
export function auth() { return instance ??= createAuth(); }

export function sameOrigin(req: Request) {
  return !!origin && req.headers.get("origin") === origin &&
    req.headers.get("content-type")?.split(";")[0] === "application/json";
}

// Limit actual bytes even when the transport uses chunked transfer encoding.
export async function boundedRequest(req: Request, limit: number) {
  if (Number(req.headers.get("content-length")) > limit) return null;
  const reader = req.body?.getReader();
  if (!reader) return req;
  const chunks: Uint8Array[] = [];
  let length = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    length += value.byteLength;
    if (length > limit) { await reader.cancel(); return null; }
    chunks.push(value);
  }
  return new Request(req.url, { method: req.method, headers: req.headers, body: Buffer.concat(chunks) });
}
