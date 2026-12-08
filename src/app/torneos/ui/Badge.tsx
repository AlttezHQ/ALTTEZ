import type { ReactNode } from "react";
import { CircleCheck, OctagonAlert, Info, TriangleAlert, Trophy } from "lucide-react";
import clsx from "clsx";
import styles from "./Badge.module.css";

export type BadgeTone = "neutral" | "success" | "warning" | "danger" | "info" | "signature";

export type BadgeProps = {
  tone?: BadgeTone;
  icon?: ReactNode;
  className?: string;
  children: ReactNode;
};

const TONE_ICONS: Record<BadgeTone, ReactNode> = {
  neutral: <span className={styles.dot} />,
  success: <CircleCheck />,
  warning: <TriangleAlert />,
  danger: <OctagonAlert />,
  info: <Info />,
  signature: <Trophy />,
};

export function Badge({ tone = "neutral", icon, className, children }: BadgeProps) {
  return (
    <span className={clsx(styles.badge, className)} data-tone={tone}>
      <span className={styles.icon} aria-hidden="true">{icon ?? TONE_ICONS[tone]}</span>
      {children}
    </span>
  );
}
