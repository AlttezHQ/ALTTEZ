"use client";

import { forwardRef, useId, useState } from "react";
import type { ChangeEvent, TextareaHTMLAttributes } from "react";
import clsx from "clsx";
import { joinIds, useWiredControl } from "./fieldContext";
import styles from "./fieldControl.module.css";

export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  showCount?: boolean;
};

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { className, showCount = false, onChange, ...props },
  ref,
) {
  const countId = useId();
  const [uncontrolledLength, setUncontrolledLength] = useState(String(props.defaultValue ?? "").length);
  const length = props.value === undefined ? uncontrolledLength : String(props.value).length;
  const counting = showCount && props.maxLength !== undefined;
  const wired = useWiredControl({
    ...props,
    "aria-describedby": joinIds(props["aria-describedby"], counting ? countId : undefined),
  });

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    setUncontrolledLength(event.target.value.length);
    onChange?.(event);
  };

  return (
    <>
      <textarea ref={ref} {...props} {...wired} onChange={handleChange} className={clsx(styles.control, styles.textarea, className)} />
      {counting && (
        <p id={countId} className={styles.count}>
          {length} / {props.maxLength}
        </p>
      )}
    </>
  );
});
