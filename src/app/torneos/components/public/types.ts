export type PublicViewStatus = "loading" | "ready" | "notFound";

export type PublicSponsor = {
  nombre: string;
  logo?: string | null;
};

export type PublicTournament = {
  nombre: string;
  deporte?: string | null;
  temporada?: string | null;
  formato?: string | null;
  fechaInicio?: string | null;
  fechaFin?: string | null;
  sedePrincipal?: string | null;
  organizador?: string | null;
  slug?: string | null;
  publicado?: boolean;
  descripcion?: string | null;
  portada?: string | null;
  perfil?: string | null;
  contacto?: string | null;
  premios?: string | null;
  patrocinadores?: PublicSponsor[];
  reglamentoUrl?: string | null;
  vistasCount?: number;
};

export type PublicTeam = {
  id: string;
  nombre: string;
  logo?: string | null;
  escudo?: string | null;
  color?: string | null;
  grupo?: string | null;
  categoriaId?: string | null;
  categoriaNombre?: string | null;
};

export type PublicMatch = {
  id: string;
  categoriaId?: string | null;
  categoriaNombre?: string | null;
  fase?: string | null;
  ronda?: number | string | null;
  grupo?: string | null;
  equipoLocalId: string;
  equipoVisitaId: string;
  golesLocal?: number | null;
  golesVisita?: number | null;
  estado?: string | null;
  fechaHora?: string | null;
  cancha?: string | null;
  lugar?: string | null;
  orden?: number | null;
  source?: string | null;
};

export type PublicCategory = {
  id: string;
  nombre?: string | null;
  format?: string | null;
  pointsConfig?: { win?: number; draw?: number; loss?: number } | null;
  tiebreakers?: string[] | null;
};

export type PublicStandingRow = {
  equipoId: string;
  nombre: string;
  pj: number;
  pg: number;
  pe: number;
  pp: number;
  gf: number;
  gc: number;
  dg: number;
  pts: number;
};

export type PublicStandings =
  | { type: "single"; hasResults: boolean; data: PublicStandingRow[] }
  | { type: "groups"; hasResults: boolean; data: Record<string, PublicStandingRow[]> };
