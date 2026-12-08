"use client";

import { useMemo, useState } from "react";
import { Plus, Search, Trophy } from "lucide-react";
import { useTorneosStore } from "../store/useTorneosStore";
import PageContainer from "../components/page/PageContainer";
import PageHeader from "../components/page/PageHeader";
import DeleteTournamentDialog from "../components/tournaments/DeleteTournamentDialog";
import TournamentsTable from "../components/tournaments/TournamentsTable";
import type { TournamentRow } from "../components/tournaments/TournamentsTable";
import { Button, EmptyState, Field, Input, Tabs, TabsContent, TabsList, TabsTrigger } from "../ui";
import styles from "./TorneosListPage.module.css";

const FORMAT_LABELS: Record<string, string> = {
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

type TorneosListPageProps = {
  onCreate: () => void;
  onAbrir?: (id: string) => void;
  onEdit?: (tournament: TournamentRow) => void;
};

export default function TorneosListPage({ onCreate, onAbrir, onEdit }: TorneosListPageProps) {
  const torneos: TournamentRow[] = useTorneosStore((state) => state.torneos);
  const allEquipos: { torneoId: string }[] = useTorneosStore((state) => state.equipos);
  const allPartidos: { torneoId: string }[] = useTorneosStore((state) => state.partidos);
  const torneoActivoId: string | null = useTorneosStore((state) => state.torneoActivoId);
  const setTorneoActivo = useTorneosStore((state) => state.setTorneoActivo);
  const eliminarTorneo = useTorneosStore((state) => state.eliminarTorneo);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("todos");
  const [pendingDelete, setPendingDelete] = useState<TournamentRow | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const counts = useMemo(() => {
    const next = new Map<string, { equipos: number; partidos: number }>();
    torneos.forEach((tournament) => next.set(tournament.id, { equipos: 0, partidos: 0 }));
    allEquipos.forEach((team) => { const count = next.get(team.torneoId); if (count) count.equipos += 1; });
    allPartidos.forEach((match) => { const count = next.get(match.torneoId); if (count) count.partidos += 1; });
    return next;
  }, [torneos, allEquipos, allPartidos]);

  const visibleTournaments = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("es");
    return torneos.filter((tournament) => {
      const matchesStatus = statusFilter === "todos" || tournament.estado === statusFilter;
      const matchesQuery = !normalizedQuery || [tournament.nombre, tournament.deporte, tournament.formato ? FORMAT_LABELS[tournament.formato] : undefined]
        .filter(Boolean).join(" ").toLocaleLowerCase("es").includes(normalizedQuery);
      return matchesStatus && matchesQuery;
    });
  }, [query, statusFilter, torneos]);

  const confirmDelete = async () => {
    if (!pendingDelete || deleting) return;
    setDeleting(true);
    setDeleteError("");
    try {
      await eliminarTorneo(pendingDelete.id);
      setPendingDelete(null);
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : "No fue posible eliminar el torneo.");
    } finally {
      setDeleting(false);
    }
  };

  const createAction = <Button leadingIcon={<Plus aria-hidden="true" />} onClick={onCreate}>Crear torneo</Button>;

  return (
    <PageContainer as="section" aria-labelledby="tournaments-title">
      <PageHeader
        titleId="tournaments-title"
        eyebrow="Gestión de competencia"
        title="Mis torneos"
        description="Administra tus torneos y continúa su operación."
        actions={createAction}
      />

      {torneos.length === 0 ? (
        <EmptyState
          headingLevel={2}
          icon={<Trophy />}
          title="Aún no hay torneos"
          description="Crea el primero para configurar categorías, equipos y competencia."
          action={<Button leadingIcon={<Plus aria-hidden="true" />} onClick={onCreate}>Crear primer torneo</Button>}
        />
      ) : (
        <Tabs value={statusFilter} onValueChange={setStatusFilter}>
          <TabsList aria-label="Filtrar torneos por estado">
            {FILTERS.map((filter) => <TabsTrigger key={filter.id} value={filter.id}>{filter.label}</TabsTrigger>)}
          </TabsList>

          <div className={styles.toolbar}>
            <Field label="Buscar torneos" className={styles.search}>
              <Input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Nombre, deporte o formato" />
            </Field>
            <p className={styles.count} role="status">{visibleTournaments.length} de {torneos.length} {torneos.length === 1 ? "torneo" : "torneos"}</p>
          </div>

          <TabsContent value={statusFilter}>
            {visibleTournaments.length === 0 ? (
              <EmptyState
                headingLevel={2}
                icon={<Search />}
                title="Sin resultados"
                description="No encontramos torneos con esos criterios."
                action={<Button variant="secondary" onClick={() => { setQuery(""); setStatusFilter("todos"); }}>Limpiar filtros</Button>}
              />
            ) : (
              <TournamentsTable
                tournaments={visibleTournaments}
                counts={counts}
                currentId={torneoActivoId}
                formatLabels={FORMAT_LABELS}
                onOpen={(tournament) => { setTorneoActivo(tournament.id); onAbrir?.(tournament.id); }}
                onEdit={(tournament) => onEdit?.(tournament)}
                onDelete={(tournament) => { setDeleteError(""); setPendingDelete(tournament); }}
              />
            )}
          </TabsContent>
        </Tabs>
      )}

      <DeleteTournamentDialog
        tournament={pendingDelete}
        busy={deleting}
        error={deleteError}
        onCancel={() => setPendingDelete(null)}
        onConfirm={confirmDelete}
      />
    </PageContainer>
  );
}
