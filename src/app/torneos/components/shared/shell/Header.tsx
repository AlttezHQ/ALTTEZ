"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Activity, ArrowRight, Bell, Clock, FolderSearch, Menu, Search, X } from "lucide-react";
import ThemeToggle from "../../../theme/ThemeToggle";
import AccountMenu from "./AccountMenu";
import styles from "./Header.module.css";

export type HeaderSearchItem = {
  id: string;
  label: string;
  module: string;
  description?: string;
  keywords?: string;
};

export type HeaderNotification = {
  id: string;
  title: string;
  desc: string;
  time: string;
  module?: string;
  tone?: "danger" | "warning" | "success" | "info" | string;
};

type HeaderProps = {
  onLogout: () => void | Promise<void>;
  userName: string;
  userEmail?: string;
  onMenuToggle: () => void;
  onSearchNavigate: (item: HeaderSearchItem) => void;
  searchItems: HeaderSearchItem[];
  notifications: HeaderNotification[];
};

function toneClass(tone: HeaderNotification["tone"], classes: typeof styles): string {
  if (tone === "danger") return classes.danger;
  if (tone === "warning") return classes.warning;
  if (tone === "success") return classes.success;
  return classes.info;
}

export default function TorneosHeader({ onLogout, userName, userEmail, onMenuToggle, onSearchNavigate, searchItems, notifications }: HeaderProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);

  const visibleNotifications = useMemo(
    () => notifications.filter(({ id }) => id && !dismissedIds.includes(id)),
    [dismissedIds, notifications],
  );
  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase();
    if (!query) return searchItems.slice(0, 8);
    return searchItems.filter(({ label, description, keywords }) => [label, description, keywords].filter(Boolean).join(" ").toLocaleLowerCase().includes(query)).slice(0, 8);
  }, [searchItems, searchQuery]);

  useEffect(() => {
    if (searchOpen) inputRef.current?.focus();
  }, [searchOpen]);

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !searchRef.current?.contains(event.target)) setSearchOpen(false);
      if (event.target instanceof Node && !notificationsRef.current?.contains(event.target)) setNotificationsOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSearchOpen(false);
        setNotificationsOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const selectSearchItem = (item: HeaderSearchItem) => {
    setSearchOpen(false);
    setSearchQuery("");
    onSearchNavigate(item);
  };

  return (
    <header className={styles.header}>
      <div className={styles.context}>
        <button type="button" className={styles.iconButton} onClick={onMenuToggle} aria-label="Abrir navegación de Torneos">
          <Menu size={20} aria-hidden="true" />
        </button>
        <div className={styles.contextLabel}><Activity size={18} aria-hidden="true" /><span>Ecosistema Operativo Deportivo</span></div>
      </div>

      <div className={styles.actions}>
        <div className={styles.search} ref={searchRef}>
          <button
            type="button"
            className={styles.iconButton}
            aria-label={searchOpen ? "Cerrar búsqueda" : "Abrir búsqueda"}
            aria-expanded={searchOpen}
            aria-controls="torneos-search-panel"
            onClick={() => { setSearchOpen((value) => !value); setNotificationsOpen(false); }}
          >
            {searchOpen ? <X size={20} aria-hidden="true" /> : <Search size={20} aria-hidden="true" />}
          </button>
          {searchOpen && (
            <div id="torneos-search-panel" className={styles.searchPanel}>
              <label className={styles.srOnly} htmlFor="torneos-header-search">Buscar módulos, categorías o equipos</label>
              <input
                ref={inputRef}
                id="torneos-header-search"
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Buscar módulos, categorías o equipos"
                aria-label="Buscar módulos, categorías o equipos"
                aria-controls="torneos-search-results"
                autoComplete="off"
              />
              <div className={styles.searchHeading}>Búsqueda operativa</div>
              <div id="torneos-search-results" className={styles.searchResults}>
                {filteredItems.length === 0 ? (
                  <p className={styles.emptySearch}><FolderSearch size={18} aria-hidden="true" />No encontramos resultados para tu búsqueda.</p>
                ) : filteredItems.map((item) => (
                  <button key={item.id} type="button" className={styles.searchResult} onClick={() => selectSearchItem(item)}>
                    <span><strong>{item.label}</strong>{item.description && <small>{item.description}</small>}</span>
                    <ArrowRight size={16} aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className={styles.themeToggle}><ThemeToggle /></div>

        <div className={styles.notifications} ref={notificationsRef}>
          <button
            type="button"
            className={`${styles.iconButton} ${notificationsOpen ? styles.selectedControl : ""}`}
            aria-label={`Notificaciones${visibleNotifications.length ? `, ${visibleNotifications.length} sin leer` : ""}`}
            aria-expanded={notificationsOpen}
            aria-controls="torneos-notifications-panel"
            onClick={() => { setNotificationsOpen((value) => !value); setSearchOpen(false); }}
          >
            <Bell size={20} aria-hidden="true" />
            {visibleNotifications.length > 0 && <span className={styles.count}>{visibleNotifications.length}</span>}
          </button>
          {notificationsOpen && (
            <section id="torneos-notifications-panel" className={styles.notificationPanel} aria-label="Notificaciones">
              <div className={styles.panelHeading}>
                <strong>Notificaciones</strong>
                {visibleNotifications.length > 0 && (
                  <button type="button" className={styles.markRead} onClick={() => setDismissedIds(visibleNotifications.map(({ id }) => id))}>Marcar leídas</button>
                )}
              </div>
              <div className={styles.notificationList}>
                {visibleNotifications.length === 0 ? (
                  <p className={styles.noNotifications}>No hay alertas operativas por ahora</p>
                ) : visibleNotifications.map((notification) => {
                  const content = <>
                    <span className={`${styles.notificationIcon} ${toneClass(notification.tone, styles)}`}><Bell size={16} aria-hidden="true" /></span>
                    <span className={styles.notificationText}>
                      <strong>{notification.title}</strong>
                      <span>{notification.desc}</span>
                      <small><Clock size={12} aria-hidden="true" />{notification.time}</small>
                    </span>
                  </>;
                  return notification.module ? (
                    <button key={notification.id} type="button" className={styles.notificationItem} onClick={() => selectSearchItem({ id: notification.id, module: notification.module ?? "", label: notification.title, description: notification.desc })}>{content}</button>
                  ) : <div key={notification.id} className={styles.notificationItemStatic}>{content}</div>;
                })}
              </div>
            </section>
          )}
        </div>

        <span className={styles.divider} aria-hidden="true" />
        <div className={styles.userMenu}>
          <AccountMenu name={userName || "Club Alttez"} email={userEmail} onLogout={onLogout} placement="below" compactOnMobile />
        </div>
      </div>
    </header>
  );
}
