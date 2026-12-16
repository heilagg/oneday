import { z } from "zod";
import { auth, boundedRequest, pool, sameOrigin } from "@/lib/auth";
import { emptyStudent, studentSchema } from "@/lib/student";
import { admissions, profiles } from "@/data/admissions";
import { careers } from "@/lib/data";
import { evaluateScores } from "@/lib/unt";

const reply = (data: unknown, status = 200) => Response.json(data, { status, headers: { "Cache-Control": "private, no-store" } });
async function current(req: Request) {
  const session = await auth().api.getSession({ headers: req.headers });
  return session?.user.emailVerified ? session.user : null;
}
// Without a database or mail configuration the rest of the site keeps working; only the account is off.
const unavailable = () => reply({ code: "UNAVAILABLE" }, 503);
export async function GET(req: Request) {
  try { return await read(req); } catch { return unavailable(); }
}
async function read(req: Request) {
  const user = await current(req);
  if (!user) return reply(null, 401);
  const { rows } = await pool.query("SELECT revision, data FROM student_state WHERE student_id=$1", [user.id]);
  return reply({ id: user.id, email: user.email, name: user.name, ...(rows[0] ?? { revision: 0, data: emptyStudent }) });
}
const body = z.object({ id: z.string(), revision: z.number().int().nonnegative(), data: studentSchema });
export async function PUT(req: Request) {
  if (!sameOrigin(req)) return reply(null, 403);
  try { return await write(req); } catch { return unavailable(); }
}
async function write(req: Request) {
  const user = await current(req);
  if (!user) return reply(null, 401);
  const request = await boundedRequest(req, 512000);
  if (!request) return reply(null, 413);
  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return reply(null, 400);
  const { id, data, revision } = parsed.data;
  if (id !== user.id) return reply(null, 409);
  if (data.schools.some(k => !Object.hasOwn(admissions, k)) || data.programmes.some(k => {
    const [school, programme] = k.split("/");
    return !Object.hasOwn(admissions, school) || !admissions[school].programmes.some(x => x.id === programme);
  })) return reply(null, 400);
  for (const s of [...data.scores, ...data.plans.flatMap(p => p.score ?? [])]) {
    if (!Object.hasOwn(profiles, s.profile) || s.profile === "separate" ||
      evaluateScores(s.profile === "creative", s.detailed, s.values).total === null) return reply(null, 400);
  }
  for (const p of data.plans) {
    if (p.career && (!careers.some(c => c.id === p.career) || p.school || p.programme || p.score)) return reply(null, 400);
    if (!p.career && (!p.school || !p.score || !Object.hasOwn(admissions, p.school) ||
      !admissions[p.school].programmes.some(x => x.id === p.programme && x.profile === p.score?.profile))) return reply(null, 400);
  }
  const result = revision === 0
    ? await pool.query("INSERT INTO student_state(student_id,revision,data) VALUES($1,1,$2) ON CONFLICT DO NOTHING", [user.id,data])
    : await pool.query("UPDATE student_state SET revision=revision+1,data=$2 WHERE student_id=$1 AND revision=$3", [user.id,data,revision]);
  return result.rowCount ? reply({ revision: revision + 1 }) : reply(null, 409);
}
