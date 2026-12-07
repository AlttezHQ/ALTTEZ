import type { ReactNode } from "react";
import styles from "./PageContainer.module.css";

type PageContainerProps = {
  children: ReactNode;
  /** `narrow` limita el ancho para formularios y lectura; `default` es el ancho de trabajo. */
  width?: "default" | "narrow";
  as?: "div" | "section";
  "aria-labelledby"?: string;
};

export default function PageContainer({ children, width = "default", as: Tag = "div", ...rest }: PageContainerProps) {
  return (
    <Tag className={`${styles.container} ${width === "narrow" ? styles.narrow : ""}`} {...rest}>
      {children}
    </Tag>
  );
}
