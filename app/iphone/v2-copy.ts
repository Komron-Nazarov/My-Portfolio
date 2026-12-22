import type { Lang } from "@/src/hooks/useLang";

export const sectionIds = ["home", "about", "projects", "lab", "expertise", "experience", "education", "contact"] as const;
export type SectionId = typeof sectionIds[number];

type Copy = {
  sections: Record<SectionId, string>;
  scroll: string; unlock: string; locked: string; resume: string; contact: string; classic: string; tv: string;
  openCase: string; source: string; demo: string; stack: string; role: string; close: string; details: string;
  copyEmail: string; copied: string; copyFailed: string; email: string; channel: string;
  progress: string; now: string; notification: string; language: string; skipStory: string;
  projectsCount: (count: number) => string;
  side: {
    introTitle: string; focusTitle: string; highlightsTitle: string; profiles: string;
    aboutTitle: string; aboutLead: string; interestsTitle: string; interests: string[];
    projectTitle: string; labTitle: string; labScreens: string; labSteps: string[]; labNote: string;
    expertiseTitle: string; experienceTitle: string; educationTitle: string;
    contactTitle: string; contactLead: string; homeTitle: string; homeLead: string;
  };
  final: { eyebrow: string; title: string; again: string };
  os: {
    home: string; apps: Record<"bank" | "projects" | "profile" | "contact" | "settings", string>;
    wallpaper: string; walls: Record<"ember" | "graphite" | "pearl", string>;
    explorer: string; explorerNote: string; tilt: string; reset: string; version: string;
    search: string; searchPlaceholder: string; noResults: string; groups: Record<"sections" | "apps" | "actions", string>;
    openHome: string; closeApp: string; jumpTo: string; resumeAction: string; copyEmailAction: string; explorerAction: string;
  };
};

export const v2Copy: Record<Lang, Copy> = {
  en: {
    sections: { home: "Home", about: "About", projects: "Projects", lab: "FinTech Lab", expertise: "Expertise", experience: "Experience", education: "Education", contact: "Contact" },
    scroll: "Scroll", unlock: "Scroll to unlock", locked: "Locked", resume: "Resume", contact: "Contact", classic: "Classic version", tv: "TV layout",
    openCase: "Open case study", source: "Source code", demo: "Live demo", stack: "Stack", role: "Role", close: "Close", details: "Details",
    copyEmail: "Copy email", copied: "Email copied", copyFailed: "Could not copy", email: "Email", channel: "Telegram channel",
    progress: "Sections", now: "now", notification: "Notification", language: "Language", skipStory: "Skip to the portfolio",
    projectsCount: (count) => `${count} selected projects`,
    side: {
      introTitle: "Software Developer", focusTitle: "Focus", highlightsTitle: "Highlights", profiles: "Profiles",
      aboutTitle: "About me", aboutLead: "iOS development in financial services, workflow automation and public administration studies.",
      interestsTitle: "Outside of code", interests: ["Kyokushin karate", "Muay Thai and K-1", "Judo and grappling"],
      projectTitle: "Project", labTitle: "FinTech Lab", labScreens: "Screens", labSteps: ["Open Transfer inside the phone.", "Enter an amount in TJS and send it.", "Check Activity, or reset the demo."], labNote: "Simulation with demo data. No real money or accounts.",
      expertiseTitle: "What I work with", experienceTitle: "Timeline", educationTitle: "Education",
      contactTitle: "Let's talk", contactLead: "Write about iOS, FinTech or a software project.", homeTitle: "Inside the iPhone", homeLead: "Keep scrolling: the whole portfolio runs inside this phone.",
    },
    final: { eyebrow: "Thanks for scrolling", title: "Let's build something", again: "Back to the start" },
    os: {
      home: "Home screen", apps: { bank: "Bank", projects: "Projects", profile: "Profile", contact: "Contact", settings: "Settings" },
      wallpaper: "Wallpaper", walls: { ember: "Ember", graphite: "Graphite", pearl: "Pearl" },
      explorer: "Explorer", explorerNote: "Outlines show the components on the current screen.", tilt: "Tilt with the mouse", reset: "Reset phone", version: "KN OS · demo build",
      search: "Search", searchPlaceholder: "Sections, apps, actions…", noResults: "Nothing found", groups: { sections: "Sections", apps: "Apps", actions: "Actions" },
      openHome: "Open home screen", closeApp: "Close app", jumpTo: "Jump to", resumeAction: "Open resume", copyEmailAction: "Copy email", explorerAction: "Toggle Explorer",
    },
  },
  ru: {
    sections: { home: "Главная", about: "Обо мне", projects: "Проекты", lab: "Финтех-лаборатория", expertise: "Специализация", experience: "Опыт", education: "Образование", contact: "Контакты" },
    scroll: "Листайте", unlock: "Листайте, чтобы разблокировать", locked: "Заблокировано", resume: "Резюме", contact: "Связаться", classic: "Классическая версия", tv: "Режим ТВ",
    openCase: "Открыть кейс", source: "Исходный код", demo: "Демо", stack: "Технологии", role: "Роль", close: "Закрыть", details: "Подробнее",
    copyEmail: "Скопировать адрес", copied: "Адрес скопирован", copyFailed: "Не удалось скопировать", email: "Почта", channel: "Канал в Telegram",
    progress: "Разделы", now: "сейчас", notification: "Уведомление", language: "Язык", skipStory: "Перейти к портфолио",
    projectsCount: (count) => `Избранных проектов: ${count}`,
    side: {
      introTitle: "Разработчик ПО", focusTitle: "Направления", highlightsTitle: "Главное", profiles: "Профили",
      aboutTitle: "Обо мне", aboutLead: "iOS-разработка в финансовых услугах, автоматизация процессов и учёба по государственному управлению.",
      interestsTitle: "Вне кода", interests: ["Карате киокушинкай", "Муай-тай и К-1", "Дзюдо и грэпплинг"],
      projectTitle: "Проект", labTitle: "Финтех-лаборатория", labScreens: "Экраны", labSteps: ["Откройте «Перевод» на телефоне.", "Введите сумму в TJS и отправьте.", "Посмотрите «Историю» или сбросьте демо."], labNote: "Симуляция на демоданных. Реальных денег и счетов нет.",
      expertiseTitle: "С чем работаю", experienceTitle: "Путь", educationTitle: "Образование",
      contactTitle: "Давайте поговорим", contactLead: "Пишите про iOS, финтех или проект по разработке ПО.", homeTitle: "Внутри iPhone", homeLead: "Листайте дальше: всё портфолио работает внутри этого телефона.",
    },
    final: { eyebrow: "Спасибо, что долистали", title: "Давайте создадим что-то вместе", again: "В начало" },
    os: {
      home: "Домашний экран", apps: { bank: "Банк", projects: "Проекты", profile: "Профиль", contact: "Контакты", settings: "Настройки" },
      wallpaper: "Обои", walls: { ember: "Гранат", graphite: "Графит", pearl: "Жемчуг" },
      explorer: "Исследователь", explorerNote: "Рамки показывают компоненты текущего экрана.", tilt: "Наклон за мышью", reset: "Сбросить телефон", version: "KN OS · демосборка",
      search: "Поиск", searchPlaceholder: "Разделы, приложения, действия…", noResults: "Ничего не найдено", groups: { sections: "Разделы", apps: "Приложения", actions: "Действия" },
      openHome: "Открыть домашний экран", closeApp: "Закрыть приложение", jumpTo: "Перейти", resumeAction: "Открыть резюме", copyEmailAction: "Скопировать почту", explorerAction: "Включить или выключить Исследователь",
    },
  },
  tj: {
    sections: { home: "Асосӣ", about: "Дар бораи ман", projects: "Лоиҳаҳо", lab: "Озмоишгоҳи финтех", expertise: "Самтҳои кор", experience: "Таҷриба", education: "Таҳсил", contact: "Тамос" },
    scroll: "Варақ занед", unlock: "Барои кушодан варақ занед", locked: "Қулф", resume: "Ҳолнома", contact: "Тамос", classic: "Версияи классикӣ", tv: "Реҷаи ТВ",
    openCase: "Кушодани шарҳ", source: "Коди манбаъ", demo: "Намоиш", stack: "Технологияҳо", role: "Нақш", close: "Пӯшидан", details: "Муфассал",
    copyEmail: "Нусхабардории нишонӣ", copied: "Нишонӣ нусхабардорӣ шуд", copyFailed: "Нусхабардорӣ нашуд", email: "Почта", channel: "Канали Telegram",
    progress: "Бахшҳо", now: "ҳозир", notification: "Огоҳинома", language: "Забон", skipStory: "Гузариш ба портфолио",
    projectsCount: (count) => `Лоиҳаҳои интихобшуда: ${count}`,
    side: {
      introTitle: "Таҳиягари нармафзор", focusTitle: "Самтҳо", highlightsTitle: "Асосӣ", profiles: "Профилҳо",
      aboutTitle: "Дар бораи ман", aboutLead: "Таҳияи iOS дар хизматрасониҳои молиявӣ, автоматикунонии равандҳо ва таҳсил дар идоракунии давлатӣ.",
      interestsTitle: "Берун аз код", interests: ["Каратэи киокушинкай", "Муай-тай ва К-1", "Дзюдо ва грэпплинг"],
      projectTitle: "Лоиҳа", labTitle: "Озмоишгоҳи финтех", labScreens: "Экранҳо", labSteps: ["«Интиқол»-ро дар телефон кушоед.", "Маблағро бо TJS ворид карда фиристед.", "«Таърих»-ро бинед ё намоишро аз нав сар кунед."], labNote: "Симулятсия бо додаҳои намунавӣ. Пул ва ҳисобҳои воқеӣ нестанд.",
      expertiseTitle: "Бо чӣ кор мекунам", experienceTitle: "Роҳи касбӣ", educationTitle: "Таҳсил",
      contactTitle: "Биёед гуфтугӯ кунем", contactLead: "Дар бораи iOS, финтех ё лоиҳаи нармафзор нависед.", homeTitle: "Дар дохили iPhone", homeLead: "Варақ заданро идома диҳед: тамоми портфолио дар ин телефон кор мекунад.",
    },
    final: { eyebrow: "Ташаккур барои тамошо", title: "Биёед якҷоя чизе созем", again: "Ба аввал" },
    os: {
      home: "Экрани асосӣ", apps: { bank: "Бонк", projects: "Лоиҳаҳо", profile: "Профил", contact: "Тамос", settings: "Танзимот" },
      wallpaper: "Тасвири замина", walls: { ember: "Анор", graphite: "Графит", pearl: "Марворид" },
      explorer: "Тадқиқотчӣ", explorerNote: "Чорчӯбаҳо ҷузъҳои экрани ҷориро нишон медиҳанд.", tilt: "Хамиш бо муш", reset: "Бозсозии телефон", version: "KN OS · сохтори намоишӣ",
      search: "Ҷустуҷӯ", searchPlaceholder: "Бахшҳо, барномаҳо, амалҳо…", noResults: "Чизе ёфт нашуд", groups: { sections: "Бахшҳо", apps: "Барномаҳо", actions: "Амалҳо" },
      openHome: "Кушодани экрани асосӣ", closeApp: "Пӯшидани барнома", jumpTo: "Гузариш", resumeAction: "Кушодани ҳолнома", copyEmailAction: "Нусхабардории почта", explorerAction: "Фаъол ё хомӯш кардани Тадқиқотчӣ",
    },
  },
};
