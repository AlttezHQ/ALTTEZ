"use client";

import { useEffect, useId, useRef } from "react";
import styles from "./TorneosConfirmDialog.module.css";

type Props = {
  title: string;
  description: string;
  confirmLabel?: string;
  busy?: boolean;
  error?: string;
  onConfirm: () => void | Promise<void>;
  onCancel: () => void;
};

export default function TorneosConfirmDialog({ title, description, confirmLabel = "Confirmar", busy = false, error = "", onConfirm, onCancel }: Props) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const descriptionId = useId();
  const cancelRefCallback = useRef(onCancel);
  const busyRef = useRef(busy);
  useEffect(() => {
    cancelRefCallback.current = onCancel;
    busyRef.current = busy;
  }, [busy, onCancel]);


  useEffect(() => {
    previousFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    cancelRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busyRef.current) cancelRefCallback.current();
      if (event.key !== "Tab") return;
      const controls = dialogRef.current?.querySelectorAll<HTMLElement>("button:not([disabled])");
      if (!controls?.length) return;
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      previousFocus.current?.focus();
    };
  }, []);

  return (
    <div className={styles.backdrop} role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !busy) onCancel(); }}>
      <div ref={dialogRef} className={styles.dialog} role="alertdialog" aria-modal="true" aria-labelledby={titleId} aria-describedby={descriptionId} aria-busy={busy}>
        <h2 id={titleId}>{title}</h2>
        <p id={descriptionId}>{description}</p>
        {error && <div className={styles.error} role="alert">{error}</div>}
        <div className={styles.actions}>
          <button ref={cancelRef} type="button" onClick={onCancel} disabled={busy}>Cancelar</button>
          <button type="button" className={styles.danger} onClick={onConfirm} disabled={busy}>{busy ? "Eliminando..." : confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}
