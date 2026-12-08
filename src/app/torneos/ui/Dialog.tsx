"use client";

import { useState } from "react";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { Dialog as RadixDialog } from "radix-ui";
import { X } from "lucide-react";
import clsx from "clsx";
import styles from "./Dialog.module.css";

type ContentProps = Omit<ComponentPropsWithoutRef<typeof RadixDialog.Content>, "title" | "children" | "className">;

export type DialogPanelProps = {
  title: ReactNode;
  description: ReactNode;
  closeLabel?: string;
  dismissible?: boolean;
  className?: string;
  children?: ReactNode;
  contentProps?: ContentProps;
};

export type DialogProps = Omit<DialogPanelProps, "contentProps"> & {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: ReactNode;
};

export function DialogPanel({
  title,
  description,
  closeLabel = "Cerrar",
  dismissible = true,
  className,
  children,
  contentProps,
}: DialogPanelProps) {
  const blockDismiss = dismissible ? undefined : (event: Event) => event.preventDefault();
  return (
    <RadixDialog.Content
      onEscapeKeyDown={blockDismiss}
      onInteractOutside={blockDismiss}
      {...contentProps}
      className={clsx(styles.content, className)}
    >
      <header className={styles.header}>
        <div className={styles.heading}>
          <RadixDialog.Title className={styles.title}>{title}</RadixDialog.Title>
          <RadixDialog.Description className={styles.description}>{description}</RadixDialog.Description>
        </div>
        {dismissible && (
          <RadixDialog.Close className={styles.close} aria-label={closeLabel}>
            <X aria-hidden="true" />
          </RadixDialog.Close>
        )}
      </header>
      <div className={styles.body}>{children}</div>
    </RadixDialog.Content>
  );
}

function focusedElement(): HTMLElement | null {
  return typeof document !== "undefined" && document.activeElement instanceof HTMLElement ? document.activeElement : null;
}

export function Dialog({ open, defaultOpen, onOpenChange, trigger, ...panel }: DialogProps) {
  // Read while rendering: once the content commits, an `autoFocus` field inside it has already taken focus from the opener.
  const [opener, setOpener] = useState<HTMLElement | null>(() => (open ? focusedElement() : null));
  const [wasOpen, setWasOpen] = useState(Boolean(open));
  if (Boolean(open) !== wasOpen) {
    setWasOpen(Boolean(open));
    if (open) setOpener(focusedElement());
  }

  const restoreOpener = (event: Event) => {
    if (trigger || !opener?.isConnected) return;
    event.preventDefault();
    opener.focus();
  };

  return (
    <RadixDialog.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      {trigger && <RadixDialog.Trigger asChild>{trigger}</RadixDialog.Trigger>}
      <RadixDialog.Portal>
        <RadixDialog.Overlay className={styles.overlay} />
        <DialogPanel {...panel} contentProps={{ onCloseAutoFocus: restoreOpener }} />
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
}

export function DialogFooter({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={clsx(styles.footer, className)}>{children}</div>;
}
