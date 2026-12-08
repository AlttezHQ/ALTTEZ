"use client";

import Link from "next/link";
import { BarChart3 } from "lucide-react";
import PageContainer from "../components/page/PageContainer";
import PageHeader from "../components/page/PageHeader";
import StandingsTable from "../components/standings/StandingsTable";
import type { StandingRow } from "../components/standings/StandingsTable";
import { Button, EmptyState, Notice } from "../ui";
import { useTorneosStore } from "../store/useTorneosStore";
import { calcularPosiciones } from "../utils/fixturesEngine";
import styles from "./EstadisticasPage.module.css";

type EstadisticasPageProps = {
  torneoId?: string | string[] | null;
  onGoTorneos?: () => void;
};

type Tournament = { id: string; nombre: string; formato?: string };
type Team = { id: string; torneoId: string; nombre: string; grupo?: string | null };
type Match = { torneoId: string; estado?: string; status?: string };

export default function EstadisticasPage({ torneoId, onGoTorneos }: EstadisticasPageProps) {
  const torneoActivoId = Array.isArray(torneoId) ? torneoId[0] : torneoId ?? null;
  const allTorneos: Tournament[] = useTorneosStore((state: { torneos: Tournament[] }) => state.torneos);
  const allEquipos: Team[] = useTorneosStore((state: { equipos: Team[] }) => state.equipos);
  const allPartidos: Match[] = useTorneosStore((state: { partidos: Match[] }) => state.partidos);

  if (!torneoActivoId) {
    return (
      <PageContainer>
        <PageHeader title="Estadísticas" />
        <EmptyState
          headingLevel={2}
          icon={<BarChart3 />}
          title="Selecciona un torneo"
          description="Abre un torneo para consultar sus estadísticas."
          action={onGoTorneos
            ? <Button onClick={onGoTorneos}>Ver torneos</Button>
            : <Button asChild><Link href="/torneos">Ver torneos</Link></Button>}
        />
      </PageContainer>
    );
  }

  const torneo = allTorneos.find((tournament) => tournament.id === torneoActivoId) ?? null;
  const equipos = allEquipos.filter((team) => team.torneoId === torneoActivoId);
  const partidos = allPartidos.filter((match) => match.torneoId === torneoActivoId);
  const finalizados = partidos.filter((match) => match.estado === "finalizado").length;

  if (equipos.length === 0) {
    return (
      <PageContainer>
        <PageHeader title="Estadísticas" />
        <EmptyState
          headingLevel={2}
          icon={<BarChart3 />}
          title="Sin equipos"
          description="Agrega equipos y registra resultados para consultar la tabla de posiciones."
          action={<Button asChild><Link href={`/torneos/${torneoActivoId}/equipos`}>Ir a equipos</Link></Button>}
        />
      </PageContainer>
    );
  }

  const posiciones: StandingRow[] = calcularPosiciones(partidos, equipos);
  const grupos = torneo?.formato === "grupos_playoffs"
    ? [...new Set(equipos.map((team) => team.grupo).filter((group): group is string => typeof group === "string" && group.length > 0))]
    : [];

  return (
    <PageContainer>
      <PageHeader
        title="Estadísticas"
        description={`${torneo?.nombre ?? "Torneo"} · ${finalizados} partido${finalizados !== 1 ? "s" : ""} jugado${finalizados !== 1 ? "s" : ""}`}
      />
      {finalizados === 0 && (
        <Notice tone="info">Registra resultados en la sección Fixtures para ver la tabla de posiciones actualizada.</Notice>
      )}
      <div className={styles.tables}>
        {grupos.length > 0 ? grupos.map((group) => {
          const teamIds = new Set(equipos.filter((team) => team.grupo === group).map((team) => team.id));
          const groupRows = posiciones.filter((position) => teamIds.has(position.equipoId));
          return (
            <section key={group} aria-labelledby={`stats-group-${group}`}>
              <h2 className={styles.groupHeading} id={`stats-group-${group}`}>Grupo {group}</h2>
              <StandingsTable rows={groupRows} qualifiedCount={null} label={`Estadísticas del grupo ${group}`} />
            </section>
          );
        }) : (
          <StandingsTable rows={posiciones} qualifiedCount={null} label="Estadísticas del torneo" />
        )}
      </div>
    </PageContainer>
  );
}
