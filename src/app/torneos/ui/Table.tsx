import type { ComponentPropsWithoutRef } from "react";
import clsx from "clsx";
import styles from "./Table.module.css";

export type TableProps = Omit<ComponentPropsWithoutRef<"table">, "aria-label"> & {
  "aria-label": string;
  stickyFirstColumn?: boolean;
  stacked?: boolean;
};

export function Table({ "aria-label": label, stickyFirstColumn = false, stacked = false, className, children, ...props }: TableProps) {
  return (
    <div className={styles.scroll} role="region" aria-label={label} tabIndex={0}>
      <table className={clsx(styles.table, className)} data-sticky-first={stickyFirstColumn || undefined} data-stacked={stacked || undefined} {...props}>
        {children}
      </table>
    </div>
  );
}

export function TableHead({ className, ...props }: ComponentPropsWithoutRef<"thead">) {
  return <thead className={clsx(styles.head, className)} {...props} />;
}

export function TableBody({ className, ...props }: ComponentPropsWithoutRef<"tbody">) {
  return <tbody className={clsx(styles.body, className)} {...props} />;
}

export function TableRow({ className, ...props }: ComponentPropsWithoutRef<"tr">) {
  return <tr className={clsx(styles.row, className)} {...props} />;
}

type NumericProp = { numeric?: boolean };

export function TableHeaderCell({ numeric, className, scope = "col", ...props }: ComponentPropsWithoutRef<"th"> & NumericProp) {
  return <th scope={scope} className={clsx(styles.headerCell, className)} data-numeric={numeric || undefined} {...props} />;
}

export function TableCell({ numeric, className, ...props }: ComponentPropsWithoutRef<"td"> & NumericProp) {
  return <td className={clsx(styles.cell, className)} data-numeric={numeric || undefined} {...props} />;
}
