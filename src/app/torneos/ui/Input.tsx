"use client";

import { forwardRef } from "react";
import type { InputHTMLAttributes } from "react";
import clsx from "clsx";
import { useWiredControl } from "./fieldContext";
import styles from "./fieldControl.module.css";

export type InputProps = InputHTMLAttributes<HTMLInputElement>;

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input({ className, ...props }, ref) {
  const wired = useWiredControl(props);
  return <input ref={ref} {...props} {...wired} className={clsx(styles.control, className)} />;
});
