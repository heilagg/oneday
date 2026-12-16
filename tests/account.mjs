// Local integration smoke test. Only generated test accounts on the private dev instance.
import { randomBytes } from "node:crypto";
import { readdir, readFile, unlink } from "node:fs/promises";
import assert from "node:assert/strict";
import { resolve } from "node:path";
import { Pool } from "pg";
const origin = "http://localhost:3000";
assert.equal(process.env.BETTER_AUTH_URL,origin);
assert.ok(process.env.ONEDAY_LOCAL_PASSWORD);
const pool = new Pool({ host: resolve(".oneday"), user:"oneday_app", password:process.env.ONEDAY_LOCAL_PASSWORD,database:"oneday" });
const password = randomBytes(24).toString("hex");
const email = randomBytes(16).toString("hex")+"@example.invalid";
let cookie = "";
async function request(path, data, expected, from = origin) {
  const res = await fetch(origin + "/api/" + path, {
    headers: {origin:from, cookie, "content-type":"application/json"},
    method: data ? path === "student" ? "PUT" : "POST" : "GET",
    body: data ? JSON.stringify(data) : undefined, redirect:"manual",
  });
  console.log(path, res.status);
  if (res.status !== expected) console.log((await res.json().catch(()=>null))?.code);
  assert.equal(res.status,expected);
  return res;
}
const second = "second-"+email;
async function mail(recipient = email) {
  for(const file of await readdir(".oneday/mail")) {
    const path = ".oneday/mail/"+file;
    const content = await readFile(path,"utf8");
    if(content.startsWith(recipient+"\n")) {
      await unlink(path);
      return new URL(content.split("\n").pop());
    }
  }
  throw Error("Missing local mail");
}
try {
  await request("student",null,401);
  const form = {email,password,name:"Test",callbackURL:"/ru/account?verified=1"};
  await request("auth/sign-up/email",form,403,"https://example.invalid");
  for (const weak of ["12345678", "qwerty123", "Test2026!", email.split("@")[0]]) {
    await request("auth/sign-up/email",{...form,password:weak},400);
  }
  const roadmap = await fetch(origin + "/ru/roadmap");
  assert.match(await roadmap.text(), /План поступления доступен после входа/);
  await request("auth/sign-up/email",form,200);
  const link = await mail();
  assert.equal(link.origin,origin);
  const verified = await fetch(link,{redirect:"manual"});
  assert.equal(verified.status,302);
  const login = await request("auth/sign-in/email",{email,password},200);
  cookie=login.headers.getSetCookie().map(c=>c.split(";")[0]).join("; ");
  assert.match(login.headers.get("set-cookie"),/HttpOnly/i);
  const {id,revision,data} = await (await request("student",null,200)).json();
  const plan = await (await fetch(origin + "/ru/careers/doctor/roadmap", { headers: { cookie } })).text();
  assert.doesNotMatch(plan, /План поступления доступен после входа/);
  data.schools.push("kaznu");
  await request("student",{id:"other",revision,data},409);
  await request("student",{id,revision,data},403,"https://example.invalid");
  await request("student",{id,revision,data},200);
  await request("student",{id,revision,data},409);
  assert.deepEqual((await (await request("student",null,200)).json()).data.schools,["kaznu"]);
  const originalCookie = cookie;
  cookie = "";
  await request("auth/sign-up/email", { ...form, email: second }, 200);
  const secondLink = await mail(second);
  assert.equal(secondLink.origin, origin);
  assert.equal((await fetch(secondLink, { redirect:"manual" })).status, 302);
  const other = await request("auth/sign-in/email", { email:second, password }, 200);
  cookie = other.headers.getSetCookie().map(c=>c.split(";")[0]).join("; ");
  const otherAccount = await (await request("student", null, 200)).json();
  assert.notEqual(otherAccount.id,id);
  assert.deepEqual(otherAccount.data.schools, []);
  await request("student",{id, revision:1, data},409);
  await request("student",{...otherAccount,data:{...data,schools:["no-such-school"]}},400);
  cookie = originalCookie;
  await request("auth/request-password-reset",{email,redirectTo:"/ru/account"},200);
  const reset = await mail();
  assert.equal(reset.origin,origin);
  const callback = await fetch(reset,{redirect:"manual"});
  const token = new URL(callback.headers.get("location"),origin).searchParams.get("token");
  assert.ok(token);
  await request("auth/reset-password",{token,newPassword:password+"a"},200);
  await request("student",null,401);
  cookie="";
  const again = await request("auth/sign-in/email",{email,password:password+"a"},200);
  cookie=again.headers.getSetCookie().map(c=>c.split(";")[0]).join("; ");
  await request("auth/sign-out",{},200);
  await request("student",null,401);
} finally {
  await pool.query('DELETE FROM "user" WHERE email IN ($1,$2)',[email,second]);
  await pool.end();
}
