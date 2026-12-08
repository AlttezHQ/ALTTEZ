import { useState } from "react";
import {
  Calendar as CalendarIcon,
  CheckCircle,
  Circle,
  Clock,
  Flag,
  MapPin,
  XCircle,
} from "lucide-react";
import PageContainer from "../components/page/PageContainer";
import PageHeader from "../components/page/PageHeader";
import styles from "./ProgramacionPage.module.css";
import { Badge, Button, EmptyState, Field, Input, NativeSelect, Notice, Textarea } from "../ui";
import { useTorneosStore } from "../store/useTorneosStore";

type ProgramacionPageProps = { torneoId?: string | string[]; onGoTorneos?: () => void };
type ProgrammingMatch = {
  id: string;
  torneoId?: string;
  ronda?: number | null;
  fechaHora?: string | null;
  sedeId?: string | null;
  arbitroId?: string | null;
  estado?: string | null;
  notas?: string | null;
  equipoLocalId?: string | null;
  equipoVisitaId?: string | null;
  fase?: string | null;
};
type Team = { id: string; nombre?: string; torneoId?: string; grupo?: string | null };
type Resource = { id: string; torneoId?: string; nombre: string };
type Tournament = { id: string; nombre: string };

export default function ProgramacionPage({ torneoId }: ProgramacionPageProps) {
  const torneoActivoId = Array.isArray(torneoId) ? torneoId[0] : torneoId;
  const torneos: Tournament[] = useTorneosStore((s) => s.torneos);
  const equipos: Team[] = useTorneosStore((s) => s.equipos);
  const sedes: Resource[] = useTorneosStore((s) => s.sedes);
  const arbitros: Resource[] = useTorneosStore((s) => s.arbitros);
  const allPartidos: ProgrammingMatch[] = useTorneosStore((s) => s.partidos);
  const actualizarPartido = useTorneosStore((s) => s.actualizarPartido);
  const reprogramarPartido = useTorneosStore((s) => s.reprogramarPartido);
  const reprogramarPartidoAvanzado = useTorneosStore((s) => s.reprogramarPartidoAvanzado);

  const [selectedPartidoId, setSelectedPartidoId] = useState<string | null>(null);
  const [solicitadoPor, setSolicitadoPor] = useState("ambos");
  const [partidoReemplazoId, setPartidoReemplazoId] = useState("");
  const [form, setForm] = useState({
    fecha: "",
    hora: "",
    sedeId: "",
    arbitroId: "",
    estado: "programado",
    notas: "",
  });

  const update = (key: keyof typeof form, value: string) =>
    setForm((previous) => ({ ...previous, [key]: value }));
  const torneo = torneos.find((item) => item.id === torneoActivoId);
  const partidosTorneo = allPartidos.filter((match) => match.torneoId === torneoActivoId);
  const rondas = [...new Set(partidosTorneo.map((match) => match.ronda).filter((round): round is number => Boolean(round)))].sort((a, b) => a - b);
  const [selectedRonda, setSelectedRonda] = useState<number | null>(rondas[0] ?? null);
  const partidosRonda = partidosTorneo.filter((match) => match.ronda === selectedRonda);
  const selectedPartido = partidosRonda.find((match) => match.id === selectedPartidoId);

  const chooseMatch = (match: ProgrammingMatch) => {
    setSelectedPartidoId(match.id);
    setSolicitadoPor("ambos");
    setPartidoReemplazoId("");
    const date = match.fechaHora ? new Date(match.fechaHora) : null;
    setForm({
      fecha: date ? date.toISOString().slice(0, 10) : "",
      hora: date ? date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false }) : "",
      sedeId: match.sedeId || "",
      arbitroId: match.arbitroId || "",
      estado: match.estado || "propuesto",
      notas: match.notas || "",
    });
  };

  const estadoTone = (estado: string | null | undefined) => {
    if (estado === "finalizado" || estado === "programado") return "success";
    if (estado === "aplazado") return "warning";
    if (estado === "propuesto") return "info";
    return "neutral";
  };

  return (
    <PageContainer as="section" aria-labelledby="programming-title">
      <PageHeader
        titleId="programming-title"
        title="Programación de partidos"
        description="Configura partidos por torneo y jornada"
      />

      <div className={styles.filters}>
        <Field label="Torneo / Categoría">
          <NativeSelect aria-label="Torneo / Categoría" disabled value={torneo?.nombre ?? ""} onChange={() => {}}>
            <option>{torneo ? torneo.nombre : "Selecciona un torneo"}</option>
          </NativeSelect>
        </Field>
        <Field label="Fecha / Jornada">
          <NativeSelect
            aria-label="Fecha / Jornada"
            value={selectedRonda ?? ""}
            onChange={(event) => setSelectedRonda(Number(event.target.value))}
          >
            {rondas.map((round) => <option key={round} value={round}>Jornada {round}</option>)}
            {rondas.length === 0 && <option>Sin jornadas</option>}
          </NativeSelect>
        </Field>
      </div>

      <div className={styles.layout}>
        <section className={styles.region} aria-labelledby="match-editor-title">
          <h2 className={styles.regionTitle} id="match-editor-title">
            {selectedPartido ? "Editar partido" : "Programar partido"}
          </h2>
          {!selectedPartido && <Notice>Selecciona un partido de la lista</Notice>}
          <fieldset className={styles.fieldSet} disabled={!selectedPartido}>
            <div className={styles.matchup}>
              <strong className={styles.matchupName}>
                {selectedPartido ? equipos.find((team) => team.id === selectedPartido.equipoLocalId)?.nombre : "Local"}
              </strong>
              <span className={styles.versus}>VS</span>
              <strong className={styles.matchupName}>
                {selectedPartido ? equipos.find((team) => team.id === selectedPartido.equipoVisitaId)?.nombre : "Visitante"}
              </strong>
            </div>

            <div className={styles.twoFields}>
              <Field label="Fecha">
                <div className={styles.iconControl}>
                  <CalendarIcon aria-hidden="true" size={16} />
                  <Input aria-label="Fecha" type="date" value={form.fecha} onChange={(event) => update("fecha", event.target.value)} />
                </div>
              </Field>
              <Field label="Hora">
                <div className={styles.iconControl}>
                  <Clock aria-hidden="true" size={16} />
                  <Input aria-label="Hora" type="time" value={form.hora} onChange={(event) => update("hora", event.target.value)} />
                </div>
              </Field>
            </div>

            <div className={styles.twoFields}>
              <Field label="Sede">
                <div className={styles.iconControl}>
                  <MapPin aria-hidden="true" size={16} />
                  <NativeSelect aria-label="Sede" value={form.sedeId} onChange={(event) => update("sedeId", event.target.value)}>
                    <option value="">Seleccionar sede...</option>
                    {sedes.filter((venue) => venue.torneoId === torneoActivoId).map((venue) => (
                      <option key={venue.id} value={venue.id}>{venue.nombre}</option>
                    ))}
                  </NativeSelect>
                </div>
              </Field>
              <Field label="Árbitro">
                <div className={styles.iconControl}>
                  <Flag aria-hidden="true" size={16} />
                  <NativeSelect aria-label="Árbitro" value={form.arbitroId} onChange={(event) => update("arbitroId", event.target.value)}>
                    <option value="">Seleccionar árbitro...</option>
                    {arbitros.filter((referee) => referee.torneoId === torneoActivoId).map((referee) => (
                      <option key={referee.id} value={referee.id}>{referee.nombre}</option>
                    ))}
                  </NativeSelect>
                </div>
              </Field>
            </div>

            <Field label="Estado">
              <div className={styles.iconControl}>
                <Circle aria-hidden="true" size={16} />
                <NativeSelect aria-label="Estado" value={form.estado} onChange={(event) => update("estado", event.target.value)}>
                  <option value="propuesto">Propuesto</option>
                  <option value="programado">Programado</option>
                  <option value="aplazado">Aplazado</option>
                </NativeSelect>
              </div>
            </Field>

            {form.estado === "aplazado" && (
              <div className={styles.postpone}>
                <Field label="Aplazamiento solicitado por">
                  <NativeSelect value={solicitadoPor} onChange={(event) => {
                    setSolicitadoPor(event.target.value);
                    setPartidoReemplazoId("");
                  }}>
                    <option value="ambos">Ambos / Fuerza Mayor</option>
                    <option value={selectedPartido?.equipoLocalId ?? ""}>{equipos.find((team) => team.id === selectedPartido?.equipoLocalId)?.nombre}</option>
                    <option value={selectedPartido?.equipoVisitaId ?? ""}>{equipos.find((team) => team.id === selectedPartido?.equipoVisitaId)?.nombre}</option>
                  </NativeSelect>
                </Field>
                {solicitadoPor !== "ambos" && (
                  <>
                    <Field label="Adelantar partido para el equipo disponible">
                      <NativeSelect value={partidoReemplazoId} onChange={(event) => setPartidoReemplazoId(event.target.value)}>
                        <option value="">No adelantar (Dejar libre)</option>
                        {(() => {
                          const availableTeamId = solicitadoPor === selectedPartido?.equipoLocalId
                            ? selectedPartido?.equipoVisitaId
                            : selectedPartido?.equipoLocalId;
                          const futureMatches = allPartidos.filter((match) =>
                            match.id !== selectedPartido?.id &&
                            (match.equipoLocalId === availableTeamId || match.equipoVisitaId === availableTeamId) &&
                            match.estado !== "finalizado" && match.estado !== "en_curso",
                          );
                          return futureMatches.map((match) => {
                            const rivalId = match.equipoLocalId === availableTeamId ? match.equipoVisitaId : match.equipoLocalId;
                            const rival = equipos.find((team) => team.id === rivalId);
                            return <option key={match.id} value={match.id}>vs {rival?.nombre} (Fase: {match.fase})</option>;
                          });
                        })()}
                      </NativeSelect>
                    </Field>
                    <p className={styles.hint}>El partido seleccionado ocupará la fecha/hora actual, y el partido original será movido al final del fixture.</p>
                  </>
                )}
              </div>
            )}

            <Field label="Notas (opcional)">
              <Textarea
                aria-label="Notas (opcional)"
                placeholder="Agregar notas del partido..."
                value={form.notas}
                onChange={(event) => update("notas", event.target.value)}
              />
            </Field>

            <div className={styles.formActions}>
              <Button variant="secondary" onClick={() => setSelectedPartidoId(null)}>Cancelar</Button>
              <Button
                variant={form.estado === "aplazado" ? "danger" : "primary"}
                leadingIcon={form.estado === "aplazado" ? <XCircle aria-hidden="true" size={16} /> : <CheckCircle aria-hidden="true" size={16} />}
                onClick={async () => {
                  if (form.estado === "aplazado") {
                    if (partidoReemplazoId) {
                      await reprogramarPartidoAvanzado(selectedPartidoId, partidoReemplazoId);
                    } else {
                      await reprogramarPartido(selectedPartidoId);
                    }
                  } else {
                    const date = new Date(form.fecha + "T" + (form.hora || "00:00") + ":00");
                    await actualizarPartido(selectedPartidoId, {
                      fechaHora: date.toISOString(),
                      sedeId: form.sedeId,
                      arbitroId: form.arbitroId,
                      estado: form.estado,
                      notas: form.notas,
                    });
                  }
                  setSelectedPartidoId(null);
                }}
              >
                {form.estado === "aplazado" ? "Aplazar y reprogramar" : "Guardar cambios"}
              </Button>
            </div>
          </fieldset>
        </section>

        <section className={styles.region} aria-labelledby="round-list-title">
          <h2 className={styles.regionTitle} id="round-list-title">Jornada {selectedRonda}</h2>
          <div className={styles.matchList}>
            {partidosRonda.map((match) => {
              const local = equipos.find((team) => team.id === match.equipoLocalId);
              const visita = equipos.find((team) => team.id === match.equipoVisitaId);
              const selected = selectedPartidoId === match.id;
              return (
                <button
                  className={styles.matchItem}
                  data-selected={selected}
                  key={match.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => chooseMatch(match)}
                >
                  <span className={styles.matchMeta}>
                    <Badge tone={estadoTone(match.estado)}>{match.estado?.toUpperCase()}</Badge>
                    {match.fechaHora && <span>{new Date(match.fechaHora).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>}
                  </span>
                  <span className={styles.matchTeams}>
                    <span>{local?.nombre || "TBD"}</span><span aria-hidden="true">vs</span><span>{visita?.nombre || "TBD"}</span>
                  </span>
                </button>
              );
            })}
            {partidosRonda.length === 0 && (
              <EmptyState
                icon={<CalendarIcon size={20} />}
                title="Sin partidos"
                description="Genera el fixture para que aparezcan los partidos de esta jornada."
              />
            )}
          </div>
        </section>
      </div>
    </PageContainer>
  );
}
