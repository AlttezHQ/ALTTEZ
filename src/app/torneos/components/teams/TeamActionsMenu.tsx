"use client";

import { useId, useState } from "react";
import { Edit2, Link as LinkIcon, MoreVertical, Trash2, UserPlus } from "lucide-react";
import { Button } from "../../ui";
import styles from "./TeamActionsMenu.module.css";

export type TeamAction = "jugadores" | "link" | "editar" | "eliminar";
type TeamActionsMenuProps = { teamId: string; teamName: string; onAction: (id: string, action: TeamAction) => void };

export default function TeamActionsMenu({ teamId, teamName, onAction }: TeamActionsMenuProps) {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const actions: { id: TeamAction; label: string; icon: typeof UserPlus; destructive?: boolean }[] = [
    { id: "jugadores", label: "Plantilla / Jugadores", icon: UserPlus },
    { id: "link", label: "Copiar link de registro", icon: LinkIcon },
    { id: "editar", label: "Editar informacion", icon: Edit2 },
    { id: "eliminar", label: "Eliminar equipo", icon: Trash2, destructive: true },
  ];

  return (
    <div className={styles.root}>
      <Button variant="ghost" aria-label={`Acciones de ${teamName}`} aria-controls={menuId} aria-expanded={open} onClick={() => setOpen((value) => !value)} leadingIcon={<MoreVertical />} />
      {open && (
        <div className={styles.menu} id={menuId} role="group" aria-label={`Acciones de ${teamName}`}>
          {actions.map(({ id, label, icon: Icon, destructive }) => (
            <button key={id} className={destructive ? styles.danger : styles.menuItem} type="button" onClick={() => { setOpen(false); onAction(teamId, id); }}>
              <Icon aria-hidden="true" />{label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
