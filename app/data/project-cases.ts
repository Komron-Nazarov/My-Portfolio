import type { CaseStudy, ProjectCategory, ProjectStatus } from "../types/project";

export type Localized<T> = Record<"en" | "ru" | "tj", T>;
type CaseEntry = {
  categories: ProjectCategory[];
  status: ProjectStatus;
  content: Localized<CaseStudy>;
};

const projectCases: Partial<Record<string, CaseEntry>> = {
  knfinance: {
    categories: ["mobile", "fintech"],
    status: "personal-dev",
    content: {
      en: {
        problem: "Show how everyday banking can work on iPhone: see the balance, send money, pay for services and understand where the money goes.",
        contribution: "Designed and built the iPhone app and a small server for showing transfers between two phones.",
        implementation: "The app has three cards, transfers by client, phone number and QR code, payments, history with a PDF statement and spending analytics. Sign-in uses a PIN or Face ID. By default everything is stored on the device. GitHub Actions builds the app, runs the logic tests and checks the server with PostgreSQL.",
        decision: "Every transfer has its own ID. If the connection drops and the app repeats the request, the server does not take the money twice. Amounts are stored as whole dirams, without floating-point numbers.",
        privacy: "This is a personal learning project, not a bank. Accounts, cards and transactions are made up, and there is no real money in the app.",
        state: "A demo in development. The server is meant for showing the app on a trusted local network and has no password sign-in. Payments, contacts and the support chat work as a demonstration on the device.",
        architecture: ["SwiftUI screens", "Account and security logic in Swift", "Storage on the device", "Optional Go and PostgreSQL server"],
      },
      ru: {
        problem: "Показать, как на iPhone могут работать повседневные банковские задачи: посмотреть баланс, перевести деньги, оплатить услуги и понять, на что они уходят.",
        contribution: "Спроектировал и разработал приложение для iPhone и небольшой сервер для показа переводов между двумя телефонами.",
        implementation: "В приложении три карты, переводы по клиенту, номеру телефона и QR-коду, платежи, история с выпиской в PDF и аналитика расходов. Вход по PIN-коду или Face ID. По умолчанию всё хранится на устройстве. GitHub Actions собирает приложение, запускает тесты логики и проверяет сервер с PostgreSQL.",
        decision: "У каждого перевода свой номер. Если связь оборвалась и приложение повторило запрос, сервер не спишет деньги второй раз. Суммы хранятся целыми дирамами, без дробных чисел.",
        privacy: "Это личный учебный проект, а не банк. Счета, карты и операции вымышлены, настоящих денег в приложении нет.",
        state: "Демо, в разработке. Сервер рассчитан на показ в доверенной локальной сети, входа по паролю на нём нет. Оплата услуг, контакты и чат поддержки работают как демонстрация на устройстве.",
        architecture: ["Экраны на SwiftUI", "Логика счёта и защиты на Swift", "Хранение на устройстве", "Сервер на Go и PostgreSQL (по желанию)"],
      },
      tj: {
        problem: "Нишон додан, ки корҳои ҳаррӯзаи бонкӣ дар iPhone чӣ гуна буда метавонанд: дидани бақия, фиристодани пул, пардохти хизматрасониҳо ва фаҳмидани хароҷот.",
        contribution: "Барномаи iPhone ва сервери хурдро барои намоиши интиқол байни ду телефон тарҳрезӣ ва таҳия кардам.",
        implementation: "Дар барнома се корт, интиқол ба муштарӣ, бо рақами телефон ва рамзи QR, пардохтҳо, таърих бо гузориши PDF ва таҳлили хароҷот ҳаст. Воридшавӣ бо рамзи PIN ё Face ID. Одатан ҳама чиз дар худи дастгоҳ нигоҳ дошта мешавад. GitHub Actions барномаро месозад, тестҳои мантиқро иҷро мекунад ва серверро бо PostgreSQL месанҷад.",
        decision: "Ҳар интиқол рақами худро дорад. Агар алоқа канда шавад ва барнома дархостро такрор кунад, сервер пулро бори дуюм намегирад. Маблағҳо бо дирамҳои бутун нигоҳ дошта мешаванд.",
        privacy: "Ин лоиҳаи шахсии омӯзишӣ аст, на бонк. Ҳисобҳо, кортҳо ва амалиёт сохтаанд, дар барнома пули воқеӣ нест.",
        state: "Намоиш, дар ҳоли таҳия. Сервер барои намоиш дар шабакаи маҳаллии боэътимод аст ва воридшавӣ бо парол надорад. Пардохти хизматрасониҳо, тамосҳо ва чати дастгирӣ дар дастгоҳ ҳамчун намоиш кор мекунанд.",
        architecture: ["Экранҳо дар SwiftUI", "Мантиқи ҳисоб ва ҳифз дар Swift", "Нигоҳдорӣ дар дастгоҳ", "Сервери Go ва PostgreSQL (ихтиёрӣ)"],
      },
    },
  },
  tezroute: {
    categories: ["mobile"],
    status: "personal",
    content: {
      en: {
        problem: "The owner of a small shop has to check the parcels, deliver them in one trip and make the cash match in the evening, while clients want to know when the order will arrive.",
        contribution: "Designed and built the iPhone app, the route calculation and order tracking.",
        implementation: "The seller works with shipments, orders, the route and cash. The client opens the order with a code and sees its status and the van on the map. The map of Dushanbe works offline, and the next stop is shown on the lock screen. GitHub Actions runs the app and logic tests.",
        decision: "The route is calculated on the phone from the city road graph: first the nearest stop, then the order is improved step by step. Tests compare the result with a full search on small routes.",
        privacy: "This is a personal project. People, phone numbers and orders in the pictures are made up. Arrival time does not take traffic into account.",
        state: "A prototype. So far it has been checked only in the iPhone simulator.",
        next: "Try it on a real iPhone and talk to 3 to 5 sellers.",
        architecture: ["SwiftUI and SwiftData", "Separate Swift package for routes and money", "Offline MapLibre map", "Supabase for tracking"],
      },
      ru: {
        problem: "Владельцу небольшого магазина нужно проверить посылки, развезти их за одну поездку и вечером свести кассу. А клиент хочет знать, когда приедет заказ.",
        contribution: "Спроектировал и разработал приложение для iPhone, расчёт маршрута и отслеживание заказа.",
        implementation: "Продавец ведёт поставки, заказы, маршрут и кассу. Клиент открывает заказ по коду и видит статус и машину на карте. Карта Душанбе работает без интернета, следующая точка видна на экране блокировки. GitHub Actions запускает тесты приложения и логики.",
        decision: "Маршрут считается на телефоне по графу дорог города: сначала выбирается ближайшая точка, затем порядок улучшается шаг за шагом. На небольших маршрутах тесты сравнивают результат с полным перебором.",
        privacy: "Это личный проект. Люди, телефоны и заказы на снимках вымышлены. Время прибытия не учитывает пробки.",
        state: "Прототип. Пока проверен только в симуляторе iPhone.",
        next: "Проверить на настоящем iPhone и поговорить с 3–5 продавцами.",
        architecture: ["SwiftUI и SwiftData", "Отдельный пакет Swift для маршрутов и денег", "Офлайн-карта MapLibre", "Supabase для отслеживания"],
      },
      tj: {
        problem: "Соҳиби мағозаи хурд бояд борҳоро санҷад, онҳоро дар як сафар расонад ва бегоҳ ҳисоби пулро баробар кунад. Муштарӣ бошад, мехоҳад донад, ки фармоиш кай мерасад.",
        contribution: "Барномаи iPhone, ҳисоби масир ва пайгирии фармоишро тарҳрезӣ ва таҳия кардам.",
        implementation: "Фурӯшанда бо борҳо, фармоишҳо, масир ва пул кор мекунад. Муштарӣ фармоишро бо рамз мекушояд ва вазъият ва мошинро дар харита мебинад. Харитаи Душанбе бе интернет кор мекунад, нуқтаи навбатӣ дар экрани қулф намоён аст. GitHub Actions тестҳои барнома ва мантиқро иҷро мекунад.",
        decision: "Масир дар худи телефон аз рӯйи графи роҳҳои шаҳр ҳисоб мешавад: аввал нуқтаи наздиктарин интихоб мешавад, баъд тартиб қадам ба қадам беҳтар мегардад. Дар масирҳои хурд тестҳо натиҷаро бо санҷиши ҳамаи вариантҳо муқоиса мекунанд.",
        privacy: "Ин лоиҳаи шахсӣ аст. Одамон, телефонҳо ва фармоишҳо дар тасвирҳо сохтаанд. Вақти расидан тирбандии роҳро ба ҳисоб намегирад.",
        state: "Намунаи аввалия. Ҳоло танҳо дар симулятори iPhone санҷида шудааст.",
        next: "Дар iPhone-и воқеӣ санҷидан ва бо 3–5 фурӯшанда суҳбат кардан.",
        architecture: ["SwiftUI ва SwiftData", "Бастаи алоҳидаи Swift барои масир ва пул", "Харитаи офлайни MapLibre", "Supabase барои пайгирӣ"],
      },
    },
  },
  bino: {
    categories: ["mobile"],
    status: "personal-dev",
    content: {
      en: {
        problem: "Floor plans and price tables make it hard to imagine a future home. The idea is to show the building, the construction and the flat on one phone.",
        contribution: "Designed and built the iPhone app, its 3D scenes and the calculations.",
        implementation: "There are fifteen types of houses, construction by month from the pit to the yard, a sales board and a walk through the flat with a choice of finishes and time of day. The user picks the role of a developer or a buyer. The app works without the internet.",
        decision: "Calculations are kept apart from the screens in a separate Swift package. Floor plans, prices and construction stages are tested without starting the 3D scene.",
        privacy: "This is a personal project in development, and the name is temporary. Houses, prices and dates are for demonstration, and the calculations are simplified.",
        state: "In development, version 0.1. It runs from the source code in Xcode.",
        architecture: ["SwiftUI screens", "3D scene in RealityKit and Metal", "Separate Swift package for calculations"],
      },
      ru: {
        problem: "По планировкам и таблицам цен трудно представить будущее жильё. Идея в том, чтобы показать дом, стройку и квартиру на одном телефоне.",
        contribution: "Спроектировал и разработал приложение для iPhone, 3D-сцены и расчёты.",
        implementation: "В приложении пятнадцать типов домов, стройка по месяцам от котлована до двора, шахматка продаж и прогулка по квартире с выбором отделки и времени суток. Можно выбрать роль застройщика или покупателя. Интернет не нужен.",
        decision: "Расчёты отделены от экранов и лежат в отдельном пакете Swift. Планировки, цены и этапы стройки проверяются тестами без запуска 3D-сцены.",
        privacy: "Это личный проект в разработке, название временное. Дома, цены и сроки демонстрационные, расчёты упрощены.",
        state: "В разработке, версия 0.1. Запускается из исходного кода в Xcode.",
        architecture: ["Экраны на SwiftUI", "3D-сцена на RealityKit и Metal", "Отдельный пакет Swift для расчётов"],
      },
      tj: {
        problem: "Аз рӯйи нақшаҳо ва ҷадвали нархҳо хонаи ояндаро тасаввур кардан душвор аст. Ғоя ин аст, ки бино, сохтмон ва хона дар як телефон нишон дода шаванд.",
        contribution: "Барномаи iPhone, саҳнаҳои 3D ва ҳисобҳоро тарҳрезӣ ва таҳия кардам.",
        implementation: "Дар барнома понздаҳ навъи бино, сохтмон аз рӯйи моҳҳо аз чоҳи таҳкурсӣ то ҳавлӣ, ҷадвали фурӯш ва гаштугузор дар хона бо интихоби ороиш ва вақти рӯз ҳаст. Корбар нақши сохтмончӣ ё харидорро интихоб мекунад. Интернет лозим нест.",
        decision: "Ҳисобҳо аз экранҳо ҷудо ва дар бастаи алоҳидаи Swift ҷойгиранд. Нақшаҳо, нархҳо ва марҳалаҳои сохтмон бе кушодани саҳнаи 3D бо тестҳо санҷида мешаванд.",
        privacy: "Ин лоиҳаи шахсии дар ҳоли таҳия аст, номаш муваққатӣ аст. Биноҳо, нархҳо ва мӯҳлатҳо намоишӣ буда, ҳисобҳо содда карда шудаанд.",
        state: "Дар ҳоли таҳия, версияи 0.1. Аз коди манбаъ дар Xcode иҷро мешавад.",
        architecture: ["Экранҳо дар SwiftUI", "Саҳнаи 3D дар RealityKit ва Metal", "Бастаи алоҳидаи Swift барои ҳисобҳо"],
      },
    },
  },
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
        problem: "Financial operations must be easy to understand on a small screen, and the data comes from a server.",
        contribution: "I build iOS interfaces with Swift, SwiftUI and UIKit, connect them to REST APIs and work together with backend developers.",
        implementation: "The description is general on purpose. The diagram shows only how an iOS client usually works with a server.",
        privacy: "Details are under NDA. The app, the client and the dates are not named, and no work screens are shown.",
        architecture: ["iOS interface", "Swift client", "Financial services via REST API"],
      },
      ru: {
        problem: "Финансовые операции должны быть понятны на небольшом экране, а данные приходят с сервера.",
        contribution: "Делаю интерфейсы для iOS на Swift, SwiftUI и UIKit, подключаю их к REST API и работаю вместе с серверными разработчиками.",
        implementation: "Описание намеренно общее. Схема показывает только то, как iOS-клиент обычно работает с сервером.",
        privacy: "Детали под NDA. Приложение, заказчик и сроки не называются, рабочих экранов здесь нет.",
        architecture: ["Интерфейс iOS", "Клиент на Swift", "Финансовые сервисы через REST API"],
      },
      tj: {
        problem: "Амалиёти молиявӣ бояд дар экрани хурд фаҳмо бошад ва маълумот аз сервер меояд.",
        contribution: "Бо Swift, SwiftUI ва UIKit барои iOS интерфейсҳо месозам, онҳоро ба REST API мепайвандам ва бо таҳиягарони сервер ҳамкорӣ мекунам.",
        implementation: "Тавсиф қасдан умумӣ аст. Нақша танҳо нишон медиҳад, ки барномаи iOS одатан бо сервер чӣ гуна кор мекунад.",
        privacy: "Тафсилот таҳти NDA аст. Барнома, фармоишгар ва мӯҳлатҳо номбар намешаванд, экранҳои корӣ нишон дода нашудаанд.",
        architecture: ["Интерфейси iOS", "Барномаи Swift", "Хидматҳои молиявӣ тавассути REST API"],
      },
    },
  },
  "my-portfolio": {
    categories: ["web"],
    status: "personal",
    content: {
      en: {
        problem: "Show an iOS developer's work so that it is clear in three languages and can be tried, not only read.",
        contribution: "Designed and built the site, its texts and the interactive phone.",
        implementation: "The site has project cases, a résumé with a print layout, search and a demo bank with made-up data inside an interactive phone. An admin area edits the profile and the projects.",
        decision: "The project catalogue is stored with the code. If the database does not answer, visitors still see the projects and the cases.",
        architecture: ["Next.js pages and components", "Content in TypeScript", "Supabase for the admin area", "Resend for the contact form"],
      },
      ru: {
        problem: "Показать работу iOS-разработчика так, чтобы её было понятно на трёх языках и можно было попробовать, а не только прочитать.",
        contribution: "Спроектировал и разработал сайт, тексты и интерактивный телефон.",
        implementation: "На сайте есть кейсы проектов, резюме с версией для печати, поиск и демо банка с вымышленными данными внутри интерактивного телефона. Профиль и проекты редактируются в админке.",
        decision: "Каталог проектов хранится вместе с кодом. Если база данных не отвечает, посетитель всё равно видит проекты и кейсы.",
        architecture: ["Страницы и компоненты Next.js", "Тексты в TypeScript", "Supabase для админки", "Resend для формы связи"],
      },
      tj: {
        problem: "Кори таҳиягари iOS-ро тавре нишон додан, ки бо се забон фаҳмо бошад ва онро на танҳо хондан, балки санҷидан мумкин бошад.",
        contribution: "Сомона, матнҳо ва телефони интерактивиро тарҳрезӣ ва таҳия кардам.",
        implementation: "Дар сомона шарҳи лоиҳаҳо, резюме барои чоп, ҷустуҷӯ ва намоиши бонк бо маълумоти сохта дар дохили телефони интерактивӣ ҳаст. Маълумоти касбӣ ва лоиҳаҳо дар бахши идоракунӣ таҳрир мешаванд.",
        decision: "Феҳристи лоиҳаҳо дар якҷоягӣ бо код нигоҳ дошта мешавад. Агар пойгоҳи додаҳо ҷавоб надиҳад, боздидкунанда лоиҳаҳоро ба ҳар ҳол мебинад.",
        architecture: ["Саҳифаҳо ва ҷузъҳои Next.js", "Матнҳо дар TypeScript", "Supabase барои бахши идоракунӣ", "Resend барои шакли тамос"],
      },
    },
  },
};

export function findProjectCase(slug: string) {
  return Object.hasOwn(projectCases, slug) ? projectCases[slug] : undefined;
}
