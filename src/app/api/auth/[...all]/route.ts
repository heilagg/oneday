import { auth, boundedRequest, sameOrigin } from "@/lib/auth";
import { checkPassword } from "@/lib/password";

const allowed = new Set(["sign-in/email", "sign-up/email", "sign-out", "request-password-reset", "reset-password"]);
const unavailable = () => Response.json({ code: "UNAVAILABLE" }, { status: 503, headers: { "Cache-Control": "no-store" } });

/** New passwords are checked against the blocklist before Better Auth sees them. */
async function weakPassword(path: string, req: Request) {
  if (path !== "sign-up/email" && path !== "reset-password") return false;
  const body = await req.clone().json().catch(() => null) as Record<string, unknown> | null;
  const password = body?.[path === "sign-up/email" ? "password" : "newPassword"];
  if (typeof password !== "string") return false; // Better Auth rejects the malformed request itself
  return checkPassword(password, { email: String(body?.email ?? ""), name: String(body?.name ?? "") }) !== null;
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) return new Response(null, { status: 403 });
  const path = new URL(req.url).pathname.slice("/api/auth/".length);
  if (!allowed.has(path)) return new Response(null, { status: 404 });
  const request = await boundedRequest(req, 8192);
  if (!request) return new Response(null, { status: 413 });
  if (await weakPassword(path, request)) return Response.json({ code: "WEAK_PASSWORD" }, { status: 400 });
  try {
    return await auth().handler(request);
  } catch {
    return unavailable();
  }
}
export async function GET(req: Request) {
  if (!/^\/api\/auth\/(verify-email|reset-password\/[\w-]+)$/.test(new URL(req.url).pathname)) return new Response(null, { status: 404 });
  try {
    return await auth().handler(req);
  } catch {
    return unavailable();
  }
}
