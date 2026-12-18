import assert from "node:assert/strict";
import test from "node:test";
import { comfortText } from "../src/i18n/comfort.ts";
import { BOOT, DEFAULTS, parseComfort } from "../src/lib/comfort.ts";
import { splitSentences, toSpoken } from "../src/lib/spoken.ts";
import { getQuestion, practiceKeys } from "../src/lib/trainer.ts";

test("damaged reading settings fall back one by one", () => {
  assert.deepEqual(parseComfort(null), DEFAULTS);
  assert.deepEqual(parseComfort("{"), DEFAULTS);
  assert.deepEqual(parseComfort("null"), DEFAULTS);
  assert.deepEqual(parseComfort('{"size":130,"theme":"pink","wide":"yes"}'), { ...DEFAULTS, size: 130 });
});

test("the script before the first paint accepts the same settings as the page", () => {
  const look = (stored) => {
    const dataset = {};
    new Function("localStorage", "document", BOOT)({ getItem: () => stored }, { documentElement: { dataset } });
    return dataset;
  };
  assert.deepEqual(look(null), {});
  assert.deepEqual(look("{"), {});
  assert.deepEqual(look('{"size":999,"theme":"pink","wide":1}'), {});
  assert.deepEqual(look('{"size":150,"theme":"dark","wide":true}'), { size: 150, theme: "dark", wide: "" });
});

test("signs are read as words, and every letter keeps its place in the text", () => {
  assert.equal(toSpoken("45 : 3 = 15", "ru").text, "45 разделить на 3 равно 15");
  assert.equal(toSpoken("12\u00a0500 ₸ − 500 ₸", "ru").text, "12500 тенге минус 500 тенге");
  assert.equal(toSpoken("8–11 → 2 × 3", "en").text, "8 to 11   2 times 3");
  assert.equal(toSpoken("15:00", "en").text, "15:00");
  const text = "Итого 2 × 1\u00a0000 ₸ за билет";
  const { text: spoken, at } = toSpoken(text, "ru");
  assert.equal(at.length, spoken.length);
  assert.equal(at[spoken.indexOf("билет")], text.indexOf("билет"));
});

test("sentences cover the whole text, and none is too long for a browser voice", () => {
  const parts = (text) => splitSentences(text).map(([a, b]) => text.slice(a, b).trim());
  assert.deepEqual(parts("Сумма 1.5 км. Дальше? «Да!» Потом"), ["Сумма 1.5 км.", "Дальше?", "«Да!»", "Потом"]);
  assert.deepEqual(parts("Один\nДва"), ["Один", "Два"]);
  for (const lang of ["ru", "kk", "en"]) {
    for (const key of [...practiceKeys("reading", null, 1), ...practiceKeys("numeracy", null, 2), ...practiceKeys("history", null, 3)]) {
      const q = getQuestion(key);
      for (const text of [q.prompt[lang], q.why[lang], q.context?.text[lang] ?? "А."]) {
        const pieces = splitSentences(text);
        assert.ok(pieces.every(([a, b]) => b - a <= 220), key);
        const letters = (s) => s.replace(/[^\p{L}\d]/gu, "");
        assert.equal(letters(pieces.map(([a, b]) => text.slice(a, b)).join("")), letters(text), key);
        assert.ok(!/[₸×→]/.test(toSpoken(text, lang).text), `${key} ${toSpoken(text, lang).text}`);
      }
    }
  }
});

test("reading settings are translated", () => {
  const keys = (value) => Object.entries(value).flatMap(([k, v]) => (typeof v === "object" ? keys(v) : [[k, v]]));
  for (const lang of ["ru", "kk", "en"]) for (const [key, text] of keys(comfortText[lang])) assert.ok(text.trim(), `${lang} ${key}`);
  for (const lang of ["ru", "kk", "en"]) assert.match(comfortText[lang].downloading, /\{done\}.*\{all\}|\{all\}.*\{done\}/);
});
