"use client";

import Link from "next/link";
import { CalendarDays, LayoutDashboard, Menu, Shirt, Trophy } from "lucide-react";
import styles from "./TorneosShell.module.css";

type Props = { pathname: string; torneoId?: string; onMore: () => void };

export default function TorneosMobileNav({ pathname, torneoId, onMore }: Props) {
  const items = [
    { label: "Inicio", icon: LayoutDashboard, href: torneoId ? `/torneos/${torneoId}` : "/torneos" },
    { label: "Torneos", icon: Trophy, href: "/torneos/lista" },
    { label: "Partidos", icon: CalendarDays, href: torneoId ? `/torneos/${torneoId}/fixtures` : "/torneos/lista" },
    { label: "Equipos", icon: Shirt, href: torneoId ? `/torneos/${torneoId}/equipos` : "/torneos/lista" },
  ];

  return <nav className={styles.mobileNav} aria-label="Navegación principal de Torneos">
    {items.map(({ label, icon: Icon, href }) => {
      const active = href === "/torneos" ? pathname === href : pathname.startsWith(href);
      return <Link key={label} href={href} aria-current={active ? "page" : undefined} className={`${styles.mobileNavItem} ${active ? styles.mobileNavItemActive : ""}`}><Icon size={20} aria-hidden="true" /><span>{label}</span></Link>;
    })}
    <button type="button" className={styles.mobileNavItem} onClick={onMore} aria-label="Abrir navegación completa"><Menu size={20} aria-hidden="true" /><span>Más</span></button>
  </nav>;
}
