import Link from "next/link";
import type { Lang } from "@/src/hooks/useLang";
import type { EditableMilestone } from "../data/site-content";
import { profile } from "../data/profile";

const milestoneLabels = {
  en: { experience: "Experience", education: "Education", practice: "Practice" },
  ru: { experience: "Опыт работы", education: "Образование", practice: "Практика" },
  tj: { experience: "Таҷрибаи корӣ", education: "Таҳсил", practice: "Амалия" },
};

export default function EngineeringTimeline({ lang, entries, iosCaseAvailable }: {
  lang: Lang;
  entries: EditableMilestone[];
  iosCaseAvailable: boolean;
}) {
  const t = profile[lang];
  const labels = milestoneLabels[lang];

  return (
    <section id="journey" className="shell kn-timeline" aria-labelledby="engineering-timeline-title">
      <h2 id="engineering-timeline-title">{t.timelineTitle}</h2>
      <ol className="kn-timeline-list" role="list">
        {entries.map((entry, index) => (
          <li key={entry.id}>
            <details className="studio-disclosure" name="engineering-journey" open={index === 0 ? true : undefined}>
              <summary>
                <span className="kn-timeline-period">{entry.period}</span>
                <span className="kn-timeline-kind">{labels[entry.kind]}</span>
                <h3>{entry.title}</h3>
                {entry.organization && <span className="kn-timeline-organization">{entry.organization}</span>}
                <span className="kn-timeline-chevron" aria-hidden="true" />
              </summary>
              <div className="studio-disclosure-body">
                <div className="kn-timeline-detail">
                  <p>{entry.detail}</p>
                  {entry.id === "ios" && iosCaseAvailable && <Link href="/projects/ios-fintech" className="kn-back">{t.openCase}</Link>}
                </div>
              </div>
            </details>
          </li>
        ))}
      </ol>
      <Link className="kn-action" href="/profile">{t.profile}</Link>
    </section>
  );
}
