import type { Lang } from "@/src/hooks/useLang";

type Milestone = { id: string; period: string; title: string; organization?: string; detail: string };
type Profile = {
  name: string; role: string; location: string; summary: string;
  timelineTitle: string; experience: string; skills: string; education: string;
  cv: string; openCv: string; print: string; profile: string; more: string; moreAbout: string; contact: string;
  entries: Milestone[];
};

// The company may be named only as the employer of the current job. The work itself is described in general terms.
export const employer: Record<Lang, string> = {
  en: "CJSC MDO Innovation Capital",
  ru: "ЗАО МДО «Инновация Капитал»",
  tj: "ҶСП ТАҚХ «Инноватсия Капитал»",
};

export const profile: Record<Lang, Profile> = {
  en: {
    name: "Komron Nazarov",
    role: "iOS Developer · FinTech",
    location: "Dushanbe, Tajikistan",
    summary: "I am an iOS developer. Since June 2026 I have been working at a financial company: I build screens and user flows and connect them to server APIs. In my own projects I also write backend and web code.",
    timelineTitle: "Experience and education",
    experience: "Experience",
    education: "Education",
    skills: "Technical focus",
    cv: "CV",
    openCv: "Open CV",
    print: "Download PDF",
    profile: "Profile",
    more: "More",
    moreAbout: "More about me",
    contact: "Contacts",
    entries: [
      { id: "learning", period: "Since 2023", title: "Courses and first projects", detail: "I started learning development on courses and used what I learned in my own projects." },
      { id: "systems", period: "June 2025 – June 2026", title: "Inspector-Referent", organization: "State Service of Medical and Social Expertise, Ministry of Health and Social Protection of the Population of the Republic of Tajikistan", detail: "I worked with the information systems and databases of the service: entered and processed data and supported its daily work." },
      { id: "space-apps-2025", period: "October 2025", title: "NASA Space Apps Challenge 2025", detail: "I was the front-end developer in a team. We came up with an educational quiz about meteorites based on NASA open data." },
      { id: "fintech", period: "June 2026 – present", title: "iOS Developer", organization: employer.en, detail: "I build iOS interfaces: screens, user flows and the connection to server APIs. Swift, SwiftUI, UIKit." },
      { id: "management", period: "Studying now", title: "Public Administration", organization: "Academy of Public Administration under the President of the Republic of Tajikistan", detail: "I study at the Faculty of Public Administration. After graduation I will be a qualified manager-economist." },
    ],
  },
  ru: {
    name: "Комрон Назаров",
    role: "iOS-разработчик · Финтех",
    location: "Душанбе, Таджикистан",
    summary: "Я iOS-разработчик. С июня 2026 работаю в финансовой компании: делаю экраны и пользовательские сценарии и подключаю их к серверным API. В своих проектах пишу ещё серверную часть и веб.",
    timelineTitle: "Опыт и образование",
    experience: "Опыт работы",
    education: "Образование",
    skills: "Технологии",
    cv: "CV",
    openCv: "Открыть CV",
    print: "Скачать PDF",
    profile: "Профиль",
    more: "Подробнее",
    moreAbout: "Подробнее обо мне",
    contact: "Контакты",
    entries: [
      { id: "learning", period: "С 2023 года", title: "Курсы и первые проекты", detail: "Начал изучать разработку на курсах и применял полученное в своих проектах." },
      { id: "systems", period: "Июнь 2025 – июнь 2026", title: "Инспектор-референт", organization: "МСЭК, Министерство здравоохранения и социальной защиты населения РТ", detail: "Работал с информационными системами и базами данных службы: вводил и обрабатывал данные, поддерживал ежедневные рабочие процессы." },
      { id: "space-apps-2025", period: "Октябрь 2025", title: "NASA Space Apps Challenge 2025", detail: "Был фронтенд-разработчиком в команде: придумали учебную викторину о метеоритах на открытых данных NASA." },
      { id: "fintech", period: "Июнь 2026 – настоящее время", title: "iOS-разработчик", organization: employer.ru, detail: "Разрабатываю интерфейсы для iOS: экраны, пользовательские сценарии и подключение к серверным API. Swift, SwiftUI, UIKit." },
      { id: "management", period: "Учусь сейчас", title: "Государственное управление", organization: "Академия государственного управления при Президенте Республики Таджикистан", detail: "Учусь на факультете государственного управления. После окончания получу квалификацию «менеджер-экономист»." },
    ],
  },
  tj: {
    name: "Комрон Назаров",
    role: "Таҳиягари iOS · Финтех",
    location: "Душанбе, Тоҷикистон",
    summary: "Ман таҳиягари iOS ҳастам. Аз июни 2026 дар ширкати молиявӣ кор мекунам: экранҳо ва сенарияҳои корбарро месозам ва онҳоро ба API-и сервер мепайвандам. Дар лоиҳаҳои худам қисми серверӣ ва вебро ҳам менависам.",
    timelineTitle: "Таҷриба ва таҳсилот",
    experience: "Таҷрибаи корӣ",
    education: "Таҳсил",
    skills: "Технологияҳо",
    cv: "CV",
    openCv: "Кушодани CV",
    print: "Боргирии PDF",
    profile: "Профил",
    more: "Муфассал",
    moreAbout: "Муфассал дар бораи ман",
    contact: "Тамос",
    entries: [
      { id: "learning", period: "Аз соли 2023", title: "Курсҳо ва лоиҳаҳои аввал", detail: "Таҳияи барномаҳоро дар курсҳо омӯхтан гирифтам ва донишамро дар лоиҳаҳои худам истифода бурдам." },
      { id: "systems", period: "Июни 2025 – июни 2026", title: "Нозир-референт", organization: "Хадамоти экспертизаи тиббию иҷтимоӣ, Вазорати тандурустӣ ва ҳифзи иҷтимоии аҳолии ҶТ", detail: "Бо системаҳои иттилоотӣ ва пойгоҳҳои додаҳои хадамот кор мекардам: додаҳоро ворид ва коркард мекардам, равандҳои ҳаррӯзаи кориро дастгирӣ мекардам." },
      { id: "space-apps-2025", period: "Октябри 2025", title: "NASA Space Apps Challenge 2025", detail: "Дар даста таҳиягари фронтенд будам: викторинаи омӯзишӣ дар бораи метеоритҳоро бо маълумоти кушодаи NASA пешниҳод кардем." },
      { id: "fintech", period: "Июни 2026 – то имрӯз", title: "Таҳиягари iOS", organization: employer.tj, detail: "Барои iOS интерфейсҳо месозам: экранҳо, сенарияҳои корбар ва пайвастшавӣ ба API-и сервер. Swift, SwiftUI, UIKit." },
      { id: "management", period: "Ҳоло таҳсил мекунам", title: "Идоракунии давлатӣ", organization: "Академияи идоракунии давлатии назди Президенти Ҷумҳурии Тоҷикистон", detail: "Дар факултети идоракунии давлатӣ таҳсил мекунам. Пас аз хатм тахассуси «менеҷер-иқтисодчӣ»-ро мегирам." },
    ],
  },
};

export const socialLinks = {
  github: "https://github.com/Komron-Nazarov",
  linkedin: "https://www.linkedin.com/in/komron-nazarov-0aa193361/",
  telegram: "https://t.me/KomronNazarov",
  instagram: "https://www.instagram.com/komronnazarov_/",
  // In parts, like in src/email.ts: public pages never get this value.
  email: `mailto:${["komron7nazarov", "gmail.com"].join("@")}`,
};

