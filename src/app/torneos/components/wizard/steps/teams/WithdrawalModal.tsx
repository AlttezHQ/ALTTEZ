"use client";

import { X } from "lucide-react";
import { Button, Dialog, DialogFooter, Notice } from "../../../../ui";
import type { PendingWithdrawal } from "./useTeamWithdrawal";
import styles from "./TeamsStep.module.css";

const reasons = ["Retirado", "Suspendido", "Expulsado", "Descalificado"];

export default function WithdrawalModal({ pending, onCancel, onConfirm }: {
  pending: PendingWithdrawal | null;
  onCancel: () => void;
  onConfirm: (reason: string) => void;
}) {
  return <Dialog
    open={Boolean(pending)}
    onOpenChange={open => { if (!open) onCancel(); }}
    title="Dar de baja al equipo"
    description={`“${pending?.team.name ?? "Este equipo"}” ya tiene partidos. No se puede quitar, pero puedes marcarlo como retirado.`}
  >
    <Notice tone="warning">El historial de partidos y las estadísticas se conservarán.</Notice>
    <div className={styles.importActions}>
      {reasons.map(reason => <Button key={reason} type="button" variant="secondary" onClick={() => onConfirm(reason)}>Marcar como {reason.toLowerCase()}</Button>)}
    </div>
    <DialogFooter><Button type="button" variant="ghost" onClick={onCancel}><X aria-hidden="true" /> Cancelar</Button></DialogFooter>
  </Dialog>;
}
