import { useState } from "react";
import { Check, X } from "lucide-react";
import { Badge, Button, Dialog, DialogFooter, Field, Input, NativeSelect, Notice, Tabs, TabsContent, TabsList, TabsTrigger } from "../../ui";
import styles from "./Fixtures.module.css";
import type { FixtureEvent as MatchEvent, FixtureMatch as Match, FixtureTeam as Team } from "./fixtureTypes";

type EventDraft = { equipoId: string; jugadorId: string; tipo: string; minuto: string };
type ResultModalProps = {
  partido: Match;
  equipos: Team[];
  onSave: (localGoals: number, visitorGoals: number, events: MatchEvent[]) => void | Promise<void>;
  onClose: () => void;
};

export default function ResultModal({ partido, equipos, onSave, onClose }: ResultModalProps) {
  const [gl, setGl] = useState(partido.golesLocal ?? 0);
  const [gv, setGv] = useState(partido.golesVisita ?? 0);
  const [eventos, setEventos] = useState(partido.eventos ?? []);
  const [tab, setTab] = useState("general");
  const localObj = equipos.find((team) => team.id === partido.equipoLocalId);
  const visitaObj = equipos.find((team) => team.id === partido.equipoVisitaId);
  const localName = localObj?.nombre ?? "Local";
  const visitaName = visitaObj?.nombre ?? "Visita";
  const [newEvent, setNewEvent] = useState<EventDraft>({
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
  const removeEvent = (id: string) => setEventos(eventos.filter((event) => event.id !== id));
  const getPlayerName = (equipoId: string, jugadorId: string) => {
    const team = equipoId === localObj?.id ? localObj : visitaObj;
    return team?.jugadores?.find((player) => player.id === jugadorId)?.nombre ?? "Desconocido";
  };

  return (
    <Dialog
      open
      onOpenChange={(open) => { if (!open) onClose(); }}
      title="Registrar resultado"
      description={`Registra el marcador y los eventos de ${localName} contra ${visitaName}.`}
    >
      <div className={styles.dialogBody}>
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList aria-label="Datos del resultado" className={styles.resultTabs}>
            <TabsTrigger value="general">Marcador general</TabsTrigger>
            <TabsTrigger value="eventos">Eventos y jugadores</TabsTrigger>
          </TabsList>

          <TabsContent value={tab} className={styles.tabPanel}>
          {tab === "general" ? (
            <div className={styles.score}>
              <label className={styles.scoreTeam}>
                <span>{localName}</span>
                <Input
                  className={styles.scoreInput}
                  aria-label={`Goles de ${localName}`}
                  type="number"
                  min={0}
                  max={99}
                  value={gl}
                  onChange={(event) => setGl(Math.max(0, Number(event.target.value)))}
                />
              </label>
              <span className={styles.scoreSeparator} aria-hidden="true">-</span>
              <label className={styles.scoreTeam}>
                <span>{visitaName}</span>
                <Input
                  className={styles.scoreInput}
                  aria-label={`Goles de ${visitaName}`}
                  type="number"
                  min={0}
                  max={99}
                  value={gv}
                  onChange={(event) => setGv(Math.max(0, Number(event.target.value)))}
                />
              </label>
            </div>
          ) : (
            <div className={styles.dialogBody}>
              <div className={styles.eventForm}>
                <h2 className={styles.eventFormTitle}>Nuevo evento</h2>
                <Field label="Equipo del evento">
                  <NativeSelect
                    value={newEvent.equipoId}
                    onChange={(event) => setNewEvent({ ...newEvent, equipoId: event.target.value, jugadorId: "" })}
                  >
                    <option value={localObj?.id}>{localName}</option>
                    <option value={visitaObj?.id}>{visitaName}</option>
                  </NativeSelect>
                </Field>
                <Field label="Jugador del evento">
                  <NativeSelect
                    value={newEvent.jugadorId}
                    onChange={(event) => setNewEvent({ ...newEvent, jugadorId: event.target.value })}
                  >
                    <option value="">Seleccionar jugador...</option>
                    {(newEvent.equipoId === localObj?.id ? localObj?.jugadores : visitaObj?.jugadores)?.map((player) => (
                      <option key={player.id} value={player.id}>
                        {player.nombre} {player.dorsal ? `(#${player.dorsal})` : ""}
                      </option>
                    ))}
                  </NativeSelect>
                </Field>
                <div className={styles.eventInputs}>
                  <Field label="Tipo de evento">
                    <NativeSelect value={newEvent.tipo} onChange={(event) => setNewEvent({ ...newEvent, tipo: event.target.value })}>
                      <option value="gol">Gol</option>
                      <option value="amarilla">Amarilla</option>
                      <option value="roja">Roja</option>
                    </NativeSelect>
                  </Field>
                  <Field label="Minuto">
                    <Input
                      type="number"
                      placeholder="Min"
                      value={newEvent.minuto}
                      onChange={(event) => setNewEvent({ ...newEvent, minuto: event.target.value })}
                    />
                  </Field>
                  <Button aria-label="Agregar evento" leadingIcon={<Check aria-hidden="true" size={16} />} onClick={addEvent} />
                </div>
              </div>
              <div className={styles.eventList}>
                {eventos.length === 0 ? (
                  <Notice>Sin eventos registrados</Notice>
                ) : eventos.map((event) => (
                  <div className={styles.eventItem} key={event.id}>
                    <div className={styles.actions}>
                      <Badge tone={event.tipo === "gol" ? "success" : "warning"}>
                        {event.tipo === "gol" ? "Gol" : event.tipo === "amarilla" ? "Tarjeta amarilla" : "Tarjeta roja"}
                      </Badge>
                      <span className={styles.eventDetails}>
                        <strong>{getPlayerName(event.equipoId, event.jugadorId)}</strong>
                        <small>
                          {event.equipoId === localObj?.id ? localName : visitaName}
                          {event.minuto ? ` · Min ${event.minuto}'` : ""}
                        </small>
                      </span>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={`Eliminar evento de ${getPlayerName(event.equipoId, event.jugadorId)}`}
                      leadingIcon={<X aria-hidden="true" size={14} />}
                      onClick={() => removeEvent(event.id)}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
          </TabsContent>
        </Tabs>

        <DialogFooter className={styles.dialogFooter}>
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button leadingIcon={<Check aria-hidden="true" size={16} />} onClick={() => onSave(gl, gv, eventos)}>
            Guardar resultado
          </Button>
        </DialogFooter>
      </div>
    </Dialog>
  );
}
