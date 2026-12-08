import * as XLSX from "xlsx";
import type { CategoryStructure, StructureMap, TeamMap, WizardCategory, WizardData, WizardTeam } from "./state/types";
import { normalizeName } from "./teamNames";
import type { PastedTeam } from "./pasteParser";
export { normalizeName } from "./teamNames";

// ---------------------------------------------------------------------------
// Límite con la librería de hojas de cálculo: son las únicas funciones que
// conocen `xlsx`. Cambiar de librería solo toca este par.
// ---------------------------------------------------------------------------

/** Filas de la primera hoja del archivo, con la cabecera en la fila 0. */
export function readSpreadsheetRows(buffer: Uint8Array): unknown[][] {
  const workbook = XLSX.read(buffer, { type: "array" });
  const worksheet = workbook.Sheets[workbook.SheetNames[0]];
  return XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as unknown[][];
}

/** Descarga un libro de una hoja llamada «Equipos». */
export function writeTemplateFile(rows: (string | number)[][], fileName: string): void {
  const sheet = XLSX.utils.aoa_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, "Equipos");
  XLSX.writeFile(workbook, fileName);
}

// ---------------------------------------------------------------------------
// Lógica pura de la importación.
// ---------------------------------------------------------------------------

export const TEMPLATE_FILE_NAME = "plantilla_equipos.xlsx";

export interface ImportedTeam {
  name: string;
  category: string;
  delegate: string;
  players: number;
}

export interface ImportConflict {
  category: string;
  teamName: string;
  newData: ImportedTeam;
  /** Null cuando el equipo repetido es una fila anterior del archivo en una categoría nueva, que aún no tiene id. */
  existingId: WizardTeam["id"] | null;
}

/** Resultado de analizar el archivo contra lo ya cargado; espera la decisión del usuario si hay algo pendiente. */
export interface ImportPlan {
  conflicts: ImportConflict[];
  /** Nombres de categorías del archivo que todavía no existen. */
  orphans: string[];
  /** Equipos de las categorías nuevas sin repetidos; los repetidos quedan en `conflicts`. */
  orphanTeams: ImportedTeam[];
  /** Equipos con todo lo importable ya agregado a las categorías existentes. */
  teams: TeamMap;
}

export interface ImportSnapshot {
  data: WizardData;
  structures: StructureMap;
  teams: TeamMap;
}

export type ParsedRows =
  | { status: "empty" }
  | { status: "missingNameColumn" }
  | { status: "ok"; teams: ImportedTeam[] };

export type ConflictAction = "replace" | "skip";

/** Genera el id de un equipo nuevo; se inyecta en las pruebas. */
export type IdFactory = () => number;
const defaultTeamId: IdFactory = () => Date.now() + Math.random();
const defaultCategoryId = (): string => Date.now() + Math.random().toString();
const uniqueTeamId = (newId: IdFactory, usedIds: Set<string | number>): number => {
  let id = newId();
  while (usedIds.has(id)) id += 1;
  usedIds.add(id);
  return id;
};

export function createPastedTeamRecords(
  teams: PastedTeam[],
  existingTeams: WizardTeam[],
  newId: IdFactory = defaultTeamId,
): WizardTeam[] {
  const usedIds = new Set(existingTeams.map(team => team.id));
  return teams.map(team => ({
    ...team,
    id: uniqueTeamId(newId, usedIds),
    players: 0,
    status: "Completo",
  }));
}

/** Ejemplo que lleva la plantilla descargable. */
export function templateRows(firstCategoryName?: string): (string | number)[][] {
  const category = firstCategoryName || "Sub-11";
  return [
    ["Equipo", "Categoría", "Delegado", "Jugadores"],
    ["Tigres FC", category, "Juan Pérez", 15],
    ["Leones", category, "Carlos Gil", 18],
  ];
}

const cellText = (value: unknown): string => (value == null ? "" : String(value).trim());


/** Lee las filas del archivo: busca las columnas por el texto de la cabecera y descarta filas sin nombre. */
export function parseImportRows(rows: unknown[][]): ParsedRows {
  if (rows.length < 2) return { status: "empty" };

  const header = Array.from(rows[0], cell => (typeof cell === "string" ? cell.toLowerCase().trim() : ""));
  const nameIdx = header.findIndex(h => h.includes("equipo") || h.includes("nombre"));
  const catIdx = header.findIndex(h => h.includes("categor"));
  const delIdx = header.findIndex(h => h.includes("delegado"));
  const playIdx = header.findIndex(h => h.includes("jugador"));

  if (nameIdx === -1) return { status: "missingNameColumn" };

  const teams = rows
    .slice(1)
    .filter(row => row[nameIdx])
    .map((row): ImportedTeam => ({
      name: cellText(row[nameIdx]) || "Desconocido",
      category: catIdx !== -1 ? cellText(row[catIdx]) || "General" : "General",
      delegate: delIdx !== -1 ? cellText(row[delIdx]) : "",
      players: playIdx !== -1 ? parseInt(String(row[playIdx])) || 0 : 0,
    }));

  return { status: "ok", teams };
}

/**
 * Reparte los equipos del archivo: los de categorías existentes sin duplicado entran directo;
 * los duplicados (mismo nombre normalizado en la categoría) y las categorías inexistentes quedan pendientes.
 */
export function planImport(imported: ImportedTeam[], current: Pick<ImportSnapshot, "data" | "teams">, newId: IdFactory = defaultTeamId): ImportPlan {
  const teams: TeamMap = { ...current.teams };
  const usedIds = new Set(Object.values(current.teams).flatMap(categoryTeams => categoryTeams.map(team => team.id)));
  const copied = new Set<string>();
  const conflicts: ImportConflict[] = [];
  const orphans: string[] = [];
  const orphanTeams: ImportedTeam[] = [];

  const findCategory = (name: string): WizardCategory | undefined => current.data.categorias.find(c => normalizeName(c.nombre) === normalizeName(name));

  imported.forEach(item => {
    const category = findCategory(item.category);
    if (!category) {
      const orphan = orphans.find(o => normalizeName(o) === normalizeName(item.category));
      if (!orphan) {
        orphans.push(item.category);
        orphanTeams.push(item);
      } else if (orphanTeams.some(t => normalizeName(t.category) === normalizeName(orphan) && normalizeName(t.name) === normalizeName(item.name))) {
        conflicts.push({ category: orphan, teamName: item.name, newData: item, existingId: null });
      } else {
        orphanTeams.push(item);
      }
      return;
    }

    const key = String(category.id);
    if (!copied.has(key)) {
      teams[key] = [...(teams[key] || [])];
      copied.add(key);
    }
    const exists = teams[key].find(t => normalizeName(t.name) === normalizeName(item.name));
    if (exists) conflicts.push({ category: category.nombre, teamName: item.name, newData: item, existingId: exists.id });
    else teams[key].push({ ...item, id: uniqueTeamId(newId, usedIds), status: "Completo" });
  });

  return { conflicts, orphans, orphanTeams, teams };
}

/** Un plan sin conflictos ni categorías nuevas se aplica solo, sin preguntar. */
export const needsDecision = (plan: ImportPlan): boolean => plan.conflicts.length > 0 || plan.orphans.length > 0;

/**
 * Aplica la decisión: crea las categorías nuevas con sus equipos y, con «replace», reemplaza los duplicados
 * por los datos del archivo conservando el id existente; con «skip» los deja como están.
 */
export function resolveImport(
  plan: ImportPlan,
  current: Pick<ImportSnapshot, "data" | "structures">,
  action: ConflictAction,
  ids: { team?: IdFactory; category?: () => string } = {},
): ImportSnapshot {
  const newTeamId = ids.team ?? defaultTeamId;
  const newCategoryId = ids.category ?? defaultCategoryId;
  const categorias: WizardCategory[] = [...current.data.categorias];
  const structures: StructureMap = { ...current.structures };
  const teams: TeamMap = { ...plan.teams };
  const usedIds = new Set(Object.values(plan.teams).flatMap(categoryTeams => categoryTeams.map(team => team.id)));

  plan.orphans.forEach(name => {
    const id = newCategoryId();
    categorias.push({ id, nombre: name, teams: 0 });
    structures[id] = { format: "liguilla", vueltas: 1, faseFinal: "final", status: "configured" } as CategoryStructure;
    teams[id] = plan.orphanTeams.filter(team => normalizeName(team.category) === normalizeName(name)).map(team => ({ ...team, id: uniqueTeamId(newTeamId, usedIds), status: "Completo" }));
  });

  if (action === "replace") {
    plan.conflicts.forEach(conflict => {
      const category = categorias.find(c => c.nombre === conflict.category);
      if (!category) return;
      const key = String(category.id);
      const isReplaced = (team: WizardTeam) => (conflict.existingId === null ? normalizeName(team.name) === normalizeName(conflict.teamName) : team.id === conflict.existingId);
      teams[key] = teams[key].map(team => (isReplaced(team) ? { ...conflict.newData, id: team.id, status: "Completo" } : team));
    });
  }

  return { data: { ...current.data, categorias }, structures, teams };
}
