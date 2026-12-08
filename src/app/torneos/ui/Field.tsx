"use client";

import { useId } from "react";
import type { ReactNode } from "react";
import { CircleAlert } from "lucide-react";
import clsx from "clsx";
import { FieldContext, joinIds } from "./fieldContext";
import type { FieldControlProps } from "./fieldContext";
import styles from "./Field.module.css";

export type FieldProps = {
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  disabled?: boolean;
  id?: string;
  className?: string;
  children: ReactNode | ((control: FieldControlProps) => ReactNode);
};

export function Field({ label, hint, error, required, disabled, id, className, children }: FieldProps) {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const hintId = `${controlId}-hint`;
  const errorId = `${controlId}-error`;

  const control: FieldControlProps = {
    id: controlId,
    "aria-describedby": joinIds(hint ? hintId : undefined, error ? errorId : undefined),
    "aria-invalid": error ? true : undefined,
    required,
    disabled,
  };

  return (
    <div className={clsx(styles.field, className)} data-disabled={disabled || undefined}>
      <div className={styles.header}>
        <label htmlFor={controlId} className={styles.label}>
          {label}
          {required && <span className={styles.required} aria-hidden="true"> *</span>}
        </label>
        {hint && <p id={hintId} className={styles.hint}>{hint}</p>}
      </div>
      <FieldContext.Provider value={control}>
        {typeof children === "function" ? children(control) : children}
      </FieldContext.Provider>
      {error && (
        <p id={errorId} className={styles.error} role="alert">
          <CircleAlert className={styles.errorIcon} aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
