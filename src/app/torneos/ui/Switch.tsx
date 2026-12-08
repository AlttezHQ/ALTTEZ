"use client";

import { forwardRef } from "react";
import type { ComponentPropsWithoutRef, ComponentRef, ReactNode } from "react";
import { Switch as RadixSwitch } from "radix-ui";
import clsx from "clsx";
import { ChoiceField } from "./ChoiceField";
import styles from "./Switch.module.css";

export type SwitchProps = Omit<ComponentPropsWithoutRef<typeof RadixSwitch.Root>, "children"> & {
  label: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
};

export const Switch = forwardRef<ComponentRef<typeof RadixSwitch.Root>, SwitchProps>(function Switch(
  { label, description, error, id, className, disabled, ...props },
  ref,
) {
  return (
    <ChoiceField label={label} description={description} error={error} disabled={disabled} id={id}>
      {(control) => (
        <RadixSwitch.Root ref={ref} {...props} {...control} disabled={disabled} className={clsx(styles.root, className)}>
          <RadixSwitch.Thumb className={styles.thumb} />
        </RadixSwitch.Root>
      )}
    </ChoiceField>
  );
});
