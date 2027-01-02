export default function ContactIcon({ kind }: { kind: "telegram" | "email" | "linkedin" | "github" | "instagram" | "copy" | "check" }) {
  return <span className="contact-icon" data-icon={kind} aria-hidden="true">
    <span className="contact-icon-mark">
      {kind === "linkedin" && "in"}
      {kind === "email" && (
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M5.4 3.8h13.2a3.2 3.2 0 0 1 3.1 2.4l-9 5.6a1.3 1.3 0 0 1-1.4 0l-9-5.6a3.2 3.2 0 0 1 3.1-2.4z" />
          <path d="M2.2 8.5V17a3.2 3.2 0 0 0 3.2 3.2h13.2a3.2 3.2 0 0 0 3.2-3.2V8.5l-8.1 5a3.2 3.2 0 0 1-3.4 0z" />
        </svg>
      )}
      {kind === "instagram" && (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
          <rect x="2.6" y="2.6" width="18.8" height="18.8" rx="5.6" />
          <circle cx="12" cy="12" r="4.4" />
          <circle cx="17.4" cy="6.6" r="1.4" fill="currentColor" stroke="none" />
        </svg>
      )}
    </span>
  </span>;
}
