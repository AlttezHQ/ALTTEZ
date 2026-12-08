import { useId } from "react";
import type { ReactNode } from "react";
import styles from "./SettingsSection.module.css";

type SettingsSectionProps = {
  title: string;
  description?: string;
  /** Estado corto junto al título, p. ej. una insignia. */
  status?: ReactNode;
  children: ReactNode;
};

export function SettingsSection({ title, description, status, children }: SettingsSectionProps) {
  const titleId = useId();
  return (
    <section className={styles.section} aria-labelledby={titleId}>
      <div className={styles.head}>
        <div className={styles.titleRow}>
          <h2 id={titleId} className={styles.title}>{title}</h2>
          {status}
        </div>
        {description && <p className={styles.description}>{description}</p>}
      </div>
      <div className={styles.body}>{children}</div>
    </section>
  );
}

export function FieldStack({ children }: { children: ReactNode }) {
  return <div className={styles.stack}>{children}</div>;
}

export function FieldPair({ children }: { children: ReactNode }) {
  return <div className={styles.pair}>{children}</div>;
}

/** Agrupa controles que no son un solo campo (p. ej. un botón de archivo) bajo una etiqueta visible. */
export function FieldGroup({ label, children }: { label: string; children: ReactNode }) {
  const labelId = useId();
  return (
    <div className={styles.group} role="group" aria-labelledby={labelId}>
      <p id={labelId} className={styles.groupLabel}>{label}</p>
      {children}
    </div>
  );
}
