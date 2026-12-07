"use client";

import { forwardRef } from "react";
import type { SelectHTMLAttributes } from "react";
import { ChevronDown } from "lucide-react";
import clsx from "clsx";
import { useWiredControl } from "./fieldContext";
import styles from "./fieldControl.module.css";

export type NativeSelectProps = SelectHTMLAttributes<HTMLSelectElement>;

export const NativeSelect = forwardRef<HTMLSelectElement, NativeSelectProps>(function NativeSelect(
  { className, children, ...props },
  ref,
) {
  const wired = useWiredControl(props);
  return (
    <div className={styles.selectWrap}>
      <select ref={ref} {...props} {...wired} className={clsx(styles.control, styles.select, className)}>
        {children}
      </select>
      <ChevronDown className={styles.chevron} aria-hidden="true" />
    </div>
  );
});
