import Link from "next/link";
import type { Lang } from "@/src/hooks/useLang";
import { profile } from "../data/profile";

export default function EngineeringTimeline({ lang }: { lang: Lang }) {
  const t = profile[lang];

  return (
    <section id="journey" className="shell kn-timeline" aria-labelledby="engineering-timeline-title">
      <h2 id="engineering-timeline-title">{t.timelineTitle}</h2>
      <ol className="kn-timeline-list">
        {t.entries.map((entry) => (
          <li key={entry.id}>
            <details open={entry.id === "learning" ? true : undefined}>
              <summary>
                <span className="kn-meta">{entry.period}</span>
                <h3>{entry.title}</h3>
                {entry.organization && <span>{entry.organization}</span>}
              </summary>
              <div className="kn-timeline-detail">
                <p>{entry.detail}</p>
                {entry.id === "ios" && <Link href="/projects/ios-fintech" className="kn-back">{t.openCase}</Link>}
              </div>
            </details>
          </li>
        ))}
      </ol>
      <Link className="kn-action" href="/profile">{t.profile}</Link>
    </section>
  );
}
