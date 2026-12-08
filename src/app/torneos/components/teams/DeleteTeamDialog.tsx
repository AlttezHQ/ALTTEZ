"use client";

import { Button, Dialog, DialogFooter } from "../../ui";
import type { TournamentTeamEntity } from "../../domain/teams/teamTypes";
import styles from "./DeleteTeamDialog.module.css";

type DeleteTeamDialogProps = {
  team: TournamentTeamEntity | null;
  onCancel: () => void;
  onConfirm: () => Promise<void>;
};

export default function DeleteTeamDialog({ team, onCancel, onConfirm }: DeleteTeamDialogProps) {
  return (
    <Dialog open={Boolean(team)} onOpenChange={(open) => !open && onCancel()} title="ELIMINAR EQUIPO" description={team ? `¿Eliminar "${team.nombre}"? Esta accion no se puede deshacer.` : ""}>
      <DialogFooter className={styles.footer}>
        <Button variant="secondary" onClick={onCancel}>CANCELAR</Button>
        <Button variant="danger" onClick={() => void onConfirm()}>ELIMINAR</Button>
      </DialogFooter>
    </Dialog>
  );
}
