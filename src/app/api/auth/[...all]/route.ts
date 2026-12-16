import { auth, boundedRequest, sameOrigin } from "@/lib/auth";

const allowed = new Set(["sign-in/email", "sign-up/email", "sign-out", "request-password-reset", "reset-password"]);
export async function POST(req: Request) {
  if (!sameOrigin(req)) return new Response(null, { status: 403 });
  if (!allowed.has(new URL(req.url).pathname.slice("/api/auth/".length))) return new Response(null, { status: 404 });
  const request = await boundedRequest(req, 8192);
  return request ? auth().handler(request) : new Response(null, { status: 413 });
}
export async function GET(req: Request) {
  if (!/^\/api\/auth\/(verify-email|reset-password\/[\w-]+)$/.test(new URL(req.url).pathname)) return new Response(null, { status: 404 });
  return auth().handler(req);
}
