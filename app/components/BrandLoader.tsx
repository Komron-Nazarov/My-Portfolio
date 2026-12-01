import Image from "next/image";
import styles from "./brand-loader.module.css";

export default function BrandLoader({ compact = false }: { compact?: boolean }) {
  const size = compact ? 22 : 84;
  return (
    <span className={styles.mark} data-compact={compact} aria-hidden="true">
      <Image className={styles.logo} src="/logo-kn.jpg" alt="" width={size} height={size} loading="eager" />
    </span>
  );
}
