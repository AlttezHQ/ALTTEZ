import { useState } from "react";
import { Check, X } from "lucide-react";
import { Badge, Button, Dialog, DialogFooter } from "../../ui";
import styles from "./Fixtures.module.css";


const CU = "var(--tz-action)";
const BG = "var(--tz-surface-inset)";
const TEXT = "var(--tz-text-primary)";
const MUTED = "var(--tz-text-secondary)";
const HINT = "var(--tz-text-tertiary)";
const BORDER = "var(--tz-border-subtle)";
const FONT = "var(--font-inter), system-ui, sans-serif";


export default function ResultModal({ partido, equipos, onSave, onClose }) {
  const [gl, setGl] = useState(partido.golesLocal ?? 0);
  const [gv, setGv] = useState(partido.golesVisita ?? 0);
  const [eventos, setEventos] = useState(partido.eventos ?? []);
  const [tab, setTab] = useState("general");

  const localObj = equipos.find((team) => team.id === partido.equipoLocalId);
  const visitaObj = equipos.find((team) => team.id === partido.equipoVisitaId);
  const localName = localObj?.nombre ?? "Local";
  const visitaName = visitaObj?.nombre ?? "Visita";

  const [newEvent, setNewEvent] = useState({
    equipoId: localObj?.id ?? "",
    jugadorId: "",
    tipo: "gol",
    minuto: "",
  });

  const addEvent = () => {
    if (!newEvent.equipoId || !newEvent.jugadorId || !newEvent.tipo) return;
    setEventos([
      ...eventos,
      {
        ...newEvent,
        id: crypto.randomUUID(),
        minuto: parseInt(newEvent.minuto, 10) || null,
      },
    ]);
    setNewEvent({ ...newEvent, jugadorId: "", minuto: "" });
  };

  const removeEvent = (id) => {
    setEventos(eventos.filter((event) => event.id !== id));
  };

  const getPlayerName = (equipoId, jugadorId) => {
    const team = equipoId === localObj?.id ? localObj : visitaObj;
    const player = team?.jugadores?.find((item) => item.id === jugadorId);
    return player ? player.nombre : "Desconocido";
  };

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title="Registrar resultado"
      description={`Registra el marcador y los eventos de ${localName} contra ${visitaName}.`}
    >
      <div className={styles.dialogBody}>
        <div
          style={{
            display: "flex",
            gap: 8,
            marginBottom: 20,
            borderBottom: `1px solid ${BORDER}`,
            paddingBottom: 12,
          }}
        >
          <button
            onClick={() => setTab("general")}
            style={{
              background: "none",
              border: "none",
              padding: "6px 12px",
              fontSize: 12,
              fontWeight: 700,
              color: tab === "general" ? CU : MUTED,
              borderBottom: tab === "general" ? `2px solid ${CU}` : "none",
              cursor: "pointer",
              fontFamily: FONT,
            }}
          >
            Marcador General
          </button>
          <button
            onClick={() => setTab("eventos")}
            style={{
              background: "none",
              border: "none",
              padding: "6px 12px",
              fontSize: 12,
              fontWeight: 700,
              color: tab === "eventos" ? CU : MUTED,
              borderBottom: tab === "eventos" ? `2px solid ${CU}` : "none",
              cursor: "pointer",
              fontFamily: FONT,
            }}
          >
            Eventos y Jugadores
          </button>
        </div>

        {tab === "general" ? (
          <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "16px 0" }}>
            <div style={{ flex: 1, textAlign: "center" }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: TEXT, marginBottom: 10 }}>
                {localName}
              </div>
              <input aria-label={`Goles de ${localName}`}
                type="number"
                min={0}
                max={99}
                value={gl}
                onChange={(event) => setGl(Math.max(0, Number(event.target.value)))}
                style={{
                  width: 64,
                  height: 64,
                  textAlign: "center",
                  fontSize: 28,
                  fontWeight: 800,
                  border: `2px solid ${BORDER}`,
                  borderRadius: 12,
                  color: TEXT,
                  background: BG,
                  fontFamily: FONT,
                  outline: "none",
                }}
              />
            </div>
            <div
              style={{
                fontSize: 20,
                fontWeight: 800,
                color: HINT,
                padding: "0 4px",
                marginTop: 20,
              }}
            >
              -
            </div>
            <div style={{ flex: 1, textAlign: "center" }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: TEXT, marginBottom: 10 }}>
                {visitaName}
              </div>
              <input aria-label={`Goles de ${visitaName}`}
                type="number"
                min={0}
                max={99}
                value={gv}
                onChange={(event) => setGv(Math.max(0, Number(event.target.value)))}
                style={{
                  width: 64,
                  height: 64,
                  textAlign: "center",
                  fontSize: 28,
                  fontWeight: 800,
                  border: `2px solid ${BORDER}`,
                  borderRadius: 12,
                  color: TEXT,
                  background: BG,
                  fontFamily: FONT,
                  outline: "none",
                }}
              />
            </div>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div
              style={{
                background: BG,
                padding: 16,
                borderRadius: 12,
                border: `1px solid ${BORDER}`,
              }}
            >
              <div style={{ fontSize: 11, fontWeight: 700, color: MUTED, marginBottom: 10 }}>
                NUEVO EVENTO
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <select aria-label="Equipo del evento"
                  value={newEvent.equipoId}
                  onChange={(event) =>
                    setNewEvent({
                      ...newEvent,
                      equipoId: event.target.value,
                      jugadorId: "",
                    })
                  }
                  style={{
                    padding: "8px 12px",
                    borderRadius: 8,
                    border: `1px solid ${BORDER}`,
                    background: "var(--tz-surface-1)",
                    fontSize: 12,
                    fontFamily: FONT,
                  }}
                >
                  <option value={localObj?.id}>{localName}</option>
                  <option value={visitaObj?.id}>{visitaName}</option>
                </select>

                <select aria-label="Jugador del evento"
                  value={newEvent.jugadorId}
                  onChange={(event) =>
                    setNewEvent({ ...newEvent, jugadorId: event.target.value })
                  }
                  style={{
                    padding: "8px 12px",
                    borderRadius: 8,
                    border: `1px solid ${BORDER}`,
                    background: "var(--tz-surface-1)",
                    fontSize: 12,
                    fontFamily: FONT,
                  }}
                >
                  <option value="">Seleccionar Jugador...</option>
                  {(newEvent.equipoId === localObj?.id
                    ? localObj?.jugadores
                    : visitaObj?.jugadores
                  )?.map((player) => (
                    <option key={player.id} value={player.id}>
                      {player.nombre} {player.dorsal ? `(#${player.dorsal})` : ""}
                    </option>
                  ))}
                </select>

                <div style={{ display: "flex", gap: 8 }}>
                  <select aria-label="Tipo de evento"
                    value={newEvent.tipo}
                    onChange={(event) =>
                      setNewEvent({ ...newEvent, tipo: event.target.value })
                    }
                    style={{
                      flex: 2,
                      padding: "8px 12px",
                      borderRadius: 8,
                      border: `1px solid ${BORDER}`,
                      background: "var(--tz-surface-1)",
                      fontSize: 12,
                      fontFamily: FONT,
                    }}
                  >
                    <option value="gol">Gol</option>
                    <option value="amarilla">Amarilla</option>
                    <option value="roja">Roja</option>
                  </select>
                  <input
                    aria-label="Minuto del evento"
                    type="number"
                    placeholder="Min"
                    value={newEvent.minuto}
                    onChange={(event) =>
                      setNewEvent({ ...newEvent, minuto: event.target.value })
                    }
                    style={{
                      flex: 1,
                      padding: "8px 12px",
                      borderRadius: 8,
                      border: `1px solid ${BORDER}`,
                      background: "var(--tz-surface-1)",
                      fontSize: 12,
                      fontFamily: FONT,
                    }}
                  />
                  <Button
                    aria-label="Agregar evento"
                    leadingIcon={<Check aria-hidden="true" size={16} />}
                    onClick={addEvent}
                  />
                </div>
              </div>
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 8,
                maxHeight: 180,
                overflowY: "auto",
                paddingRight: 4,
              }}
            >
              {eventos.length === 0 ? (
                <div style={{ textAlign: "center", padding: "16px 0", color: HINT, fontSize: 12 }}>
                  Sin eventos registrados
                </div>
              ) : (
                eventos.map((event) => (
                  <div
                    key={event.id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "8px 12px",
                      borderRadius: 8,
                      border: `1px solid ${BORDER}`,
                      background: "var(--tz-surface-1)",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <Badge tone={event.tipo === "gol" ? "success" : "warning"}>
                        {event.tipo === "gol" ? "Gol" : event.tipo === "amarilla" ? "Tarjeta amarilla" : "Tarjeta roja"}
                      </Badge>
                      <div style={{ display: "flex", flexDirection: "column" }}>
                        <span style={{ fontSize: 12, fontWeight: 700, color: TEXT }}>
                          {getPlayerName(event.equipoId, event.jugadorId)}
                        </span>
                        <span style={{ fontSize: 10, color: MUTED }}>
                          {event.equipoId === localObj?.id ? localName : visitaName}
                          {event.minuto ? ` · Min ${event.minuto}'` : ""}
                        </span>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={`Eliminar evento de ${getPlayerName(event.equipoId, event.jugadorId)}`}
                      leadingIcon={<X aria-hidden="true" size={14} />}
                      onClick={() => removeEvent(event.id)}
                    />
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        <DialogFooter className={styles.dialogFooter}>
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button
            leadingIcon={<Check aria-hidden="true" size={16} />}
            onClick={() => onSave(gl, gv, eventos)}
          >
            Guardar Resultado
          </Button>
        </DialogFooter>
      </div>
    </Dialog>
  );
}
