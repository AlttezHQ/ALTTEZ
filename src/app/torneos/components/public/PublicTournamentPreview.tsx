"use client";

import { useMemo, useState } from "react";
import { applyTiebreakers, calculateGroupStandings, DEFAULT_POINTS_CONFIG, DEFAULT_TIEBREAKERS } from "../../utils/competitionEngine";
import { Field, NativeSelect } from "../../ui";
import PublicTournamentView from "./PublicTournamentView";
import type { PublicCategory, PublicMatch, PublicStandings, PublicTeam, PublicTournament, PublicViewStatus } from "./types";
import styles from "./PublicTournamentPreview.module.css";

type PreviewState = "full" | "fresh" | "scheduled" | "loading" | "notFound";

type PreviewData = {
  tournament: PublicTournament;
  teams: PublicTeam[];
  matches: PublicMatch[];
  categories: PublicCategory[];
  status: PublicViewStatus;
};

const PREVIEW_STATE_BY_VALUE: Record<string, PreviewState> = {
  fresh: "fresh",
  scheduled: "scheduled",
  full: "full",
  loading: "loading",
  notFound: "notFound",
};

const teamNames = [
  "Atlético del Parque", "Unión Central", "Deportivo Norte", "Club Social Sur",
  "Estrella del Valle", "Juventud del Río", "Sportivo Central", "Barrio Unido",
  "Defensores del Oeste", "Nueva Esperanza", "San Martín", "Los Pinos",
];
const previewCategory: PublicCategory = { id: "general", nombre: "General", format: "grupos_playoffs" };
const sampleTeams: PublicTeam[] = teamNames.map((nombre, index) => ({
  id: `team-${index + 1}`,
  nombre,
  grupo: index < 6 ? "A" : "B",
  categoriaId: previewCategory.id,
  categoriaNombre: previewCategory.nombre,
}));

const playedScores: [number, number][] = [[2, 0], [1, 1], [0, 1], [3, 1], [2, 2], [1, 0]];
const playedMatches: PublicMatch[] = playedScores.map(([golesLocal, golesVisita], index) => {
  const groupStart = index < 3 ? 0 : 6;
  return {
    id: `match-${index + 1}`,
    categoriaId: previewCategory.id,
    fase: "grupos",
    ronda: index + 1,
    grupo: index < 3 ? "A" : "B",
    equipoLocalId: sampleTeams[groupStart + (index % 3) * 2].id,
    equipoVisitaId: sampleTeams[groupStart + (index % 3) * 2 + 1].id,
    golesLocal,
    golesVisita,
    estado: "finalizado",
    fechaHora: `2027-03-${String(index + 1).padStart(2, "0")}T16:00:00`,
    cancha: "Cancha Municipal",
    source: "group",
  };
});

const scheduledMatch: PublicMatch = {
  id: "match-scheduled",
  categoriaId: previewCategory.id,
  fase: "grupos",
  ronda: 1,
  grupo: "A",
  equipoLocalId: sampleTeams[0].id,
  equipoVisitaId: sampleTeams[1].id,
  estado: "programado",
  fechaHora: "2027-03-06T16:00:00",
  cancha: "Cancha Municipal",
  source: "group",
};

const fullTournament: PublicTournament = {
  nombre: "Copa Regional de Fútbol",
  deporte: "Fútbol",
  temporada: "Temporada 2027",
  formato: "grupos_playoffs",
  fechaInicio: "2027-03-01",
  fechaFin: "2027-03-21",
  sedePrincipal: "Complejo Deportivo Municipal",
  organizador: "Liga Regional del Valle",
  descripcion: "Encuentro anual de clubes de la región. Las jornadas reúnen a equipos de distintas localidades.",
  premios: "Copa para el campeón y medallas para los finalistas.",
  contacto: "info@ligaregional.example",
  portada: "/brand/hero-stadium-bg.png",
  perfil: "/branding/alttez-symbol-transparent.png",
  patrocinadores: [{ nombre: "Cooperativa del Valle" }, { nombre: "Centro Médico Unión" }],
  reglamentoUrl: "https://example.com/reglamento",
};

const freshTournament: PublicTournament = {
  nombre: "Copa Barrio de Prueba",
  deporte: "Fútbol",
  temporada: "2027",
  formato: "todos_contra_todos",
  fechaInicio: "2027-03-01",
  fechaFin: "2027-03-07",
  sedePrincipal: "Cancha Municipal",
  organizador: "Liga Demo ALTTEZ",
  descripcion: null,
  premios: null,
  contacto: null,
  patrocinadores: [],
};

const scheduledTournament: PublicTournament = {
  ...freshTournament,
  nombre: "Copa de Apertura",
  premios: "Premios anunciados próximamente.",
};

function buildPreviewData(state: PreviewState): PreviewData | null {
  if (state === "loading" || state === "notFound") return null;
  if (state === "fresh") {
    return { tournament: freshTournament, teams: sampleTeams.slice(0, 2), matches: [], categories: [{ ...previewCategory, format: "todos_contra_todos" }], status: "ready" };
  }
  if (state === "scheduled") {
    return { tournament: scheduledTournament, teams: sampleTeams.slice(0, 2), matches: [scheduledMatch], categories: [{ ...previewCategory, format: "todos_contra_todos" }], status: "ready" };
  }
  return { tournament: fullTournament, teams: sampleTeams, matches: playedMatches, categories: [previewCategory], status: "ready" };
}

function buildPreviewStandings(data: PreviewData | null): Record<string, PublicStandings> {
  if (!data) return {};
  const grouped = calculateGroupStandings(data.matches, data.teams, DEFAULT_POINTS_CONFIG);
  return {
    [previewCategory.id]: {
      type: "groups",
      hasResults: data.matches.some((match) => match.fase === "grupos" && match.estado === "finalizado" && match.golesLocal != null && match.golesVisita != null),
      data: Object.fromEntries(Object.entries(grouped).map(([group, rows]) => [
        group,
        applyTiebreakers(rows, DEFAULT_TIEBREAKERS, data.matches),
      ])),
    },
  };
}

export default function PublicTournamentPreview() {
  const [state, setState] = useState<PreviewState>("fresh");
  const data = useMemo(() => buildPreviewData(state), [state]);
  const standings = useMemo(() => buildPreviewStandings(data), [data]);
  const status: PublicViewStatus = state === "loading" || state === "notFound" ? state : "ready";

  const copyPreviewLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      return true;
    } catch {
      return false;
    }
  };

  const shareWhatsApp = () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(`Mira ${data?.tournament.nombre ?? "este torneo"}: ${window.location.href}`)}`, "_blank", "noopener,noreferrer");
  };

  return (
    <>
      <aside className={styles.controls} aria-label="Controles de vista previa">
        <Field label="Estado de la vista previa">
          <NativeSelect value={state} onChange={(event) => {
            const nextState = PREVIEW_STATE_BY_VALUE[event.target.value];
            if (nextState) setState(nextState);
          }}>
            <option value="fresh">Publicado recién creado</option>
            <option value="scheduled">Publicado con partido sin resultado</option>
            <option value="full">Torneo completo</option>
            <option value="loading">Cargando</option>
            <option value="notFound">No encontrado</option>
          </NativeSelect>
        </Field>
      </aside>
      <PublicTournamentView
        tournament={data?.tournament ?? null}
        teams={data?.teams ?? []}
        matches={data?.matches ?? []}
        standings={standings}
        categories={data?.categories ?? []}
        status={status}
        initialTab="fixture"
        onCopyLink={copyPreviewLink}
        onShareWhatsApp={shareWhatsApp}
      />
    </>
  );
}
