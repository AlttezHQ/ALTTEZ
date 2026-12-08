"use client";

import { usePathname, useRouter } from "next/navigation";
import { Check, ChevronLeft, ChevronRight, Trophy, X } from "lucide-react";
import { APP_CONFIG } from "../../../../../shared/tokens/config";
import AccountMenu from "./AccountMenu";
import { NAV_LANDMARK_LABEL, getActiveNavId, getNavHref, getNavItems } from "./navModel";
import styles from "./Sidebar.module.css";

type TournamentSummary = { id: string; nombre?: string };
type TournamentCategory = { format?: string };

export type TorneosSidebarProps = {
  torneoActivo?: TournamentSummary;
  categorias: TournamentCategory[];
  isCollapsed: boolean;
  onToggle: () => void;
  isMobileDrawer: boolean;
  userName: string;
  userEmail?: string;
  onLogout: () => void | Promise<void>;
  onDeleteAccount: () => void;
};

export default function TorneosSidebar({
  torneoActivo,
  categorias,
  isCollapsed,
  onToggle,
  isMobileDrawer,
  userName,
  userEmail,
  onLogout,
  onDeleteAccount,
}: TorneosSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const collapsed = !isMobileDrawer && isCollapsed;
  const activeId = getActiveNavId(pathname);
  const navItems = getNavItems(categorias);
  const torneoId = torneoActivo?.id ?? "";
  const torneoNombre = torneoActivo?.nombre ?? "Torneo activo";

  return (
    <aside className={`${styles.sidebar} ${collapsed ? styles.collapsed : ""} ${isMobileDrawer ? styles.drawer : ""}`}>
      <div className={styles.brandRow}>
        <div className={styles.brand}>
          <span className={styles.brandMark} aria-hidden="true" />
          {!collapsed && <span className={styles.brandText}><strong>ALTTEZ</strong><span>TORNEOS</span></span>}
        </div>
        {isMobileDrawer ? (
          <button type="button" className={styles.iconButton} onClick={onToggle} aria-label="Cerrar navegación">
            <X size={20} aria-hidden="true" />
          </button>
        ) : null}
      </div>

      {torneoActivo && (
        <div className={styles.tournament} role="group" title={torneoNombre} aria-label={`Torneo activo: ${torneoNombre}`}>
          {collapsed ? (
            <Trophy size={18} aria-hidden="true" />
          ) : (
            <div className={styles.tournamentText}>
              <span className={styles.tournamentLabel}>Torneo activo</span>
              <strong>{torneoNombre}</strong>
            </div>
          )}
        </div>
      )}

      <nav className={styles.navigation} aria-label={isMobileDrawer ? NAV_LANDMARK_LABEL.drawer : NAV_LANDMARK_LABEL.primary}>
        {navItems.map(({ id, icon: Icon, label }) => {
          const href = getNavHref(id, torneoId);
          const active = activeId === id;
          const disabled = href === null;
          const tooltip = disabled ? `${label}. Abre un torneo primero` : label;
          return (
            <button
              key={id}
              type="button"
              className={`${styles.navItem} ${active ? styles.active : ""}`}
              disabled={disabled}
              aria-current={active && !disabled ? "page" : undefined}
              aria-label={collapsed ? tooltip : undefined}
              title={collapsed ? tooltip : undefined}
              onClick={() => { if (href) router.push(href); }}
            >
              <Icon size={20} aria-hidden="true" />
              {!collapsed && <span className={styles.navLabel}>{label}</span>}
              {active && !disabled && <><Check className={styles.activeCheck} size={16} aria-hidden="true" /><span className={styles.srOnly}>Sección actual</span></>}
            </button>
          );
        })}
      </nav>

      <div className={styles.accountArea}>
        <AccountMenu
          name={userName || "Administrador"}
          email={userEmail}
          collapsed={collapsed}
          onLogout={onLogout}
          onDeleteAccount={onDeleteAccount}
        />
        <div className={styles.footerRow}>
          {!collapsed && <span className={styles.version}>v{APP_CONFIG.modules.torneos.version} · Torneos</span>}
          {!isMobileDrawer && (
            <button
              type="button"
              className={styles.collapseButton}
              onClick={onToggle}
              aria-label={collapsed ? "Expandir menú lateral" : "Contraer menú lateral"}
              aria-pressed={collapsed}
              title={collapsed ? "Expandir menú lateral" : "Contraer menú lateral"}
            >
              {collapsed ? <ChevronRight size={18} aria-hidden="true" /> : <ChevronLeft size={18} aria-hidden="true" />}
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
