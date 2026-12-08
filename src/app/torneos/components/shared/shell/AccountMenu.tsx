"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown, LogOut, Trash2, UserRound } from "lucide-react";
import styles from "./AccountMenu.module.css";

type AccountMenuProps = {
  name: string;
  email?: string;
  collapsed?: boolean;
  compactOnMobile?: boolean;
  placement?: "above" | "below";
  onLogout: () => void | Promise<void>;
  onDeleteAccount?: () => void;
};

export default function AccountMenu({ name, email, collapsed = false, compactOnMobile = false, placement = "above", onLogout, onDeleteAccount }: AccountMenuProps) {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const firstItemRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
        return;
      }
      const items = rootRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]');
      if (!items?.length) return;
      const currentIndex = Array.from(items).findIndex((item) => item === document.activeElement);
      let nextIndex: number | null = null;
      if (event.key === "ArrowDown") nextIndex = (currentIndex + 1) % items.length;
      if (event.key === "ArrowUp") nextIndex = (currentIndex - 1 + items.length) % items.length;
      if (event.key === "Home") nextIndex = 0;
      if (event.key === "End") nextIndex = items.length - 1;
      if (nextIndex !== null) {
        event.preventDefault();
        items[nextIndex]?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    firstItemRef.current?.focus();
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div className={`${styles.root} ${collapsed ? styles.collapsed : ""} ${compactOnMobile ? styles.compactOnMobile : ""} ${placement === "below" ? styles.below : ""}`} ref={rootRef}>
      <button
        ref={triggerRef}
        type="button"
        className={styles.trigger}
        aria-label={`Abrir cuenta de ${name}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        title={collapsed ? name : undefined}
        onClick={() => setOpen((value) => !value)}
      >
        <UserRound size={18} aria-hidden="true" />
        {!collapsed && <span className={styles.triggerName}>{name}</span>}
        {!collapsed && <ChevronDown className={open ? styles.chevronOpen : styles.chevron} size={16} aria-hidden="true" />}
      </button>
      {open && (
        <div id={menuId} className={styles.menu}>
          <div className={styles.identity}>
            <span className={styles.identityLabel}>Cuenta conectada</span>
            <strong title={name}>{name}</strong>
            {email && <span className={styles.email} title={email}>{email}</span>}
          </div>
          <div className={styles.menuActions} role="menu" aria-label="Opciones de cuenta">
            <button ref={firstItemRef} type="button" role="menuitem" className={styles.menuItem} onClick={() => { setOpen(false); void onLogout(); }}>
              <LogOut size={16} aria-hidden="true" /> Cerrar sesión
            </button>
            {onDeleteAccount && (
              <button type="button" role="menuitem" className={styles.deleteItem} onClick={() => { setOpen(false); onDeleteAccount(); }}>
                <Trash2 size={16} aria-hidden="true" /> Eliminar cuenta
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
