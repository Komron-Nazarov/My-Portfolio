import LegalDocument, { type LegalCopy } from "../components/LegalDocument";
import type { Lang } from "@/src/hooks/useLang";

const copy: Record<Lang, LegalCopy> = {
  ru: {
    title: "Конфиденциальность",
    intro: "Это личный сайт. Здесь написано, какие данные он получает, зачем они нужны и кто ещё их видит.",
    sections: [
      { id: "who", title: "Кто отвечает за данные", body: ["Комрон Назаров, частное лицо, Душанбе, Таджикистан. По вопросам о данных пишите через [форму на сайте](/contact#write) (кнопка «Написать») или в [Telegram](https://t.me/KomronNazarov)."] },
      { id: "data", title: "Какие данные", body: [
        "Из формы: имя, адрес почты и текст сообщения. Больше форма ничего не спрашивает.",
        "Кроме этого:",
        [
          "Когда вы открываете сайт, хостинг видит технические данные запроса, например IP-адрес, время и адрес страницы.",
          "Чтобы форму не завалили спамом, сервер около часа помнит в оперативной памяти, сколько сообщений пришло с одного IP-адреса. В файл или базу это не записывается.",
          "Выбранный язык хранится в вашем браузере (localStorage). При переходе из поиска в телефон на главной браузер на время вкладки запоминает, какое приложение открыть (sessionStorage).",
        ],
        "Cookie для посетителей, аналитики, рекламы и встроенных чужих блоков на сайте нет. Шрифты загружаются с самого сайта.",
      ] },
      { id: "purpose", title: "Зачем", body: ["Имя, почта и сообщение нужны только для того, чтобы ответить вам. Технические данные нужны, чтобы сайт открывался и форма была защищена от спама."] },
      { id: "basis", title: "На каком основании", body: ["Ваше согласие: вы ставите отметку в форме перед отправкой. Это согласие по закону Республики Таджикистан «О защите персональных данных» от 3 августа 2018 года № 1537 (статья 11), а для посетителей из Европейского союза по статье 6(1)(a) GDPR. Согласие можно отозвать в любой момент: напишите через форму или в Telegram."] },
      { id: "recipients", title: "Кто ещё получает данные", body: [
        [
          "Vercel размещает сайт и видит технические данные запросов.",
          "Resend доставляет сообщение из формы.",
          "Gmail (Google): в этот почтовый ящик приходит сообщение.",
        ],
        "Эти сервисы могут хранить данные за пределами Таджикистана. Я не продаю данные и не передаю их для рекламы.",
      ] },
      { id: "retention", title: "Сколько хранится", body: ["Переписка лежит в почтовом ящике, пока она нужна для ответа и дальнейшего общения. Вы можете попросить удалить её раньше. Сроки хранения технических журналов определяют сами сервисы."] },
      { id: "rights", title: "Ваши права", body: ["Вы можете узнать, какие ваши данные у меня есть, исправить их, попросить удалить и отозвать согласие. Напишите через форму или в Telegram. Чтобы не отдать данные чужому человеку, я могу попросить подтвердить, что пишете именно вы. Посетители из Европейского союза могут также обратиться в надзорный орган своей страны."] },
      { id: "protection", title: "Как данные защищены", body: ["Сайт работает по HTTPS, форма проверяется на сервере, число сообщений ограничено. Полной защиты в интернете не бывает, поэтому не отправляйте через форму пароли, данные карт и документы."] },
      { id: "children", title: "Дети", body: ["Сайт не рассчитан на детей. Если ребёнок отправил мне свои данные, напишите, и я их удалю."] },
      { id: "changes", title: "Изменения", body: ["Если сайт начнёт обрабатывать данные иначе, я изменю этот текст и дату вверху страницы."] },
    ],
  },
  en: {
    title: "Privacy",
    intro: "This is a personal site. Here is what data it receives, why it is needed and who else sees it.",
    sections: [
      { id: "who", title: "Who is responsible", body: ["Komron Nazarov, a private person, Dushanbe, Tajikistan. For questions about data, use the [form on this site](/contact#write) (the “Write” button) or [Telegram](https://t.me/KomronNazarov)."] },
      { id: "data", title: "What data", body: [
        "From the form: your name, email address and message. The form asks for nothing else.",
        "Besides that:",
        [
          "When you open the site, the hosting sees technical data of the request, such as the IP address, the time and the page address.",
          "To keep spam out of the form, the server remembers in its working memory for about an hour how many messages came from one IP address. This is not written to a file or a database.",
          "Your language choice is stored in your browser (localStorage). When you go from the search to the phone on the home page, the browser remembers for that tab which app to open (sessionStorage).",
        ],
        "There are no cookies for visitors, no analytics, no ads and no embedded third-party blocks. Fonts are loaded from the site itself.",
      ] },
      { id: "purpose", title: "What for", body: ["Your name, email and message are needed only to answer you. Technical data is needed for the site to open and for the form to be protected from spam."] },
      { id: "basis", title: "On what basis", body: ["Your consent: you tick the box in the form before sending. This is consent under the Law of the Republic of Tajikistan “On Personal Data Protection” No. 1537 of August 3, 2018 (Article 11), and for visitors from the European Union under Article 6(1)(a) GDPR. You can withdraw it at any time through the form or Telegram."] },
      { id: "recipients", title: "Who else receives data", body: [
        [
          "Vercel hosts the site and sees technical data of requests.",
          "Resend delivers the message from the form.",
          "Gmail (Google) is the mailbox where the message arrives.",
        ],
        "These services may store data outside Tajikistan. I do not sell data or pass it on for advertising.",
      ] },
      { id: "retention", title: "How long it is kept", body: ["The correspondence stays in the mailbox as long as it is needed for the answer and further contact. You can ask me to delete it earlier. The services themselves decide how long they keep technical logs."] },
      { id: "rights", title: "Your rights", body: ["You can find out what data of yours I have, correct it, ask me to delete it and withdraw your consent. Write through the form or Telegram. I may ask you to confirm that it is you, so that data does not go to someone else. Visitors from the European Union can also contact the supervisory authority of their country."] },
      { id: "protection", title: "How data is protected", body: ["The site works over HTTPS, the form is checked on the server and the number of messages is limited. Nothing on the internet is fully protected, so please do not send passwords, card details or documents through the form."] },
      { id: "children", title: "Children", body: ["The site is not meant for children. If a child has sent me their data, write to me and I will delete it."] },
      { id: "changes", title: "Changes", body: ["If the site starts to handle data differently, I will change this text and the date at the top of the page."] },
    ],
  },
  tj: {
    title: "Махфият",
    intro: "Ин сомонаи шахсӣ аст. Дар ин ҷо навишта шудааст, ки он кадом маълумотро мегирад, он барои чӣ лозим аст ва боз кӣ онро мебинад.",
    sections: [
      { id: "who", title: "Кӣ барои маълумот масъул аст", body: ["Комрон Назаров, шахси воқеӣ, Душанбе, Тоҷикистон. Бо саволҳо дар бораи маълумот тавассути [шакли сомона](/contact#write) (тугмаи «Навиштан») ё дар [Telegram](https://t.me/KomronNazarov) нависед."] },
      { id: "data", title: "Кадом маълумот", body: [
        "Аз шакл: ном, нишонии почта ва матни паём. Шакл дигар чизе намепурсад.",
        "Ғайр аз ин:",
        [
          "Вақте ки сомонаро мекушоед, хостинг маълумоти техникии дархостро мебинад, масалан нишонии IP, вақт ва нишонии саҳифаро.",
          "Барои муҳофизати шакл аз спам сервер тақрибан як соат дар хотираи фаврӣ нигоҳ медорад, ки аз як нишонии IP чанд паём омадааст. Ин ба файл ё пойгоҳи додаҳо навишта намешавад.",
          "Забони интихобшуда дар браузери шумо нигоҳ дошта мешавад (localStorage). Ҳангоми гузаштан аз ҷустуҷӯ ба телефони саҳифаи асосӣ браузер барои ҳамон варақа дар хотир мегирад, ки кадом барномаро кушояд (sessionStorage).",
        ],
        "Дар сомона cookie барои боздидкунандагон, таҳлили омор, реклама ва блокҳои бегона нест. Ҳарфҳо (шрифтҳо) аз худи сомона бор мешаванд.",
      ] },
      { id: "purpose", title: "Барои чӣ", body: ["Ном, почта ва паём танҳо барои он лозиманд, ки ба шумо ҷавоб диҳам. Маълумоти техникӣ барои кушода шудани сомона ва муҳофизати шакл аз спам лозим аст."] },
      { id: "basis", title: "Дар кадом асос", body: ["Розигии шумо: пеш аз фиристодан дар шакл аломат мегузоред. Ин розигӣ мувофиқи Қонуни Ҷумҳурии Тоҷикистон «Дар бораи ҳифзи маълумоти шахсӣ» аз 3 августи соли 2018, № 1537 (моддаи 11) аст ва барои боздидкунандагон аз Иттиҳоди Аврупо мувофиқи моддаи 6(1)(a) GDPR. Розигиро дар ҳар вақт бозпас гирифтан мумкин аст: тавассути шакл ё дар Telegram нависед."] },
      { id: "recipients", title: "Боз кӣ маълумотро мегирад", body: [
        [
          "Vercel сомонаро ҷойгир мекунад ва маълумоти техникии дархостҳоро мебинад.",
          "Resend паёмро аз шакл мерасонад.",
          "Gmail (Google): паём ба ҳамин қуттии почта меояд.",
        ],
        "Ин хидматҳо метавонанд маълумотро берун аз Тоҷикистон нигоҳ доранд. Ман маълумотро намефурӯшам ва барои реклама намедиҳам.",
      ] },
      { id: "retention", title: "Чӣ қадар нигоҳ дошта мешавад", body: ["Мукотиба дар қуттии почта то вақте мемонад, ки барои ҷавоб ва муоширати минбаъда лозим аст. Шумо метавонед хоҳиш кунед, ки онро барвақттар нест кунам. Муҳлати нигоҳдории сабтҳои техникиро худи хидматҳо муайян мекунанд."] },
      { id: "rights", title: "Ҳуқуқҳои шумо", body: ["Шумо метавонед донед, ки ман кадом маълумоти шуморо дорам, онро ислоҳ кунед, нест карданашро хоҳед ва розигиро бозпас гиред. Тавассути шакл ё дар Telegram нависед. Барои он ки маълумот ба шахси бегона нарасад, метавонам тасдиқ пурсам, ки маҳз шумо менависед. Боздидкунандагон аз Иттиҳоди Аврупо метавонанд ба мақоми назоратии кишвари худ низ муроҷиат кунанд."] },
      { id: "protection", title: "Маълумот чӣ гуна ҳифз мешавад", body: ["Сомона бо HTTPS кор мекунад, шакл дар сервер санҷида мешавад, шумораи паёмҳо маҳдуд аст. Дар интернет ҳифзи пурра вуҷуд надорад, аз ин рӯ тавассути шакл рамзҳо, маълумоти корт ва ҳуҷҷатҳоро нафиристед."] },
      { id: "children", title: "Кӯдакон", body: ["Сомона барои кӯдакон пешбинӣ нашудааст. Агар кӯдак маълумоти худро ба ман фиристода бошад, нависед ва ман онро нест мекунам."] },
      { id: "changes", title: "Тағйирот", body: ["Агар сомона маълумотро ба тарзи дигар коркард кунад, ман ин матн ва санаи болои саҳифаро иваз мекунам."] },
    ],
  },
};

export default function PrivacyContent() {
  return <LegalDocument copy={copy} link={{ href: "/terms", labels: { en: "Terms of use", ru: "Условия использования", tj: "Шартҳои истифода" } }} />;
}
