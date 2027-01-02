import LegalDocument, { type LegalCopy } from "../components/LegalDocument";
import type { Lang } from "@/src/hooks/useLang";

const copy: Record<Lang, LegalCopy> = {
  ru: {
    title: "Условия использования",
    intro: "Это личное портфолио Комрона Назарова. Открывая сайт, вы пользуетесь им на этих условиях.",
    sections: [
      { id: "site", title: "Что это за сайт", body: ["Здесь мои проекты, опыт, CV и контакты. Сайт ничего не продаёт, и регистрации на нём нет."] },
      { id: "demo", title: "Демо-телефон и приложения", body: ["Телефон на главной и приложения в проектах показывают вымышленные данные: счета, переводы, людей, заказы, дома и цены. Это не банк и не банковская услуга, настоящих денег там нет. Описания проектов не являются финансовым советом."] },
      { id: "rights", title: "Права на материалы", body: ["Тексты, оформление, фотография и знак KN принадлежат мне. Ссылаться на сайт и цитировать его можно с указанием источника. Чтобы использовать материалы иначе, напишите мне."] },
      { id: "code", title: "Код проектов", body: ["Для кода действует лицензия, указанная в самом репозитории. У TezRoute это MIT. Если лицензии в репозитории нет, код можно смотреть, но права на его использование остаются у меня."] },
      { id: "links", title: "Чужие сайты", body: ["На сайте есть ссылки на GitHub, Telegram, LinkedIn, Instagram и другие сайты. У них свои правила, и за их содержание я не отвечаю."] },
      { id: "use", title: "Чего нельзя делать", body: ["Нельзя атаковать сайт, искать обход защиты, массово собирать с него данные, рассылать через форму спам и писать от чужого имени. Если вы нашли ошибку или уязвимость, сообщите через [форму](/contact#write)."] },
      { id: "warranty", title: "Сайт работает «как есть»", body: ["Я стараюсь, чтобы всё было верно и работало, но не обещаю, что сайт всегда доступен и без ошибок. Он может меняться без предупреждения. Права, которые закон даёт вам обязательно, эти условия не ограничивают."] },
      { id: "independence", title: "Независимость и источники", body: ["Это независимый личный сайт. Он не связан с Apple, NASA и другими упомянутыми компаниями и организациями и не одобрен ими. Их названия и знаки принадлежат им.", "Карты на снимках TezRoute: © участники [OpenStreetMap](https://www.openstreetmap.org/copyright) и Overture Maps Foundation, лицензия ODbL."] },
      { id: "law", title: "Какое право действует", body: ["К этим условиям применяется право Республики Таджикистан."] },
    ],
  },
  en: {
    title: "Terms of use",
    intro: "This is the personal portfolio of Komron Nazarov. By opening the site you use it on these terms.",
    sections: [
      { id: "site", title: "What this site is", body: ["It shows my projects, experience, CV and contacts. The site sells nothing and has no registration."] },
      { id: "demo", title: "Demo phone and apps", body: ["The phone on the home page and the apps in the projects show made-up data: accounts, transfers, people, orders, houses and prices. This is not a bank or a banking service, and there is no real money there. Project descriptions are not financial advice."] },
      { id: "rights", title: "Rights to the materials", body: ["The texts, the design, the photo and the KN mark belong to me. You may link to the site and quote it if you name the source. To use the materials in another way, write to me."] },
      { id: "code", title: "Code of the projects", body: ["The code is covered by the licence named in its own repository. For TezRoute it is MIT. If a repository has no licence, you may look at the code, but the rights to use it stay with me."] },
      { id: "links", title: "Other sites", body: ["The site links to GitHub, Telegram, LinkedIn, Instagram and other sites. They have their own rules, and I am not responsible for their content."] },
      { id: "use", title: "What is not allowed", body: ["You may not attack the site, look for ways around its protection, collect data from it in bulk, send spam through the form or write in someone else’s name. If you have found an error or a vulnerability, report it through the [form](/contact#write)."] },
      { id: "warranty", title: "The site is provided “as is”", body: ["I try to keep everything correct and working, but I do not promise that the site is always available and free of errors. It may change without notice. These terms do not limit the rights that the law guarantees you."] },
      { id: "independence", title: "Independence and sources", body: ["This is an independent personal site. It is not connected with or approved by Apple, NASA or other companies and organisations mentioned here. Their names and marks belong to them.", "Maps in the TezRoute pictures: © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors and Overture Maps Foundation, ODbL licence."] },
      { id: "law", title: "Applicable law", body: ["These terms are governed by the law of the Republic of Tajikistan."] },
    ],
  },
  tj: {
    title: "Шартҳои истифода",
    intro: "Ин портфолиои шахсии Комрон Назаров аст. Вақте ки сомонаро мекушоед, онро бо ҳамин шартҳо истифода мебаред.",
    sections: [
      { id: "site", title: "Ин чӣ гуна сомона аст", body: ["Дар ин ҷо лоиҳаҳо, таҷриба, CV ва тамосҳои ман ҳастанд. Сомона чизе намефурӯшад ва бақайдгирӣ надорад."] },
      { id: "demo", title: "Телефони намоишӣ ва барномаҳо", body: ["Телефон дар саҳифаи асосӣ ва барномаҳо дар лоиҳаҳо маълумоти сохтаро нишон медиҳанд: ҳисобҳо, интиқолҳо, одамон, фармоишҳо, биноҳо ва нархҳо. Ин бонк ё хидмати бонкӣ нест, дар он ҷо пули воқеӣ нест. Тавсифи лоиҳаҳо маслиҳати молиявӣ нест."] },
      { id: "rights", title: "Ҳуқуқ ба мавод", body: ["Матнҳо, тарҳ, акс ва нишони KN ба ман тааллуқ доранд. Ба сомона истинод кардан ва аз он иқтибос овардан бо зикри манбаъ мумкин аст. Барои истифодаи дигар ба ман нависед."] },
      { id: "code", title: "Коди лоиҳаҳо", body: ["Барои код иҷозатномае амал мекунад, ки дар худи репозиторий нишон дода шудааст. Барои TezRoute ин MIT аст. Агар дар репозиторий иҷозатнома набошад, кодро дидан мумкин аст, вале ҳуқуқи истифодаи он дар ман мемонад."] },
      { id: "links", title: "Сомонаҳои дигар", body: ["Дар сомона пайвандҳо ба GitHub, Telegram, LinkedIn, Instagram ва сомонаҳои дигар ҳастанд. Онҳо қоидаҳои худро доранд ва ман барои мундариҷаи онҳо масъул нестам."] },
      { id: "use", title: "Чӣ мумкин нест", body: ["Ба сомона ҳамла кардан, роҳи гузаштан аз ҳимояи онро ҷустан, аз он ба таври оммавӣ маълумот ҷамъ кардан, тавассути шакл спам фиристодан ва аз номи шахси дигар навиштан мумкин нест. Агар хато ё камбуди амниятӣ ёфтед, тавассути [шакл](/contact#write) хабар диҳед."] },
      { id: "warranty", title: "Сомона «ҳамин тавре ки ҳаст» кор мекунад", body: ["Ман кӯшиш мекунам, ки ҳама чиз дуруст бошад ва кор кунад, вале ваъда намедиҳам, ки сомона ҳамеша дастрас ва бе хато аст. Он метавонад бе огоҳӣ тағйир ёбад. Ҳуқуқҳоеро, ки қонун ба шумо ҳатман медиҳад, ин шартҳо маҳдуд намекунанд."] },
      { id: "independence", title: "Мустақилият ва манбаъҳо", body: ["Ин сомонаи мустақили шахсӣ аст. Он бо Apple, NASA ва дигар ширкату ташкилотҳои зикршуда алоқаманд нест ва аз ҷониби онҳо тасдиқ нашудааст. Номҳо ва нишонҳои онҳо ба худи онҳо тааллуқ доранд.", "Харитаҳо дар тасвирҳои TezRoute: © иштирокчиёни [OpenStreetMap](https://www.openstreetmap.org/copyright) ва Overture Maps Foundation, иҷозатномаи ODbL."] },
      { id: "law", title: "Кадом ҳуқуқ амал мекунад", body: ["Ба ин шартҳо ҳуқуқи Ҷумҳурии Тоҷикистон татбиқ мешавад."] },
    ],
  },
};

export default function TermsContent() {
  return <LegalDocument copy={copy} link={{ href: "/privacy", labels: { en: "Privacy", ru: "Конфиденциальность", tj: "Махфият" } }} />;
}
