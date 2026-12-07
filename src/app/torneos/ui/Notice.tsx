import type { ReactNode } from "react";
import { CircleCheck, Info, OctagonAlert, TriangleAlert, X } from "lucide-react";
import clsx from "clsx";
import styles from "./Notice.module.css";

export type NoticeTone = "info" | "success" | "warning" | "danger";

export type NoticeProps = {
  tone?: NoticeTone;
  title?: string;
  onDismiss?: () => void;
  dismissLabel?: string;
  className?: string;
  children: ReactNode;
};

const TONES = {
  info: { Icon: Info, role: "status" },
  success: { Icon: CircleCheck, role: "status" },
  warning: { Icon: TriangleAlert, role: "alert" },
  danger: { Icon: OctagonAlert, role: "alert" },
} as const;

export function Notice({ tone = "info", title, onDismiss, dismissLabel = "Cerrar aviso", className, children }: NoticeProps) {
  const { Icon, role } = TONES[tone];
  return (
    <div className={clsx(styles.notice, className)} data-tone={tone} role={role}>
      <Icon className={styles.icon} aria-hidden="true" />
      <div className={styles.text}>
        {title && <p className={styles.title}>{title}</p>}
        <div className={styles.message}>{children}</div>
      </div>
      {onDismiss && (
        <button type="button" className={styles.dismiss} onClick={onDismiss} aria-label={dismissLabel}>
          <X aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
