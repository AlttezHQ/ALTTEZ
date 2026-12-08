"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { showToast } from "../../../shared/ui/Toast";
import PageContainer from "../components/page/PageContainer";
import PageHeader from "../components/page/PageHeader";
import DeleteTeamDialog from "../components/teams/DeleteTeamDialog";
import EquipoDialog from "../components/teams/EquipoDialog";
import ImportTeamsDialog from "../components/teams/ImportTeamsDialog";
import TeamPlayersDialog from "../components/teams/TeamPlayersDialog";
import type { TeamAction } from "../components/teams/TeamActionsMenu";
import TeamsSummarySidebar from "../components/teams/TeamsSummarySidebar";
import TeamsTable from "../components/teams/TeamsTable";
import TeamsToolbar from "../components/teams/TeamsToolbar";
import { selectTeamsPageViewModel } from "../domain/teams/teamSelectors";
import type { TournamentTeamEntity } from "../domain/teams/teamTypes";
import { useTorneosStore } from "../store/useTorneosStore";
import { readTeamsSpreadsheet } from "../components/teams/teamsSpreadsheet";
import { Button } from "../ui";
import styles from "./EquiposPage.module.css";

type EquiposPageProps = { torneoId?: string | string[]; onGoTorneos?: () => void };
type TeamDraft = { nombre: string; grupo: string; delegado: string; entrenador: string; logo: string };
type Tournament = { id: string; nombre: string; slug?: string | null };
type TeamStatusFilter = "todos" | "active" | "pending" | "incomplete";

export default function EquiposPage({ torneoId, onGoTorneos }: EquiposPageProps) {
  const router = useRouter();
  const tournamentId = Array.isArray(torneoId) ? torneoId[0] : torneoId;
  const allTorneos: Tournament[] = useTorneosStore((state) => state.torneos);
  const allEquipos: TournamentTeamEntity[] = useTorneosStore((state) => state.equipos);
  const agregarEquipo = useTorneosStore((state) => state.agregarEquipo);
  const actualizarEquipo = useTorneosStore((state) => state.actualizarEquipo);
  const eliminarEquipo = useTorneosStore((state) => state.eliminarEquipo);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<TeamStatusFilter>("todos");
  const [formOpen, setFormOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [playersOpen, setPlayersOpen] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState<TournamentTeamEntity | null>(null);
  const [pendingDelete, setPendingDelete] = useState<TournamentTeamEntity | null>(null);

  const tournament = allTorneos.find((item) => item.id === tournamentId) ?? null;
  const tournamentTeams = allEquipos.filter((team) => team.torneoId === tournamentId);
  const viewModel = useMemo(() => selectTeamsPageViewModel({
    torneoActivoId: tournamentId ?? null,
    tournamentName: tournament?.nombre ?? "",
    tournamentSlug: tournament?.slug ?? null,
    origin: typeof window === "undefined" ? null : window.location.origin,
    teams: allEquipos,
    search,
    statusFilter,
  }), [allEquipos, search, statusFilter, tournament?.nombre, tournament?.slug, tournamentId]);

  const saveTeam = async (draft: TeamDraft, saveAnother: boolean) => {
    if (selectedTeam) {
      await actualizarEquipo(selectedTeam.id, draft);
      showToast("Equipo actualizado", "success");
      return;
    }
    await agregarEquipo(tournamentId!, draft);
    showToast("Equipo registrado", "success");
    if (!saveAnother) setSelectedTeam(null);
  };

  const importTeams = (file?: File) => {
    if (!file) return;
    showToast(`Procesando ${file.name}...`, "info");
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const rows = readTeamsSpreadsheet(event.target?.result as ArrayBuffer);
        if (rows.length === 0) {
          showToast("El archivo esta vacio", "error");
          return;
        }
        let count = 0;
        for (const row of rows) {
          const name = row.Nombre || row.nombre || row.NOMBRE || row.Equipo || row.EQUIPO;
          const category = row.Categoria || row["Categoría"] || row.categoria || row.Grupo || row.grupo;
          const delegate = row.Delegado || row.delegado || row.Contacto || row.contacto;
          if (name) {
            await agregarEquipo(tournamentId!, {
              nombre: String(name).trim(),
              grupo: category ? String(category).trim() : "",
              delegado: delegate ? String(delegate).trim() : "",
            });
            count += 1;
          }
        }
        setImportOpen(false);
        showToast(`Se importaron ${count} equipos con exito`, "success");
      } catch (error) {
        console.error("Error importando archivo:", error);
        showToast("Error al leer el archivo. Asegurate de que sea Excel o CSV.", "error");
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleAction = (id: string, action: TeamAction) => {
    const team = tournamentTeams.find((item) => item.id === id);
    if (!team) return;
    if (action === "eliminar") {
      setPendingDelete(team);
      return;
    }
    if (action === "editar") {
      setSelectedTeam(team);
      setFormOpen(true);
      return;
    }
    if (action === "jugadores") {
      setSelectedTeam(team);
      setPlayersOpen(true);
      return;
    }
    if (action === "link") {
      const url = `${window.location.origin}/t/${tournament?.slug}/registro-equipo/${team.id}`;
      navigator.clipboard.writeText(url).then(() => showToast("Link publico copiado al portapapeles", "success")).catch(() => showToast("Error al copiar link", "error"));
    }
  };

  const closeForm = () => {
    setFormOpen(false);
    setSelectedTeam(null);
  };
  const closePlayers = () => {
    setPlayersOpen(false);
    setSelectedTeam(null);
  };
  const confirmDelete = async () => {
    if (!pendingDelete) return;
    await eliminarEquipo(pendingDelete.id);
    setPendingDelete(null);
    showToast("Equipo eliminado", "success");
  };

  if (!tournamentId) {
    return <PageContainer><PageHeader title="Selecciona un torneo" description="Abre un torneo desde la lista para gestionar sus equipos." breadcrumbs={[{ label: "Torneos", href: "/torneos" }]} actions={<Button onClick={onGoTorneos ?? (() => router.push("/torneos"))}>Ver torneos</Button>} /></PageContainer>;
  }

  return (
    <PageContainer as="section" aria-labelledby="teams-title">
      <PageHeader titleId="teams-title" title="Equipos" description="Administra los equipos participantes por torneo y categoría." breadcrumbs={[{ label: "Torneos", href: "/torneos" }, { label: "Equipos" }]} />
      <TeamsToolbar tournamentName={viewModel.tournamentName} search={search} statusFilter={statusFilter} onSearchChange={setSearch} onStatusFilterChange={(value) => setStatusFilter(value as TeamStatusFilter)} onCreate={() => { setSelectedTeam(null); setFormOpen(true); }} onImport={() => setImportOpen(true)} />
      <div className={styles.mainGrid}>
        <TeamsTable teams={viewModel.teams} onAction={handleAction} />
        <TeamsSummarySidebar summary={viewModel.summary} />
      </div>
      <EquipoDialog key={`${selectedTeam?.id ?? "new"}-${formOpen ? "open" : "closed"}`} open={formOpen} initialTeam={selectedTeam} onClose={closeForm} onSave={saveTeam} />
      <ImportTeamsDialog open={importOpen} onClose={() => setImportOpen(false)} onImport={importTeams} />
      <TeamPlayersDialog key={selectedTeam?.id ?? "no-team"} open={playersOpen} team={selectedTeam} onClose={closePlayers} onUpdate={(players) => { if (selectedTeam) void actualizarEquipo(selectedTeam.id, { jugadores: players }); }} />
      <DeleteTeamDialog team={pendingDelete} onCancel={() => setPendingDelete(null)} onConfirm={confirmDelete} />
    </PageContainer>
  );
}
