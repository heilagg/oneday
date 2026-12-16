// Password rules for student accounts. OneDay allows 8 characters at the owner's request.
// NIST SP 800-63B-4 asks for 15 characters when a password is the only factor, so shorter
// passwords are compensated with a blocklist of common and predictable passwords
// (NIST requires one) and with the rate limits in auth.ts.
export const MIN_PASSWORD = 8;
export const MAX_PASSWORD = 128;

// Frequent passwords from public breach statistics plus local keyboard layouts and words.
const COMMON = new Set([
  "password", "password1", "password123", "passw0rd", "qwerty", "qwertyui", "qwertyuiop", "qwerty123", "qwerty12",
  "1q2w3e4r", "1q2w3e4r5t", "q1w2e3r4", "1qaz2wsx", "zaq12wsx", "asdfghjk", "asdfghjkl", "zxcvbnm1", "iloveyou",
  "sunshine", "princess", "football", "baseball", "superman", "starwars", "whatever", "trustno1", "dragon12",
  "letmein1", "welcome1", "monkey12", "master12", "computer", "internet", "michael1", "shadow12", "jennifer",
  "11111111", "12341234", "12121212", "11223344", "123123123", "123qweasd", "qweasdzxc", "abc12345", "abcd1234",
  "aa123456", "a1234567", "1234qwer", "qwer1234", "password!", "admin123", "administrator", "changeme", "secret12",
  "йцукенгш", "йцукенгшщз", "фывапрол", "пароль12", "пароль123", "парольпароль", "любовь12", "наташа12",
  "kazakhstan", "kazakhstan1", "казахстан", "қазақстан", "astana123", "almaty123", "алматы123", "астана123",
  "oneday123", "onedayoneday", "student1", "student123", "school12", "школа123", "студент1", "football1",
]);

/** Lowercased characters without spaces, so «Pass Word» and «password» are the same word. */
const plain = (s: string) => s.normalize("NFKC").toLowerCase().replace(/\s+/g, "");

const ROWS = ["0123456789", "abcdefghijklmnopqrstuvwxyz", "qwertyuiopasdfghjklzxcvbnm", "йцукенгшщзхъфывапролджэячсмитьбю", "абвгдеёжзийклмнопрстуфхцчшщъыьэюя"];
function predictable(p: string) {
  if (new Set(p).size <= 2) return true; // aaaaaaaa, abababab
  for (const row of ROWS) {
    for (const r of [row, [...row].reverse().join("")]) if (r.includes(p)) return true;
  }
  // Only digits that look like a date: 01012008, 20081231.
  return /^\d{8}$/.test(p) && (/^(19|20)\d{2}(0[1-9]|1[0-2])\d{2}$/.test(p) || /^\d{2}(0[1-9]|1[0-2])(19|20)\d{2}$/.test(p));
}

export type PasswordProblem = "length" | "common" | "personal";

/** Returns why a new password is not allowed, or null when it is fine. */
export function checkPassword(password: string, context: { email?: string; name?: string } = {}): PasswordProblem | null {
  const length = [...password].length;
  if (length < MIN_PASSWORD || length > MAX_PASSWORD) return "length";
  const p = plain(password);
  const base = p.replace(/[\d!@#$%^&*._-]+$/, "");
  if (COMMON.has(p) || predictable(p) || (base.length >= 4 && (COMMON.has(base) || predictable(base)))) return "common";
  const words = [context.email?.split("@")[0], context.name, "oneday"].map((w) => plain(w ?? "")).filter((w) => w.length >= 4);
  if (words.some((w) => p.includes(w))) return "personal";
  return null;
}
