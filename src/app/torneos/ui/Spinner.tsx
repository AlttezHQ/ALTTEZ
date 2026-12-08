import { VisuallyHidden } from "radix-ui";
import clsx from "clsx";
import styles from "./Spinner.module.css";

export type SpinnerProps = {
  size?: "sm" | "md" | "lg";
  label?: string;
  decorative?: boolean;
  className?: string;
};

export function Spinner({ size = "md", label = "Cargando", decorative = false, className }: SpinnerProps) {
  return (
    <span
      className={clsx(styles.spinner, className)}
      data-size={size}
      role={decorative ? undefined : "status"}
      aria-hidden={decorative || undefined}
    >
      <svg className={styles.svg} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
        <circle className={styles.track} cx="12" cy="12" r="9" />
        <path d="M21 12a9 9 0 0 0-9-9" />
      </svg>
      {!decorative && <VisuallyHidden.Root>{label}</VisuallyHidden.Root>}
    </span>
  );
}
