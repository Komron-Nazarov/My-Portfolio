import type { Project } from "../types/project";

// Public facts below are sourced from each repository's README.
// Shown on the home page, in the phone and in search, in this order.
export const leadProjects = ["knfinance", "tezroute", "bino"];

// Repositories that are not public, by name. They stay out of the catalogue, and their old addresses,
// which use the same names, lead to it. Remove a name when its repository opens.
export const closedRepositories = [
  "discipline-os", "discipline-dashboard", "finance-app-landing-page", "landing-page",
  "mobile-library-peshraft", "notes-app", "sport-market", "batmobile-hologram",
];

// The catalogue in display order. Repository addresses live in repositories.ts.
export const projects: Project[] = [
  {
    slug: "knfinance",
    title: "KNFinance",
    kind: "iOS / FinTech demo",
    description: "A demo mobile bank for iPhone: cards, transfers, payments and spending analytics. All data is made up. This is my own example: it shows what I can do in fintech.",
    ruDescription: "Демо мобильного банка для iPhone: карты, переводы, платежи и аналитика расходов. Все данные вымышлены. Это мой собственный пример: показывает, что я умею делать в финтехе.",
    tjDescription: "Намоиши бонки мобилӣ барои iPhone: кортҳо, интиқолҳо, пардохтҳо ва таҳлили хароҷот. Ҳамаи маълумот сохта аст. Ин намунаи худи ман аст: нишон медиҳад, ки дар финтех чӣ карда метавонам.",
    year: "2026",
    image: "/projects/knfinance.webp",
    screen: "/projects/knfinance-full.webp",
    stack: ["Swift", "SwiftUI", "Swift Charts", "Go", "PostgreSQL"],
    featured: true,
  },
  {
    slug: "tezroute",
    title: "TezRoute",
    kind: "iOS / Delivery",
    description: "An app for the owner of a small online shop in Dushanbe: shipments, orders, a delivery route on an offline map and the cash count.",
    ruDescription: "Приложение для владельца небольшого интернет-магазина в Душанбе: поставки, заказы, маршрут доставки на офлайн-карте и касса.",
    tjDescription: "Барнома барои соҳиби мағозаи хурди онлайн дар Душанбе: борҳо, фармоишҳо, масири таҳвил дар харитаи офлайн ва ҳисоби пул.",
    year: "2026",
    image: "/projects/tezroute.webp",
    screen: "/projects/tezroute-full.webp",
    imageCredit: { text: "© OpenStreetMap, Overture Maps", href: "https://www.openstreetmap.org/copyright" },
    stack: ["Swift", "SwiftUI", "SwiftData", "MapLibre", "Supabase"],
    featured: true,
  },
  {
    slug: "bino",
    title: "Bino",
    kind: "iOS / 3D",
    description: "A 3D app about building and buying homes: houses, construction by month and a walk inside the flat. Demo data.",
    ruDescription: "3D-приложение о стройке и покупке жилья: дома, ход строительства по месяцам и прогулка по квартире. Данные демонстрационные.",
    tjDescription: "Барномаи 3D дар бораи сохтмон ва хариди манзил: биноҳо, рафти сохтмон аз рӯйи моҳҳо ва гаштугузор дар хона. Маълумот намоишӣ аст.",
    year: "2026–2027",
    image: "/projects/bino.webp",
    screen: "/projects/bino-full.webp",
    stack: ["Swift", "SwiftUI", "RealityKit", "Metal"],
    featured: true,
  },
  {
    slug: "ios-fintech",
    title: "iOS FinTech",
    kind: "Mobile / FinTech",
    description: "Commercial iOS development in FinTech. Details are under NDA.",
    ruDescription: "Коммерческая iOS-разработка в финтехе. Детали под NDA.",
    tjDescription: "Таҳияи тиҷоратии iOS дар финтех. Тафсилот таҳти NDA аст.",
    image: "",
    stack: ["Swift", "SwiftUI", "UIKit", "REST API"],
    featured: false,
  },
  {
    slug: "processcanvas",
    title: "ProcessCanvas",
    kind: "B2B SaaS / Workflow",
    description: "A business process editor: draw the steps, check them, then run the process with owners and deadlines.",
    ruDescription: "Редактор бизнес-процессов: нарисовать шаги, проверить и запустить с ответственными и сроками.",
    tjDescription: "Муҳаррири равандҳои корӣ: қадамҳоро кашидан, санҷидан ва бо масъулону мӯҳлатҳо ба кор андохтан.",
    year: "2026",
    image: "/projects/processcanvas.webp",
    stack: ["Next.js", "React Flow", "Zustand", "Go", "PostgreSQL"],
    demo: "https://processcanvas.vercel.app/",
    featured: false,
  },
  {
    slug: "tg-cargo-bot",
    title: "Cargo Bot",
    kind: "Logistics / Telegram",
    description: "A Telegram bot for China to Tajikistan cargo: client IDs, warehouse intake, consolidation, shipments and handover.",
    ruDescription: "Telegram-бот для карго из Китая в Таджикистан: Client ID, приёмка на складе, консолидация, отправка и выдача.",
    tjDescription: "Боти Telegram барои боркашонӣ аз Чин ба Тоҷикистон: Client ID, қабул дар анбор, муттаҳидсозӣ, фиристодан ва супоридани бор.",
    year: "2026",
    image: "/projects/cargo-bot.webp",
    stack: ["Python", "aiogram", "PostgreSQL", "Docker"],
    featured: false,
  },
  {
    slug: "my-portfolio",
    title: "KN Portfolio",
    kind: "Web / Portfolio",
    description: "This site: projects, experience and a printable CV in three languages, with an interactive phone.",
    ruDescription: "Этот сайт: проекты, опыт и CV для печати на трёх языках, а ещё интерактивный телефон.",
    tjDescription: "Ҳамин сомона: лоиҳаҳо, таҷриба ва CV барои чоп бо се забон ва телефони интерактивӣ.",
    year: "2026–2027",
    image: "/projects/kn-portfolio-hero.webp",
    stack: ["Next.js", "React", "TypeScript"],
    featured: false,
  },
];
