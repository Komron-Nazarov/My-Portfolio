import type { Lang } from "@/src/hooks/useLang";

type Milestone = { id: string; period: string; title: string; organization?: string; detail: string };
type Profile = {
  name: string; role: string; location: string; summary: string;
  timelineTitle: string; experience: string; skills: string; education: string;
  cv: string; openCv: string; print: string; profile: string; openCase: string; contact: string;
  entries: Milestone[];
};

export const profile: Record<Lang, Profile> = {
  en: {
    name: "Komron Nazarov",
    role: "Software Developer · FinTech",
    location: "Dushanbe, Tajikistan",
    summary: "I develop software for digital products, with a professional focus on iOS and FinTech. My public projects span web development, backend systems and workflow automation. I study public administration alongside my engineering work.",
    timelineTitle: "Engineering timeline",
    experience: "Experience",
    education: "Education",
    skills: "Technical focus",
    cv: "Resume",
    openCv: "Open resume",
    print: "Print or save as PDF",
    profile: "Professional profile",
    openCase: "Read the iOS FinTech case",
    contact: "Contact",
    entries: [
      { id: "learning", period: "From 2023", title: "IT courses and first projects", detail: "I began learning software development through IT courses and applied what I learned to personal projects." },
      { id: "systems", period: "Jun 2025 – Jun 2026", title: "Inspector–Referent", organization: "State Service of Medical and Social Expertise (under the Ministry of Health and Social Protection of the Population of the Republic of Tajikistan)", detail: "In my first job, I worked with the service’s information systems and databases, entering and processing data and supporting day-to-day workflows." },
      { id: "space-apps-2025", period: "October 2025", title: "NASA Space Apps Challenge 2025", detail: "My team worked on Alien Tinder: Meteor Edition for the Meteor Madness challenge. We designed an educational quiz that matches users with meteorites based on their answers and introduces NASA’s open meteorite data." },
      { id: "fintech", period: "June 2026 – Present", title: "Software Developer", organization: "Financial services company (under NDA)", detail: "I started by helping configure and administer Redmine for internal requests. I then shifted my focus to iOS development. My main work now is building features for the financial app and integrating them with backend services via REST APIs." },
      { id: "ios", period: "iOS", title: "iOS development and App Store releases", detail: "I develop financial interfaces and transaction flows with Swift, SwiftUI and UIKit, and collaborate with backend developers on authentication and session management. I also have hands-on experience with the App Store release process." },
      { id: "management", period: "Currently studying", title: "Public Administration", organization: "Academy of Public Administration under the President of the Republic of Tajikistan", detail: "I study Public Administration at the Faculty of Public Administration. The expected qualification is Manager-Economist." },
    ],
  },
  ru: {
    name: "Комрон Назаров",
    role: "Разработчик ПО · Финтех",
    location: "Душанбе, Таджикистан",
    summary: "Разрабатываю программное обеспечение для цифровых продуктов. Моя основная профессиональная специализация — iOS и финтех. В открытых проектах работаю с веб-разработкой, серверными системами и автоматизацией. Параллельно изучаю государственное управление.",
    timelineTitle: "Инженерный путь",
    experience: "Опыт работы",
    education: "Образование",
    skills: "Технологии",
    cv: "Резюме",
    openCv: "Открыть резюме",
    print: "Распечатать или сохранить в PDF",
    profile: "Профессиональный профиль",
    openCase: "Читать кейс по iOS и финтеху",
    contact: "Контакты",
    entries: [
      { id: "learning", period: "С 2023 года", title: "Курсы по ИТ и первые проекты", detail: "Начал изучать разработку на курсах и применял полученные знания в личных проектах." },
      { id: "systems", period: "Июнь 2025 – июнь 2026", title: "Инспектор-референт", organization: "Государственная служба медико-социальной экспертизы (в структуре Министерства здравоохранения и социальной защиты населения Республики Таджикистан)", detail: "На первой работе занимался информационными системами и базами данных службы. Вводил и обрабатывал данные, поддерживал повседневные рабочие процессы." },
      { id: "space-apps-2025", period: "Октябрь 2025", title: "NASA Space Apps Challenge 2025", detail: "В команде работал над Alien Tinder: Meteor Edition для задачи Meteor Madness. Мы разработали концепцию образовательного квиза: он подбирает метеорит по ответам пользователя и знакомит с открытыми данными NASA о метеоритах." },
      { id: "fintech", period: "Июнь 2026 — настоящее время", title: "Программист · iOS-разработка", organization: "Компания в сфере финансовых услуг (NDA)", detail: "Начал с настройки и администрирования Redmine для внутренних заявок. Затем переключился на iOS-разработку. Сейчас это основная часть моей работы: разрабатываю функции финансового приложения и подключаю их к серверным сервисам через REST API." },
      { id: "ios", period: "iOS", title: "iOS-разработка и выпуск в App Store", detail: "Разрабатываю финансовые интерфейсы и сценарии транзакций на Swift, SwiftUI и UIKit. Вместе с серверными разработчиками работаю над входом и пользовательскими сессиями. Есть практический опыт процесса выпуска приложений в App Store." },
      { id: "management", period: "Продолжаю обучение", title: "Государственное управление", organization: "Академия государственного управления при Президенте Республики Таджикистан", detail: "Учусь на факультете государственного управления по одноимённой специальности. По окончании обучения получу квалификацию «менеджер-экономист»." },
    ],
  },
  tj: {
    name: "Комрон Назаров",
    role: "Таҳиягари нармафзор · Финтех",
    location: "Душанбе, Тоҷикистон",
    summary: "Барои маҳсулоти рақамӣ нармафзор таҳия мекунам. Самти асосии кори ман iOS ва технологияҳои молиявӣ аст. Дар лоиҳаҳои кушода бо веб, системаҳои серверӣ ва автоматикунонии равандҳо кор мекунам. Ҳамзамон идоракунии давлатиро меомӯзам.",
    timelineTitle: "Масири муҳандисӣ",
    experience: "Таҷрибаи корӣ",
    education: "Таҳсил",
    skills: "Технологияҳо",
    cv: "Ҳолнома",
    openCv: "Кушодани ҳолнома",
    print: "Чоп ё захира дар PDF",
    profile: "Маълумоти касбӣ",
    openCase: "Хондани шарҳи лоиҳаи iOS дар финтех",
    contact: "Тамос",
    entries: [
      { id: "learning", period: "Аз соли 2023", title: "Курсҳои ТИ ва лоиҳаҳои аввал", detail: "Таҳияи нармафзорро дар курсҳои технологияҳои иттилоотӣ омӯхтам ва донишамро дар лоиҳаҳои шахсӣ истифода бурдам." },
      { id: "systems", period: "Июни 2025 – июни 2026", title: "Нозир-референт", organization: "Хадамоти давлатии экспертизаи тиббию иҷтимоӣ (дар сохтори Вазорати тандурустӣ ва ҳифзи иҷтимоии аҳолии Ҷумҳурии Тоҷикистон)", detail: "Дар ҷои кори аввалинам бо системаҳои иттилоотӣ ва пойгоҳҳои додаҳои хадамот кор кардам. Додаҳоро ворид ва коркард мекардам ва равандҳои ҳаррӯзаи кориро дастгирӣ мекардам." },
      { id: "space-apps-2025", period: "Октябри 2025", title: "NASA Space Apps Challenge 2025", detail: "Дар ҳайати даста рӯйи Alien Tinder: Meteor Edition барои масъалаи Meteor Madness кор кардам. Ғояи мо викторинаи омӯзишӣ буд: он аз рӯйи ҷавобҳои корбар метеорит интихоб мекунад ва ӯро бо додаҳои кушодаи NASA дар бораи метеоритҳо шинос мекунад." },
      { id: "fintech", period: "Июни 2026 — то имрӯз", title: "Барномасоз · таҳияи iOS", organization: "Ширкати хизматрасониҳои молиявӣ (NDA)", detail: "Корамро аз танзим ва идоракунии Redmine барои дархостҳои дохилӣ оғоз кардам. Сипас ба таҳияи барнома барои iOS гузаштам. Ҳоло ин самти асосии корам аст: имкониятҳои барномаи молиявиро таҳия мекунам ва онҳоро тавассути REST API ба хидматҳои сервер мепайвандам." },
      { id: "ios", period: "iOS", title: "Таҳияи iOS ва нашр дар App Store", detail: "Интерфейсҳои молиявӣ ва ҷараёни амалиётро бо Swift, SwiftUI ва UIKit таҳия мекунам. Бо таҳиягарони сервер дар воридшавӣ ва идоракунии ҷаласаҳои корбар ҳамкорӣ мекунам. Дар раванди нашри барномаҳо дар App Store таҷрибаи амалӣ дорам." },
      { id: "management", period: "Таҳсилро идома медиҳам", title: "Идоракунии давлатӣ", organization: "Академияи идоракунии давлатии назди Президенти Ҷумҳурии Тоҷикистон", detail: "Дар факултети идоракунии давлатӣ аз рӯйи ихтисоси «Идоракунии давлатӣ» таҳсил мекунам. Пас аз хатм тахассуси «менеҷер-иқтисодчӣ»-ро мегирам." },
    ],
  },
};

export const socialLinks = {
  github: "https://github.com/Komron-Nazarov",
  linkedin: "https://www.linkedin.com/in/komron-nazarov-0aa193361/",
  telegram: "https://t.me/KomronNazarov",
  instagram: "https://www.instagram.com/komronnazarov_/",
  email: "mailto:komron7nazarov@gmail.com",
};

export const professionalStack = ["Swift", "SwiftUI", "UIKit", "REST API"];
