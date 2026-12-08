"use client";

import Link from "next/link";
import { CalendarDays, LayoutDashboard, Menu, Shirt, Trophy } from "lucide-react";
import { NAV_LANDMARK_LABEL, getActiveNavId } from "./shell/navModel";
import styles from "./TorneosShell.module.css";

type Props = { pathname: string; torneoId?: string; onMore: () => void };

export default function TorneosMobileNav({ pathname, torneoId, onMore }: Props) {
  const activeId = getActiveNavId(pathname);
  const items = [
    { id: "inicio", label: "Inicio", icon: LayoutDashboard, href: torneoId ? `/torneos/${torneoId}` : "/torneos" },
    { id: "torneos", label: "Torneos", icon: Trophy, href: "/torneos/lista" },
    { id: "fixtures", label: "Partidos", icon: CalendarDays, href: torneoId ? `/torneos/${torneoId}/fixtures` : "/torneos/lista" },
    { id: "equipos", label: "Equipos", icon: Shirt, href: torneoId ? `/torneos/${torneoId}/equipos` : "/torneos/lista" },
  ];
  const moreIsActive = activeId !== null && !items.some(({ id }) => id === activeId);

  return (
    <nav className={styles.mobileNav} aria-label={NAV_LANDMARK_LABEL.primary}>
      {items.map(({ id, label, icon: Icon, href }) => {
        const active = activeId === id;
        return (
          <Link key={id} href={href} aria-current={active ? "page" : undefined} className={`${styles.mobileNavItem} ${active ? styles.mobileNavItemActive : ""}`}>
            <Icon size={20} aria-hidden="true" />
            <span>{label}</span>
          </Link>
        );
      })}
      <button
        type="button"
        className={`${styles.mobileNavItem} ${moreIsActive ? styles.mobileNavItemActive : ""}`}
        aria-current={moreIsActive ? "page" : undefined}
        onClick={onMore}
        aria-label={moreIsActive ? "Abrir navegación completa, sección actual" : "Abrir navegación completa"}
      >
        <Menu size={20} aria-hidden="true" />
        <span>Más</span>
      </button>
    </nav>
  );
}
