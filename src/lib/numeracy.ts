// Mathematical literacy tasks generated from a seed. The program computes every answer,
// so a question can never carry a wrong key. Topics follow the 2026 NCT specification.
// Kazakh texts: AI-assisted translation, to be reviewed by a native speaker.
import type { Localized } from "@/i18n";

type L = Localized;
export type Lang = keyof L;
export type Figure =
  | { kind: "bars"; title: L; items: { label: L; value: number }[] }
  | { kind: "list"; values: number[] };
export type Built = { prompt: L; options: L[]; why: L; figure?: Figure };
type Rng = () => number;

export const numeracyTopics = {
  "01": { en: "Logic tasks with numbers", ru: "Логические задачи с числами", kk: "Сандармен логикалық есептер" },
  "02": { en: "Word problems", ru: "Текстовые задачи", kk: "Мәтінді есептер" },
  "03": { en: "Percentages and charts", ru: "Проценты и диаграммы", kk: "Пайыздар мен диаграммалар" },
  "04": { en: "Mean, median, mode, range", ru: "Среднее, медиана, мода, размах", kk: "Орта мән, медиана, мода, құлаш" },
  "05": { en: "Probability and combinatorics", ru: "Вероятность и комбинаторика", kk: "Ықтималдық және комбинаторика" },
  "06": { en: "How one quantity depends on another", ru: "Зависимость величин", kk: "Шамалардың тәуелділігі" },
  "07": { en: "Sequences and tables", ru: "Последовательности и таблицы", kk: "Тізбектер мен кестелер" },
  "08": { en: "Geometric logic", ru: "Геометрическая логика", kk: "Геометриялық логика" },
  "09": { en: "Area and perimeter", ru: "Площадь и периметр", kk: "Аудан және периметр" },
  "10": { en: "Surface area of solids", ru: "Площадь поверхности тел", kk: "Денелердің бет ауданы" },
} satisfies Record<string, L>;
export type NumeracyTopic = keyof typeof numeracyTopics;

export function rng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const int = (r: Rng, min: number, max: number) => min + Math.floor(r() * (max - min + 1));
const pick = <T,>(r: Rng, list: readonly T[]) => list[Math.floor(r() * list.length)];

/** 1386 → "1 386" (ru, kk) or "1,386" (en); decimals use a comma in ru and kk. */
export function fmt(n: number, lang: Lang) {
  const [whole, part] = String(Math.round(n * 100) / 100).split(".");
  const sign = whole.startsWith("-") ? "-" : "";
  const digits = whole.replace("-", "").replace(/\B(?=(\d{3})+(?!\d))/g, lang === "en" ? "," : " ");
  return sign + digits + (part ? (lang === "en" ? "." : ",") + part : "");
}

/** Builds the same text in three languages from one function of the number format. */
const say = (f: (n: (x: number) => string, lang: Lang) => string): L =>
  ({ en: f((x) => fmt(x, "en"), "en"), ru: f((x) => fmt(x, "ru"), "ru"), kk: f((x) => fmt(x, "kk"), "kk") });
const by = (en: string, ru: string, kk: string) => (lang: Lang) => ({ en, ru, kk })[lang];

/** Correct answer first, then distractors. Equal or invalid distractors are replaced by nearby numbers. */
function numbers(answer: number, wrong: number[], unit: (n: (x: number) => string, lang: Lang, x: number) => string = (n, _, x) => n(x)) {
  answer = Math.round(answer * 100) / 100;
  const used = new Set([answer]);
  const list = [answer];
  for (const w of [...wrong, answer + 1, answer - 1, answer + 2, answer * 2, answer + 3]) {
    const x = Math.round(w * 100) / 100;
    if (list.length < 4 && x > 0 && !used.has(x)) { used.add(x); list.push(x); }
  }
  return list.map((x) => say((n, lang) => unit(n, lang, x)));
}
const tenge = (n: (x: number) => string, _: Lang, x: number) => `${n(x)} ₸`;

type Generator = { id: string; topic: NumeracyTopic; level: "A" | "B" | "C"; build: (r: Rng) => Built };

export const generators: Generator[] = [
  {
    id: "pattern", topic: "01", level: "A",
    build(r) {
      const s = int(r, 2, 9);
      if (r() < 0.5) {
        const d = int(r, 2, 5);
        const terms = [0, 1, 3, 6, 10].map((k) => s + k * d);
        const next = s + 15 * d;
        return {
          prompt: say((n, lang) => by(`Find the next number: ${terms.map(n).join(", ")}, …`,
            `Найди следующее число в ряду: ${terms.map(n).join(", ")}, …`,
            `Қатардағы келесі санды тап: ${terms.map(n).join(", ")}, …`)(lang)),
          options: numbers(next, [next - d, next + d, terms[4] + 4 * d === next ? next + 2 * d : terms[4] + 4 * d]),
          why: say((n, lang) => by(`The gaps grow by ${n(d)}: ${[d, 2 * d, 3 * d, 4 * d].map(n).join(", ")}, so the next gap is ${n(5 * d)}.`,
            `Разность растёт на ${n(d)}: ${[d, 2 * d, 3 * d, 4 * d].map(n).join(", ")}, значит, следующая разность ${n(5 * d)}.`,
            `Айырма ${n(d)}-ға өседі: ${[d, 2 * d, 3 * d, 4 * d].map(n).join(", ")}, демек келесі айырма ${n(5 * d)}.`)(lang)),
        };
      }
      const k = int(r, 2, 3);
      const terms = [0, 1, 2, 3].map((p) => s * k ** p);
      const next = s * k ** 4;
      return {
        prompt: say((n, lang) => by(`Find the next number: ${terms.map(n).join(", ")}, …`,
          `Найди следующее число в ряду: ${terms.map(n).join(", ")}, …`,
          `Қатардағы келесі санды тап: ${terms.map(n).join(", ")}, …`)(lang)),
        options: numbers(next, [terms[3] + (terms[3] - terms[2]), next + s, next - s]),
        why: say((n, lang) => by(`Each number is ${n(k)} times the previous one: ${n(terms[3])} × ${n(k)} = ${n(next)}.`,
          `Каждое число в ${n(k)} раза больше предыдущего: ${n(terms[3])} × ${n(k)} = ${n(next)}.`,
          `Әр сан алдыңғысынан ${n(k)} есе көп: ${n(terms[3])} × ${n(k)} = ${n(next)}.`)(lang)),
      };
    },
  },
  {
    id: "consecutive", topic: "01", level: "B",
    build(r) {
      const a = int(r, 12, 95);
      const sum = 3 * a + 3;
      return {
        prompt: say((n, lang) => by(`The sum of three consecutive natural numbers is ${n(sum)}. Find the largest of them.`,
          `Сумма трёх последовательных натуральных чисел равна ${n(sum)}. Найди наибольшее из них.`,
          `Қатар келген үш натурал санның қосындысы ${n(sum)}. Олардың ең үлкенін тап.`)(lang)),
        options: numbers(a + 2, [a + 1, a, a + 3]),
        why: say((n, lang) => by(`The middle number is ${n(sum)} : 3 = ${n(a + 1)}, so the numbers are ${n(a)}, ${n(a + 1)}, ${n(a + 2)}.`,
          `Среднее число равно ${n(sum)} : 3 = ${n(a + 1)}, значит, числа ${n(a)}, ${n(a + 1)}, ${n(a + 2)}.`,
          `Ортаңғы сан ${n(sum)} : 3 = ${n(a + 1)}, демек сандар ${n(a)}, ${n(a + 1)}, ${n(a + 2)}.`)(lang)),
      };
    },
  },
  {
    id: "tickets", topic: "02", level: "B",
    build(r) {
      const total = int(r, 12, 30), adult = pick(r, [1500, 2000, 2500, 3000]), child = adult - pick(r, [500, 1000]);
      const adults = int(r, 2, total - 2), children = total - adults;
      const paid = adults * adult + children * child;
      return {
        prompt: say((n, lang) => by(`A class bought ${n(total)} museum tickets: adult tickets cost ${n(adult)} ₸ and student tickets ${n(child)} ₸. They paid ${n(paid)} ₸ in total. How many student tickets did they buy?`,
          `Для поездки в музей купили билеты, всего их ${n(total)}: взрослый стоит ${n(adult)} ₸, ученический — ${n(child)} ₸. Всего заплатили ${n(paid)} ₸. Сколько купили ученических билетов?`,
          `Музейге бару үшін ${n(total)} билет алынды: ересек билеті ${n(adult)} ₸, оқушы билеті ${n(child)} ₸. Барлығы ${n(paid)} ₸ төленді. Қанша оқушы билеті алынды?`)(lang)),
        options: numbers(children, [adults, children + 1, children - 1]),
        why: say((n, lang) => by(`If all tickets were student ones: ${n(total)} × ${n(child)} = ${n(total * child)} ₸. The extra ${n(paid - total * child)} ₸ comes from adult tickets, each ${n(adult - child)} ₸ dearer: ${n(adults)} adult tickets, so ${n(children)} student tickets.`,
          `Если бы все билеты были ученическими: ${n(total)} × ${n(child)} = ${n(total * child)} ₸. Лишние ${n(paid - total * child)} ₸ дают взрослые билеты, каждый дороже на ${n(adult - child)} ₸: их ${n(adults)}, значит, ученических ${n(children)}.`,
          `Барлық билет оқушы билеті болса: ${n(total)} × ${n(child)} = ${n(total * child)} ₸. Артық ${n(paid - total * child)} ₸ ересек билеттерінен, әрқайсысы ${n(adult - child)} ₸ қымбат: олар ${n(adults)}, демек оқушы билеті ${n(children)}.`)(lang)),
      };
    },
  },
  {
    id: "discount", topic: "03", level: "A",
    build(r) {
      const p = pick(r, [5, 10, 15, 20, 25, 30, 40]), k = int(r, 30, 150), price = 100 * k;
      const result = k * (100 - p);
      return {
        prompt: say((n, lang) => by(`Sneakers cost ${n(price)} ₸. The shop gives a ${n(p)}% discount. What is the new price?`,
          `Кроссовки стоят ${n(price)} ₸. Магазин даёт скидку ${n(p)}%. Сколько они стоят со скидкой?`,
          `Кроссовка ${n(price)} ₸ тұрады. Дүкен ${n(p)}% жеңілдік береді. Жеңілдікпен қанша тұрады?`)(lang)),
        options: numbers(result, [k * p, price - p, k * (100 + p)], tenge),
        why: say((n, lang) => by(`${n(p)}% of ${n(price)} is ${n(k * p)} ₸. ${n(price)} − ${n(k * p)} = ${n(result)} ₸.`,
          `${n(p)}% от ${n(price)} — это ${n(k * p)} ₸. ${n(price)} − ${n(k * p)} = ${n(result)} ₸.`,
          `${n(price)}-ның ${n(p)}%-ы — ${n(k * p)} ₸. ${n(price)} − ${n(k * p)} = ${n(result)} ₸.`)(lang)),
      };
    },
  },
  {
    id: "chart", topic: "03", level: "B",
    build(r) {
      const clubs: L[] = [
        { en: "Football", ru: "Футбол", kk: "Футбол" }, { en: "Chess", ru: "Шахматы", kk: "Шахмат" },
        { en: "Robotics", ru: "Робототехника", kk: "Робототехника" }, { en: "Music", ru: "Музыка", kk: "Музыка" },
      ];
      // Shares are multiples of 5 that add up to 100, so every answer is a whole percentage.
      const shares = [int(r, 2, 6), int(r, 2, 5), int(r, 2, 5)].map((x) => x * 5);
      shares.push(100 - shares.reduce((s, x) => s + x, 0));
      const scale = int(r, 2, 8); // total participants = 20 × scale
      const values = shares.map((s) => (s * scale) / 5);
      const i = int(r, 0, 3);
      return {
        figure: { kind: "bars", title: { en: "Club members", ru: "Участники кружков", kk: "Үйірме мүшелері" },
          items: clubs.map((label, j) => ({ label, value: values[j] })) },
        prompt: say((n, lang) => by(`The chart shows how many students attend each club. What percentage of all members attend ${clubs[i].en.toLowerCase()}?`,
          `На диаграмме показано, сколько учеников ходит в каждый кружок. Какой процент всех участников занимается в кружке «${clubs[i].ru}»?`,
          `Диаграммада әр үйірмеге қанша оқушы баратыны көрсетілген. Барлық мүшелердің неше пайызы «${clubs[i].kk}» үйірмесінде?`)(lang)),
        options: numbers(shares[i], [values[i] === shares[i] ? shares[i] + 10 : values[i], shares[i] + 5, shares[i] - 5], (n, _, x) => `${n(x)}%`),
        why: say((n, lang) => by(`All members: ${values.map(n).join(" + ")} = ${n(20 * scale)}. ${n(values[i])} : ${n(20 * scale)} × 100% = ${n(shares[i])}%.`,
          `Всего участников: ${values.map(n).join(" + ")} = ${n(20 * scale)}. ${n(values[i])} : ${n(20 * scale)} × 100% = ${n(shares[i])}%.`,
          `Барлық мүше: ${values.map(n).join(" + ")} = ${n(20 * scale)}. ${n(values[i])} : ${n(20 * scale)} × 100% = ${n(shares[i])}%.`)(lang)),
      };
    },
  },
  {
    id: "stats", topic: "04", level: "A",
    build(r) {
      const count = pick(r, [7, 9]);
      const values = Array.from({ length: count - 1 }, () => int(r, 12, 30));
      values.push(values[0]); // a repeated value gives the set a mode
      const sum = values.reduce((s, x) => s + x, 0);
      values[1] += (count - (sum % count)) % count; // make the mean a whole number
      const sorted = [...values].sort((a, b) => a - b);
      const mean = values.reduce((s, x) => s + x, 0) / count;
      const median = sorted[(count - 1) / 2];
      const range = sorted[count - 1] - sorted[0];
      const kind = pick(r, ["mean", "median", "range"] as const);
      const answer = { mean, median, range }[kind];
      const name = {
        mean: by("the mean", "среднее арифметическое", "арифметикалық ортасын"),
        median: by("the median", "медиану", "медианасын"),
        range: by("the range", "размах", "құлашын"),
      }[kind];
      return {
        figure: { kind: "list", values },
        prompt: say((_, lang) => by(`Daily temperatures over ${count} days are shown below. Find ${name("en")}.`,
          `Ниже — температура воздуха за ${count} дней. Найди ${name("ru")}.`,
          `Төменде ${count} күндегі ауа температурасы берілген. Оның ${name("kk")} тап.`)(lang)),
        options: numbers(answer, [mean, median, range, sorted[count - 1], sorted[0]].filter((x) => x !== answer)),
        why: say((n, lang) => {
          const order = sorted.map(n).join(", ");
          return {
            mean: by(`Sum ${n(mean * count)} divided by ${count} = ${n(mean)}.`, `Сумма ${n(mean * count)} делится на ${count}: ${n(mean)}.`, `Қосынды ${n(mean * count)}, оны ${count}-ге бөлеміз: ${n(mean)}.`),
            median: by(`In order: ${order}. The middle value is ${n(median)}.`, `По порядку: ${order}. В середине стоит ${n(median)}.`, `Ретімен: ${order}. Ортасында ${n(median)} тұр.`),
            range: by(`Largest minus smallest: ${n(sorted[count - 1])} − ${n(sorted[0])} = ${n(range)}.`, `Наибольшее минус наименьшее: ${n(sorted[count - 1])} − ${n(sorted[0])} = ${n(range)}.`, `Ең үлкені минус ең кішісі: ${n(sorted[count - 1])} − ${n(sorted[0])} = ${n(range)}.`),
          }[kind](lang);
        }),
      };
    },
  },
  {
    id: "probability", topic: "05", level: "A",
    build(r) {
      const total = pick(r, [10, 20, 25, 50, 100]);
      const red = int(r, 1, total / 2), blue = int(r, 1, total - red - 1), green = total - red - blue;
      const p = blue / total;
      return {
        prompt: say((n, lang) => by(`A bag holds ${n(red)} red, ${n(blue)} blue and ${n(green)} green pens. One pen is taken at random. What is the probability that it is blue?`,
          `В пакете лежат ручки: красных — ${n(red)}, синих — ${n(blue)}, зелёных — ${n(green)}. Наугад берут одну. Какова вероятность, что она синяя?`,
          `Пакетте қаламдар бар: қызыл — ${n(red)}, көк — ${n(blue)}, жасыл — ${n(green)}. Біреуін кездейсоқ алады. Оның көк болу ықтималдығы қандай?`)(lang)),
        options: numbers(p, [(total - blue) / total, blue / (total - blue) < 1 ? blue / (total - blue) : green / total, red / total, (blue + 1) / total, (blue - 1) / total, blue / 100]),
        why: say((n, lang) => by(`Favourable outcomes ${n(blue)}, all outcomes ${n(total)}: ${n(blue)} : ${n(total)} = ${n(p)}.`,
          `Благоприятных исходов ${n(blue)}, всех ${n(total)}: ${n(blue)} : ${n(total)} = ${n(p)}.`,
          `Қолайлы нәтиже ${n(blue)}, барлығы ${n(total)}: ${n(blue)} : ${n(total)} = ${n(p)}.`)(lang)),
      };
    },
  },
  {
    id: "combinations", topic: "05", level: "C",
    build(r) {
      const c = (n: number, k: number) => { let x = 1; for (let i = 1; i <= k; i++) x = (x * (n - i + 1)) / i; return x; };
      const n1 = int(r, 5, 8), k1 = int(r, 2, 3), n2 = int(r, 4, 7), k2 = 2;
      const answer = c(n1, k1) * c(n2, k2);
      return {
        prompt: say((n, lang) => by(`A team needs ${n(k1)} of ${n(n1)} volunteers for the stage and ${n(k2)} of ${n(n2)} for the entrance. In how many ways can it choose them?`,
          `Для сцены нужно выбрать ${n(k1)} человека из ${n(n1)} волонтёров, а для входа — ${n(k2)} человека из ${n(n2)}. Сколькими способами это можно сделать?`,
          `Сахнаға ${n(n1)} еріктіден ${n(k1)}, кіреберіске ${n(n2)} еріктіден ${n(k2)} таңдау керек. Мұны неше тәсілмен істеуге болады?`)(lang)),
        options: numbers(answer, [c(n1, k1) + c(n2, k2), c(n1 + n2, k1 + k2), n1 * k1 * n2 * k2]),
        why: say((n, lang) => by(`C(${n1}, ${k1}) = ${n(c(n1, k1))} and C(${n2}, ${k2}) = ${n(c(n2, k2))}. Both choices happen together, so multiply: ${n(answer)}.`,
          `C(${n1}, ${k1}) = ${n(c(n1, k1))} и C(${n2}, ${k2}) = ${n(c(n2, k2))}. Оба выбора делаются вместе, поэтому умножаем: ${n(answer)}.`,
          `C(${n1}, ${k1}) = ${n(c(n1, k1))} және C(${n2}, ${k2}) = ${n(c(n2, k2))}. Екі таңдау бірге жасалады, сондықтан көбейтеміз: ${n(answer)}.`)(lang)),
      };
    },
  },
  {
    id: "taxi", topic: "06", level: "A",
    build(r) {
      const base = pick(r, [300, 400, 500, 600]), perKm = pick(r, [90, 100, 120, 150]), km = int(r, 3, 18);
      const inverse = r() < 0.5;
      const cost = base + perKm * km;
      if (inverse) return {
        prompt: say((n, lang) => by(`A taxi charges ${n(base)} ₸ to start and ${n(perKm)} ₸ per kilometre. A ride cost ${n(cost)} ₸. How many kilometres was it?`,
          `Такси берёт ${n(base)} ₸ за посадку и ${n(perKm)} ₸ за километр. Поездка стоила ${n(cost)} ₸. Сколько километров проехали?`,
          `Такси отырғаны үшін ${n(base)} ₸, әр километр үшін ${n(perKm)} ₸ алады. Сапар ${n(cost)} ₸ тұрды. Неше километр жүрді?`)(lang)),
        options: numbers(km, [km + Math.round(base / perKm), km - 1, km + 1]),
        why: say((n, lang) => by(`(${n(cost)} − ${n(base)}) : ${n(perKm)} = ${n(km)} km.`, `(${n(cost)} − ${n(base)}) : ${n(perKm)} = ${n(km)} км.`, `(${n(cost)} − ${n(base)}) : ${n(perKm)} = ${n(km)} км.`)(lang)),
      };
      return {
        prompt: say((n, lang) => by(`A taxi charges ${n(base)} ₸ to start and ${n(perKm)} ₸ per kilometre. How much does a ${n(km)} km ride cost?`,
          `Такси берёт ${n(base)} ₸ за посадку и ${n(perKm)} ₸ за километр. Сколько стоит поездка на ${n(km)} км?`,
          `Такси отырғаны үшін ${n(base)} ₸, әр километр үшін ${n(perKm)} ₸ алады. ${n(km)} км сапар қанша тұрады?`)(lang)),
        options: numbers(cost, [perKm * km, (base + perKm) * km, base + perKm * (km - 1)], tenge),
        why: say((n, lang) => by(`${n(base)} + ${n(perKm)} × ${n(km)} = ${n(cost)} ₸.`, `${n(base)} + ${n(perKm)} × ${n(km)} = ${n(cost)} ₸.`, `${n(base)} + ${n(perKm)} × ${n(km)} = ${n(cost)} ₸.`)(lang)),
      };
    },
  },
  {
    id: "savings", topic: "07", level: "B",
    build(r) {
      const first = pick(r, [1000, 1500, 2000, 2500]), step = pick(r, [200, 250, 500]), months = int(r, 5, 10);
      const last = first + (months - 1) * step;
      const total = (months * (first + last)) / 2;
      return {
        prompt: say((n, lang) => by(`Arman saves ${n(first)} ₸ in the first month and ${n(step)} ₸ more every next month. How much will he have saved in ${n(months)} months?`,
          `Арман откладывает в первый месяц ${n(first)} ₸, а каждый следующий месяц на ${n(step)} ₸ больше. Сколько он накопит за ${n(months)} месяцев?`,
          `Арман бірінші айда ${n(first)} ₸ жинайды, әр келесі айда ${n(step)} ₸ көбірек. ${n(months)} айда қанша жинайды?`)(lang)),
        options: numbers(total, [last, months * first, months * last], tenge),
        why: say((n, lang) => by(`In month ${months} he saves ${n(first)} + ${months - 1} × ${n(step)} = ${n(last)} ₸. Sum of the progression: (${n(first)} + ${n(last)}) × ${months} : 2 = ${n(total)} ₸.`,
          `В ${months}-й месяц он отложит ${n(first)} + ${months - 1} × ${n(step)} = ${n(last)} ₸. Сумма прогрессии: (${n(first)} + ${n(last)}) × ${months} : 2 = ${n(total)} ₸.`,
          `${months}-айда ${n(first)} + ${months - 1} × ${n(step)} = ${n(last)} ₸ жинайды. Прогрессия қосындысы: (${n(first)} + ${n(last)}) × ${months} : 2 = ${n(total)} ₸.`)(lang)),
      };
    },
  },
  {
    id: "strips", topic: "08", level: "B",
    build(r) {
      const parts = int(r, 2, 6), width = int(r, 2, 6), side = parts * width;
      const answer = 2 * (side + width);
      return {
        prompt: say((n, lang) => by(`A square with a side of ${n(side)} cm is cut into ${n(parts)} equal strips. Find the perimeter of one strip.`,
          `Квадрат со стороной ${n(side)} см разрезали на одинаковые полоски, всего их ${n(parts)}. Найди периметр одной полоски.`,
          `Қабырғасы ${n(side)} см шаршыны ${n(parts)} бірдей жолаққа бөлді. Бір жолақтың периметрін тап.`)(lang)),
        options: numbers(answer, [(4 * side) / parts, side + width, 4 * side], (n, lang, x) => `${n(x)} ${lang === "en" ? "cm" : "см"}`),
        why: say((n, lang) => by(`Each strip is ${n(side)} × ${n(width)} cm, so 2 × (${n(side)} + ${n(width)}) = ${n(answer)} cm.`,
          `Каждая полоска ${n(side)} × ${n(width)} см, значит, 2 × (${n(side)} + ${n(width)}) = ${n(answer)} см.`,
          `Әр жолақ ${n(side)} × ${n(width)} см, демек 2 × (${n(side)} + ${n(width)}) = ${n(answer)} см.`)(lang)),
      };
    },
  },
  {
    id: "fence", topic: "08", level: "C",
    build(r) {
      const a = int(r, 12, 30), b = int(r, 8, a - 2), c = int(r, 2, Math.min(a, b) - 4);
      const answer = 2 * (a + b);
      return {
        prompt: say((n, lang) => by(`A plot is a ${n(a)} × ${n(b)} m rectangle with a ${n(c)} × ${n(c)} m square cut out of one corner. How many metres of fence go around it?`,
          `Участок — прямоугольник ${n(a)} × ${n(b)} м, из угла которого вырезан квадрат ${n(c)} × ${n(c)} м. Сколько метров забора нужно, чтобы обнести участок?`,
          `Учаске — ${n(a)} × ${n(b)} м тіктөртбұрыш, оның бір бұрышынан ${n(c)} × ${n(c)} м шаршы қиылған. Учаскені қоршауға неше метр шарбақ керек?`)(lang)),
        options: numbers(answer, [answer - 2 * c, answer + 2 * c, a * b - c * c], (n, lang, x) => `${n(x)} ${lang === "en" ? "m" : "м"}`),
        why: say((n, lang) => by(`The two inner sides of the cut replace the two missing outer pieces, so the perimeter stays 2 × (${n(a)} + ${n(b)}) = ${n(answer)} m.`,
          `Две внутренние стороны выреза заменяют два недостающих куска внешних сторон, поэтому периметр остаётся 2 × (${n(a)} + ${n(b)}) = ${n(answer)} м.`,
          `Қиықтың ішкі екі қабырғасы сыртқы қабырғалардың жетпейтін екі бөлігін алмастырады, сондықтан периметр 2 × (${n(a)} + ${n(b)}) = ${n(answer)} м болып қалады.`)(lang)),
      };
    },
  },
  {
    id: "floor", topic: "09", level: "A",
    build(r) {
      const x = int(r, 3, 7), y = int(r, 3, 6), pack = pick(r, [2, 3, 4]), area = x * y;
      const answer = Math.ceil(area / pack);
      return {
        prompt: say((n, lang) => by(`A room is ${n(x)} m by ${n(y)} m. One pack of laminate covers ${n(pack)} m². How many packs must be bought for the floor?`,
          `Комната ${n(x)} м на ${n(y)} м. Одна упаковка ламината покрывает ${n(pack)} м². Сколько упаковок нужно купить на весь пол?`,
          `Бөлме ${n(x)} м-ге ${n(y)} м. Бір қорап ламинат ${n(pack)} м² жабады. Бүкіл еденге неше қорап сатып алу керек?`)(lang)),
        options: numbers(answer, [area % pack ? Math.floor(area / pack) : answer + 1, area, Math.ceil((2 * (x + y)) / pack)]),
        why: say((n, lang) => by(`Area ${n(x)} × ${n(y)} = ${n(area)} m². ${n(area)} : ${n(pack)} = ${n(area / pack)}${area % pack ? `, round up: ${n(answer)}` : ""}.`,
          `Площадь ${n(x)} × ${n(y)} = ${n(area)} м². ${n(area)} : ${n(pack)} = ${n(area / pack)}${area % pack ? `, округляем вверх: ${n(answer)}` : ""}.`,
          `Аудан ${n(x)} × ${n(y)} = ${n(area)} м². ${n(area)} : ${n(pack)} = ${n(area / pack)}${area % pack ? `, жоғары дөңгелектейміз: ${n(answer)}` : ""}.`)(lang)),
      };
    },
  },
  {
    id: "cubes", topic: "10", level: "B",
    build(r) {
      const count = int(r, 2, 6), edge = int(r, 2, 5);
      const answer = (4 * count + 2) * edge * edge;
      return {
        prompt: say((n, lang) => by(`${n(count)} cubes with an edge of ${n(edge)} cm are glued in a row into one bar. Find the total surface area of the bar.`,
          `Одинаковые кубики с ребром ${n(edge)} см склеили в ряд в один брусок. Кубиков всего ${n(count)}. Найди площадь полной поверхности бруска.`,
          `Қыры ${n(edge)} см ${n(count)} текшені қатарға жабыстырып, бір брусок жасады. Брусоктың толық бетінің ауданын тап.`)(lang)),
        options: numbers(answer, [6 * count * edge * edge, 4 * count * edge * edge, (2 * count + 4) * edge * edge], (n, lang, x) => `${n(x)} ${lang === "en" ? "cm²" : "см²"}`),
        why: say((n, lang) => by(`The bar is ${n(count * edge)} × ${n(edge)} × ${n(edge)} cm: 4 long faces of ${n(count * edge * edge)} cm² and 2 ends of ${n(edge * edge)} cm². Total ${n(answer)} cm².`,
          `Брусок ${n(count * edge)} × ${n(edge)} × ${n(edge)} см: 4 длинные грани по ${n(count * edge * edge)} см² и 2 торца по ${n(edge * edge)} см². Всего ${n(answer)} см².`,
          `Брусок ${n(count * edge)} × ${n(edge)} × ${n(edge)} см: ${n(count * edge * edge)} см²-ден 4 ұзын жағы және ${n(edge * edge)} см²-ден 2 ұшы. Барлығы ${n(answer)} см².`)(lang)),
      };
    },
  },
  {
    id: "box", topic: "10", level: "A",
    build(r) {
      const a = int(r, 2, 9), b = int(r, 2, 9), c = int(r, 2, 9);
      const answer = 2 * (a * b + a * c + b * c);
      return {
        prompt: say((n, lang) => by(`A gift box measures ${n(a)} × ${n(b)} × ${n(c)} dm. How much wrapping paper covers all its faces without overlap?`,
          `Подарочная коробка имеет размеры ${n(a)} × ${n(b)} × ${n(c)} дм. Сколько бумаги нужно, чтобы обклеить все её грани без нахлёста?`,
          `Сыйлық қорабының өлшемі ${n(a)} × ${n(b)} × ${n(c)} дм. Оның барлық жағын үстін-үстін салмай жапсыру үшін қанша қағаз керек?`)(lang)),
        options: numbers(answer, [a * b * c, a * b + a * c + b * c, 2 * a * b + a * c + b * c], (n, lang, x) => `${n(x)} ${lang === "en" ? "dm²" : "дм²"}`),
        why: say((n, lang) => by(`2 × (${n(a)}·${n(b)} + ${n(a)}·${n(c)} + ${n(b)}·${n(c)}) = ${n(answer)} dm².`,
          `2 × (${n(a)}·${n(b)} + ${n(a)}·${n(c)} + ${n(b)}·${n(c)}) = ${n(answer)} дм².`,
          `2 × (${n(a)}·${n(b)} + ${n(a)}·${n(c)} + ${n(b)}·${n(c)}) = ${n(answer)} дм².`)(lang)),
      };
    },
  },
];

export function buildNumeracy(id: string, seed: number) {
  const g = generators.find((x) => x.id === id);
  if (!g) return null;
  return { topic: g.topic, level: g.level, ...g.build(rng(seed)) };
}
