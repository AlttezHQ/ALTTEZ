import { useMemo, useState } from "react";
import { CalendarDays, CheckCircle2, Clock3, Edit3, Plus, Search, Trash2, Trophy } from "lucide-react";
import { useTorneosStore } from "../store/useTorneosStore";
import TorneosConfirmDialog from "../components/shared/TorneosConfirmDialog";
import styles from "./TorneosListPage.module.css";

const STATUS = {
  borrador: { label: "Borrador", icon: Clock3 },
  activo: { label: "Activo", icon: CheckCircle2 },
  finalizado: { label: "Finalizado", icon: Trophy },
};

const FORMAT_LABELS = {
  todos_contra_todos: "Liga",
  eliminacion: "Eliminación",
  grupos_playoffs: "Grupos + playoffs",
};

const FILTERS = [
  { id: "todos", label: "Todos" },
  { id: "activo", label: "Activos" },
  { id: "borrador", label: "Borradores" },
  { id: "finalizado", label: "Finalizados" },
];

function TournamentStatus({ value }) {
  const config = STATUS[value] ?? STATUS.borrador;
  const Icon = config.icon;
  return <span className={`${styles.status} ${styles[`status_${value}`] ?? ""}`}><Icon size={14} aria-hidden="true" />{config.label}</span>;
}

export default function TorneosListPage({ onCreate, onAbrir, onEdit }) {
  const torneos = useTorneosStore((state) => state.torneos);
  const allEquipos = useTorneosStore((state) => state.equipos);
  const allPartidos = useTorneosStore((state) => state.partidos);
  const torneoActivoId = useTorneosStore((state) => state.torneoActivoId);
  const setTorneoActivo = useTorneosStore((state) => state.setTorneoActivo);
  const eliminarTorneo = useTorneosStore((state) => state.eliminarTorneo);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("todos");
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const counts = useMemo(() => {
    const next = new Map();
    torneos.forEach((tournament) => next.set(tournament.id, { equipos: 0, partidos: 0 }));
    allEquipos.forEach((team) => { const count = next.get(team.torneoId); if (count) count.equipos += 1; });
    allPartidos.forEach((match) => { const count = next.get(match.torneoId); if (count) count.partidos += 1; });
    return next;
  }, [torneos, allEquipos, allPartidos]);

  const visibleTournaments = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("es");
    return torneos.filter((tournament) => {
      const matchesStatus = statusFilter === "todos" || tournament.estado === statusFilter;
      const matchesQuery = !normalizedQuery || [tournament.nombre, tournament.deporte, FORMAT_LABELS[tournament.formato]]
        .filter(Boolean).join(" ").toLocaleLowerCase("es").includes(normalizedQuery);
      return matchesStatus && matchesQuery;
    });
  }, [query, statusFilter, torneos]);

  const confirmDelete = async () => {
    if (!pendingDelete || deleting) return;
    setDeleting(true); setDeleteError("");
    try { await eliminarTorneo(pendingDelete.id); setPendingDelete(null); }
    catch (error) { setDeleteError(error instanceof Error ? error.message : "No fue posible eliminar el torneo."); }
    finally { setDeleting(false); }
  };

  return <section className={styles.page} aria-labelledby="tournaments-title">
    <header className={styles.header}>
      <div><p className={styles.eyebrow}>Gestión de competencia</p><h1 id="tournaments-title">Mis torneos</h1><p className={styles.description}>Administra tus torneos y continúa su operación.</p></div>
      <button type="button" className={styles.primaryAction} onClick={onCreate}><Plus size={18} aria-hidden="true" />Crear torneo</button>
    </header>

    {torneos.length === 0 ? <div className={styles.empty}>
      <span className={styles.emptyIcon}><Trophy size={28} aria-hidden="true" /></span><h2>Aún no hay torneos</h2><p>Crea el primero para configurar categorías, equipos y competencia.</p>
      <button type="button" className={styles.primaryAction} onClick={onCreate}><Plus size={18} aria-hidden="true" />Crear primer torneo</button>
    </div> : <>
      <div className={styles.tabs} role="tablist" aria-label="Filtrar torneos por estado">
        {FILTERS.map((filter) => <button key={filter.id} type="button" role="tab" aria-selected={statusFilter === filter.id} className={statusFilter === filter.id ? styles.tabActive : styles.tab} onClick={() => setStatusFilter(filter.id)}>{filter.label}</button>)}
      </div>
      <div className={styles.toolbar}>
        <label className={styles.search}><Search size={18} aria-hidden="true" /><span className="sr-only">Buscar torneos</span><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar por nombre, deporte o formato" /></label>
        <span className={styles.resultCount}>{visibleTournaments.length} de {torneos.length} torneos</span>
      </div>
      {visibleTournaments.length === 0 ? <div className={styles.noResults}><Search size={24} aria-hidden="true" /><h2>Sin resultados</h2><p>No encontramos torneos con esos criterios.</p><button type="button" onClick={() => { setQuery(""); setStatusFilter("todos"); }}>Limpiar filtros</button></div> : <div className={styles.tableWrap}>
        <div className={styles.tableHeader} aria-hidden="true"><span>Torneo</span><span>Estado</span><span>Equipos</span><span>Partidos</span><span>Inicio</span><span>Acciones</span></div>
        <ul className={styles.list}>{visibleTournaments.map((tournament) => {
          const tournamentCounts = counts.get(tournament.id) ?? { equipos: 0, partidos: 0 };
          const isCurrent = tournament.id === torneoActivoId;
          const date = tournament.fechaInicio ? new Date(`${tournament.fechaInicio}T00:00:00`).toLocaleDateString("es-CO", { day: "2-digit", month: "short", year: "numeric" }) : "Sin definir";
          return <li key={tournament.id} className={`${styles.row} ${isCurrent ? styles.rowCurrent : ""}`}>
            <div className={styles.identity}><span className={styles.identityMark}><Trophy size={20} aria-hidden="true" /></span><span><strong>{tournament.nombre}</strong><small>{tournament.deporte} · {FORMAT_LABELS[tournament.formato] ?? tournament.formato}</small>{isCurrent && <em>Torneo abierto</em>}</span></div>
            <TournamentStatus value={tournament.estado} />
            <span className={`${styles.metric} ${styles.metricTeams}`}><strong>{tournamentCounts.equipos}</strong><small>Equipos</small></span><span className={`${styles.metric} ${styles.metricMatches}`}><strong>{tournamentCounts.partidos}</strong><small>Partidos</small></span>
            <span className={styles.date}><CalendarDays size={15} aria-hidden="true" />{date}</span>
            <div className={styles.actions}><button type="button" className={styles.openAction} onClick={() => { setTorneoActivo(tournament.id); onAbrir?.(tournament.id); }}>{isCurrent ? "Continuar" : "Abrir"}</button><button type="button" className={styles.iconAction} onClick={() => onEdit?.(tournament)} aria-label={`Editar ${tournament.nombre}`}><Edit3 size={17} aria-hidden="true" /></button><button type="button" className={`${styles.iconAction} ${styles.deleteAction}`} onClick={() => { setDeleteError(""); setPendingDelete(tournament); }} aria-label={`Eliminar ${tournament.nombre}`}><Trash2 size={17} aria-hidden="true" /></button></div>
          </li>;
        })}</ul>
      </div>}
    </>}
    {pendingDelete && <TorneosConfirmDialog title="Eliminar torneo" description={`¿Eliminar “${pendingDelete.nombre}”? Esta acción no se puede deshacer.`} confirmLabel="Eliminar" busy={deleting} error={deleteError} onCancel={() => !deleting && setPendingDelete(null)} onConfirm={confirmDelete} />}
  </section>;
}
