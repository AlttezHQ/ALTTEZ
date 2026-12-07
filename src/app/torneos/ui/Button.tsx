"use client";

import { forwardRef } from "react";
import type { ButtonHTMLAttributes, MouseEvent, ReactNode } from "react";
import { Slot } from "radix-ui";
import { cva } from "class-variance-authority";
import type { VariantProps } from "class-variance-authority";
import clsx from "clsx";
import { Spinner } from "./Spinner";
import styles from "./Button.module.css";

const buttonVariants = cva(styles.button, {
  variants: {
    variant: {
      primary: styles.primary,
      secondary: styles.secondary,
      ghost: styles.ghost,
      danger: styles.danger,
    },
    size: { md: styles.md, sm: styles.sm },
  },
  defaultVariants: { variant: "primary", size: "md" },
});

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants> & {
    loading?: boolean;
    leadingIcon?: ReactNode;
    trailingIcon?: ReactNode;
    asChild?: boolean;
  };

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant, size, loading = false, leadingIcon, trailingIcon, asChild = false, disabled, className, children, onClick, type, ...rest },
  ref,
) {
  const unavailable = Boolean(disabled) || loading;
  const Comp = asChild ? Slot.Root : "button";

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (unavailable) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };

  return (
    <Comp
      ref={ref}
      className={clsx(buttonVariants({ variant, size }), className)}
      type={asChild ? undefined : (type ?? "button")}
      disabled={asChild ? undefined : unavailable}
      aria-disabled={asChild && unavailable ? true : undefined}
      aria-busy={loading || undefined}
      data-loading={loading || undefined}
      data-disabled={disabled || undefined}
      onClick={handleClick}
      {...rest}
    >
      {leadingIcon && <span className={styles.icon} aria-hidden="true">{leadingIcon}</span>}
      {asChild ? <Slot.Slottable>{children}</Slot.Slottable> : children}
      {trailingIcon && <span className={styles.icon} aria-hidden="true">{trailingIcon}</span>}
      {loading && <Spinner decorative size="sm" className={styles.spinner} />}
    </Comp>
  );
});
