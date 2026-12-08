export type FixtureEvent = {
  id: string;
  equipoId: string;
  jugadorId: string;
  tipo: string;
  minuto: number | null;
};

export type FixtureMatch = Record<string, unknown> & {
  id: string;
  torneoId?: string;
  categoriaId?: string | null;
  grupo?: string | null;
  ronda?: number | null;
  fechaHora?: string | null;
  status?: string | null;
  estado?: string | null;
  equipoLocalId?: string | null;
  equipoVisitaId?: string | null;
  golesLocal?: number | null;
  golesVisita?: number | null;
  eventos?: FixtureEvent[];
  sedeId?: string | null;
  arbitroId?: string | null;
  fase?: string | null;
  notas?: string | null;
};

export type FixturePlayer = { id: string; nombre: string; dorsal?: string | number };
export type FixtureTeam = Record<string, unknown> & {
  id: string;
  nombre?: string;
  torneoId?: string;
  grupo?: string | null;
  jugadores?: FixturePlayer[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
export function isFixtureEntity(value: unknown): value is Record<string, unknown> & { id: string } {
  return isRecord(value) && typeof value.id === "string";
}

function isOptionalString(record: Record<string, unknown>, key: string) {
  return !(key in record) || record[key] === null || typeof record[key] === "string";
}

function isOptionalNumber(record: Record<string, unknown>, key: string) {
  return !(key in record) || record[key] === null || typeof record[key] === "number";
}

function isFixtureEvent(value: unknown): value is FixtureEvent {
  return isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.equipoId === "string" &&
    typeof value.jugadorId === "string" &&
    typeof value.tipo === "string" &&
    (value.minuto === null || typeof value.minuto === "number");
}

export function isFixtureMatch(value: unknown): value is FixtureMatch {
  if (!isRecord(value) || typeof value.id !== "string") return false;
  for (const key of ["torneoId", "categoriaId", "grupo", "status", "estado", "equipoLocalId", "equipoVisitaId", "fechaHora", "sedeId", "arbitroId", "fase", "notas"]) {
    if (!isOptionalString(value, key)) return false;
  }
  for (const key of ["ronda", "golesLocal", "golesVisita"]) {
    if (!isOptionalNumber(value, key)) return false;
  }
  if ("eventos" in value && (!Array.isArray(value.eventos) || !value.eventos.every(isFixtureEvent))) return false;
  return true;
}
