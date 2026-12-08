"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, LayoutGrid, Trophy } from "lucide-react";
import PageContainer from "../components/page/PageContainer";
import PageHeader from "../components/page/PageHeader";
import GroupStandings from "../components/standings/GroupStandings";
import type { StandingRow } from "../components/standings/StandingsTable";
import { Button, EmptyState, Notice } from "../ui";
import { useTorneosStore } from "../store/useTorneosStore";
import { showToast } from "../../../shared/ui/Toast";
import {
  applyTiebreakers,
  calculateGroupStandings,
  canCloseGroupStage,
  canGenerateKnockout,
  DEFAULT_POINTS_CONFIG,
  DEFAULT_TIEBREAKERS,
  generateKnockoutBracket,
  getQualifiedTeams,
} from "../utils/competitionEngine";
import styles from "./GruposPage.module.css";

type GruposPageProps = {
  torneoId?: string | string[] | null;
  onGoTorneos?: () => void;
  onNavigate?: (section: string) => void;
};

type Category = {
  id: string;
  torneoId: string;
  format: string;
  nombre: string;
  groupsCount?: number;
  qualifyPerGroup?: number;
  allowBestThirds?: boolean;
  bestThirdsCount?: number;
  crossingMethod?: string;
  tiebreakers?: typeof DEFAULT_TIEBREAKERS;
  pointsConfig?: typeof DEFAULT_POINTS_CONFIG;
};

type Match = {
  id: string;
  torneoId: string;
  categoriaId: string;
  grupo?: string | null;
  fase: string;
  source?: string;
  estado: string;
  equipoLocalId?: string | null;
  equipoVisitaId?: string | null;
  golesLocal?: number | null;
  golesVisita?: number | null;
  fechaHora?: string | null;
};

type Team = { id: string; torneoId: string; nombre: string; grupo?: string | null };

export default function GruposPage({ torneoId, onGoTorneos, onNavigate }: GruposPageProps) {
  const torneoActivoId = Array.isArray(torneoId) ? torneoId[0] : torneoId ?? null;
  const allPartidos: Match[] = useTorneosStore((state: { partidos: Match[] }) => state.partidos);
  const allEquipos: Team[] = useTorneosStore((state: { equipos: Team[] }) => state.equipos);
  const allCategorias: Category[] = useTorneosStore((state: { categorias: Category[] }) => state.categorias);
  const setPartidos = useTorneosStore((state) => state.setPartidos);
  const registrarBracketSeeded = useTorneosStore((state) => state.registrarBracketSeeded);
  const [activeCatId, setActiveCatId] = useState<string | null>(null);
  const [isGeneratingKnockout, setIsGeneratingKnockout] = useState(false);

  if (!torneoActivoId) {
    return (
      <PageContainer>
        <PageHeader title="Fase de Grupos" />
        <EmptyState
          headingLevel={2}
          icon={<LayoutGrid />}
          title="Selecciona un torneo"
          description="Abre un torneo para consultar la fase de grupos."
          action={onGoTorneos
            ? <Button onClick={onGoTorneos}>Ver torneos</Button>
            : <Button asChild><Link href="/torneos">Ver torneos</Link></Button>}
        />
      </PageContainer>
    );
  }

  const categorias = allCategorias.filter((category) => category.torneoId === torneoActivoId && category.format === "grupos_playoffs");
  if (categorias.length === 0) {
    return (
      <PageContainer>
        <PageHeader title="Fase de Grupos" />
        <EmptyState
          headingLevel={2}
          icon={<LayoutGrid />}
          title="Sin categorías de grupos"
          description={'Crea una categoría con formato "Grupos + Fase Final" para configurar esta etapa.'}
          action={<Button onClick={() => onNavigate?.("categorias")}>Ir a categorías</Button>}
        />
      </PageContainer>
    );
  }

  const activeCat = categorias.find((category) => category.id === activeCatId) ?? categorias[0];
  const matchesInTournament = allPartidos.filter((match) => match.torneoId === torneoActivoId);
  const partidos = matchesInTournament.filter((match) => match.categoriaId === activeCat.id);
  const groupMatches = partidos.filter((match) => match.fase === "grupos");
  const teamIds = new Set<string>();
  groupMatches.forEach((match) => {
    if (match.equipoLocalId) teamIds.add(match.equipoLocalId);
    if (match.equipoVisitaId) teamIds.add(match.equipoVisitaId);
  });
  const equipos = allEquipos.filter((team) => team.torneoId === torneoActivoId && teamIds.has(team.id));
  const config = {
    groupsCount: activeCat.groupsCount ?? 2,
    qualifyPerGroup: activeCat.qualifyPerGroup ?? 2,
    allowBestThirds: activeCat.allowBestThirds ?? false,
    bestThirdsCount: activeCat.bestThirdsCount ?? 0,
    tiebreakers: activeCat.tiebreakers ?? DEFAULT_TIEBREAKERS,
    pointsConfig: activeCat.pointsConfig ?? DEFAULT_POINTS_CONFIG,
  };

  const rawStandings = calculateGroupStandings(partidos, equipos, config.pointsConfig);
  const sortedStandings: Record<string, StandingRow[]> = {};
  Object.entries(rawStandings).forEach(([group, rows]) => {
    sortedStandings[group] = applyTiebreakers(rows, config.tiebreakers, partidos);
  });

  const groupLabels = [...new Set(equipos.map((team) => team.grupo).filter((group): group is string => typeof group === "string" && group.length > 0))].sort();
  const finalGroupLabels = groupLabels.length > 0 ? groupLabels : Object.keys(sortedStandings).sort();
  const closeCheck = canCloseGroupStage(groupMatches);
  const qualified = getQualifiedTeams(sortedStandings, config, partidos);
  const knockoutCheck = canGenerateKnockout(groupMatches, qualified);
  const existingKnockout = partidos.filter((match) => match.source === "knockout");
  const canMaterializeKnockout = knockoutCheck.ok && !isGeneratingKnockout;

  const handleGenerateKnockout = async () => {
    if (!knockoutCheck.ok) {
      showToast(knockoutCheck.reason ?? "La fase final todavía no está lista.", "error");
      return;
    }
    if (existingKnockout.length > 0) {
      showToast("La fase final ya fue generada para esta categoría.", "info");
      onNavigate?.("fase_final");
      return;
    }
    setIsGeneratingKnockout(true);
    try {
      const matches = generateKnockoutBracket(qualified, { ...config, torneoId: torneoActivoId, categoriaId: activeCat.id });
      const preserved = matchesInTournament.filter((match) => !(match.categoriaId === activeCat.id && match.source === "knockout"));
      await setPartidos(torneoActivoId, [...preserved, ...matches]);
      await registrarBracketSeeded({ torneoId: torneoActivoId, seededTeams: qualified, matches, method: activeCat.crossingMethod ?? "seeded" });
      showToast("Fase final generada con los clasificados de esta categoría.", "success");
      onNavigate?.("fase_final");
    } finally {
      setIsGeneratingKnockout(false);
    }
  };

  const completedMatches = groupMatches.filter((match) => match.estado === "finalizado").length;
  const canOpenFinal = canMaterializeKnockout || existingKnockout.length > 0;

  return (
    <PageContainer>
      <PageHeader
        title="Fase de Grupos"
        description={`${finalGroupLabels.length} grupo${finalGroupLabels.length !== 1 ? "s" : ""} · ${completedMatches}/${groupMatches.length} partidos jugados`}
        actions={(
          <Button
            onClick={handleGenerateKnockout}
            disabled={!canOpenFinal}
            loading={isGeneratingKnockout}
            title={knockoutCheck.reason ?? undefined}
            leadingIcon={<Trophy />}
            trailingIcon={<ArrowRight />}
          >
            {isGeneratingKnockout ? "Generando..." : existingKnockout.length > 0 ? "Ver fase final" : "Generar fase final"}
          </Button>
        )}
      />

      {!closeCheck.ok && <Notice tone="warning">{closeCheck.reason}</Notice>}
      {closeCheck.ok && <Notice tone="success">Todos los partidos finalizaron. {qualified.length} equipos clasificaron a la fase final.</Notice>}

      {categorias.length > 1 && (
        <div className={styles.categories} aria-label="Categorías">
          {categorias.map((category) => (
            <Button
              key={category.id}
              variant={activeCat.id === category.id ? "secondary" : "ghost"}
              aria-pressed={activeCat.id === category.id}
              onClick={() => setActiveCatId(category.id)}
            >
              {category.nombre}
            </Button>
          ))}
        </div>
      )}

      {finalGroupLabels.length > 0 ? (
        <div className={styles.groups}>
          {finalGroupLabels.map((label, index) => (
            <GroupStandings
              key={label}
              label={label}
              rows={sortedStandings[label] ?? []}
              matches={partidos}
              teams={equipos}
              qualifyCount={config.qualifyPerGroup}
              defaultOpen={index === 0}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          headingLevel={2}
          icon={<LayoutGrid />}
          title="Sin grupos configurados"
          description="Genera el fixture de grupos desde Gestión de Partidos para cargar los equipos y sus partidos."
          action={<Button onClick={() => onNavigate?.("gestion-partidos")}>Ir a gestión de partidos</Button>}
        />
      )}

      {qualified.length > 0 && (
        <section className={styles.qualifiedSection} aria-labelledby="qualified-heading">
          <div className={styles.qualifiedHeader}>
            <Trophy size={18} aria-hidden="true" />
            <h2 id="qualified-heading">Clasificados a la fase final</h2>
            <span>{qualified.length} equipos</span>
          </div>
          <ul className={styles.qualifiedList}>
            {qualified.map((team) => (
              <li key={team.equipoId} className={styles.qualifiedTeam}>
                <span className={styles.seed}>{team.qualifyType}</span>
                <span className={styles.qualifiedInfo}>
                  <span className={styles.qualifiedName}>{team.nombre}</span>
                  <span className={styles.qualifiedMeta}>Grupo {team.group} · {team.pts} pts</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </PageContainer>
  );
}
