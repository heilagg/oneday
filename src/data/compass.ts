// Career compass test. All items are original and follow the RIASEC model,
// work values, evidence of achievement and short performance tasks.
// Kazakh texts: AI-assisted translation, to be reviewed by a native speaker.
import type { Localized } from "@/i18n";

const l = (en: string, ru: string, kk: string): Localized => ({ en, ru, kk });

export const TYPES = ["R", "I", "A", "S", "E", "C"] as const;
export type TypeId = (typeof TYPES)[number];

export const AREAS = ["math", "physics", "it", "bio", "social", "words", "art", "people", "organize"] as const;
export type Area = (typeof AREAS)[number];

export const SKILLS = ["numbers", "logic", "verbal", "spatial", "attention", "people"] as const;
export type Skill = (typeof SKILLS)[number];

export const VALUES = ["money", "help", "create", "stable", "free", "growth", "team", "influence"] as const;
export type Value = (typeof VALUES)[number];

export const types: Record<TypeId, { icon: string; name: Localized; about: Localized; fields: Localized }> = {
  R: {
    icon: "🔧",
    name: l("Maker", "Практик", "Практик"),
    about: l("You like working with your hands, tools, machines and materials and seeing a real result.",
      "Тебе нравится работать руками, с инструментами, техникой и материалами и видеть настоящий результат.",
      "Саған қолмен, құралдармен, техникамен және материалдармен жұмыс істеп, нақты нәтиже көру ұнайды."),
    fields: l("engineering, construction, transport, agriculture, energy, mechanics, sport",
      "инженерия, строительство, транспорт, сельское хозяйство, энергетика, механика, спорт",
      "инженерия, құрылыс, көлік, ауыл шаруашылығы, энергетика, механика, спорт"),
  },
  I: {
    icon: "🔬",
    name: l("Investigator", "Исследователь", "Зерттеуші"),
    about: l("You like finding out how things work, testing ideas and solving hard problems.",
      "Тебе нравится разбираться, как всё устроено, проверять идеи и решать сложные задачи.",
      "Саған бәрі қалай жұмыс істейтінін анықтау, идеяларды тексеру және күрделі есептерді шешу ұнайды."),
    fields: l("medicine, IT, science, data analysis, pharmacy, geology, ecology",
      "медицина, IT, наука, анализ данных, фармация, геология, экология",
      "медицина, IT, ғылым, деректерді талдау, фармация, геология, экология"),
  },
  A: {
    icon: "🎨",
    name: l("Creator", "Творец", "Шығармашыл"),
    about: l("You like inventing, designing and expressing ideas in pictures, words, sound or space.",
      "Тебе нравится придумывать, проектировать и выражать идеи в рисунке, словах, звуке или пространстве.",
      "Саған ойлап табу, жобалау және идеяны сурет, сөз, дыбыс не кеңістік арқылы жеткізу ұнайды."),
    fields: l("architecture, design, journalism, media, film, music, game development",
      "архитектура, дизайн, журналистика, медиа, кино, музыка, разработка игр",
      "сәулет, дизайн, журналистика, медиа, кино, музыка, ойын жасау"),
  },
  S: {
    icon: "🤝",
    name: l("Helper", "Помощник", "Көмекші"),
    about: l("You like explaining, caring for people and helping them grow or recover.",
      "Тебе нравится объяснять, заботиться о людях и помогать им расти или выздоравливать.",
      "Саған түсіндіру, адамдарға қамқор болу және олардың өсуіне не сауығуына көмектесу ұнайды."),
    fields: l("teaching, nursing, psychology, social work, medicine, coaching",
      "педагогика, сестринское дело, психология, социальная работа, медицина, тренерская работа",
      "педагогика, мейірбике ісі, психология, әлеуметтік жұмыс, медицина, жаттықтырушылық"),
  },
  E: {
    icon: "🚀",
    name: l("Leader", "Лидер", "Көшбасшы"),
    about: l("You like persuading, organising people, taking risks and making decisions.",
      "Тебе нравится убеждать, организовывать людей, рисковать и принимать решения.",
      "Саған сендіру, адамдарды ұйымдастыру, тәуекелге бару және шешім қабылдау ұнайды."),
    fields: l("law, management, business, marketing, politics, public relations",
      "право, менеджмент, бизнес, маркетинг, госслужба, связи с общественностью",
      "құқық, менеджмент, бизнес, маркетинг, мемлекеттік қызмет, қоғаммен байланыс"),
  },
  C: {
    icon: "📊",
    name: l("Organiser", "Организатор", "Ұйымдастырушы"),
    about: l("You like order, accuracy, clear rules, numbers and documents.",
      "Тебе нравится порядок, точность, понятные правила, числа и документы.",
      "Саған тәртіп, дәлдік, анық ереже, сандар мен құжаттар ұнайды."),
    fields: l("economics, accounting, finance, logistics, auditing, administration",
      "экономика, бухгалтерия, финансы, логистика, аудит, администрирование",
      "экономика, бухгалтерия, қаржы, логистика, аудит, әкімшілік жұмыс"),
  },
};

/** Part 1: concrete activities, four per type. */
export const activities: { id: string; type: TypeId; text: Localized }[] = [
  { id: "r1", type: "R", text: l("Assemble and adjust something from a diagram: furniture, a robot, a bike", "Собрать и настроить что-то по схеме: мебель, робота, велосипед", "Сызба бойынша бір нәрсені құрастырып, баптау: жиһаз, робот, велосипед") },
  { id: "i1", type: "I", text: l("Find out why an app or a device does not work", "Найти, почему не работает приложение или прибор", "Қосымша не құрылғы неге істемейтінін анықтау") },
  { id: "a1", type: "A", text: l("Design a room, a website or a poster", "Придумать дизайн комнаты, сайта или плаката", "Бөлменің, сайттың не плакаттың дизайнын ойлап табу") },
  { id: "s1", type: "S", text: l("Explain a topic to a classmate who did not understand it", "Объяснить однокласснику тему, которую он не понял", "Түсінбеген сыныптасыңа тақырыпты түсіндіру") },
  { id: "e1", type: "E", text: l("Persuade others to support your idea", "Убедить других поддержать твою идею", "Басқаларды идеяңды қолдауға сендіру") },
  { id: "c1", type: "C", text: l("Keep a table of expenses or marks so that everything adds up", "Вести таблицу расходов или оценок, чтобы всё сходилось", "Бәрі сәйкес келуі үшін шығын не баға кестесін жүргізу") },
  { id: "r2", type: "R", text: l("Repair a broken thing with your own hands", "Починить сломанную вещь своими руками", "Бұзылған затты өз қолыңмен жөндеу") },
  { id: "i2", type: "I", text: l("Run an experiment to check whether your guess is right", "Поставить опыт и проверить, верна ли твоя догадка", "Болжамың дұрыс па екенін тәжірибе жасап тексеру") },
  { id: "a2", type: "A", text: l("Write a story, an article or a script", "Написать рассказ, статью или сценарий", "Әңгіме, мақала не сценарий жазу") },
  { id: "s2", type: "S", text: l("Listen to a friend and help them calm down", "Выслушать друга и помочь ему успокоиться", "Досыңды тыңдап, оның сабасына түсуіне көмектесу") },
  { id: "e2", type: "E", text: l("Organise an event and share out the tasks", "Организовать мероприятие и распределить задачи", "Іс-шара ұйымдастырып, тапсырмаларды бөлу") },
  { id: "c2", type: "C", text: l("Check a document and find the mistakes in it", "Проверить документ и найти в нём ошибки", "Құжатты тексеріп, ондағы қателерді табу") },
  { id: "r3", type: "R", text: l("Take exact measurements and mark up before building or repairing", "Сделать точные замеры и разметку перед стройкой или ремонтом", "Құрылыс не жөндеу алдында дәл өлшеп, белгілеу") },
  { id: "i3", type: "I", text: l("Read about how the human body, space or the brain works", "Читать о том, как устроено тело человека, космос или мозг", "Адам денесі, ғарыш не ми қалай құрылғаны туралы оқу") },
  { id: "a3", type: "A", text: l("Draw, take photos or edit a video", "Рисовать, фотографировать или монтировать видео", "Сурет салу, суретке түсіру не бейне құрастыру") },
  { id: "s3", type: "S", text: l("Look after a child, an elderly or a sick person", "Заботиться о ребёнке, пожилом или больном человеке", "Балаға, қарт не науқас адамға қамқор болу") },
  { id: "e3", type: "E", text: l("Defend a position in an argument or a debate", "Защищать позицию в споре или на дебатах", "Дауда не дебатта бір көзқарасты қорғау") },
  { id: "c3", type: "C", text: l("Put files, documents or things in order", "Разложить по порядку файлы, документы или вещи", "Файлдарды, құжаттарды не заттарды ретке келтіру") },
  { id: "r4", type: "R", text: l("Work outdoors or on a site rather than at a desk all day", "Работать на улице или на объекте, а не весь день за столом", "Күні бойы үстел басында емес, далада не нысанда жұмыс істеу") },
  { id: "i4", type: "I", text: l("Solve a hard problem that others gave up on", "Решить сложную задачу, над которой другие сдались", "Басқалар шеше алмаған күрделі есепті шешу") },
  { id: "a4", type: "A", text: l("Invent a new way to do a familiar thing", "Придумать новый способ сделать привычную вещь", "Үйреншікті істі істеудің жаңа тәсілін ойлап табу") },
  { id: "s4", type: "S", text: l("Help out in a volunteer project", "Помогать в волонтёрском проекте", "Еріктілер жобасына көмектесу") },
  { id: "e4", type: "E", text: l("Work out how to earn money from your project", "Придумать, как заработать на своём проекте", "Өз жобаңнан қалай табыс табуға болатынын ойластыру") },
  { id: "c4", type: "C", text: l("Work by clear rules and instructions", "Работать по чётким правилам и инструкции", "Нақты ереже мен нұсқаулық бойынша жұмыс істеу") },
];

export const interestScale: Localized[] = [
  l("No", "Не хочу", "Қаламаймын"),
  l("Rather not", "Скорее нет", "Онша емес"),
  l("Rather yes", "Скорее да", "Иә, шамасы"),
  l("Very much", "Очень хочу", "Қатты қалаймын"),
];

/** Part 2: what the student already did of their own free will in the last year. */
export const experiences: { id: string; type: TypeId; area: Area; text: Localized }[] = [
  { id: "build", type: "R", area: "physics", text: l("Repairs, assembling things, robotics, work with tools", "Ремонт, сборка, робототехника, работа с инструментами", "Жөндеу, құрастыру, робототехника, құралдармен жұмыс") },
  { id: "code", type: "I", area: "it", text: l("Programming: a website, a game or a bot", "Программирование: сайт, игра или бот", "Бағдарламалау: сайт, ойын не бот") },
  { id: "science", type: "I", area: "bio", text: l("Experiments or a science project", "Опыты или научный проект", "Тәжірибелер не ғылыми жоба") },
  { id: "art", type: "A", area: "art", text: l("Drawing, music, photo, video or design", "Рисование, музыка, фото, видео или дизайн", "Сурет, музыка, фото, бейне не дизайн") },
  { id: "write", type: "A", area: "words", text: l("Your own texts: a blog, articles, poems, a school newspaper", "Свои тексты: блог, статьи, стихи, школьная газета", "Өз мәтіндерің: блог, мақала, өлең, мектеп газеті") },
  { id: "care", type: "S", area: "people", text: l("Volunteering or caring for someone", "Волонтёрство или уход за кем-то", "Еріктілік не біреуге қамқорлық") },
  { id: "tutor", type: "S", area: "people", text: l("Helping younger students or tutoring", "Занятия с младшими или репетиторство", "Кішілермен сабақ не репетиторлық") },
  { id: "lead", type: "E", area: "organize", text: l("Organising events, being class head or team captain", "Организация мероприятий, староста, капитан команды", "Іс-шара ұйымдастыру, сынып старостасы, команда капитаны") },
  { id: "debate", type: "E", area: "social", text: l("Debates, public speaking, Model UN", "Дебаты, выступления, модель ООН", "Дебат, сөз сөйлеу, БҰҰ моделі") },
  { id: "sell", type: "E", area: "organize", text: l("Selling your things or services, a small business", "Продажа своих вещей или услуг, маленький бизнес", "Өз затыңды не қызметіңді сату, шағын бизнес") },
  { id: "order", type: "C", area: "math", text: l("Bookkeeping: a class budget, tables, reports", "Учёт: бюджет класса, таблицы, отчёты", "Есеп: сынып бюджеті, кестелер, есептер") },
  { id: "sport", type: "R", area: "physics", text: l("Regular sport or hiking", "Регулярный спорт или походы", "Тұрақты спорт не жорық") },
];

/** Part 3a: last term marks. The area tells which kind of success a mark shows. */
export const subjects: { id: string; area: Area; name: Localized }[] = [
  { id: "math", area: "math", name: l("Mathematics", "Математика", "Математика") },
  { id: "physics", area: "physics", name: l("Physics", "Физика", "Физика") },
  { id: "informatics", area: "it", name: l("Computer science", "Информатика", "Информатика") },
  { id: "chemistry", area: "bio", name: l("Chemistry", "Химия", "Химия") },
  { id: "biology", area: "bio", name: l("Biology", "Биология", "Биология") },
  { id: "history", area: "social", name: l("History, law", "История, право", "Тарих, құқық") },
  { id: "geography", area: "social", name: l("Geography", "География", "География") },
  { id: "language", area: "words", name: l("Native language and literature", "Родной язык и литература", "Ана тілі мен әдебиет") },
  { id: "english", area: "words", name: l("English", "Английский язык", "Ағылшын тілі") },
  { id: "art", area: "art", name: l("Art, drawing, technical drawing", "ИЗО, черчение, художественный труд", "Бейнелеу өнері, сызу, көркем еңбек") },
];

export const marks: { id: string; value: number | null; text: Localized }[] = [
  { id: "5", value: 1, text: l("5 (excellent)", "5", "5") },
  { id: "4", value: 0.6, text: l("4 (good)", "4", "4") },
  { id: "3", value: 0.2, text: l("3 or lower", "3 и ниже", "3 не одан төмен") },
  { id: "none", value: null, text: l("Not studied", "Нет предмета", "Пән жоқ") },
];

/** Part 3b: areas with a real result: a prize, a certificate or a finished project. */
export const achievements: { id: string; areas: Area[]; text: Localized }[] = [
  { id: "stem", areas: ["math", "physics", "it"], text: l("Maths, physics or computer science olympiad", "Олимпиада по математике, физике или информатике", "Математика, физика не информатика олимпиадасы") },
  { id: "nature", areas: ["bio"], text: l("Biology or chemistry olympiad", "Олимпиада по биологии или химии", "Биология не химия олимпиадасы") },
  { id: "humanities", areas: ["social", "words"], text: l("History, law, language or literature olympiad", "Олимпиада по истории, праву, языку или литературе", "Тарих, құқық, тіл не әдебиет олимпиадасы") },
  { id: "creative", areas: ["art", "words"], text: l("Art, music, writing or video contest", "Конкурс рисунка, музыки, текстов или видео", "Сурет, музыка, мәтін не бейне байқауы") },
  { id: "project", areas: ["it", "physics", "organize"], text: l("A finished project, startup or hackathon", "Законченный проект, стартап или хакатон", "Аяқталған жоба, стартап не хакатон") },
  { id: "social", areas: ["people", "organize"], text: l("Volunteer or student council work with a visible result", "Волонтёрство или школьный совет с заметным результатом", "Көзге көрінетін нәтижесі бар еріктілік не мектеп кеңесі") },
];

/** Part 3c: what classmates ask for help with. Up to three answers. */
export const helpRequests: { id: string; area: Area; text: Localized }[] = [
  { id: "solve", area: "math", text: l("Solving a maths or physics problem", "Решить задачу по математике или физике", "Математика не физика есебін шығару") },
  { id: "tech", area: "it", text: l("Fixing or setting up a phone or computer", "Починить или настроить телефон, компьютер", "Телефонды, компьютерді жөндеу не баптау") },
  { id: "text", area: "words", text: l("Writing or checking a text", "Написать или проверить текст", "Мәтін жазу не тексеру") },
  { id: "listen", area: "people", text: l("Listening and giving support", "Выслушать и поддержать", "Тыңдап, қолдау көрсету") },
  { id: "design", area: "art", text: l("Drawing or designing something", "Нарисовать или оформить", "Сурет салу не безендіру") },
  { id: "organize", area: "organize", text: l("Organising something or making peace", "Организовать что-то или помирить", "Бір нәрсені ұйымдастыру не татуластыру") },
  { id: "biology", area: "bio", text: l("Understanding biology or chemistry", "Разобраться в биологии или химии", "Биология не химияны түсіну") },
  { id: "facts", area: "social", text: l("Finding facts, dates and arguments", "Найти факты, даты и аргументы", "Деректер, даталар мен дәлелдер табу") },
];

/** Part 4: short tasks. The first option is correct; the screen shuffles them. */
export const tasks: { id: string; skill: Skill; question: Localized; options: Localized[]; why: Localized }[] = [
  {
    id: "price", skill: "numbers",
    question: l("A notebook costs 250 ₸. A pen is 90 ₸ cheaper. How much do 2 notebooks and 3 pens cost?",
      "Тетрадь стоит 250 ₸, ручка на 90 ₸ дешевле. Сколько стоят 2 тетради и 3 ручки?",
      "Дәптер 250 ₸ тұрады, қалам одан 90 ₸ арзан. 2 дәптер мен 3 қалам қанша тұрады?"),
    options: [l("980 ₸", "980 ₸", "980 ₸"), l("1 010 ₸", "1 010 ₸", "1 010 ₸"), l("1 250 ₸", "1 250 ₸", "1 250 ₸"), l("770 ₸", "770 ₸", "770 ₸")],
    why: l("A pen costs 160 ₸. 2 × 250 + 3 × 160 = 500 + 480 = 980.", "Ручка стоит 160 ₸. 2 × 250 + 3 × 160 = 500 + 480 = 980.", "Қалам 160 ₸. 2 × 250 + 3 × 160 = 500 + 480 = 980."),
  },
  {
    id: "percent", skill: "numbers",
    question: l("A jacket cost 20 000 ₸. Its price was cut by 10% and then raised by 10%. What does it cost now?",
      "Куртка стоила 20 000 ₸. Цену снизили на 10%, потом подняли на 10%. Сколько она стоит теперь?",
      "Күртеше 20 000 ₸ тұрған. Бағасын 10%-ға төмендетіп, кейін 10%-ға көтерді. Қазір қанша тұрады?"),
    options: [l("19 800 ₸", "19 800 ₸", "19 800 ₸"), l("20 000 ₸", "20 000 ₸", "20 000 ₸"), l("20 200 ₸", "20 200 ₸", "20 200 ₸"), l("18 000 ₸", "18 000 ₸", "18 000 ₸")],
    why: l("After the cut: 18 000 ₸. 10% of 18 000 is 1 800, so 19 800 ₸.", "После скидки 18 000 ₸. 10% от 18 000 — это 1 800, итого 19 800 ₸.", "Жеңілдіктен кейін 18 000 ₸. 18 000-ның 10%-ы 1 800, барлығы 19 800 ₸."),
  },
  {
    id: "sequence", skill: "logic",
    question: l("Continue the sequence: 2, 6, 12, 20, 30, …", "Продолжи ряд: 2, 6, 12, 20, 30, …", "Қатарды жалғастыр: 2, 6, 12, 20, 30, …"),
    options: [l("42", "42", "42"), l("40", "40", "40"), l("36", "36", "36"), l("44", "44", "44")],
    why: l("The gaps grow by 2: 4, 6, 8, 10, then 12. 30 + 12 = 42.", "Разница растёт на 2: 4, 6, 8, 10, потом 12. 30 + 12 = 42.", "Айырма 2-ге өседі: 4, 6, 8, 10, сосын 12. 30 + 12 = 42."),
  },
  {
    id: "syllogism", skill: "logic",
    question: l("Everyone in the robotics club can solder. Aigerim cannot solder. What is certainly true?",
      "Все участники кружка робототехники умеют паять. Айгерим не умеет паять. Что точно верно?",
      "Робототехника үйірмесіндегілердің бәрі дәнекерлей алады. Әйгерім дәнекерлей алмайды. Не анық дұрыс?"),
    options: [
      l("Aigerim is not in the robotics club", "Айгерим не в кружке робототехники", "Әйгерім робототехника үйірмесінде емес"),
      l("Aigerim is in the robotics club", "Айгерим в кружке робототехники", "Әйгерім робототехника үйірмесінде"),
      l("Nobody in the class can solder", "В классе никто не умеет паять", "Сыныпта ешкім дәнекерлей алмайды"),
      l("Nothing can be said", "Ничего сказать нельзя", "Ештеңе айтуға болмайды"),
    ],
    why: l("If Aigerim were in the club, she could solder. She cannot, so she is not in the club.", "Если бы Айгерим была в кружке, она бы умела паять. Не умеет, значит, не в кружке.", "Әйгерім үйірмеде болса, дәнекерлей алар еді. Алмайды, демек үйірмеде жоқ."),
  },
  {
    id: "inference", skill: "verbal",
    question: l("«Three new libraries opened in the city, but the number of readers did not change over the year.» What follows from this?",
      "«В городе открылись три новые библиотеки, но число читателей за год не изменилось». Что из этого следует?",
      "«Қалада үш жаңа кітапхана ашылды, бірақ бір жылда оқырман саны өзгерген жоқ». Осыдан не шығады?"),
    options: [
      l("The new libraries have not yet attracted new readers", "Новые библиотеки пока не привлекли новых читателей", "Жаңа кітапханалар әзірге жаңа оқырман тартпады"),
      l("People have stopped reading", "Люди перестали читать", "Адамдар оқуды тоқтатты"),
      l("The libraries will be closed", "Библиотеки закроют", "Кітапханалар жабылады"),
      l("The old libraries are empty", "Старые библиотеки опустели", "Ескі кітапханалар бос қалды"),
    ],
    why: l("The text says only that the total stayed the same. The other answers add facts that are not in it.", "В тексте сказано только, что общее число не изменилось. Остальные ответы добавляют факты, которых в тексте нет.", "Мәтінде тек жалпы сан өзгермегені айтылған. Басқа жауаптар мәтінде жоқ деректерді қосады."),
  },
  {
    id: "cube", skill: "spatial",
    question: l("A cube was painted on the outside and cut into 27 equal small cubes. How many small cubes have no paint at all?",
      "Куб покрасили снаружи и разрезали на 27 одинаковых кубиков. Сколько кубиков совсем без краски?",
      "Текшенің сыртын бояп, 27 бірдей кішкене текшеге бөлді. Неше текшеде мүлде бояу жоқ?"),
    options: [l("1", "1", "1"), l("0", "0", "0"), l("8", "8", "8"), l("6", "6", "6")],
    why: l("The cube is 3 × 3 × 3. Only the one cube in the very centre touches no outer face.", "Куб 3 × 3 × 3. Только один кубик в самом центре не касается внешних граней.", "Текше 3 × 3 × 3. Тек ортадағы бір текше сыртқы жақтарға тимейді."),
  },
  {
    id: "count", skill: "attention",
    question: l("How many times does the digit 7 appear here: 1773 4717 7071 3777", "Сколько раз встречается цифра 7: 1773 4717 7071 3777", "Мұнда 7 цифры неше рет кездеседі: 1773 4717 7071 3777"),
    options: [l("9", "9", "9"), l("8", "8", "8"), l("10", "10", "10"), l("7", "7", "7")],
    why: l("2 + 2 + 2 + 3 = 9.", "2 + 2 + 2 + 3 = 9.", "2 + 2 + 2 + 3 = 9."),
  },
  {
    id: "team", skill: "people",
    question: l("A day before a group project is due, one member has done nothing. What is the best first step?",
      "За день до сдачи группового проекта один участник ничего не сделал. Что лучше сделать первым?",
      "Топтық жобаны тапсыруға бір күн қалғанда бір қатысушы ештеңе істемеген. Алдымен не істеген дұрыс?"),
    options: [
      l("Ask them in private what happened and offer one concrete part of the work", "Спросить наедине, что случилось, и предложить конкретную часть работы", "Оңаша не болғанын сұрап, жұмыстың нақты бөлігін ұсыну"),
      l("Complain to the teacher straight away", "Сразу пожаловаться учителю", "Бірден мұғалімге шағымдану"),
      l("Silently do everything instead of them", "Молча сделать всё за него", "Үнсіз оның орнына бәрін істеу"),
      l("Tell everyone that they let the group down", "Сказать при всех, что он подвёл группу", "Топты әуре қылғанын бәрінің алдында айту"),
    ],
    why: l("First find out the reason and give a clear task: this saves the project and the relationship. Asking the teacher is the next step if that fails.", "Сначала узнать причину и дать понятную задачу: так можно спасти и проект, и отношения. Учитель — следующий шаг, если это не поможет.", "Алдымен себебін біліп, нақты тапсырма беру керек: жоба да, қарым-қатынас та сақталады. Көмектеспесе, келесі қадам — мұғалім."),
  },
];

/** Part 5: twelve pairs, every value appears three times. */
export const values: Record<Value, Localized> = {
  money: l("it pays well", "хорошо платят", "жалақысы жақсы"),
  help: l("you directly help people", "ты прямо помогаешь людям", "адамдарға тікелей көмектесесің"),
  create: l("you can invent new things", "можно придумывать новое", "жаңа нәрсе ойлап табуға болады"),
  stable: l("it is stable: a clear schedule and a secure future", "стабильно: понятный график и уверенность в завтрашнем дне", "тұрақты: анық кесте және ертеңгі күнге сенім"),
  free: l("you decide yourself how and when to work", "можно самому решать, как и когда работать", "қалай және қашан жұмыс істейтініңді өзің шешесің"),
  growth: l("there are always hard tasks and room to grow", "всегда есть сложные задачи и рост", "үнемі күрделі міндет пен өсу мүмкіндігі бар"),
  team: l("a friendly team is around you", "рядом дружная команда", "қасыңда тату команда бар"),
  influence: l("your decisions affect many people", "твои решения влияют на многих людей", "шешімдерің көп адамға әсер етеді"),
};

export const valueNames: Record<Value, Localized> = {
  money: l("Income", "Доход", "Табыс"),
  help: l("Helping people", "Помощь людям", "Адамдарға көмек"),
  create: l("Creativity", "Творчество", "Шығармашылық"),
  stable: l("Stability", "Стабильность", "Тұрақтылық"),
  free: l("Independence", "Свобода", "Еркіндік"),
  growth: l("Challenge and growth", "Сложность и рост", "Қиындық пен өсу"),
  team: l("Team", "Команда", "Команда"),
  influence: l("Influence", "Влияние", "Ықпал"),
};

export const valuePairs: [Value, Value][] = [
  ["money", "help"], ["create", "stable"], ["free", "team"], ["growth", "influence"],
  ["money", "stable"], ["help", "create"], ["free", "growth"], ["team", "influence"],
  ["money", "create"], ["stable", "free"], ["help", "influence"], ["growth", "team"],
];

/** Part 6: conditions of work and the UNT profile subjects. */
export const conditions = {
  study: {
    question: l("How many years of study after school are fine for you?", "Сколько лет учёбы после школы для тебя нормально?", "Мектептен кейін неше жыл оқу саған қалыпты?"),
    options: {
      short: l("Up to 4 years", "До 4 лет", "4 жылға дейін"),
      medium: l("5–6 years", "5–6 лет", "5–6 жыл"),
      long: l("6 or more if the job is worth it", "6 и больше, если профессия того стоит", "Мамандық тұрса, 6 жыл не одан көп"),
    },
  },
  shifts: {
    question: l("Night shifts and responsibility for people’s life and health", "Ночные смены и ответственность за жизнь и здоровье людей", "Түнгі кезекшілік және адамдардың өмірі мен денсаулығына жауапкершілік"),
    options: {
      yes: l("I can handle it", "Мне подходит", "Маған жарайды"),
      unsure: l("Hard to say", "Сложно сказать", "Айту қиын"),
      no: l("Not for me", "Не подходит", "Маған жарамайды"),
    },
  },
  people: {
    question: l("Talking to people for most of the day", "Общаться с людьми большую часть дня", "Күннің көп бөлігінде адамдармен сөйлесу"),
    options: {
      yes: l("Yes, it gives me energy", "Да, это заряжает", "Иә, бұл күш береді"),
      some: l("Sometimes", "Иногда", "Кейде"),
      quiet: l("I prefer working quietly more often", "Лучше чаще работать в тишине", "Жиі тыныш жұмыс істеген жақсы"),
    },
  },
  place: {
    question: l("Where would you be most comfortable working?", "Где тебе комфортнее работать?", "Қай жерде жұмыс істеу саған ыңғайлы?"),
    options: {
      office: l("At a computer in an office", "В офисе за компьютером", "Кеңседе компьютер алдында"),
      site: l("On site, on my feet", "На объекте, на ногах", "Нысанда, аяқ үстінде"),
      people: l("Among people: a class, a clinic, interviews", "Среди людей: класс, приём, интервью", "Адамдар арасында: сынып, қабылдау, сұхбат"),
      any: l("It does not matter", "Всё равно", "Бәрібір"),
    },
  },
  subjects: {
    question: l("Which UNT profile subjects do you choose or plan to choose?", "Какие профильные предметы ЕНТ ты выбираешь или планируешь?", "ҰБТ-да қандай бейіндік пәндерді таңдайсың не таңдағың келеді?"),
    options: {
      "math-physics": l("Mathematics + Physics", "Математика + Физика", "Математика + Физика"),
      "math-informatics": l("Mathematics + Computer science", "Математика + Информатика", "Математика + Информатика"),
      "math-geography": l("Mathematics + Geography", "Математика + География", "Математика + География"),
      "biology-chemistry": l("Biology + Chemistry", "Биология + Химия", "Биология + Химия"),
      "biology-geography": l("Biology + Geography", "Биология + География", "Биология + География"),
      "world-history-law-basics": l("World history + Fundamentals of law", "Всемирная история + Основы права", "Дүниежүзі тарихы + Құқық негіздері"),
      creative: l("Creative exams", "Творческие экзамены", "Шығармашылық емтихандар"),
      other: l("Another pair", "Другая пара", "Басқа жұп"),
      unknown: l("Not sure yet", "Пока не знаю", "Әлі білмеймін"),
    },
  },
} as const;

export type Conditions = { [K in keyof typeof conditions]: keyof (typeof conditions)[K]["options"] };

/** How each career fits the model. Weights are our judgement from job descriptions, not measured data. */
export type CareerProfile = {
  types: Partial<Record<TypeId, number>>;
  areas: Partial<Record<Area, number>>;
  skills: Skill[];
  values: Value[];
  study: keyof typeof conditions.study.options;
  shifts: boolean;
  people: "yes" | "some" | "quiet";
  place: "office" | "site" | "people";
  /** Matches the UNT pair in careers.json; "creative" when the programme has creative exams. */
  subjects: string;
};

export const profiles: Record<string, CareerProfile> = {
  doctor: { types: { I: 3, S: 3, R: 1 }, areas: { bio: 3, people: 1 }, skills: ["logic", "attention", "people"], values: ["help", "growth", "stable"], study: "long", shifts: true, people: "yes", place: "people", subjects: "biology-chemistry" },
  nurse: { types: { S: 3, R: 2, C: 1 }, areas: { bio: 2, people: 3 }, skills: ["attention", "people"], values: ["help", "stable", "team"], study: "short", shifts: true, people: "yes", place: "people", subjects: "biology-chemistry" },
  programmer: { types: { I: 3, C: 2, R: 1, A: 1 }, areas: { it: 3, math: 2 }, skills: ["logic", "numbers", "attention"], values: ["growth", "free", "money"], study: "short", shifts: false, people: "quiet", place: "office", subjects: "math-informatics" },
  "civil-engineer": { types: { R: 3, I: 2, C: 1 }, areas: { physics: 3, math: 2 }, skills: ["spatial", "numbers", "attention"], values: ["stable", "money", "influence"], study: "short", shifts: false, people: "some", place: "site", subjects: "math-physics" },
  teacher: { types: { S: 3, I: 1, C: 1, E: 1 }, areas: { math: 2, people: 2, words: 1 }, skills: ["numbers", "people", "verbal"], values: ["help", "stable", "influence"], study: "short", shifts: false, people: "yes", place: "people", subjects: "math-physics" },
  lawyer: { types: { E: 3, C: 2, I: 1, S: 1 }, areas: { social: 3, words: 2 }, skills: ["verbal", "logic", "attention"], values: ["influence", "money", "growth"], study: "short", shifts: false, people: "yes", place: "office", subjects: "world-history-law-basics" },
  economist: { types: { C: 3, I: 2, E: 2 }, areas: { math: 3, social: 1 }, skills: ["numbers", "logic", "attention"], values: ["money", "stable", "growth"], study: "short", shifts: false, people: "some", place: "office", subjects: "math-geography" },
  architect: { types: { A: 3, R: 2, I: 1 }, areas: { art: 3, math: 1, physics: 1 }, skills: ["spatial", "attention"], values: ["create", "influence", "growth"], study: "medium", shifts: false, people: "some", place: "office", subjects: "creative" },
  psychologist: { types: { S: 3, I: 2, A: 1 }, areas: { people: 3, bio: 1, words: 1 }, skills: ["people", "verbal"], values: ["help", "growth", "free"], study: "medium", shifts: false, people: "yes", place: "people", subjects: "biology-geography" },
  journalist: { types: { A: 3, E: 2, S: 1 }, areas: { words: 3, social: 1 }, skills: ["verbal", "people"], values: ["create", "influence", "free"], study: "short", shifts: false, people: "yes", place: "people", subjects: "creative" },
};

export const areaNames: Record<Area, Localized> = {
  math: l("mathematics", "математика", "математика"),
  physics: l("physics and technology", "физика и техника", "физика және техника"),
  it: l("computer science", "информатика", "информатика"),
  bio: l("biology and chemistry", "биология и химия", "биология және химия"),
  social: l("history, law and society", "история, право и общество", "тарих, құқық және қоғам"),
  words: l("languages and texts", "языки и тексты", "тілдер мен мәтіндер"),
  art: l("art and design", "искусство и дизайн", "өнер және дизайн"),
  people: l("work with people", "работа с людьми", "адамдармен жұмыс"),
  organize: l("organising", "организация", "ұйымдастыру"),
};

export const skillNames: Record<Skill, Localized> = {
  numbers: l("calculations", "расчёты", "есептеу"),
  logic: l("logic", "логика", "логика"),
  verbal: l("understanding text", "понимание текста", "мәтінді түсіну"),
  spatial: l("spatial thinking", "пространственное мышление", "кеңістікті ойлау"),
  attention: l("attention to detail", "внимательность", "зейінділік"),
  people: l("situations with people", "ситуации с людьми", "адамдармен жағдаят"),
};
