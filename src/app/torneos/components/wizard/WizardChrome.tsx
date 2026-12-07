"use client";

import type { ReactNode } from "react";
import { Skeleton } from "../../ui";
import styles from "./WizardChrome.module.css";
export { LiveSummary } from "./chrome/LiveSummary";
export { StepHeader } from "./chrome/StepHeader";
export { WizardActions } from "./chrome/WizardActions";
export { WizardHeader } from "./chrome/WizardHeader";
export { WizardStepper } from "./chrome/WizardStepper";
export function WizardWorkspace({ children, summary }: { children: ReactNode; summary: ReactNode }) {
  return (
    <div className={styles.workspace}>
      {summary}
      <main className={styles.mainColumn}>{children}</main>
    </div>
  );
}

export function WizardLoading() {
  return (
    <div className={styles.loading} role="status" aria-label="Cargando el asistente" aria-busy="true">
      <Skeleton height="2.5rem" width="14rem" />
      <Skeleton height="3rem" />
      <Skeleton height="18rem" />
    </div>
  );
}

export function WizardFrame({ progress, children }: { progress: number; children: ReactNode }) {
  return (
    <div className={styles.frame}>
      <div className={styles.progressTrack} aria-hidden="true">
        <div className={styles.progressValue} style={{ width: `${progress}%` }} />
      </div>
      {children}
    </div>
  );
}
