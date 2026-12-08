import { useId, type ComponentType } from "react";
import { Plus } from "lucide-react";
import styles from "./ModuleEmptyState.module.css";

type EmptyStateIcon = ComponentType<{ size?: number; className?: string }>;

type ModuleEmptyStateProps = {
  icon: EmptyStateIcon;
  title: string;
  subtitle: string;
  ctaLabel?: string | null;
  onCta?: (() => void) | null;
};

export default function ModuleEmptyState({ icon: Icon, title, subtitle, ctaLabel = null, onCta = null }: ModuleEmptyStateProps) {
  const titleId = useId();
  return (
    <section className={styles.container} aria-labelledby={titleId}>
      <div className={styles.icon} aria-hidden="true"><Icon size={22} /></div>
      <h2 id={titleId} className={styles.title}>{title}</h2>
      <p className={styles.subtitle}>{subtitle}</p>
      {ctaLabel && (
        <button type="button" className={styles.action} onClick={() => onCta?.()}>
          <Plus size={16} aria-hidden="true" />
          {ctaLabel}
        </button>
      )}
    </section>
  );
}
