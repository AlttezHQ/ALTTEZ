import { Button, Dialog, DialogFooter, Notice } from "../../ui";
import type { TournamentRow } from "./TournamentsTable";

type DeleteTournamentDialogProps = {
  tournament: TournamentRow | null;
  busy: boolean;
  error: string;
  onCancel: () => void;
  onConfirm: () => void;
};

export default function DeleteTournamentDialog({ tournament, busy, error, onCancel, onConfirm }: DeleteTournamentDialogProps) {
  return (
    <Dialog
      open={tournament !== null}
      onOpenChange={(open) => { if (!open && !busy) onCancel(); }}
      title="Eliminar torneo"
      description={tournament ? `¿Eliminar “${tournament.nombre}”? Esta acción no se puede deshacer.` : ""}
      dismissible={!busy}
    >
      {error && <Notice tone="danger">{error}</Notice>}
      <DialogFooter>
        <Button variant="secondary" onClick={onCancel} disabled={busy}>Cancelar</Button>
        <Button variant="danger" loading={busy} onClick={onConfirm}>Eliminar</Button>
      </DialogFooter>
    </Dialog>
  );
}
