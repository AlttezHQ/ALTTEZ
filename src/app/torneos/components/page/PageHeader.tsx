import { ChevronRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./PageHeader.module.css";

export type Breadcrumb = { label: string; href?: string };

type PageHeaderProps = {
  /** Identificador de la `h1`; úsalo en `aria-labelledby` de la sección. */
  titleId?: string;
  title: string;
  /** Línea superior opcional, p. ej. la sección del producto. */
  eyebrow?: string;
  description?: string;
  breadcrumbs?: Breadcrumb[];
  /** Acciones de la página; la principal va primero. */
  actions?: ReactNode;
};

/** Cabecera estándar de Torneos: una sola `h1`, migas, descripción y acciones. */
export default function PageHeader({ titleId, title, eyebrow, description, breadcrumbs, actions }: PageHeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.text}>
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav aria-label="Migas de pan" className={styles.breadcrumbs}>
            <ol>
              {breadcrumbs.map((crumb, index) => {
                const last = index === breadcrumbs.length - 1;
                return (
                  <li key={`${crumb.label}-${index}`}>
                    {crumb.href && !last ? <Link href={crumb.href}>{crumb.label}</Link> : <span aria-current={last ? "page" : undefined}>{crumb.label}</span>}
                    {!last && <ChevronRight size={14} aria-hidden="true" />}
                  </li>
                );
              })}
            </ol>
          </nav>
        )}
        {eyebrow && <p className={styles.eyebrow}>{eyebrow}</p>}
        <h1 id={titleId} className={styles.title}>{title}</h1>
        {description && <p className={styles.description}>{description}</p>}
      </div>
      {actions && <div className={styles.actions}>{actions}</div>}
    </header>
  );
}
