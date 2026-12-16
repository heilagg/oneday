import assert from "node:assert/strict";
import test from "node:test";
import { checkPassword } from "../src/lib/password.ts";

test("length is 8 to 128 characters", () => {
  assert.equal(checkPassword("Gx7#kq2"), "length");
  assert.equal(checkPassword("Gx7#kq2v"), null);
  assert.equal(checkPassword("a".repeat(60) + "Zx9!".repeat(20)), "length");
  assert.equal(checkPassword("тау-көл-жұлдыз"), null);
});

test("common and predictable passwords are refused", () => {
  for (const p of ["12345678", "87654321", "password", "Password1", "qwertyuiop", "QWERTY123", "aaaaaaaa", "abababab",
    "йцукенгш", "Пароль123", "abcdefgh", "11111111", "01012008", "20081231", "pass word", "iloveyou!", "Kazakhstan2026"]) {
    assert.equal(checkPassword(p), "common", p);
  }
});

test("passwords with the name, the email or the site name are refused", () => {
  assert.equal(checkPassword("aruzhan2009", { name: "Aruzhan" }), "personal");
  assert.equal(checkPassword("xx-dana.k-77", { email: "dana.k@example.com" }), "personal");
  assert.equal(checkPassword("MyOneDay!!"), "personal");
  assert.equal(checkPassword("93715284"), null);
  assert.equal(checkPassword("sky-river-42", { name: "Ali", email: "ali@example.com" }), null);
});
