import Link from "next/link";
import type { Lang } from "@/src/hooks/useLang";
import type { EditableMilestone } from "../data/site-content";
import { journeyEntries } from "../data/journey";
import { profile } from "../data/profile";

const skillLabels = {
  en: { main: "Technologies", wider: "Also", more: "For my own projects I also build a Go server with PostgreSQL, a Telegram bot in Python and websites with Next.js. I use AI tools in development." },
  ru: { main: "Технологии", wider: "Дополнительно", more: "Для своих проектов пишу и остальное: сервер на Go с PostgreSQL, Telegram‑бота на Python, сайты на Next.js. В разработке использую ИИ‑инструменты." },
  tj: { main: "Технологияҳо", wider: "Иловатан", more: "Барои лоиҳаҳои худам боқимондаро ҳам менависам: сервер бо Go ва PostgreSQL, боти Telegram бо Python, сайтҳо бо Next.js. Дар таҳия аз абзорҳои зеҳни сунъӣ истифода мебарам." },
};
// The iOS tools in chips, every one is used in the apps. The rest is one plain sentence with its purpose.
const mainSkills = ["Swift", "SwiftUI", "UIKit", "REST API", "SwiftData", "async/await", "Swift Testing"];

export default function EngineeringTimeline({ lang, entries }: {
  lang: Lang;
  entries: EditableMilestone[];
}) {
  const t = profile[lang];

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
            <p className="modern-wider">{skillLabels[lang].more}</p>
          </div>
        </div>
        <Link className="kn-action" href="/profile" aria-label={t.moreAbout}>{t.more}</Link>
      </div>
      <ol className="path-list" role="list">
        {journeyEntries(entries).map((entry, index) => {
          const head = <>
            <span className="path-period">{entry.period}</span>
            <h3>{entry.title}</h3>
            {entry.organization && <span className="path-organization">{entry.organization}</span>}
          </>;
          return (
            <li key={entry.id}>
              {/* Nothing more to tell means nothing to open. */}
              {entry.detail ? (
                <details name="journey" open={index === 0 ? true : undefined}>
                  <summary className="path-head">{head}<span className="path-chevron" aria-hidden="true" /></summary>
                  <div className="path-body"><p className="path-detail">{entry.detail}</p></div>
                </details>
              ) : <div className="path-head">{head}</div>}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
