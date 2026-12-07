"use client";

import { useEffect, useState } from "react";
import { Badge, Notice } from "../../../ui";
import { formatSavedTime } from "./savedTime";
import styles from "../WizardChrome.module.css";

export function WizardHeader({ savedAt, isOnline, isDone = false }: { savedAt: number | null; isOnline: boolean; isDone?: boolean }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Crear torneo</h1>
          {!isDone && <p className={styles.subtitle}>Organiza la competencia paso a paso.</p>}
        </div>
        {!isDone && (
          <Badge tone={savedAt === null ? "info" : "success"}>
            <span aria-live="polite" aria-atomic="true">
              {savedAt === null ? "Guardando cambios…" : formatSavedTime(savedAt, now)}
            </span>
          </Badge>
        )}
      </header>
      {!isOnline && (
        <Notice tone="warning" title="Estás sin conexión" className={styles.offlineNotice}>
          Puedes seguir armando el torneo. Para crearlo necesitarás conexión.
        </Notice>
      )}
    </>
  );
}
