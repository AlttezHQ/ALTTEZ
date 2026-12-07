"use client";

import { forwardRef } from "react";
import type { ComponentPropsWithoutRef, ComponentRef, ReactNode } from "react";
import { Checkbox as RadixCheckbox } from "radix-ui";
import { Check } from "lucide-react";
import clsx from "clsx";
import { ChoiceField } from "./ChoiceField";
import styles from "./Checkbox.module.css";

export type CheckboxProps = Omit<ComponentPropsWithoutRef<typeof RadixCheckbox.Root>, "children"> & {
  label: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
};

export const Checkbox = forwardRef<ComponentRef<typeof RadixCheckbox.Root>, CheckboxProps>(function Checkbox(
  { label, description, error, id, className, disabled, ...props },
  ref,
) {
  return (
    <ChoiceField label={label} description={description} error={error} disabled={disabled} id={id}>
      {(control) => (
        <RadixCheckbox.Root ref={ref} {...props} {...control} disabled={disabled} className={clsx(styles.root, className)}>
          <RadixCheckbox.Indicator className={styles.indicator}>
            <Check strokeWidth={3} aria-hidden="true" />
          </RadixCheckbox.Indicator>
        </RadixCheckbox.Root>
      )}
    </ChoiceField>
  );
});
