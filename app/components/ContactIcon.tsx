export default function ContactIcon({ kind }: { kind: "telegram" | "email" | "linkedin" | "github" | "instagram" | "copy" | "check" }) {
  return <span className="contact-icon" data-icon={kind} aria-hidden="true">
    <span className="contact-icon-mark">{kind === "linkedin" ? "in" : null}</span>
  </span>;
}
