import {
  MATCH_STATUS,
  normalizeMatchStatus,
} from "../../domain/fixtureState.js";

export type EntityId = string | number;
export type OperationsNow = Date | string | number;

export type TournamentRecord = {
  id: EntityId;
  nombre?: string;
  [key: string]: unknown;
};

export type TeamRecord = {
  id: EntityId;
  torneoId?: EntityId;
  nombre?: string;
  jugadores?: readonly unknown[];
  [key: string]: unknown;
};

export type MatchRecord = {
  id: EntityId;
  torneoId?: EntityId;
  status?: string | null;
  estado?: string | null;
  fechaHora?: Date | string | number | null;
  equipoLocalId?: EntityId | null;
  equipoVisitaId?: EntityId | null;
  sedeId?: EntityId | null;
  lugar?: string | null;
  [key: string]: unknown;
};

export type VenueRecord = {
  id: EntityId;
  torneoId?: EntityId;
  nombre?: string;
  [key: string]: unknown;
};

export type TournamentChildRecord = {
  id: EntityId;
  torneoId?: EntityId;
  [key: string]: unknown;
};

export type TournamentOperationsState = {
  torneos?: readonly TournamentRecord[];
  equipos?: readonly TeamRecord[];
  partidos?: readonly MatchRecord[];
  sedes?: readonly VenueRecord[];
  categorias?: readonly TournamentChildRecord[];
  arbitros?: readonly TournamentChildRecord[];
};

export type MatchStatusCounts = {
  draft: number;
  scheduled: number;
  preMatch: number;
  inPlay: number;
  completed: number;
};

export type UpcomingMatch = {
  match: MatchRecord;
  startsAtTimestamp: number;
  localTeam: TeamRecord | null;
  awayTeam: TeamRecord | null;
  venue: VenueRecord | null;
  locationLabel: string | null;
};

export type TournamentOperations = {
  tournament: TournamentRecord;
  teams: TeamRecord[];
  matches: MatchRecord[];
  venues: VenueRecord[];
  categories: TournamentChildRecord[];
  referees: TournamentChildRecord[];
  indexes: {
    teamsById: Map<EntityId, TeamRecord>;
    venuesById: Map<EntityId, VenueRecord>;
  };
  metrics: {
    teamCount: number;
    rosterEntryCount: number;
    matchCount: number;
    datedMatchCount: number;
    undatedMatchCount: number;
    categoryCount: number;
    venueCount: number;
    refereeCount: number;
    matchStatusCounts: MatchStatusCounts;
    upcomingMatchCount: number;
  };
  upcomingMatches: UpcomingMatch[];
};

function asList<T>(value: readonly T[] | undefined): readonly T[] {
  return Array.isArray(value) ? value : [];
}

function parseTimestamp(value: Date | string | number | null | undefined): number | null {
  if (value === null || value === undefined || value === "") return null;
  const timestamp = value instanceof Date ? value.getTime() : new Date(value).getTime();
  return Number.isFinite(timestamp) ? timestamp : null;
}

function requireTimestamp(now: OperationsNow): number {
  const timestamp = now instanceof Date ? now.getTime() : new Date(now).getTime();
  if (!Number.isFinite(timestamp)) {
    throw new TypeError("selectTournamentOperations requiere un valor `now` valido");
  }
  return timestamp;
}

/**
 * Deriva el modelo de lectura del canvas Operaciones sin efectos secundarios.
 *
 * La URL entrega `torneoId`; este selector no usa `torneoActivoId` como fallback.
 * `now` es obligatorio para que las clasificaciones temporales sean deterministas.
 * No calcula readiness, alertas, tendencias ni capacidades que no existan en datos.
 */
export function selectTournamentOperations(
  state: TournamentOperationsState,
  torneoId: EntityId | null | undefined,
  now: OperationsNow,
): TournamentOperations | null {
  const nowTimestamp = requireTimestamp(now);
  if (torneoId === null || torneoId === undefined || torneoId === "") return null;

  const tournament = asList(state?.torneos).find((item) => item.id === torneoId) ?? null;
  if (!tournament) return null;

  const teams = asList(state?.equipos).filter((item) => item.torneoId === torneoId);
  const matches = asList(state?.partidos).filter((item) => item.torneoId === torneoId);
  const venues = asList(state?.sedes).filter((item) => item.torneoId === torneoId);
  const categories = asList(state?.categorias).filter((item) => item.torneoId === torneoId);
  const referees = asList(state?.arbitros).filter((item) => item.torneoId === torneoId);

  const teamsById = new Map<EntityId, TeamRecord>(teams.map((team) => [team.id, team]));
  const venuesById = new Map<EntityId, VenueRecord>(venues.map((venue) => [venue.id, venue]));

  const matchStatusCounts: MatchStatusCounts = {
    draft: 0,
    scheduled: 0,
    preMatch: 0,
    inPlay: 0,
    completed: 0,
  };

  let datedMatchCount = 0;
  const upcomingMatches: UpcomingMatch[] = [];

  for (const match of matches) {
    const status = normalizeMatchStatus(match.status ?? match.estado);
    if (status === MATCH_STATUS.SCHEDULED) matchStatusCounts.scheduled += 1;
    else if (status === MATCH_STATUS.PRE_MATCH) matchStatusCounts.preMatch += 1;
    else if (status === MATCH_STATUS.IN_PLAY) matchStatusCounts.inPlay += 1;
    else if (status === MATCH_STATUS.COMPLETED) matchStatusCounts.completed += 1;
    else matchStatusCounts.draft += 1;

    const startsAtTimestamp = parseTimestamp(match.fechaHora);
    if (startsAtTimestamp === null) continue;
    datedMatchCount += 1;

    const isConfirmedUpcoming =
      status === MATCH_STATUS.SCHEDULED || status === MATCH_STATUS.PRE_MATCH;
    if (startsAtTimestamp <= nowTimestamp || !isConfirmedUpcoming) continue;

    const venue = match.sedeId !== null && match.sedeId !== undefined
      ? venuesById.get(match.sedeId) ?? null
      : null;
    upcomingMatches.push({
      match,
      startsAtTimestamp,
      localTeam: match.equipoLocalId !== null && match.equipoLocalId !== undefined
        ? teamsById.get(match.equipoLocalId) ?? null
        : null,
      awayTeam: match.equipoVisitaId !== null && match.equipoVisitaId !== undefined
        ? teamsById.get(match.equipoVisitaId) ?? null
        : null,
      venue,
      locationLabel: match.lugar || venue?.nombre || null,
    });
  }

  upcomingMatches.sort((left, right) => left.startsAtTimestamp - right.startsAtTimestamp);

  const rosterEntryCount = teams.reduce(
    (total, team) => total + (Array.isArray(team.jugadores) ? team.jugadores.length : 0),
    0,
  );

  return {
    tournament,
    teams,
    matches,
    venues,
    categories,
    referees,
    indexes: { teamsById, venuesById },
    metrics: {
      teamCount: teams.length,
      rosterEntryCount,
      matchCount: matches.length,
      datedMatchCount,
      undatedMatchCount: matches.length - datedMatchCount,
      categoryCount: categories.length,
      venueCount: venues.length,
      refereeCount: referees.length,
      matchStatusCounts,
      upcomingMatchCount: upcomingMatches.length,
    },
    upcomingMatches,
  };
}

