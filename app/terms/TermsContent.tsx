import LegalDocument from "../components/LegalDocument";

const copy = {
  en: {
    title: "Terms of Use",
    intro: "KN Portfolio is Komron Nazarov’s personal portfolio. It describes my experience and shows public examples of my work.",
    sections: [
      ["Portfolio and simulations", "The FinTech lab uses sample data and makes no real payments or transfers. Project descriptions are for information only and do not constitute financial advice or an offer of banking services."],
      ["Rights and licenses", "The license in each linked repository governs use of its code. Third-party names, logos and materials belong to their respective owners. For reuse of original portfolio text, photographs or artwork beyond what the law permits, ask for permission."],
      ["Independence and credits", "This is an independent personal site. It is not affiliated with, sponsored or approved by Apple, NASA or any other company or organization mentioned here. Their names and marks belong to their owners. Map data in the TezRoute images: © OpenStreetMap contributors and Overture Maps Foundation, ODbL."],
      ["Acceptable use", "Use the site and contact form lawfully. Avoid spam, impersonation, unauthorized access to restricted areas and interference with the site or its services."],
      ["External services and availability", "Third-party links are provided for reference and are subject to the destination’s terms. Portfolio content and demos may change or be temporarily unavailable. Mandatory rights under applicable law still apply."],
      ["Reporting a problem", "If you spot an error, material that may infringe your rights, or a security issue, email me privately using the link below. Send only the information necessary to explain the issue."],
    ],
  },
  ru: {
    title: "Условия использования",
    intro: "KN Portfolio — личное портфолио Комрона Назарова с описанием опыта и публичными примерами работ.",
    sections: [
      ["Портфолио и симуляции", "Финтех-лаборатория использует демонстрационные данные. Реальные платежи и переводы в ней не выполняются. Описания проектов носят информационный характер и не являются финансовой рекомендацией или предложением банковских услуг."],
      ["Права и лицензии", "Использование кода регулируется лицензией соответствующего репозитория. Названия, логотипы и материалы третьих лиц принадлежат их правообладателям. Для использования авторских текстов, фотографий или оформления портфолио за пределами разрешённого законом нужно согласие."],
      ["Независимость и источники", "Это независимый личный сайт. Он не связан с Apple, NASA и другими упомянутыми компаниями и организациями, не спонсируется и не одобрен ими. Их названия и знаки принадлежат правообладателям. Картографические данные на изображениях TezRoute: © участники OpenStreetMap и Overture Maps Foundation, ODbL."],
      ["Правила использования", "Пользуйтесь сайтом и формой связи законно. Запрещены спам, выдача себя за другое лицо, доступ к закрытым разделам без разрешения и вмешательство в работу сайта или его сервисов."],
      ["Внешние ресурсы и доступность", "На сторонних ресурсах действуют их собственные условия. Материалы портфолио и демонстрации могут обновляться или быть временно недоступными. Обязательные права, предусмотренные применимым законодательством, сохраняются."],
      ["Как сообщить о проблеме", "Если вы заметили ошибку, возможное нарушение ваших прав или проблему с безопасностью, напишите мне лично по ссылке ниже. Укажите только сведения, необходимые для описания проблемы."],
    ],
  },
  tj: {
    title: "Шартҳои истифода",
    intro: "KN Portfolio портфолиои шахсии Комрон Назаров аст, ки таҷриба ва намунаҳои дастраси корро нишон медиҳад.",
    sections: [
      ["Портфолио ва симулятсияҳо", "Озмоишгоҳи финтех маълумоти намунавиро истифода мебарад ва пардохт ё интиқоли воқеиро анҷом намедиҳад. Тавсифи лоиҳаҳо хусусияти иттилоотӣ дорад ва машварати молиявӣ ё пешниҳоди хидмати бонкӣ нест."],
      ["Ҳуқуқҳо ва иҷозатномаҳо", "Истифодаи рамзи барномавӣ аз рӯи иҷозатномаи анбори дахлдор танзим мешавад. Номҳо, нишонҳо ва маводи шахсони сеюм ба соҳибони ҳуқуқ тааллуқ доранд. Барои истифодаи матнҳо, аксҳо ё тарҳи аслии портфолио берун аз ҳудуди иҷозатдодаи қонун розигӣ лозим аст."],
      ["Мустақилият ва манбаъҳо", "Ин сомонаи мустақили шахсӣ аст. Он бо Apple, NASA ва дигар ширкату ташкилотҳои зикршуда алоқаманд нест ва аз ҷониби онҳо сарпарастӣ ё тасдиқ нашудааст. Номҳо ва нишонҳои онҳо ба соҳибонашон тааллуқ доранд. Маълумоти харита дар тасвирҳои TezRoute: © иштирокчиёни OpenStreetMap ва Overture Maps Foundation, ODbL."],
      ["Қоидаҳои истифода", "Сомона ва шакли тамосро мувофиқи қонун истифода баред. Спам, худро шахси дигар муаррифӣ кардан, дастрасии беиҷозат ба бахшҳои пӯшида ва халал расондан ба кори сомона ё хидматҳои он манъ аст."],
      ["Манбаъҳои беруна ва дастрасӣ", "Манбаъҳои беруна шартҳои худро доранд. Муҳтаво ва намоишҳои портфолио метавонанд нав ё муваққатан дастнорас шаванд. Ҳуқуқҳое, ки қонуни татбиқшаванда ҳатмӣ медонад, боқӣ мемонанд."],
      ["Гузориш дар бораи мушкилот", "Агар хато, нақзи эҳтимолии ҳуқуқатон ё мушкили амниятиро бинед, аз пайванди поён ба ман мустақим нависед. Танҳо маълумоти заруриро барои шарҳи масъала бифиристед."],
    ],
  },
} as const;

export default function TermsContent() {
  return <LegalDocument copy={copy} link={{ href: "/privacy", labels: { en: "Privacy Policy", ru: "Политика конфиденциальности", tj: "Сиёсати махфият" } }} />;
}
