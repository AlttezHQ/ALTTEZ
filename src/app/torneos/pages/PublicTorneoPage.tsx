"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { applyTiebreakers, calculateGroupStandings, DEFAULT_POINTS_CONFIG, DEFAULT_TIEBREAKERS } from "../utils/competitionEngine";
import { getTorneoPublico } from "../services/torneosService";
import PublicTournamentView from "../components/public/PublicTournamentView";
import type { PublicStandings, PublicTournament, PublicTeam, PublicMatch, PublicCategory } from "../components/public/types";

type PublicData = {
  torneo: PublicTournament;
  equipos: PublicTeam[];
  partidos: PublicMatch[];
  categorias: PublicCategory[];
};
type LoadState = { status: "loading" | "notFound"; data: null } | { status: "ready"; data: PublicData };

function buildStandings(data: PublicData): Record<string, PublicStandings> {
  const hasCategories = data.categorias.length > 0;
  const targets = hasCategories
    ? data.categorias
    : [{ id: "all", format: data.torneo.formato, pointsConfig: DEFAULT_POINTS_CONFIG, tiebreakers: DEFAULT_TIEBREAKERS }];

  return Object.fromEntries(targets.map((category) => {
    const categoryId = String(category.id);
    const teams = hasCategories
      ? data.equipos.filter((team) => team.categoriaId === category.id || team.grupo === category.nombre)
      : data.equipos;
    const matches = hasCategories
      ? data.partidos.filter((match) => match.categoriaId === category.id)
      : data.partidos;
    const grouped = calculateGroupStandings(matches, teams, category.pointsConfig ?? DEFAULT_POINTS_CONFIG);
    const isGroups = category.format === "grupos_playoffs" || data.torneo.formato === "grupos_playoffs";
    const hasResults = matches.some((match) => match.fase === "grupos" && match.estado === "finalizado" && match.golesLocal != null && match.golesVisita != null);

    if (isGroups) {
      return [categoryId, {
        type: "groups",
        hasResults,
        data: Object.fromEntries(Object.entries(grouped).map(([group, rows]) => [
          group,
          applyTiebreakers(rows, category.tiebreakers ?? DEFAULT_TIEBREAKERS, matches),
        ])),
      } satisfies PublicStandings];
    }

    const generalRows = Object.entries(grouped).find(([group]) => group === "General")?.[1] ?? [];
    return [categoryId, {
      type: "single",
      hasResults,
      data: applyTiebreakers(generalRows, category.tiebreakers ?? DEFAULT_TIEBREAKERS, matches),
    } satisfies PublicStandings];
  }));
}

function initialTab(value: string | null): string {
  if (value === "tabla" || value === "equipos" || value === "info") return value;
  return "fixture";
}

export default function PublicTorneoPage() {
  const { slug } = useParams<{ slug: string }>();
  const searchParams = useSearchParams();
  const selectedTab = initialTab(searchParams.get("tab"));
  return <PublicTournamentLoader key={slug} slug={slug} initialTab={selectedTab} />;
}

function PublicTournamentLoader({ slug, initialTab: selectedTab }: { slug: string; initialTab: string }) {
  const [loadState, setLoadState] = useState<LoadState>({ status: "loading", data: null });

  useEffect(() => {
    let active = true;
    getTorneoPublico(slug).then((result: PublicData | null) => {
      if (!active) return;
      setLoadState(result?.torneo ? { status: "ready", data: result } : { status: "notFound", data: null });
    }).catch(() => {
      if (active) setLoadState({ status: "notFound", data: null });
    });

    return () => { active = false; };
  }, [slug]);

  const data = loadState.status === "ready" ? loadState.data : null;
  const standings = useMemo(() => data ? buildStandings(data) : {}, [data]);
  const publicUrl = typeof window === "undefined" ? "" : `${window.location.origin}/t/${slug}`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`Mira ${data?.torneo.nombre ?? "este torneo"}: ${publicUrl}`)}`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(publicUrl);
      return true;
    } catch {
      return false;
    }
  };

  const shareWhatsApp = () => {
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <PublicTournamentView
      key={selectedTab}
      tournament={data?.torneo ?? null}
      teams={data?.equipos ?? []}
      matches={data?.partidos ?? []}
      standings={standings}
      categories={data?.categorias ?? []}
      status={loadState.status}
      initialTab={selectedTab}
      onCopyLink={copyLink}
      onShareWhatsApp={shareWhatsApp}
    />
  );
}
