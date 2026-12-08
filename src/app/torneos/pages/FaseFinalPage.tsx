"use client";

import { useState } from "react";
import Link from "next/link";
import { Trophy } from "lucide-react";
import type { KnockoutMatch, KnockoutTeam } from "../components/bracket/types";
import PageContainer from "../components/page/PageContainer";
import PageHeader from "../components/page/PageHeader";
import MatchListItem from "../components/bracket/MatchListItem";
import KnockoutResultDialog from "../components/bracket/KnockoutResultDialog";
import { Badge, Button, EmptyState, Notice } from "../ui";
import { useTorneosStore } from "../store/useTorneosStore";
import { advanceKnockoutWinner } from "../utils/competitionEngine";
import styles from "./FaseFinalPage.module.css";

type FaseFinalPageProps = {
  torneoId?: string | string[] | null;
  onGoTorneos?: () => void;
};

type Category = { id: string; torneoId: string; format: string; nombre: string };
type Phase = "octavos" | "cuartos" | "semis" | "final";
const PHASES: Phase[] = ["octavos", "cuartos", "semis", "final"];
const PHASE_LABELS: Record<Phase, string> = {
  octavos: "Octavos de final",
  cuartos: "Cuartos de final",
  semis: "Semifinales",
  final: "Final",
};

export default function FaseFinalPage({ torneoId, onGoTorneos }: FaseFinalPageProps) {
  const torneoActivoId = Array.isArray(torneoId) ? torneoId[0] : torneoId ?? null;
  const allPartidos: KnockoutMatch[] = useTorneosStore((state: { partidos: KnockoutMatch[] }) => state.partidos);
  const allEquipos: KnockoutTeam[] = useTorneosStore((state: { equipos: KnockoutTeam[] }) => state.equipos);
  const allCategorias: Category[] = useTorneosStore((state: { categorias: Category[] }) => state.categorias);
  const setPartidos = useTorneosStore((state) => state.setPartidos);
  const [activeCatId, setActiveCatId] = useState<string | null>(null);
  const [resultMatch, setResultMatch] = useState<KnockoutMatch | null>(null);

  if (!torneoActivoId) {
    return (
      <PageContainer>
        <PageHeader title="Fase final" />
        <EmptyState
          icon={<Trophy />}
          title="Selecciona un torneo"
          description="Abre un torneo para consultar la fase final."
          action={onGoTorneos
            ? <Button onClick={onGoTorneos}>Ver torneos</Button>
            : <Button asChild><Link href="/torneos">Ver torneos</Link></Button>}
        />
      </PageContainer>
    );
  }

  const categorias = allCategorias.filter((category) => category.torneoId === torneoActivoId && (category.format === "grupos_playoffs" || category.format === "eliminacion"));
  if (categorias.length === 0) {
    return (
      <PageContainer>
        <PageHeader title="Fase final" />
        <EmptyState
          icon={<Trophy />}
          title="Sin fase final"
          description="Crea una categoría de eliminación directa o de grupos con fase final para continuar."
          action={<Button asChild><Link href={`/torneos/${torneoActivoId}/categorias`}>Ir a categorías</Link></Button>}
        />
      </PageContainer>
    );
  }

  const activeCat = categorias.find((category) => category.id === activeCatId) ?? categorias[0];
  const partidos = allPartidos.filter((match) => match.torneoId === torneoActivoId && match.categoriaId === activeCat.id && match.source === "knockout");
  const equipos = allEquipos.filter((team) => team.torneoId === torneoActivoId);

  if (partidos.length === 0) {
    const nextHref = activeCat.format === "grupos_playoffs"
      ? `/torneos/${torneoActivoId}/grupos`
      : `/torneos/${torneoActivoId}/gestion-partidos`;
    const nextLabel = activeCat.format === "grupos_playoffs" ? "Ir a fase de grupos" : "Ir a gestión de partidos";
    const nextStep = activeCat.format === "grupos_playoffs"
      ? "Finaliza los partidos de grupo y genera la fase final desde Fase de Grupos."
      : "Genera el fixture de eliminación desde Gestión de Partidos para crear las llaves.";
    return (
      <PageContainer>
        <PageHeader title="Fase final" description={`Llaves eliminatorias de la categoría ${activeCat.nombre}`} />
        <EmptyState
          icon={<Trophy />}
          title="Fase final no generada"
          description={nextStep}
          action={<Button asChild><Link href={nextHref}>{nextLabel}</Link></Button>}
        />
      </PageContainer>
    );
  }

  const matchesByPhase: Record<Phase, KnockoutMatch[]> = { octavos: [], cuartos: [], semis: [], final: [] };
  partidos.forEach((match) => {
    const phase = PHASES.find((candidate) => candidate === match.fase);
    if (phase) matchesByPhase[phase].push(match);
  });
  const activePhases = PHASES.filter((phase) => matchesByPhase[phase].length > 0);
  const completedCount = partidos.filter((match) => match.estado === "finalizado").length;

  const saveKnockoutResult = async (match: KnockoutMatch, localGoals: number, visitorGoals: number, winnerId: string) => {
    await useTorneosStore.getState().registrarResultado(match.id, localGoals, visitorGoals);
    if (winnerId) {
      const storeState = useTorneosStore.getState();
      const tournamentMatches = storeState.partidos.filter((item: KnockoutMatch) => item.torneoId === torneoActivoId);
      const categoryMatches = tournamentMatches.filter((item: KnockoutMatch) => item.categoriaId === activeCat.id && item.source === "knockout");
      const nextCategoryMatches = advanceKnockoutWinner(categoryMatches, match.id, winnerId);
      const targetMatch = nextCategoryMatches.find((next: KnockoutMatch) => {
        const current = categoryMatches.find((previous: KnockoutMatch) => previous.id === next.id);
        if (!current || next.id === match.id) return false;
        const changedSlot = current.equipoLocalId !== next.equipoLocalId || current.equipoVisitaId !== next.equipoVisitaId;
        const containsWinner = next.equipoLocalId === winnerId || next.equipoVisitaId === winnerId;
        return changedSlot && containsWinner;
      });

      const preserved = tournamentMatches.filter((item: KnockoutMatch) => !(item.categoriaId === activeCat.id && item.source === "knockout"));
      await setPartidos(torneoActivoId, [...preserved, ...nextCategoryMatches]);

      if (targetMatch) {
        await storeState.registrarAvanceFase({
          torneoId: torneoActivoId,
          matchId: match.id,
          winnerTeamId: winnerId,
          fromPhase: match.fase,
          toPhase: targetMatch.fase,
          targetMatchId: targetMatch.id,
        });
      }
    }
    setResultMatch(null);
  };

  return (
    <PageContainer>
      <PageHeader
        title="Fase final"
        description={`Llaves eliminatorias de la categoría ${activeCat.nombre}`}
      />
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
      <Notice tone={completedCount === partidos.length ? "success" : "info"}>
        {completedCount === partidos.length
          ? "Todos los partidos de la fase final finalizaron."
          : `${completedCount} de ${partidos.length} partidos de la fase final finalizados.`}
      </Notice>
      <div className={styles.bracketRegion} role="region" aria-label="Llaves eliminatorias" tabIndex={0}>
        <div className={styles.rounds}>
          {activePhases.map((phase) => {
            const phaseMatches = [...matchesByPhase[phase]].sort((first, second) => first.orden - second.orden);
            return (
              <section className={styles.round} key={phase} aria-labelledby={`round-${phase}`}>
                <div className={styles.roundHeading}>
                  <h2 id={`round-${phase}`}>{PHASE_LABELS[phase]}</h2>
                  <Badge tone="neutral">{phaseMatches.length} partidos</Badge>
                </div>
                <ul className={styles.matchList}>
                  {phaseMatches.map((match) => (
                    <MatchListItem key={match.id} match={match} teams={equipos} onRegisterResult={setResultMatch} />
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </div>
      {resultMatch && (
        <KnockoutResultDialog
          key={resultMatch.id}
          match={resultMatch}
          teams={equipos}
          onClose={() => setResultMatch(null)}
          onSave={(localGoals, visitorGoals, winnerId) => saveKnockoutResult(resultMatch, localGoals, visitorGoals, winnerId)}
        />
      )}
    </PageContainer>
  );
}
