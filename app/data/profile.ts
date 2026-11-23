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
    summary: "I develop software for digital products, with a professional focus on iOS and FinTech. My public projects span web development, backend systems and workflow automation. I study Management alongside my engineering work.",
    timelineTitle: "Engineering timeline",
    experience: "Experience",
    education: "Education",
    skills: "Technical focus",
    cv: "Résumé",
    openCv: "Open résumé",
    print: "Print or save as PDF",
    profile: "Professional profile",
    openCase: "Read the iOS FinTech case",
    contact: "Contact",
    entries: [
      { id: "learning", period: "Since 2023", title: "Independent IT learning", detail: "Began studying software development independently and applying what I learned through personal projects." },
      { id: "systems", period: "Jun 2025 – Jun 2026", title: "Information systems and data operations", organization: "Medical-Social Expert Commission, Tajikistan", detail: "Worked with the commission’s information system, including data entry, processing and operational support." },
      { id: "fintech", period: "Since Jun 2026", title: "Software Developer", organization: "ZAO MDO Innovation Capital", detail: "Work on iOS product functionality and API integration in a financial organization. My work also includes internal workflows and business process automation." },
      { id: "ios", period: "Current practice", title: "iOS development and release preparation", detail: "Build financial interfaces and transaction flows with Swift, SwiftUI and UIKit. Collaborate with backend developers on authentication, sessions and release preparation." },
      { id: "management", period: "Currently studying", title: "Management", organization: "Academy of Public Administration under the President of the Republic of Tajikistan", detail: "I study how organizations and processes work alongside my software development practice." },
    ],
  },
  ru: {
    name: "Комрон Назаров",
    role: "Разработчик ПО · Финтех",
    location: "Душанбе, Таджикистан",
    summary: "Разрабатываю программное обеспечение для цифровых продуктов. Моя основная профессиональная специализация — iOS и финтех. В открытых проектах работаю с веб-разработкой, серверными системами и автоматизацией. Параллельно изучаю менеджмент.",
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
      { id: "learning", period: "С 2023 года", title: "Самостоятельное обучение ИТ", detail: "Начал самостоятельно изучать разработку и применять знания в личных проектах." },
      { id: "systems", period: "Июнь 2025 – июнь 2026", title: "Информационные системы и работа с данными", organization: "Медико-социальная экспертная комиссия, Таджикистан", detail: "Работал с информационной системой комиссии, занимался вводом и обработкой данных и поддерживал рабочие процессы." },
      { id: "fintech", period: "С июня 2026 года", title: "Разработчик ПО", organization: "ЗАО МДО «Инновация Капитал»", detail: "Разрабатываю функции iOS-продукта финансовой организации, интегрирую API и участвую в автоматизации внутренних процессов." },
      { id: "ios", period: "Текущая работа", title: "Разработка iOS и подготовка к выпуску", detail: "Разрабатываю финансовые интерфейсы и сценарии транзакций на Swift, SwiftUI и UIKit. Работаю с серверными разработчиками над аутентификацией, сессиями и подготовкой к выпуску." },
      { id: "management", period: "Продолжаю обучение", title: "Менеджмент", organization: "Академия государственного управления при Президенте Республики Таджикистан", detail: "Изучаю устройство организаций и рабочих процессов параллельно с разработкой ПО." },
    ],
  },
  tj: {
    name: "Комрон Назаров",
    role: "Таҳиягари нармафзор · Финтех",
    location: "Душанбе, Тоҷикистон",
    summary: "Барои маҳсулоти рақамӣ нармафзор таҳия мекунам. Самти асосии кори ман iOS ва технологияҳои молиявӣ аст. Дар лоиҳаҳои кушода бо веб, системаҳои серверӣ ва автоматикунонии равандҳо кор мекунам. Ҳамзамон менеҷмент меомӯзам.",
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
      { id: "learning", period: "Аз соли 2023", title: "Омӯзиши мустақили технологияҳои иттилоотӣ", detail: "Таҳияи нармафзорро мустақилона омӯхтам ва донишро дар лоиҳаҳои шахсӣ истифода бурдам." },
      { id: "systems", period: "Июни 2025 – июни 2026", title: "Системаҳои иттилоотӣ ва кор бо додаҳо", organization: "Комиссияи экспертизаи тиббию иҷтимоӣ, Тоҷикистон", detail: "Бо системаи иттилоотии комиссия кор карда, додаҳоро ворид ва коркард мекардам ва равандҳои кориро дастгирӣ мекардам." },
      { id: "fintech", period: "Аз июни 2026", title: "Таҳиягари нармафзор", organization: "ҶСП ТАҚХ «Инноватсия Капитал»", detail: "Қобилиятҳои барномаи iOS-и ташкилоти молиявиро таҳия мекунам, API-ро пайваст мекунам ва дар автоматикунонии равандҳои дохилӣ иштирок дорам." },
      { id: "ios", period: "Кори ҷорӣ", title: "Таҳияи iOS ва омодагӣ ба нашр", detail: "Интерфейсҳои молиявӣ ва ҷараёни амалиётро бо Swift, SwiftUI ва UIKit таҳия мекунам. Дар аутентификатсия, ҷаласаҳо ва омодагӣ ба нашр бо таҳиягарони сервер ҳамкорӣ мекунам." },
      { id: "management", period: "Ҳоло таҳсил мекунам", title: "Менеҷмент", organization: "Академияи идоракунии давлатии назди Президенти Ҷумҳурии Тоҷикистон", detail: "Ҳамзамон бо таҳияи нармафзор сохтори ташкилотҳо ва равандҳои кориро меомӯзам." },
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
