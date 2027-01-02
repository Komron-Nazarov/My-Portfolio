import Link from "next/link";
import type { Lang } from "@/src/hooks/useLang";
import type { EditableMilestone } from "../data/site-content";
import { journeyEntries } from "../data/journey";
import { profile } from "../data/profile";

const milestoneLabels = {
  en: { experience: "Experience", education: "Education", practice: "Practice" },
  ru: { experience: "Опыт работы", education: "Образование", practice: "Практика" },
  tj: { experience: "Таҷрибаи корӣ", education: "Таҳсил", practice: "Амалия" },
};

const skillLabels = {
  en: { main: "Main focus: iOS", wider: "Also work with", server: "Server", web: "Web" },
  ru: { main: "Основное: iOS", wider: "Дополнительно", server: "Сервер", web: "Веб" },
  tj: { main: "Асосӣ: iOS", wider: "Иловатан", server: "Сервер", web: "Веб" },
};
// One deep skill and a wider base around it: only the deep one is set in chips.
const mainSkills = ["Swift", "SwiftUI", "UIKit", "REST API", "SwiftData", "RealityKit"];
const widerSkills = {
  server: ["Go", "Python", "PostgreSQL", "Supabase"],
  web: ["TypeScript", "React", "Next.js"],
};

export default function EngineeringTimeline({ lang, entries }: {
  lang: Lang;
  entries: EditableMilestone[];
}) {
  const t = profile[lang];
  const labels = milestoneLabels[lang];

  return (
    <section id="journey" className="shell kn-timeline" aria-labelledby="engineering-timeline-title">
      <div className="modern-path-intro">
        <h2 id="engineering-timeline-title">{t.timelineTitle}</h2>
        <div className="modern-skills">
          <div>
            <h3>{skillLabels[lang].main}</h3>
            <ul className="kn-tags" role="list">{mainSkills.map((skill) => <li key={skill}>{skill}</li>)}</ul>
          </div>
          <div>
            <h3>{skillLabels[lang].wider}</h3>
            <dl className="modern-wider">
              {(["server", "web"] as const).map((group) => (
                <div key={group}><dt>{skillLabels[lang][group]}</dt><dd>{widerSkills[group].join(", ")}</dd></div>
              ))}
            </dl>
          </div>
        </div>
        <Link className="kn-action" href="/profile">{t.profile}</Link>
      </div>
      <ol className="kn-timeline-list" role="list">
        {journeyEntries(entries).map((entry, index) => (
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
                </div>
              </div>
            </details>
          </li>
        ))}
      </ol>
    </section>
  );
}
