import type { Expertise } from "../data/site-content";

export default function ExpertiseGrid({ items }: { items: Expertise[] }) {
  return (
    <div className="kn-expertise-grid">
      {items.map(({ label, title, detail, tools }, index) => (
        <article className="studio-expertise" key={index}>
          <details className="studio-disclosure">
            <summary>
              {label && <span className="kn-meta">{label}</span>}
              <strong>{title}</strong>
            </summary>
            <div className="studio-expertise-detail studio-disclosure-body">
              <p>{detail}</p>
              {tools.length > 0 && (
                <ul className="kn-tags" role="list">
                  {tools.map((tool) => <li key={tool}>{tool}</li>)}
                </ul>
              )}
            </div>
          </details>
        </article>
      ))}
    </div>
  );
}
