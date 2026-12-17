// Studying abroad from Kazakhstan: does the school certificate fit, what it costs and which documents to prepare.
// Every figure has an official source and was checked on `abroadChecked`. When no official figure was found,
// the amount is null and the student enters their own. Research notes: docs/RESEARCH-ABROAD-RU.md.
import type { Localized } from "@/i18n";

const l = (ru: string, kk: string, en: string): Localized => ({ ru, kk, en });

export const abroadChecked = "2026-12-17";

export const abroadSources = {
  metuReq: "https://iso.metu.edu.tr/en/system/files/odtu_iso_requirements.pdf",
  metuDocs: "https://iso.metu.edu.tr/en/required-documents",
  metuLiving: "https://iso.metu.edu.tr/en/cost-living",
  metuPermit: "https://iso.metu.edu.tr/en/residence-permit",
  metuInsurance: "https://iso.metu.edu.tr/en/health-care-services-and-insurance",
  yonseiGuide: "https://www2.yonsei.ac.kr/entrance/2026/intl/2026_9_docu/Fall%202026%20Application%20Guide%20for%20International%20Students(Eng).pdf",
  yonseiBank: "https://www2.yonsei.ac.kr/entrance/2026/intl/2026_3_docu/2026.3_Int_Application_Guide(Eng).pdf",
  yonseiOld: "https://www2.yonsei.ac.kr/entrance/2023/intl/2023_3_docu/2023.3_Int_Application_Guidelines_eng.pdf",
  uic: "https://uic.yonsei.ac.kr/main/admission.php?mid=m04_02_02",
  cuniRecognition: "https://cuni.cz/UKEN-593.html",
  czNostrification: "https://portal.gov.cz/sluzby-vs/S1101",
  cuniLiving: "https://cuni.cz/UKEN-1619.html",
  mffCosts: "https://www.mff.cuni.cz/en/admissions/costs-and-dates",
  czFunds: "https://mvcr.cz/npo/clanek/proof-of-funds-for-the-purposes-of-a-long-term-visa.aspx",
  thuEligibility: "https://international.join-tsinghua.edu.cn/Admission1/Eligibility.htm",
  thuFees: "https://international.join-tsinghua.edu.cn/Admission1/Fees.htm",
  thuFaq: "https://international.join-tsinghua.edu.cn/Admission1/FAQ.htm",
  debAdmission: "https://edu.unideb.hu/p/application-and-admission",
  debFees: "https://edu.unideb.hu/p/tuition-fee-application-entrance-fee",
  debLiving: "https://edu.unideb.hu/p/cost-of-living",
  debVisa: "https://edu.unideb.hu/p/visa-and-residence-permit",
  shCall: "https://stipendiumhungaricum.hu/wp-content/uploads/2026/12/BA_MA_OTM_Call_for_Applications_2027_28.pdf",
  apostille: "https://www.gov.kz/services/3068?lang=ru",
  mrp: "https://www.gov.kz/article/17157?lang=ru",
  passport: "https://www.gov.kz/situations/21/intro?lang=ru",
  ielts: "https://kazakhstan.britishcouncil.org/exam/ielts/dates-fees-locations",
  child: "https://egov.kz/cms/ru/articles/child/vuezd_rebenka",
  rates: "https://nationalbank.kz/ru/exchangerates/ezhednevnye-oficialnye-rynochnye-kursy-valyut",
  tsuRules: "https://info.abiturient.tsu.ru/sites/default/files/pravila_priyoma_na_programmy_bazovogo_vysshego_obrazovaniya_bakalavriata_spvo_-_magistratury.pdf",
  tsuPrep: "https://prep.tsu.ru/programs",
  tsuFees: "https://www.tsu.ru/upload/medialibrary/6ef/jq8krby1uuzjxytrwty7i3ufc9804cdz/760-OD-Ustanovlenie-stoimosti-na-2026_27-gg-dlya-studentov-1-kura.pdf",
  kzConsulateRu: "https://www.gov.kz/memleket/entities/mfa-s-petersburg/press/article/details/217400?lang=ru",
  kzConsulateStudents: "https://www.gov.kz/memleket/entities/mfa-omsk/press/article/details/131518",
  usVisaFee: "https://travel.state.gov/content/travel/en/us-visas/study/student-visa.html",
  sevisFee: "https://www.ice.gov/sevis/i901/faq",
  ucasFee: "https://www.ucas.com/faqs/what-is-the-application-fee-for-the-2027-cycle",
  ucasDates: "https://www.ucas.com/advisers/help-and-training/toolkits/2027-cycle-toolkit",
  qmFoundationFee: "https://www.qmul.ac.uk/undergraduate/coursefinder/courses/2027/international-foundation-year-in-economics-and-finance-september-start/",
  deStudyVisa: "https://www.make-it-in-germany.com/fileadmin/1_Rebrush_2022/a_Fachkraefte/PDF-Dateien/3_Visum_u_Aufenthalt/Visagrafik_DE/Visum_Studieren_DE.pdf",
  tumInformatics: "https://www.tum.de/en/studies/degree-programs/detail/informatics-bachelor-of-science-bsc",
  eaeuEducation: "https://eec.eaeunion.org/upload/medialibrary/27e/prava_obrazovanie.pdf",
  mitDeadlines: "https://mitadmissions.org/apply/firstyear/deadlines-requirements/",
  mitTests: "https://mitadmissions.org/apply/firstyear/tests-scores/",
  mitInternational: "https://mitadmissions.org/apply/firstyear/international/",
  mitCost: "https://sfs.mit.edu/undergraduate-students/the-cost-of-attendance/coa/",
  mitAid: "https://sfs.mit.edu/financial-aid-mit",
  mitAidDeadlines: "https://sfs.mit.edu/undergraduate-students/apply-for-aid/deadlines-process/",
  mitI20: "https://iso.mit.edu/getting-started/requesting-an-i-20-or-ds-2019/financial-documentation-requirements/",
  mitVisa: "https://iso.mit.edu/getting-started/obtaining-a-visa/",
  qmKazakhstan: "https://www.qmul.ac.uk/international-students/regions/turkiye-caucasus-and-central-asia/entry-requirements/kazakhstan/",
  qmFoundation: "https://www.qmul.ac.uk/international-students/pathway-programmes/ify/ify-entry-requirements/",
  qmHalls: "https://www.qmul.ac.uk/study/accommodation/",
  ukMoney: "https://www.gov.uk/student-visa/money",
  ukVisa: "https://www.gov.uk/student-visa",
  ukHealth: "https://www.gov.uk/healthcare-immigration-application/how-much-pay",
  tumStudienkolleg: "https://www.tum.de/en/studies/application/other-forms-of-study/preparatory-study-at-the-studienkolleg",
  tumFees: "https://www.tum.de/en/studies/fees",
  tumApply: "https://www.tum.de/en/studies/application",
  daadAdmission: "https://www.daad.de/en/studying-in-germany/requirements/admission-database/",
  uniAssistKz: "https://uni-assist.de/en/tools/info-country-by-country/details-country/country/kz",
} as const;
export type AbroadSource = keyof typeof abroadSources;

export const currencies = ["KZT", "USD", "EUR", "KRW", "CNY", "TRY", "CZK", "HUF", "RUB", "GBP"] as const;
export type Currency = (typeof currencies)[number];

export type CostItem = {
  id: string;
  label: Localized;
  currency: Currency;
  /** null: no official figure was found, the student enters their own. */
  amount: number | null;
  per: "once" | "month" | "year";
  source?: AbroadSource;
  note?: Localized;
};

export type Verdict = "yes" | "conditional" | "ask";
export type Point = { text: Localized; source?: AbroadSource };

export type AbroadCountry = {
  code: "TR" | "KR" | "CZ" | "CN" | "HU" | "RU" | "US" | "GB" | "DE";
  university: string;
  school: { verdict: Verdict; summary: Localized; points: Point[] };
  living: CostItem;
  costs: CostItem[];
  funds: Point & { amount?: { currency: Currency; value: number } };
  docs: Point[];
};

const MRP_2026 = 4325;

/** Steps that are the same for every country, done in Kazakhstan. */
export const kzSteps: { id: string; title: Localized; text: Localized; source?: AbroadSource }[] = [
  {
    id: "passport",
    title: l("Загранпаспорт", "Шетелге шығу паспорты", "Passport"),
    text: l(
      "Оформляется в ЦОН. Сделай его заранее: без паспорта не записаться на экзамены и не подать заявку в вуз.",
      "ХҚКО-да рәсімделеді. Алдын ала жаса: паспортсыз емтиханға жазылу да, ЖОО-ға өтінім беру де мүмкін емес.",
      "Apply at a Public Service Centre (CON). Do it early: you need a passport to book exams and apply.",
    ),
    source: "passport",
  },
  {
    id: "grades",
    title: l("Выписка оценок", "Бағалар үзіндісі", "Record of grades"),
    text: l(
      "Вузы просят оценки за последние 2–3 года или за всю старшую школу. Единой госуслуги для этого мы не нашли: попроси в школе официальную выписку с печатью.",
      "ЖОО-лар соңғы 2–3 жылдың немесе бүкіл жоғары сыныптардың бағаларын сұрайды. Бұған бірыңғай мемлекеттік қызметті таппадық: мектептен мөрі бар ресми үзінді сұра.",
      "Universities ask for grades from the last 2–3 years or all of upper secondary school. We found no single public service for this: ask your school for an official stamped record.",
    ),
  },
  {
    id: "expected",
    title: l("Справка об ожидаемом окончании школы", "Мектепті бітіретіні туралы анықтама", "Certificate of expected graduation"),
    text: l(
      "Если подаёшь до выпуска (а это почти всегда так), вузу нужна справка, что ты оканчиваешь школу в этом году. Аттестат досылаешь позже.",
      "Егер бітірмей тұрып тапсырсаң (көбіне солай), ЖОО-ға осы жылы мектепті бітіретінің туралы анықтама керек. Аттестатты кейін жібересің.",
      "If you apply before graduating, which is almost always the case, the university needs a letter saying you finish school this year. The certificate follows later.",
    ),
  },
  {
    id: "apostille",
    title: l("Апостиль", "Апостиль", "Apostille"),
    text: l(
      `Подтверждает, что казахстанский документ настоящий. Для школьных документов: заявка на eGov, пошлина 0,5 МРП (${(MRP_2026 / 2).toLocaleString("ru-RU")} ₸ в 2026 году), срок 15 рабочих дней, документ со штампом выдают в ЦОН. Работает для стран Гаагской конвенции, для остальных нужна легализация в посольстве.`,
      `Қазақстандық құжаттың шын екенін растайды. Мектеп құжаттары үшін: eGov-та өтінім, баж 0,5 АЕК (2026 жылы ${(MRP_2026 / 2).toLocaleString("ru-RU")} ₸), мерзімі 15 жұмыс күні, мөрлі құжатты ХҚКО береді. Гаага конвенциясының елдері үшін жарайды, басқаларына елшілікте заңдастыру керек.`,
      `Confirms that a Kazakh document is genuine. For school documents: apply on eGov, fee 0.5 MCI (${(MRP_2026 / 2).toLocaleString("en-US")} KZT in 2026), 15 working days, collected at a CON. Works for Hague Convention countries; others need embassy legalisation.`,
    ),
    source: "apostille",
  },
  {
    id: "translation",
    title: l("Нотариальный перевод", "Нотариалдық аударма", "Notarised translation"),
    text: l(
      "Документы не на английском обычно переводят и заверяют у нотариуса. В каком порядке делать апостиль и перевод, уточни у своего вуза.",
      "Ағылшынша емес құжаттарды әдетте аударып, нотариус куәландырады. Апостиль мен аударманың ретін өз ЖОО-ңнан нақтыла.",
      "Documents not in English are usually translated and notarised. Ask your university in which order to do the apostille and the translation.",
    ),
  },
  {
    id: "minor",
    title: l("Если тебе нет 18", "Егер 18-ге толмасаң", "If you are under 18"),
    text: l(
      "Некоторые вузы и стипендии требуют 18 лет к началу учёбы или опекуна в стране. Для поездки без родителей проверь правила выезда детей на eGov.",
      "Кейбір ЖОО мен шәкіртақылар оқу басталғанда 18 жас немесе сол елде қамқоршы талап етеді. Ата-анасыз сапарға шығу үшін eGov-тағы бала шығу ережесін тексер.",
      "Some universities and scholarships require you to be 18 when studies start, or a guardian in the country. For travelling without parents, check the rules for children on eGov.",
    ),
    source: "child",
  },
];

/** Costs in Kazakhstan that apply to every country. */
export const kzCosts: CostItem[] = [
  { id: "passport", label: l("Загранпаспорт", "Паспорт", "Passport"), currency: "KZT", amount: null, per: "once", source: "passport",
    note: l("Официальную сумму на gov.kz прочитать не удалось, впиши свою.", "Ресми соманы gov.kz-тен оқи алмадық, өзің жаз.", "We could not read the official fee on gov.kz; enter yours.") },
  { id: "apostille", label: l("Апостиль, 2 документа", "Апостиль, 2 құжат", "Apostille, 2 documents"), currency: "KZT", amount: MRP_2026, per: "once", source: "apostille",
    note: l("0,5 МРП за документ: аттестат (или справка) и выписка оценок.", "Әр құжатқа 0,5 АЕК: аттестат (не анықтама) және бағалар үзіндісі.", "0.5 MCI per document: certificate (or letter) and grades.") },
  { id: "translation", label: l("Нотариальный перевод", "Нотариалдық аударма", "Notarised translation"), currency: "KZT", amount: null, per: "once",
    note: l("Цена зависит от бюро.", "Бағасы бюроға байланысты.", "Depends on the agency.") },
  { id: "ielts", label: l("IELTS Academic", "IELTS Academic", "IELTS Academic"), currency: "KZT", amount: 95460, per: "once", source: "ielts",
    note: l("Цена British Council Kazakhstan. Сверь при записи. Если вузу нужен другой экзамен, впиши его цену.", "British Council Kazakhstan бағасы. Жазылғанда тексер. Басқа емтихан керек болса, соның бағасын жаз.", "British Council Kazakhstan price; check when booking. If your university needs another exam, enter its price.") },
];

export const abroadCountries: AbroadCountry[] = [
  {
    code: "TR",
    university: "metu",
    school: {
      verdict: "yes",
      summary: l(
        "Подходит, если ЕНТ от 125 из 140 или есть SAT. После зачисления нужна справка об эквивалентности аттестата.",
        "ҰБТ 140-тан 125 не одан жоғары болса немесе SAT болса, жарайды. Түскен соң аттестаттың баламалығы туралы анықтама керек.",
        "Fits with a UNT score of at least 125 out of 140, or with the SAT. After admission you need an equivalence letter for the certificate.",
      ),
      points: [
        { text: l("Для Казахстана METU принимает ЕНТ от 125 из 140 по пяти предметам, два профильных должны подходить программе.", "Қазақстан үшін METU ҰБТ-ны бес пән бойынша 140-тан 125-тен бастап қабылдайды, екі бейіндік пән бағдарламаға сай болуы керек.", "For Kazakhstan METU accepts a UNT score of at least 125 out of 140 in five subjects, with the two electives matching the programme."), source: "metuReq" },
        { text: l("Другой путь — SAT. Результаты экзаменов действуют два года.", "Басқа жол — SAT. Емтихан нәтижелері екі жыл жарамды.", "The other route is the SAT. Exam results are valid for two years."), source: "metuDocs" },
        { text: l("Справка, что аттестат равен турецкому (от Минобразования Турции или посольства Турции), не нужна для заявки, но нужна при регистрации после зачисления.", "Аттестаттың түрік аттестатына тең екені туралы анықтама (Түркия Білім министрлігінен не елшілігінен) өтінімге керек емес, бірақ түскен соң тіркелуде керек.", "An equivalence letter from Türkiye's Ministry of Education or a Turkish embassy is not needed to apply, but is required at registration after admission."), source: "metuDocs" },
      ],
    },
    living: { id: "living", label: l("Жизнь: общежитие и экономно", "Тұрмыс: жатақхана, үнемді", "Living: dorm, economical"), currency: "TRY", amount: 12000, per: "month", source: "metuLiving",
      note: l("METU: 12 000–18 000 TRY в месяц в 2026 году. Лира быстро дешевеет, проверь перед поездкой.", "METU: 2026 жылы айына 12 000–18 000 TRY. Лира тез арзандайды, сапар алдында тексер.", "METU: 12,000–18,000 TRY a month in 2026. The lira loses value fast; check before you go.") },
    costs: [
      { id: "application", label: l("Сбор за заявку", "Өтінім алымы", "Application fee"), currency: "TRY", amount: 0, per: "once", source: "metuDocs",
        note: l("На 2026–2027 сбора не было, на 2027–2028 пока не объявлено.", "2026–2027 жылы алым болмаған, 2027–2028 жылға әлі жарияланбаған.", "None for 2026–2027; not yet announced for 2027–2028.") },
      { id: "permit", label: l("Карта вида на жительство", "Тұруға рұқсат картасы", "Residence permit card"), currency: "TRY", amount: 964, per: "year", source: "metuPermit" },
      { id: "insurance", label: l("Медстраховка GSS", "GSS медициналық сақтандыру", "GSS health insurance"), currency: "TRY", amount: 15600, per: "year", source: "metuInsurance",
        note: l("Около 1 300 TRY в месяц в 2026 году.", "2026 жылы айына шамамен 1 300 TRY.", "About 1,300 TRY a month in 2026.") },
    ],
    funds: { text: l("Сумму, которую нужно показать, официальные страницы METU не называют. Медстраховка обязательна для вида на жительство.", "Көрсетуге керек соманы METU беттері айтпайды. Тұруға рұқсат үшін медициналық сақтандыру міндетті.", "METU's pages do not state an amount to show. Health insurance is required for the residence permit."), source: "metuPermit" },
    docs: [
      { text: l("Результат ЕНТ (от 125) или SAT.", "ҰБТ нәтижесі (125-тен бастап) немесе SAT.", "UNT result (125 or more) or SAT."), source: "metuReq" },
      { text: l("После зачисления: справка об эквивалентности аттестата.", "Түскен соң: аттестаттың баламалығы туралы анықтама.", "After admission: equivalence letter for your certificate."), source: "metuDocs" },
      { text: l("В Турции: вид на жительство через e-ikamet и медстраховка.", "Түркияда: e-ikamet арқылы тұруға рұқсат және медициналық сақтандыру.", "In Türkiye: residence permit through e-ikamet and health insurance."), source: "metuPermit" },
    ],
  },
  {
    code: "KR",
    university: "yonsei",
    school: {
      verdict: "ask",
      summary: l(
        "Не ясно. В Казахстане 11 лет школы, а Yonsei оценивает школьную систему каждой страны. Напиши в приёмную комиссию до подачи.",
        "Анық емес. Қазақстанда мектеп 11 жыл, ал Yonsei әр елдің мектеп жүйесін бағалайды. Өтінім бермей тұрып қабылдау комиссиясына жаз.",
        "Unclear. Kazakhstan has 11 years of school, and Yonsei assesses each country's school system. Write to admissions before applying.",
      ),
      points: [
        { text: l("Нужен аттестат или справка, что ты его получишь. GED и домашнее обучение не принимают.", "Аттестат немесе оны алатының туралы анықтама керек. GED пен үйде оқу қабылданбайды.", "You need a school certificate or proof you will receive one. GED and home schooling are not accepted."), source: "yonseiGuide" },
        { text: l("Признание зарубежной школы решают «с учётом школьной системы каждой страны». В гиде 2023 года было прямое правило: если система короче 12 лет, требования не выполнены.", "Шетелдік мектепті тану «әр елдің мектеп жүйесін ескере отырып» шешіледі. 2023 жылғы нұсқаулықта тікелей ереже болған: жүйе 12 жылдан қысқа болса, талап орындалмайды.", "Recognition of foreign schooling is decided by considering each country's school system. The 2023 guide said outright that systems shorter than 12 years do not meet the requirement."), source: "yonseiOld" },
        { text: l("Транскрипт и аттестат — с апостилем. Документы не на английском — с нотариальным переводом на английский.", "Транскрипт пен аттестат апостильмен. Ағылшынша емес құжаттар ағылшын тіліне нотариалдық аудармамен.", "Transcripts and the certificate need an apostille. Documents not in English need a notarised English translation."), source: "uic" },
      ],
    },
    living: { id: "living", label: l("Жизнь в Сеуле", "Сеулдегі тұрмыс", "Living in Seoul"), currency: "KRW", amount: null, per: "month",
      note: l("Официальной оценки Yonsei мы не нашли. Впиши свою, например по сумме для визы ниже.", "Yonsei-дің ресми бағасын таппадық. Өзіңдікін жаз, мысалы төмендегі виза сомасына қарап.", "We found no official Yonsei estimate. Enter your own, for example based on the visa amount below.") },
    costs: [
      { id: "application", label: l("Сбор за заявку", "Өтінім алымы", "Application fee"), currency: "KRW", amount: 150000, per: "once", source: "yonseiGuide" },
    ],
    funds: {
      text: l(
        "Справка о балансе от 22 000 000 KRW на имя студента или родителей (тогда нужен и документ о родстве). Деньги должны оставаться на счёте весь срок учёбы. Полная стипендия заменяет справку.",
        "Студенттің не ата-анасының атындағы 22 000 000 KRW-тан кем емес шот анықтамасы (ата-ана атында болса, туыстық құжаты да керек). Ақша оқу бойы шотта тұруы керек. Толық шәкіртақы анықтаманы алмастырады.",
        "A bank balance certificate of at least KRW 22,000,000 in the student's or parents' name (then also a family relationship document). The money must stay in the account during your stay. A full scholarship replaces it.",
      ),
      source: "yonseiBank",
      amount: { currency: "KRW", value: 22000000 },
    },
    docs: [
      { text: l("Транскрипт и аттестат (или справка об окончании) с апостилем.", "Апостильмен транскрипт пен аттестат (не бітіру анықтамасы).", "Transcript and certificate (or expected graduation letter) with an apostille."), source: "uic" },
      { text: l("Копии паспортов родителей и нотариальная копия свидетельства о рождении.", "Ата-ананың паспорт көшірмелері және туу туралы куәліктің нотариалдық көшірмесі.", "Copies of your parents' passports and a notarised copy of your birth certificate."), source: "uic" },
      { text: l("Подтверждение английского или корейского.", "Ағылшын не корей тілін растау.", "Proof of English or Korean."), source: "yonseiGuide" },
      { text: l("После зачисления: справка о балансе для свидетельства о зачислении и визы D-2.", "Түскен соң: қабылдау куәлігі мен D-2 визасына шот анықтамасы.", "After admission: bank balance certificate for the admission certificate and the D-2 visa."), source: "yonseiBank" },
    ],
  },
  {
    code: "CZ",
    university: "charles",
    school: {
      verdict: "conditional",
      summary: l(
        "Подходит после признания аттестата. Могут назначить дополнительный экзамен, поэтому начинай заранее.",
        "Аттестат танылғаннан кейін жарайды. Қосымша емтихан тағайындалуы мүмкін, сондықтан ерте баста.",
        "Fits after the certificate is recognised. An extra exam may be required, so start early.",
      ),
      points: [
        { text: l("Путь 1: факультет сам оценивает твоё образование только для поступления, за это берут сбор.", "1-жол: факультет білімінді тек түсу үшін өзі бағалайды, бұл үшін алым алынады.", "Route 1: the faculty assesses your education for admission only, for a fee."), source: "cuniRecognition" },
        { text: l("Путь 2: общее признание (нострификация) в краевом управлении Чехии. Могут признать, назначить дополнительный экзамен или отказать. Срок по закону — 30 дней после полного пакета.", "2-жол: Чехияның өлкелік басқармасында жалпы тану (нострификация). Тануы, қосымша емтихан тағайындауы не бас тартуы мүмкін. Заң бойынша мерзімі — толық құжаттан кейін 30 күн.", "Route 2: general recognition (nostrification) at a Czech regional authority. It may recognise the certificate, set an extra exam or refuse. The legal deadline is 30 days after a complete application."), source: "czNostrification" },
      ],
    },
    living: { id: "living", label: l("Жизнь в Праге", "Прагадағы тұрмыс", "Living in Prague"), currency: "EUR", amount: 550, per: "month", source: "cuniLiving",
      note: l("Карлов университет: от 550 EUR в общежитии до 1 000 EUR в съёмной квартире.", "Карл университеті: жатақханада 550 EUR-дан жалдамалы пәтерде 1 000 EUR-ға дейін.", "Charles University: from 550 EUR in a dorm to 1,000 EUR in private housing.") },
    costs: [
      { id: "application", label: l("Сбор за заявку (MFF)", "Өтінім алымы (MFF)", "Application fee (MFF)"), currency: "CZK", amount: 1500, per: "once", source: "mffCosts",
        note: l("Пример факультета математики и физики. У других факультетов сумма может отличаться.", "Математика және физика факультетінің мысалы. Басқа факультеттерде сома өзгеше болуы мүмкін.", "Example from the Faculty of Mathematics and Physics; other faculties may differ.") },
      { id: "insurance", label: l("Медстраховка для иностранцев", "Шетелдіктерге медициналық сақтандыру", "Health insurance for foreigners"), currency: "EUR", amount: null, per: "year", source: "cuniLiving",
        note: l("Обязательна для учёбы дольше 90 дней. Цены вуз не публикует.", "90 күннен ұзақ оқуға міндетті. ЖОО бағасын жарияламайды.", "Required for stays over 90 days; the university does not publish prices.") },
    ],
    funds: {
      text: l(
        "15 прожиточных минимумов (3 130 CZK) за первый месяц и 2 — за каждый следующий. На 12 месяцев это 115 810 CZK. Виза может оформляться до 90 рабочих дней.",
        "Бірінші айға 15 күнкөріс минимумы (3 130 CZK), кейінгі әр айға 2. 12 айға бұл 115 810 CZK. Виза 90 жұмыс күніне дейін рәсімделуі мүмкін.",
        "15 times the subsistence minimum (CZK 3,130) for the first month and twice it for each further month: CZK 115,810 for 12 months. The visa may take up to 90 working days.",
      ),
      source: "czFunds",
      amount: { currency: "CZK", value: 115810 },
    },
    docs: [
      { text: l("Признание аттестата: через факультет или нострификация в краевом управлении.", "Аттестатты тану: факультет арқылы не өлкелік басқармада нострификация.", "Certificate recognition: through the faculty or nostrification at a regional authority."), source: "cuniRecognition" },
      { text: l("Вступительный экзамен факультета, если он есть.", "Факультеттің қабылдау емтиханы, егер болса.", "The faculty's entrance exam, if it has one."), source: "mffCosts" },
      { text: l("Для визы: письмо о зачислении, деньги на счёте, жильё и страховка. Подавай в зимний раунд.", "Виза үшін: қабылдау хаты, шоттағы ақша, тұрғын үй және сақтандыру. Қысқы кезеңде тапсыр.", "For the visa: admission letter, funds, housing and insurance. Apply in the winter round."), source: "mffCosts" },
    ],
  },
  {
    code: "CN",
    university: "tsinghua",
    school: {
      verdict: "yes",
      summary: l(
        "Подходит: нужен аттестат очного обучения. Если к 1 сентября 2027 года тебе не будет 18, нужен опекун в Китае.",
        "Жарайды: күндізгі оқудың аттестаты керек. 2027 жылғы 1 қыркүйекке дейін 18-ге толмасаң, Қытайда қамқоршы керек.",
        "Fits: you need a certificate from full-time schooling. If you are not 18 by 1 September 2027, you need a guardian in China.",
      ),
      points: [
        { text: l("Нужен аттестат об окончании школы, полученный при очном обучении. GED и эквиваленты не принимают. Правила о числе лет школы нет.", "Күндізгі оқумен алынған мектеп аттестаты керек. GED мен баламалары қабылданбайды. Мектеп жылдарының саны туралы ереже жоқ.", "You need a school certificate from full-time, in-person study. GED and equivalents are not accepted. There is no rule on the number of school years."), source: "thuEligibility" },
        { text: l("18 лет к 1 сентября 2027 года, иначе при регистрации нужно заявление опекуна в Китае.", "2027 жылғы 1 қыркүйекке 18 жас, әйтпесе тіркелу кезінде Қытайдағы қамқоршының өтініші керек.", "Age 18 by 1 September 2027; otherwise a guardian statement from someone in China is needed at registration."), source: "thuEligibility" },
        { text: l("Оценки — на китайском или английском. Оригиналы всех документов проверяют при регистрации.", "Бағалар қытай не ағылшын тілінде. Барлық құжаттың түпнұсқасы тіркелуде тексеріледі.", "Transcripts in Chinese or English. Originals of all documents are checked at registration."), source: "thuFaq" },
      ],
    },
    living: { id: "living", label: l("Общежитие и жизнь в Пекине", "Бейжіңдегі жатақхана мен тұрмыс", "Dorm and living in Beijing"), currency: "CNY", amount: null, per: "month",
      note: l("Цены общежития на странице приёма не опубликованы. Впиши свою оценку.", "Жатақхана бағасы қабылдау бетінде жарияланбаған. Өз бағаңды жаз.", "Dorm prices are not published on the admission page. Enter your estimate.") },
    costs: [
      { id: "application", label: l("Сбор за заявку", "Өтінім алымы", "Application fee"), currency: "CNY", amount: 800, per: "once", source: "thuFees" },
      { id: "insurance", label: l("Страховка", "Сақтандыру", "Insurance"), currency: "CNY", amount: 800, per: "year", source: "thuFees" },
    ],
    funds: { text: l("Для визы нужны форма финансового спонсора и справка о доходе. Сумма не указана.", "Виза үшін қаржылық демеуші формасы мен табыс анықтамасы керек. Сомасы көрсетілмеген.", "The visa needs a financial sponsor form and an income certificate; no amount is stated."), source: "thuFaq" },
    docs: [
      { text: l("Справка об ожидаемом окончании школы с датой выпуска, аттестат — до регистрации.", "Бітіру күні көрсетілген мектепті бітіретіні туралы анықтама, аттестат — тіркелуге дейін.", "Expected graduation letter with the date; the certificate before registration."), source: "thuFaq" },
      { text: l("Оценки на китайском или английском, результаты экзаменов (SAT и другие), дипломы олимпиад.", "Қытай не ағылшын тіліндегі бағалар, емтихан нәтижелері (SAT және т.б.), олимпиада дипломдары.", "Transcripts in Chinese or English, exam results (SAT and others), olympiad certificates."), source: "thuEligibility" },
      { text: l("Для визы: форма спонсора и справка о доходе.", "Виза үшін: демеуші формасы мен табыс анықтамасы.", "For the visa: sponsor form and income certificate."), source: "thuFaq" },
    ],
  },
  {
    code: "HU",
    university: "debrecen",
    school: {
      verdict: "conditional",
      summary: l(
        "Подходит, но нужны английский B2 и вступительный экзамен. Для стипендии Stipendium Hungaricum — 18 лет к 31 августа 2027 года.",
        "Жарайды, бірақ ағылшын B2 мен қабылдау емтиханы керек. Stipendium Hungaricum шәкіртақысы үшін 2027 жылғы 31 тамызға 18 жас.",
        "Fits, but you need B2 English and an entrance exam. For the Stipendium Hungaricum scholarship you must be 18 by 31 August 2027.",
      ),
      points: [
        { text: l("Нужен документ об окончании школы или эквивалент, на английском или с переводом. Выпускники этого года — оценки за 2–3 последних года и прогноз.", "Мектеп бітіргені туралы құжат не баламасы, ағылшынша не аудармамен. Биылғы түлектер — соңғы 2–3 жылдың бағалары мен болжамы.", "A school-leaving certificate or equivalent, in English or translated. This year's graduates send grades from the last 2–3 years and predicted grades."), source: "debAdmission" },
        { text: l("Английский B2 по экзамену с наблюдателем и вступительный экзамен по программе.", "Бақылаушысы бар емтихан бойынша ағылшын B2 және бағдарлама бойынша қабылдау емтиханы.", "B2 English from a proctored exam and an entrance exam for the programme."), source: "debAdmission" },
        { text: l("Stipendium Hungaricum: Казахстан — страна-партнёр, но нужна номинация от Казахстана. Покрывает обучение, 43 700 HUF в месяц, общежитие или 40 000 HUF на жильё и страховку. Заявка до 15 января 2027 года.", "Stipendium Hungaricum: Қазақстан — серіктес ел, бірақ Қазақстаннан ұсыным керек. Оқуды, айына 43 700 HUF, жатақхананы не тұрғын үйге 40 000 HUF және сақтандыруды жабады. Өтінім 2027 жылғы 15 қаңтарға дейін.", "Stipendium Hungaricum: Kazakhstan is a partner, but you need a nomination from Kazakhstan. It covers tuition, HUF 43,700 a month, a dorm place or HUF 40,000 for housing, and insurance. Apply by 15 January 2027."), source: "shCall" },
      ],
    },
    living: { id: "living", label: l("Жизнь в Дебрецене", "Дебрецендегі тұрмыс", "Living in Debrecen"), currency: "USD", amount: 800, per: "month", source: "debLiving",
      note: l("В среднем, вместе с жильём на несколько человек.", "Орташа, бірнеше адамға ортақ тұрғын үймен бірге.", "On average, including shared housing.") },
    costs: [
      { id: "application", label: l("Сбор за заявку", "Өтінім алымы", "Application fee"), currency: "USD", amount: 150, per: "once", source: "debFees" },
      { id: "exam", label: l("Вступительный экзамен", "Қабылдау емтиханы", "Entrance exam"), currency: "USD", amount: 350, per: "once", source: "debFees" },
    ],
    funds: { text: l("Документы для визы вуз выдаёт только после оплаты обучения за год целиком. Страховка входит в плату за обучение.", "Виза құжаттарын ЖОО бір жылдық оқу ақысы толық төленгеннен кейін ғана береді. Сақтандыру оқу ақысына кіреді.", "The university issues visa documents only after the full year's tuition is paid. Insurance is included in tuition."), source: "debVisa" },
    docs: [
      { text: l("Аттестат или оценки за 2–3 года с прогнозом, перевод на английский.", "Аттестат не болжаммен 2–3 жылдың бағалары, ағылшынша аударма.", "Certificate or 2–3 years of grades with predictions, translated into English."), source: "debAdmission" },
      { text: l("Сертификат английского B2.", "Ағылшын B2 сертификаты.", "B2 English certificate."), source: "debAdmission" },
      { text: l("Для стипендии: медицинская справка по образцу.", "Шәкіртақы үшін: үлгі бойынша медициналық анықтама.", "For the scholarship: medical certificate on the template."), source: "shCall" },
    ],
  },
  {
    code: "RU",
    university: "tsu",
    school: {
      verdict: "conditional",
      summary: l(
        "Скорее подходит, но поступление идёт по ЕГЭ или по экзаменам вуза для иностранцев. Нужно ли признавать аттестат отдельно, уточни в приёмной комиссии.",
        "Жарауы ықтимал, бірақ түсу ЕГЭ немесе ЖОО-ның шетелдіктерге арналған емтихандары бойынша. Аттестатты бөлек тану керек пе, қабылдау комиссиясынан нақтыла.",
        "Likely fits, but admission is by the Russian USE or the university's exams for foreigners. Ask admissions whether the certificate needs separate recognition.",
      ),
      points: [
        { text: l("Россия и Казахстан — участники соглашения 1998 года о взаимном признании и эквивалентности документов об образовании.", "Ресей мен Қазақстан білім туралы құжаттарды өзара тану және баламалылығы туралы 1998 жылғы келісімге қатысады.", "Russia and Kazakhstan are parties to a 1998 agreement on mutual recognition and equivalence of education documents."), source: "eaeuEducation" },
        { text: l("Без ЕГЭ иностранцы сдают экзамены вуза. Если программа на русском, среди них есть русский язык; вуз может засчитать сертификат ТРКИ не ниже первого уровня.", "ЕГЭ болмаса, шетелдіктер ЖОО емтихандарын тапсырады. Бағдарлама орыс тілінде болса, оның ішінде орыс тілі бар; ЖОО бірінші деңгейден төмен емес ТРКИ сертификатын есептей алады.", "Without the USE, foreigners take the university's exams. For programmes in Russian these include Russian; the university may count a TORFL certificate of level 1 or higher."), source: "tsuRules" },
        { text: l("Бесплатно иностранцы учатся по международным договорам России, федеральным законам или по квоте правительства России. Остальные — платно.", "Шетелдіктер Ресейдің халықаралық шарттары, федералдық заңдар немесе Ресей үкіметінің квотасы бойынша тегін оқиды. Қалғандары — ақылы.", "Foreigners study for free under Russia's international treaties, federal laws or the Russian Government quota. Everyone else pays."), source: "tsuRules" },
        { text: l("В приказе ТГУ о ценах на 2026/27 у граждан ближнего зарубежья своя цена: выше, чем для граждан России, ниже, чем для дальнего зарубежья.", "ТМУ-дың 2026/27 баға бұйрығында жақын шетел азаматтарына бөлек баға бар: Ресей азаматтарынан жоғары, алыс шетелден төмен.", "TSU's 2026/27 price order has a separate rate for citizens of neighbouring countries: higher than for Russian citizens, lower than for other foreigners."), source: "tsuFees" },
      ],
    },
    living: { id: "living", label: l("Жизнь в Томске", "Томскідегі тұрмыс", "Living in Tomsk"), currency: "RUB", amount: null, per: "month",
      note: l("Официальной оценки вуза мы не нашли. Впиши свою сумму.", "ЖОО-ның ресми бағасын таппадық. Өз сомаңды жаз.", "We found no official estimate from the university. Enter your own figure.") },
    costs: [
      { id: "prep", label: l("Подготовительный курс русского", "Орыс тілі дайындық курсы", "Russian preparatory course"), currency: "RUB", amount: 0, per: "once", source: "tsuPrep",
        note: l("Нужен, только если русский слабый. Курс 2026/27 для будущих бакалавров стоит 245 000 ₽ — тогда впиши эту сумму.", "Тек орыс тілің әлсіз болса керек. Болашақ бакалаврларға 2026/27 курсы 245 000 ₽ тұрады — онда осы соманы жаз.", "Only if your Russian is weak. The 2026/27 course for future bachelor's students costs 245,000 roubles; enter that figure then.") },
    ],
    funds: { text: l("Виза не нужна. Без регистрации можно находиться до 30 дней, дольше — нужно встать на учёт по месту пребывания в МВД. Требований показать деньги в памятке консульства Казахстана нет; как оставаться на весь срок учёбы, подскажет международный отдел вуза.", "Виза керек емес. Тіркеусіз 30 күнге дейін болуға болады, одан ұзақ болса ІІМ-де болатын жері бойынша есепке тұру керек. Қазақстан консулдығының жадынамасында қаражат көрсету талабы жоқ; оқудың бүкіл мерзімінде қалай қалуды ЖОО-ның халықаралық бөлімі айтады.", "No visa is needed. You can stay up to 30 days without registration; for longer you must register your place of stay with the Interior Ministry. The Kazakh consulate's memo sets no proof of funds; the university's international office explains how to stay for the whole course."), source: "kzConsulateRu" },
    docs: [
      { text: l("Паспорт и аттестат. Нужен ли перевод и признание, уточни в приёмной комиссии.", "Паспорт пен аттестат. Аударма мен тану керек пе, қабылдау комиссиясынан нақтыла.", "Passport and school certificate. Ask admissions whether a translation and recognition are needed."), source: "tsuRules" },
      { text: l("Результаты ЕГЭ или запись на экзамены вуза для иностранцев.", "ЕГЭ нәтижесі немесе ЖОО-ның шетелдіктерге арналған емтихандарына жазылу.", "USE results or registration for the university's exams for foreigners."), source: "tsuRules" },
      { text: l("Миграционная карта при въезде с целью «учёба».", "Кірген кезде «оқу» мақсатымен көші-қон картасы.", "A migration card filled in on entry with study as the purpose."), source: "kzConsulateStudents" },
      { text: l("Для бесплатного места по договору или квоте — документ, который подтверждает это право.", "Шарт не квота бойынша тегін орын үшін — осы құқықты растайтын құжат.", "For a free place under a treaty or quota, a document that proves this right."), source: "tsuRules" },
    ],
  },
  {
    code: "US",
    university: "mit",
    school: {
      verdict: "conditional",
      summary: l(
        "Аттестат подходит: MIT смотрит на оценки школы, SAT или ACT и рекомендации. Конкурс очень высокий, поэтому подавай и в другие вузы.",
        "Аттестат жарайды: MIT мектеп бағаларына, SAT не ACT нәтижесіне және ұсынымдарға қарайды. Бәсеке өте жоғары, сондықтан басқа ЖОО-ларға да тапсыр.",
        "Your certificate fits: MIT looks at school grades, the SAT or ACT and recommendations. Competition is very high, so apply to other universities too.",
      ),
      points: [
        { text: l("SAT или ACT обязательны, проходного балла нет.", "SAT не ACT міндетті, өту балы жоқ.", "The SAT or ACT is required; there is no cutoff score."), source: "mitTests" },
        { text: l("Тест по английскому настоятельно рекомендуют: IELTS не ниже 7, лучше 7,5.", "Ағылшын тілінен тест қатты ұсынылады: IELTS кемінде 7, жақсысы 7,5.", "An English test is strongly recommended: IELTS 7 at least, 7.5 recommended."), source: "mitTests" },
        { text: l("Для иностранцев MIT не смотрит на доходы семьи при отборе и покрывает всю доказанную нужду в деньгах.", "Шетелдіктер үшін MIT іріктеуде отбасы табысына қарамайды және дәлелденген қаржы қажеттілігін толық жабады.", "For international students MIT ignores family income in admissions and meets full demonstrated need."), source: "mitInternational" },
        { text: l("Раннее рассмотрение — до 1 ноября, обычное — до 4 января.", "Ерте қарау — 1 қарашаға дейін, әдеттегі — 4 қаңтарға дейін.", "Early Action is due 1 November, Regular Action 4 January."), source: "mitDeadlines" },
      ],
    },
    living: { id: "living", label: l("Общежитие и питание", "Жатақхана мен тамақ", "Housing and food"), currency: "USD", amount: 22194, per: "year", source: "mitCost",
      note: l("Смета MIT на 2026–27: жильё 14 090 и питание 8 104 USD за год.", "MIT-тің 2026–27 сметасы: тұрғын үй 14 090 және тамақ 8 104 USD жылына.", "MIT's 2026–27 budget: housing 14,090 and food 8,104 USD a year.") },
    costs: [
      { id: "application", label: l("Сбор за заявку", "Өтінім алымы", "Application fee"), currency: "USD", amount: 75, per: "once", source: "mitDeadlines",
        note: l("Можно попросить освобождение от сбора.", "Алымнан босатуды сұрауға болады.", "You can ask for a fee waiver.") },
      { id: "student-life", label: l("Студенческий сбор", "Студенттік алым", "Student life fee"), currency: "USD", amount: 420, per: "year", source: "mitCost" },
      { id: "books", label: l("Книги и материалы", "Кітаптар мен құралдар", "Books and supplies"), currency: "USD", amount: 930, per: "year", source: "mitCost" },
      { id: "personal", label: l("Личные расходы", "Жеке шығындар", "Personal expenses"), currency: "USD", amount: 2496, per: "year", source: "mitCost" },
      { id: "visa", label: l("Визовый сбор F-1", "F-1 виза алымы", "F-1 visa application fee"), currency: "USD", amount: 185, per: "once", source: "usVisaFee",
        note: l("Новый сбор 250 USD (visa integrity fee), по данным вузов, могут взять после одобрения визы. Уточни на сайте посольства США.", "Жаңа 250 USD алымын (visa integrity fee), ЖОО-лар деректері бойынша, виза мақұлданған соң алуы мүмкін. АҚШ елшілігі сайтынан нақтыла.", "Universities report a new 250 USD visa integrity fee that may be charged after the visa is approved. Check the US embassy website.") },
      { id: "sevis", label: l("Сбор SEVIS", "SEVIS алымы", "SEVIS fee"), currency: "USD", amount: 350, per: "once", source: "sevisFee" },
    ],
    funds: { text: l("Для формы I-20 нужны документы о деньгах на полную стоимость учёбы: обучение, жизнь, страховка и сборы, на 12 месяцев или на всю программу. Документы не старше 1–2 месяцев. Криптовалюту, кредитные лимиты и будущую зарплату не принимают.", "I-20 формасы үшін оқудың толық құнына жететін қаржы құжаттары керек: оқу ақысы, тұрмыс, сақтандыру және алымдар, 12 айға немесе бүкіл бағдарламаға. Құжаттар 1–2 айдан ескі болмауы керек. Криптовалюта, несие лимиті және болашақ жалақы қабылданбайды.", "For the I-20 form you need proof of funds for the full cost: tuition, living, insurance and fees, for 12 months or the whole programme. Documents must be at most 1–2 months old. Crypto, credit limits and future salary are not accepted."), source: "mitI20" },
    docs: [
      { text: l("Результаты SAT или ACT.", "SAT не ACT нәтижесі.", "SAT or ACT scores."), source: "mitTests" },
      { text: l("Отчёт школы с оценками и две рекомендации учителей.", "Мектептің бағалар есебі және екі мұғалімнің ұсынымы.", "A school report with grades and two teacher recommendations."), source: "mitDeadlines" },
      { text: l("Для финансовой помощи: CSS Profile и документы о доходах родителей.", "Қаржылай көмек үшін: CSS Profile және ата-ананың табыс құжаттары.", "For financial aid: the CSS Profile and your parents' income documents."), source: "mitAidDeadlines" },
      { text: l("Для I-20: банковские документы или письмо спонсора на английском.", "I-20 үшін: ағылшынша банк құжаттары немесе демеушінің хаты.", "For the I-20: bank documents or a sponsor letter in English."), source: "mitI20" },
    ],
  },
  {
    code: "GB",
    university: "qmul",
    school: {
      verdict: "conditional",
      summary: l(
        "С обычным аттестатом — только через подготовительный год. Сразу на бакалавриат берут с сертификатом NIS Grade 12, A-level или IB.",
        "Қарапайым аттестатпен — тек дайындық жылы арқылы. Бакалавриатқа бірден NIS Grade 12 сертификатымен, A-level не IB-мен алады.",
        "With a standard Attestat, only through a foundation year. Direct bachelor's entry needs the NIS Grade 12 Certificate, A-levels or IB.",
      ),
      points: [
        { text: l("Подготовительный год (International Foundation Year): аттестат со средним 4.0 и не меньше шести оценок 4 и 5. Для науки и инженерии — от 4.0 по нужным предметам.", "Дайындық жылы (International Foundation Year): орташа 4.0 және кемінде алты 4 пен 5 бағасы бар аттестат. Ғылым мен инженерия үшін қажетті пәндерден 4.0-ден.", "International Foundation Year: an Attestat averaging 4.0 with at least six grades of 4 and 5. For science and engineering, 4.0 or more in the required subjects."), source: "qmFoundation" },
        { text: l("Сертификат NIS Grade 12 даёт прямой вход, кроме медицины и стоматологии.", "NIS Grade 12 сертификаты медицина мен стоматологиядан басқа бағдарламаларға тікелей жол ашады.", "The NIS Grade 12 Certificate gives direct entry, except medicine and dentistry."), source: "qmKazakhstan" },
        { text: l("Подготовительный год длится 1 год и стоит 26 750 £ (набор 2027).", "Дайындық жылы 1 жылға созылады және 26 750 £ тұрады (2027 жылғы қабылдау).", "The foundation year lasts one year and costs 26,750 pounds (2027 entry)."), source: "qmFoundationFee" },
        { text: l("Для подготовительного года нужно быть не младше 17 лет на 1 сентября и сдать IELTS UKVI (для науки и инженерии — от 5.0 в каждой части).", "Дайындық жылына 1 қыркүйекте кемінде 17 жаста болу және IELTS UKVI тапсыру керек (ғылым мен инженерияға әр бөлімнен 5.0-ден).", "For the foundation year you must be at least 17 on 1 September and take IELTS UKVI (5.0 in each part for science and engineering)."), source: "qmFoundation" },
      ],
    },
    living: { id: "living", label: l("Жизнь в Лондоне", "Лондондағы тұрмыс", "Living in London"), currency: "GBP", amount: 1570, per: "month", source: "ukMoney",
      note: l("Столько виза требует показать на месяц жизни в Лондоне. Реальные траты могут быть выше: общежитие QMUL — от 170 £ в неделю.", "Виза Лондондағы бір айлық тұрмысқа осынша қаражат көрсетуді талап етеді. Нақты шығын көбірек болуы мүмкін: QMUL жатақханасы аптасына 170 £-тан.", "This is what the visa requires you to show per month in London. Real costs can be higher: QMUL halls start at about 170 pounds a week.") },
    costs: [
      { id: "foundation", label: l("Подготовительный год (IFY)", "Дайындық жылы (IFY)", "International Foundation Year"), currency: "GBP", amount: 26750, per: "once", source: "qmFoundationFee",
        note: l("Нужен с обычным аттестатом, 1 год. Бакалавриат после него считается отдельно: выбери программу выше и поставь 3 года. С сертификатом NIS, A-level или IB впиши 0.", "Қарапайым аттестатпен керек, 1 жыл. Одан кейінгі бакалавриат бөлек есептеледі: жоғарыдан бағдарлама таңдап, 3 жыл қой. NIS сертификаты, A-level не IB болса, 0 жаз.", "Needed with a standard Attestat; one year. The bachelor's after it is counted separately: pick a programme above and set 3 years. With NIS, A-levels or IB, enter 0.") },
      { id: "visa", label: l("Студенческая виза", "Студенттік виза", "Student visa"), currency: "GBP", amount: 558, per: "once", source: "ukVisa" },
      { id: "health", label: l("Медицинский сбор (IHS)", "Медициналық алым (IHS)", "Immigration Health Surcharge"), currency: "GBP", amount: 776, per: "year", source: "ukHealth" },
      { id: "ucas", label: l("Сбор UCAS за заявку", "UCAS өтінім алымы", "UCAS application fee"), currency: "GBP", amount: 34.5, per: "once", source: "ucasFee",
        note: l("На 2027 год, один сбор за заявку до пяти вузов.", "2027 жылға, бес ЖОО-ға дейінгі өтінімге бір алым.", "For 2027, one fee for up to five choices.") },
    ],
    funds: { text: l("Для визы показывают деньги на жизнь: 1 570 £ в месяц в Лондоне (1 203 £ вне Лондона), максимум за 9 месяцев. Деньги должны пролежать на счёте 28 дней. Казахстан в списке стран, где доказательства могут не запросить, но их вправе потребовать.", "Виза үшін тұрмысқа қаражат көрсетіледі: Лондонда айына 1 570 £ (Лондоннан тыс 1 203 £), ең көбі 9 айға. Ақша шотта 28 күн тұруы керек. Қазақстан дәлел сұралмауы мүмкін елдер тізімінде, бірақ оны талап етуге құқылы.", "For the visa you show money for living: 1,570 pounds a month in London (1,203 outside London), for up to 9 months. The money must stay in the account for 28 days. Kazakhstan is on the list where evidence may not be asked for, but it can be requested."), source: "ukMoney" },
    docs: [
      { text: l("Аттестат или выписка оценок с предметами последнего класса.", "Аттестат немесе соңғы сыныптың пәндері бар бағалар үзіндісі.", "Your Attestat or a transcript showing final-year subjects."), source: "qmFoundation" },
      { text: l("Сертификат IELTS UKVI (Academic).", "IELTS UKVI (Academic) сертификаты.", "An IELTS UKVI (Academic) certificate."), source: "qmFoundation" },
      { text: l("Мотивационное письмо на 300 слов и страница паспорта с фото.", "300 сөздік уәждеме хат және паспорттың фотосы бар беті.", "A 300-word personal statement and your passport photo page."), source: "qmFoundation" },
      { text: l("Выписка со счёта: деньги на нём 28 дней подряд.", "Шоттан үзінді: ақша онда 28 күн қатарынан тұрған.", "A bank statement showing the money held for 28 days in a row."), source: "ukMoney" },
    ],
  },
  {
    code: "DE",
    university: "tum",
    school: {
      verdict: "ask",
      summary: l(
        "Сразу ли можно на бакалавриат, зависит от аттестата: проверь в базе DAAD. Если нет — сначала Штудиенколлег на немецком (два семестра) и экзамен Feststellungsprüfung.",
        "Бакалавриатқа бірден бола ма, аттестатқа байланысты: DAAD базасынан тексер. Болмаса — алдымен неміс тіліндегі Штудиенколлег (екі семестр) және Feststellungsprüfung емтиханы.",
        "Whether you can start a bachelor's directly depends on your certificate: check the DAAD database. If not, you first do a Studienkolleg in German (two semesters) and the Feststellungsprüfung exam.",
      ),
      points: [
        { text: l("Не все иностранные аттестаты дают прямой доступ к учёбе в Германии. TUM советует проверять это в базе DAAD и в базе anabin.", "Шетелдік аттестаттардың бәрі Германияда оқуға тікелей жол ашпайды. TUM мұны DAAD және anabin базаларынан тексеруге кеңес береді.", "Not every foreign school certificate gives direct access to German universities. TUM advises checking the DAAD and anabin databases."), source: "tumStudienkolleg" },
        { text: l("В Штудиенколлег поступают по приглашению вуза и вступительному экзамену. Для технических и экономических курсов есть ещё тест по математике.", "Штудиенколлегке ЖОО шақыруы және қабылдау емтиханы арқылы түседі. Техникалық және экономикалық курстарға математикадан тест те бар.", "You enter a Studienkolleg with an invitation from a university and an entrance exam. Technical and economics courses also have a maths test."), source: "tumStudienkolleg" },
        { text: l("Документы подают на языке оригинала с переводом на немецкий или английский. Переводы, сделанные в Казахстане, заверяет казахстанский нотариус.", "Құжаттар түпнұсқа тілінде неміс не ағылшын тіліне аудармасымен беріледі. Қазақстанда жасалған аударманы қазақстандық нотариус куәландырады.", "Documents go in the original language with a German or English translation. Translations made in Kazakhstan are certified by a Kazakh notary."), source: "uniAssistKz" },
        { text: l("С зимы 2027/28 студенты не из ЕС платят в TUM 2 300 или 3 400 евро за семестр.", "2027/28 қысынан бастап ЕО-дан тыс студенттер TUM-да семестріне 2 300 не 3 400 евро төлейді.", "From winter 2027/28 non-EU students pay TUM 2,300 or 3,400 euros per semester."), source: "tumFees" },
      ],
    },
    living: { id: "living", label: l("Жизнь в Мюнхене", "Мюнхендегі тұрмыс", "Living in Munich"), currency: "EUR", amount: 1300, per: "month", source: "tumFees",
      note: l("TUM оценивает жизнь в Мюнхене в 1 300–2 000 евро в месяц. Здесь нижняя граница.", "TUM Мюнхендегі тұрмысты айына 1 300–2 000 евро деп бағалайды. Мұнда төменгі шегі.", "TUM estimates living in Munich at 1,300–2,000 euros a month. This is the lower end.") },
    costs: [
      { id: "visa", label: l("Визовый сбор", "Виза алымы", "Visa fee"), currency: "EUR", amount: 75, per: "once", source: "deStudyVisa",
        note: l("Платится в местной валюте.", "Жергілікті валютамен төленеді.", "Paid in local currency.") },
      { id: "residence", label: l("Вид на жительство в Германии", "Германияда тұруға рұқсат", "Residence permit in Germany"), currency: "EUR", amount: 100, per: "once", source: "deStudyVisa",
        note: l("До 100 €, здесь верхняя граница.", "100 €-ға дейін, мұнда жоғарғы шегі.", "Up to 100 euros; this is the upper limit.") },
      { id: "semester-fee", label: l("Семестровый взнос", "Семестрлік жарна", "Semester fee"), currency: "EUR", amount: 194, per: "year", source: "tumFees",
        note: l("97 евро за семестр (лето 2026), два семестра в год.", "Семестріне 97 евро (2026 жылғы жаз), жылына екі семестр.", "97 euros per semester (summer 2026), two semesters a year.") },
    ],
    funds: { text: l("Для студенческой визы нужен блокированный счёт не меньше 11 904 € на 2026 год (это 992 € в месяц) или стипендия. Сумму пересматривают каждый год.", "Студенттік виза үшін 2026 жылға кемінде 11 904 € бұғатталған шот (айына 992 €) немесе шәкіртақы керек. Сома жыл сайын қайта қаралады.", "A student visa needs a blocked account of at least 11,904 euros for 2026 (992 a month) or a scholarship. The amount is reviewed every year."), source: "deStudyVisa", amount: { currency: "EUR", value: 11904 } },
    docs: [
      { text: l("Результат проверки аттестата в базе DAAD.", "DAAD базасындағы аттестатты тексеру нәтижесі.", "The result of checking your certificate in the DAAD database."), source: "daadAdmission" },
      { text: l("Аттестат и оценки с переводом на немецкий или английский, заверенным нотариусом.", "Нотариус куәландырған неміс не ағылшын тіліне аудармасы бар аттестат пен бағалар.", "Certificate and grades with a notarised German or English translation."), source: "uniAssistKz" },
      { text: l("Сертификат немецкого для Штудиенколлега. Нужный уровень смотри на его странице.", "Штудиенколлег үшін неміс тілі сертификаты. Қажетті деңгейді оның бетінен қара.", "A German certificate for the Studienkolleg. Check the required level on its page."), source: "tumStudienkolleg" },
      { text: l("Заявка в TUMonline.", "TUMonline-да өтінім.", "An application in TUMonline."), source: "tumApply" },
    ],
  },
];
