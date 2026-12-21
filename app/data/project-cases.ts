import type { CaseStudy, ProjectCategory, ProjectStatus } from "../types/project";

export type Localized<T> = Record<"en" | "ru" | "tj", T>;
type CaseEntry = {
  categories: ProjectCategory[];
  status: ProjectStatus;
  content: Localized<CaseStudy>;
};

const projectCases: Partial<Record<string, CaseEntry>> = {
  processcanvas: {
    categories: ["web", "backend", "automation"],
    status: "public-source",
    content: {
      en: {
        problem: "Operations teams need a way to see, validate and revise a workflow before handing it over to the people who run it.",
        contribution: "Product design and implementation across the visual editor, workflow logic and server-side persistence.",
        implementation: "A node editor models tasks, approvals and decisions. Teams can validate a workflow, simulate it, track versions and run a published snapshot. The editor keeps a recovery draft on the device if the API becomes unavailable.",
        decision: "Keep workflow rules in a standalone Go API. The Next.js app handles the interface and proxies API requests. Guest editing can continue without the API and PostgreSQL.",
        architecture: ["React Flow editor", "Next.js API proxy", "Go service", "PostgreSQL"],
      },
      ru: {
        problem: "Операционным командам нужен способ увидеть, проверить и изменить процесс до передачи исполнителям.",
        contribution: "Проектирование продукта и реализация визуального редактора, логики процессов и серверного хранения.",
        implementation: "Редактор узлов моделирует задачи, согласования и условия. Команда может проверить и смоделировать процесс, просмотреть версии и запустить опубликованную версию. При недоступности API редактор сохраняет резервный черновик на устройстве.",
        decision: "Правила процессов вынесены в отдельный Go API. Next.js обслуживает интерфейс и проксирует запросы. Гостевой редактор работает без API и PostgreSQL.",
        architecture: ["Редактор React Flow", "Прокси API на Next.js", "Сервис на Go", "PostgreSQL"],
      },
      tj: {
        problem: "Гурӯҳҳои амалиётӣ бояд равандро пеш аз супоридан ба иҷрокунандагон бинанд, санҷанд ва ислоҳ кунанд.",
        contribution: "Тарҳрезии маҳсулот ва татбиқи муҳаррири визуалӣ, мантиқи равандҳо ва нигоҳдории серверӣ.",
        implementation: "Муҳаррир вазифаҳо, тасдиқҳо ва шартҳоро бо гиреҳҳо модел мекунад. Гурӯҳ метавонад равандро санҷад, модел кунад, нусхаҳоро бинад ва нусхаи нашршударо иҷро кунад. Ҳангоми дастнорасии API, муҳаррир пешнависро дар дастгоҳ нигоҳ медорад.",
        decision: "Қоидаҳои раванд дар API-и ҷудогонаи Go ҷой доранд. Next.js интерфейсро пешкаш мекунад ва дархостҳоро мегузаронад. Таҳрири меҳмонӣ бе API ва PostgreSQL дастрас аст.",
        architecture: ["Муҳаррири React Flow", "Проксии API дар Next.js", "Хидмати Go", "PostgreSQL"],
      },
    },
  },
  "discipline-os": {
    categories: ["web"],
    status: "public-source",
    content: {
      en: {
        problem: "Tracking tasks, habits and personal finances across separate tools makes it difficult to review them in one place.",
        contribution: "Designed and built the personal dashboard and its tracking views.",
        implementation: "The Next.js app has dedicated views for tasks, habits, finances and reminders. React hooks manage tasks and financial entries in the browser.",
        decision: "Task and finance hooks use browser local storage. The diagram describes those two views and their persistence.",
        architecture: ["Task and finance views", "React hooks", "Browser local storage"],
      },
      ru: {
        problem: "Задачи, привычки и личные финансы сложно просматривать вместе, когда для них используются разные инструменты.",
        contribution: "Спроектировал и реализовал личную панель и её разделы учёта.",
        implementation: "Приложение на Next.js включает разделы задач, привычек, финансов и напоминаний. Задачами и финансовыми записями управляют хуки React в браузере.",
        decision: "Хуки задач и финансов обращаются к локальному хранилищу браузера. Схема показывает хранение данных именно в этих двух разделах.",
        architecture: ["Задачи и финансы", "Хуки React", "Локальное хранилище браузера"],
      },
      tj: {
        problem: "Вақте вазифаҳо, одатҳо ва молияи шахсӣ дар абзорҳои ҷудогона сабт мешаванд, якҷоя дидани онҳо душвор аст.",
        contribution: "Лавҳаи шахсӣ ва бахшҳои сабти онро тарҳрезӣ ва татбиқ кардам.",
        implementation: "Барномаи Next.js барои вазифаҳо, одатҳо, молия ва ёдраскуниҳо бахшҳои алоҳида дорад. Ҳукҳои React вазифаҳо ва сабтҳои молиявиро дар браузер идора мекунанд.",
        decision: "Ҳукҳои вазифаҳо ва молия аз анбори маҳаллии браузер истифода мебаранд. Нақша нигоҳдории додаҳоро дар ҳамин ду бахш нишон медиҳад.",
        architecture: ["Вазифаҳо ва молия", "Ҳукҳои React", "Анбори маҳаллии браузер"],
      },
    },
  },
  "tg-cargo-bot": {
    categories: ["backend", "automation"],
    status: "public-source",
    content: {
      en: {
        problem: "Cargo passes through several warehouse and delivery steps. Staff need consistent tracking records, while clients need visibility into their own shipments.",
        contribution: "Designed the backend workflow and implemented the Telegram bot.",
        implementation: "The bot registers clients and tracking numbers and supports warehouse intake, consolidation, shipment and handover. Telegram updates reach Python handlers that read and write operational data in PostgreSQL.",
        decision: "Group changes to cargo, tracking status and photo references in a PostgreSQL transaction so a failed intake does not leave a partial record.",
        architecture: ["Telegram", "Python / aiogram handlers", "PostgreSQL"],
      },
      ru: {
        problem: "Грузы проходят несколько этапов приёмки и доставки. Сотрудникам нужны согласованные записи, а клиентам — доступ к своим отправлениям.",
        contribution: "Спроектировал серверную часть логистического процесса и реализовал Telegram-бота.",
        implementation: "Бот регистрирует клиентов и трек-номера, поддерживает приёмку, консолидацию, отправку и выдачу. Обработчики на Python получают события из Telegram и работают с операционными данными в PostgreSQL.",
        decision: "Данные груза, статус трек-номера и ссылки на фото сохраняются одной транзакцией PostgreSQL. Если приёмка завершается ошибкой, частичная запись не сохраняется.",
        architecture: ["Telegram", "Обработчики Python / aiogram", "PostgreSQL"],
      },
      tj: {
        problem: "Бор аз чанд марҳалаи қабул ва таҳвил мегузарад. Кормандон ба сабтҳои ҳамоҳанг ва муштариён ба маълумоти борҳои худ ниёз доранд.",
        contribution: "Қисми серверии раванди логистикиро тарҳрезӣ ва боти Telegram-ро татбиқ кардам.",
        implementation: "Бот муштариён ва рақамҳои пайгириро сабт мекунад ва қабул, муттаҳидсозӣ, фиристодан ва супоридани борро дастгирӣ мекунад. Коркардкунандагони Python рӯйдодҳоро аз Telegram мегиранд ва бо додаҳои амалиётӣ дар PostgreSQL кор мекунанд.",
        decision: "Маълумоти бор, вазъи пайгирӣ ва истинодҳои аксҳо дар як транзаксияи PostgreSQL сабт мешаванд. Агар қабул бо хато анҷом ёбад, сабти нопурра боқӣ намемонад.",
        architecture: ["Telegram", "Коркардкунандагони Python / aiogram", "PostgreSQL"],
      },
    },
  },
  "ios-fintech": {
    categories: ["mobile", "fintech"],
    status: "private",
    content: {
      en: {
        problem: "A financial mobile app has to show balances and operations clearly, keep a signed-in session alive safely, and recover gracefully when the network or backend responds with an error.",
        contribution: "iOS development in Swift, SwiftUI and UIKit: account and transfer screens, REST API integration, and work with backend developers on sign-in and session handling.",
        implementation: "The public scope covers financial interfaces, transfer flows, sign-in and session handling, and REST API integration. The diagram shows a generic client layering for this kind of app, not the internal architecture.",
        privacy: "Details are generalized because of an NDA. The organization is not named, and all visuals on this site are synthetic mockups with demo data, not the real product.",
        architecture: ["SwiftUI / UIKit views", "View models and validation", "Session and API client", "Backend services via REST"],
      },
      ru: {
        problem: "Финансовое мобильное приложение должно понятно показывать баланс и операции, безопасно поддерживать сессию пользователя и корректно восстанавливаться при ошибках сети или сервера.",
        contribution: "iOS-разработка на Swift, SwiftUI и UIKit: экраны счёта и переводов, интеграция REST API, работа с backend-разработчиками над входом и сессиями.",
        implementation: "Публичное описание охватывает финансовые интерфейсы, сценарии переводов, вход и сессии, интеграцию REST API. Схема показывает типичное разделение клиентского приложения такого типа, а не внутреннюю архитектуру.",
        privacy: "Детали обобщены из-за NDA. Организация не называется, а все изображения на сайте — синтетические макеты с демоданными, а не реальный продукт.",
        architecture: ["Представления SwiftUI / UIKit", "Модели представлений и валидация", "Сессия и API-клиент", "Серверные сервисы через REST"],
      },
      tj: {
        problem: "Барномаи мобилии молиявӣ бояд бақия ва амалиётро равшан нишон диҳад, ҷаласаи корбарро бехатар нигоҳ дорад ва ҳангоми хатои шабака ё сервер дуруст барқарор шавад.",
        contribution: "Таҳияи iOS бо Swift, SwiftUI ва UIKit: экранҳои ҳисоб ва интиқол, пайвасти REST API ва ҳамкорӣ бо таҳиягарони сервер дар воридшавӣ ва ҷаласаҳо.",
        implementation: "Шарҳи оммавӣ интерфейсҳои молиявӣ, ҷараёни интиқол, воридшавӣ ва ҷаласаҳо ва пайвасти REST API-ро дар бар мегирад. Нақша тақсимоти умумии барномаи муштарии ин навъро нишон медиҳад, на меъмории дохилиро.",
        privacy: "Бо сабаби NDA тафсилот умумӣ карда шудаанд. Ташкилот номбар намешавад ва ҳамаи тасвирҳо дар сомона макетҳои синтетикӣ бо додаҳои намунавӣ мебошанд, на маҳсулоти воқеӣ.",
        architecture: ["Намоишҳои SwiftUI / UIKit", "Моделҳои намоиш ва санҷиш", "Ҷаласа ва муштарии API", "Хидматҳои сервер тавассути REST"],
      },
    },
  },
};

export function findProjectCase(slug: string) {
  return Object.hasOwn(projectCases, slug) ? projectCases[slug] : undefined;
}
