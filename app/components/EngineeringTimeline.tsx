import Link from "next/link";
import type { Lang } from "@/src/hooks/useLang";
import type { EditableMilestone } from "../data/site-content";
import { profile } from "../data/profile";

const milestoneLabels = {
  en: { experience: "Experience", education: "Education", practice: "Practice" },
  ru: { experience: "Опыт работы", education: "Образование", practice: "Практика" },
  tj: { experience: "Таҷрибаи корӣ", education: "Таҳсил", practice: "Амалия" },
};

const copy = {
  en: { index: "04", intro: "Read like a statement: newest entries first. Open a line for details.", date: "Period", entry: "Entry", type: "Type" },
  ru: { index: "04", intro: "Как выписка по счёту: сначала новые записи. Откройте строку, чтобы увидеть детали.", date: "Период", entry: "Запись", type: "Тип" },
  tj: { index: "04", intro: "Мисли ҳисоботи бонкӣ: аввал сабтҳои нав. Барои тафсилот сатрро кушоед.", date: "Давра", entry: "Сабт", type: "Навъ" },
};

export default function EngineeringTimeline({ lang, entries }: { lang: Lang; entries: EditableMilestone[] }) {
  const t = profile[lang];
  const c = copy[lang];
  const labels = milestoneLabels[lang];
  const rows = [...entries].reverse();

  return (
    <section id="journey" className="lg-section" aria-labelledby="engineering-timeline-title">
      <div className="lg-container">
        <header className="lg-section-head">
          <div>
            <p className="lg-eyebrow">{c.index} / {t.timelineTitle}</p>
            <h2 id="engineering-timeline-title">{t.timelineTitle}</h2>
            <p className="lg-body">{c.intro}</p>
          </div>
          <Link className="lg-btn" href="/profile">{t.profile}</Link>
        </header>
        <div className="lg-statement">
          <div className="lg-statement-head" aria-hidden="true"><span>{c.date}</span><span>{c.entry}</span><span>{c.type}</span><span /></div>
          <ol>
            {rows.map((entry, index) => (
              <li key={entry.id}>
                <details name="engineering-journey" open={index === 0 ? true : undefined}>
                  <summary>
                    <span className="lg-period">{entry.period}</span>
                    <div>
                      <h3>{entry.title}</h3>
                      {entry.organization && <small>{entry.organization}</small>}
                    </div>
                    <span className="lg-badge lg-kind" data-kind={entry.kind}>{labels[entry.kind]}</span>
                    <span className="lg-chevron" aria-hidden="true" />
                  </summary>
                  <p className="lg-statement-detail">{entry.detail}</p>
                </details>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
