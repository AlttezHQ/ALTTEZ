"use client";

import { useId } from "react";
import type { ReactNode } from "react";
import { CircleAlert } from "lucide-react";
import clsx from "clsx";
import { joinIds } from "./fieldContext";
import styles from "./ChoiceField.module.css";

export type ChoiceControlProps = {
  id: string;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
};

export type ChoiceFieldProps = {
  label: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  disabled?: boolean;
  id?: string;
  className?: string;
  children: (control: ChoiceControlProps) => ReactNode;
};

export function ChoiceField({ label, description, error, disabled, id, className, children }: ChoiceFieldProps) {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const descriptionId = `${controlId}-description`;
  const errorId = `${controlId}-error`;

  return (
    <div className={clsx(styles.choice, className)} data-disabled={disabled || undefined}>
      {children({
        id: controlId,
        "aria-describedby": joinIds(description ? descriptionId : undefined, error ? errorId : undefined),
        "aria-invalid": error ? true : undefined,
      })}
      <div className={styles.text}>
        <label htmlFor={controlId} className={styles.label}>{label}</label>
        {description && <p id={descriptionId} className={styles.description}>{description}</p>}
        {error && (
          <p id={errorId} className={styles.error} role="alert">
            <CircleAlert className={styles.errorIcon} aria-hidden="true" />
            <span>{error}</span>
          </p>
        )}
      </div>
    </div>
  );
}
