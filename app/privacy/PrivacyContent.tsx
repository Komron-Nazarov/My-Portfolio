import LegalDocument from "../components/LegalDocument";

const copy = {
  en: {
    title: "Privacy Policy",
    intro: "Komron Nazarov operates this personal portfolio. This policy explains how the site handles information when you visit or get in touch.",
    sections: [
      ["Messages", "The form collects your name, email address and message to let me respond and follow up on your request. Send only information needed for your inquiry. Keep passwords, payment details and confidential documents out of the form."],
      ["Legal basis", "I process form data because you choose to send it and ask for a reply. You can withdraw that consent at any time by email, and I will delete the correspondence unless the law requires me to keep it. The site applies the Law of the Republic of Tajikistan on personal data protection and, for visitors where it applies, the GDPR."],
      ["Hosting and delivery", "Vercel hosts the site and may process request information such as IP addresses for delivery, diagnostics and abuse prevention. Resend delivers form messages to my Gmail inbox. Supabase stores portfolio content and supports administrator sign-in and account recovery. These providers may process information outside Tajikistan."],
      ["Browser storage", "The site saves your language choice in local storage. The administrator area uses cookies for sign-in, session management and password recovery."],
      ["Retention and requests", "I keep correspondence as needed to handle the inquiry, follow up and meet applicable legal obligations. Providers may keep technical logs according to their own settings and policies. For access, correction or deletion requests, use the email below. I may need to verify your identity before acting on a request."],
      ["External services", "When you follow a link to Telegram, LinkedIn, GitHub, Instagram or a project demo, the destination applies its own privacy policy."],
    ],
  },
  ru: {
    title: "Политика конфиденциальности",
    intro: "Это личное портфолио Комрона Назарова. Здесь описано, как сайт обрабатывает информацию при посещении и отправке сообщения.",
    sections: [
      ["Сообщения", "Форма собирает имя, адрес электронной почты и текст сообщения, чтобы я мог ответить и продолжить переписку по вашему запросу. Указывайте только нужную для обращения информацию. Пароли, платёжные данные и конфиденциальные документы через форму отправлять нельзя."],
      ["Правовое основание", "Я обрабатываю данные формы, потому что вы сами отправляете их и просите ответить. Согласие можно отозвать в любой момент по email, и я удалю переписку, если закон не требует её хранить. Сайт руководствуется Законом Республики Таджикистан о защите персональных данных, а для посетителей, на которых он распространяется, — GDPR."],
      ["Хостинг и доставка", "Vercel размещает сайт и может обрабатывать данные запросов, включая IP-адреса, для работы сайта, диагностики и защиты от злоупотреблений. Resend доставляет сообщения из формы в мой Gmail. Supabase хранит содержимое портфолио и обеспечивает вход и восстановление доступа администратора. Эти сервисы могут обрабатывать данные за пределами Таджикистана."],
      ["Хранение в браузере", "Сайт запоминает выбранный язык в локальном хранилище. В админке cookies используются для входа, поддержания сессии и восстановления доступа."],
      ["Сроки хранения и запросы", "Я храню переписку, пока она нужна для обработки обращения, дальнейшей связи и исполнения применимых требований закона. Сроки хранения технических журналов зависят от настроек и правил сервисов. Запросить доступ, исправление или удаление данных можно по адресу ниже. Для обработки запроса может потребоваться подтвердить личность."],
      ["Сторонние сайты", "При переходе в Telegram, LinkedIn, GitHub, Instagram или на страницу демонстрационного проекта действуют правила конфиденциальности соответствующего сервиса."],
    ],
  },
  tj: {
    title: "Сиёсати махфият",
    intro: "Ин портфолиои шахсии Комрон Назаров аст. Сиёсат шарҳ медиҳад, ки маълумот ҳангоми боздид аз сомона ё фиристодани паём чӣ гуна коркард мешавад.",
    sections: [
      ["Паёмҳо", "Шакли тамос ном, нишонии почтаи электронӣ ва матни паёмро мегирад, то ба дархости шумо ҷавоб диҳам ва мукотибаро идома диҳам. Танҳо маълумоти заруриро нависед. Тавассути ин шакл рамз, маълумоти пардохтӣ ё ҳуҷҷатҳои махфиро нафиристед."],
      ["Асоси ҳуқуқӣ", "Маълумоти формаро коркард мекунам, зеро шумо худатон онро мефиристед ва ҷавоб мехоҳед. Розигиро ҳар вақт тавассути почта бозхонд кардан мумкин аст ва ман мукотибаро нест мекунам, агар қонун нигоҳдории онро талаб накунад. Сомона ба Қонуни Ҷумҳурии Тоҷикистон дар бораи ҳифзи маълумоти шахсӣ ва барои боздидкунандагоне, ки ба онҳо татбиқ мешавад, ба GDPR такя мекунад."],
      ["Хостинг ва расонидани паём", "Сомона дар Vercel ҷойгир аст. Ин хидмат метавонад маълумоти дархост, аз ҷумла нишонии IP-ро барои кори сомона, ташхиси мушкилот ва пешгирии сӯиистифода коркард кунад. Resend паёмҳоро ба Gmail-и ман мерасонад. Supabase муҳтавои портфолиоро нигоҳ медорад ва воридшавию барқарорсозии дастрасии мудирро таъмин мекунад. Ин хидматҳо метавонанд маълумотро берун аз Тоҷикистон коркард кунанд."],
      ["Нигоҳдорӣ дар браузер", "Сомона забони интихобшударо дар хотираи маҳаллии браузер нигоҳ медорад. Дар бахши идоракунӣ файлҳои cookie барои воридшавӣ, нигоҳ доштани ҷаласа ва барқарорсозии дастрасӣ истифода мешаванд."],
      ["Муҳлати нигоҳдорӣ ва дархостҳо", "Мукотиба то замоне нигоҳ дошта мешавад, ки барои баррасии дархост, тамоси минбаъда ва иҷрои талаботи қонун зарур аст. Муҳлати нигоҳдории сабтҳои техникӣ ба танзимот ва қоидаҳои хидматҳо вобаста аст. Барои дастрасӣ, ислоҳ ё ҳазфи маълумот ба нишонии поён нависед. Барои баррасии дархост мумкин аст тасдиқи шахсият лозим шавад."],
      ["Хидматҳои беруна", "Ҳангоми гузаштан ба Telegram, LinkedIn, GitHub, Instagram ё намоиши лоиҳа сиёсати махфияти ҳамон хидмат амал мекунад."],
    ],
  },
} as const;

export default function PrivacyContent() {
  return <LegalDocument copy={copy} link={{ href: "/terms", labels: { en: "Terms of Use", ru: "Условия использования", tj: "Шартҳои истифода" } }} />;
}
