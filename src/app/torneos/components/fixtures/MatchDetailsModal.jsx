import { Clock, MapPin, User } from "lucide-react";
import { Badge, Button, Dialog, DialogFooter } from "../../ui";
import styles from "./Fixtures.module.css";

function statusTone(label) {
  const value = label.toLowerCase();
  if (value.includes("finaliz")) return "success";
  if (value.includes("aplaz")) return "warning";
  if (value.includes("curso")) return "info";
  return "neutral";
}

export default function MatchDetailsModal({
  match,
  local,
  visita,
  venue,
  referee,
  hour,
  state,
  onClose,
}) {
  const mapLink = venue
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(venue)}`
    : null;
  const isDone = match.estado === "finalizado";

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title="Detalle del partido"
      description="Información de horario, sede y participantes."
    >
      <div className={styles.dialogBody}>
        <Badge tone={statusTone(state.label)}>{state.label}</Badge>
        <div className={styles.matchTeams}>
          <strong className={styles.wrap}>{local !== "TBD" ? local : "Por definir"}</strong>
          <span className={styles.result}>
            {isDone ? `${match.golesLocal} - ${match.golesVisita}` : "VS"}
          </span>
          <strong className={styles.wrap}>{visita !== "TBD" ? visita : "Por definir"}</strong>
        </div>
        {hour && <p><Clock aria-hidden="true" size={16} /> Hora: {hour}</p>}
        {venue && (
          <p className={styles.wrap}>
            <MapPin aria-hidden="true" size={16} /> Sede: {venue}
            {" · "}
            <a href={mapLink} target="_blank" rel="noopener noreferrer">Ver mapa</a>
          </p>
        )}
        {referee && <p><User aria-hidden="true" size={16} /> Árbitro designado: {referee}</p>}
        <DialogFooter className={styles.dialogFooter}>
          <Button variant="secondary" onClick={onClose}>Cerrar detalles</Button>
        </DialogFooter>
      </div>
    </Dialog>
  );
}
