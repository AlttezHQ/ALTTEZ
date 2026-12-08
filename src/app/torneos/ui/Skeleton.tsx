import type { CSSProperties } from "react";
import clsx from "clsx";
import styles from "./Skeleton.module.css";

export type SkeletonProps = {
  width?: CSSProperties["width"];
  height?: CSSProperties["height"];
  circle?: boolean;
  className?: string;
};

export function Skeleton({ width, height, circle = false, className }: SkeletonProps) {
  return (
    <span
      className={clsx(styles.skeleton, className)}
      data-circle={circle || undefined}
      style={{ width, height }}
      aria-hidden="true"
    />
  );
}
