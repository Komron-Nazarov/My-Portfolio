"use client";

import { useId, useState } from "react";
import type { Expertise } from "../data/site-content";

// All blocks start closed. A press opens one and closes the previous, a second press closes it.
export default function ExpertiseGrid({ items }: { items: Expertise[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const id = useId();
  return (
    <div className="expertise-grid">
      {items.map(({ label, title, detail, tools }, index) => {
        const active = index === open;
        return (
          <article className="expertise-card" key={index} data-open={active}>
            {label && <p className="kn-meta" id={`${id}-label-${index}`}>{label}</p>}
            <h3>
              <button type="button" aria-expanded={active} aria-controls={`${id}-${index}`}
                aria-describedby={label ? `${id}-label-${index}` : undefined} onClick={() => setOpen(active ? null : index)}>{title}</button>
            </h3>
            <div className="expertise-detail" id={`${id}-${index}`}><p>{detail}</p></div>
            {tools.length > 0 && (
              <ul className="kn-tags" role="list" onClick={() => setOpen(active ? null : index)}>{tools.map((tool) => <li key={tool}>{tool}</li>)}</ul>
            )}
          </article>
        );
      })}
    </div>
  );
}
