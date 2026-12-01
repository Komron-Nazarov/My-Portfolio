"use client";

import { useLang } from "@/src/hooks/useLang";
import BrandLoader from "./BrandLoader";
import styles from "./brand-loader.module.css";

const labels = { en: "Loading…", ru: "Загрузка…", tj: "Бор мешавад…" };

export default function PageLoading() {
  const { lang } = useLang();
  return (
    <div className={styles.page} role="status">
      <BrandLoader />
      <span className={styles.label}>{labels[lang]}</span>
    </div>
  );
}
