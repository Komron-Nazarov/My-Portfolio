import BrandMark from "./BrandMark";
import styles from "./brand-loader.module.css";

export default function BrandLoader({ compact = false }: { compact?: boolean }) {
  return (
    <span className={styles.mark} data-compact={compact} aria-hidden="true">
      <span className={styles.logo}><BrandMark variant={compact ? "letters" : "main"} /></span>
    </span>
  );
}
