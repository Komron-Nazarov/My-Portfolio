import type { Expertise } from "../data/site-content";

export default function ExpertiseGrid({ items }: { items: Expertise[] }) {
  return (
    <ul className="lg-rows">
      {items.map(({ label, title, detail, tools }, index) => (
        <li className="lg-row" key={index}>
          <div>
            {label && <p className="lg-eyebrow" style={{ marginBottom: 6 }}>{label}</p>}
            <h3>{title}</h3>
          </div>
          <p>{detail}</p>
          {tools.length > 0 ? <ul className="lg-tags">{tools.map((tool) => <li key={tool}>{tool}</li>)}</ul> : <span />}
        </li>
      ))}
    </ul>
  );
}
