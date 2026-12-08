import {
  BarChart3,
  CalendarDays,
  LayoutDashboard,
  Network,
  Shirt,
  Table,
  Trophy,
  Settings,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export const NAV_LANDMARK_LABEL = {
  primary: "Navegación principal de Torneos",
  drawer: "Navegación completa de Torneos",
} as const;

type NavId = "inicio" | "torneos" | "equipos" | "categorias" | "fixtures" | "grupos" | "fase_final" | "estadisticas" | "ajustes";

type CategoryFormat = { format?: string };

export type NavItem = {
  id: NavId;
  icon: LucideIcon;
  label: string;
};

const BASE_NAV_ITEMS: readonly NavItem[] = [
  { id: "inicio", icon: LayoutDashboard, label: "Inicio" },
  { id: "torneos", icon: Trophy, label: "Torneos" },
  { id: "equipos", icon: Shirt, label: "Equipos" },
  { id: "categorias", icon: Network, label: "Categorías" },
  { id: "fixtures", icon: CalendarDays, label: "Gestión de Partidos" },
  { id: "estadisticas", icon: BarChart3, label: "Estadísticas" },
  { id: "ajustes", icon: Settings, label: "Configuración" },
];

export function getNavItems(categories: readonly CategoryFormat[]): NavItem[] {
  const hasGroups = categories.some(({ format }) => format === "grupos_playoffs");
  const hasFinal = categories.some(({ format }) => format === "grupos_playoffs" || format === "eliminacion");
  const items = [...BASE_NAV_ITEMS];
  const phases: NavItem[] = [];

  if (hasGroups) phases.push({ id: "grupos", icon: Table, label: "Fase de Grupos" });
  if (hasFinal) phases.push({ id: "fase_final", icon: Trophy, label: "Fase Final" });
  items.splice(5, 0, ...phases);
  return items;
}

const ROUTE_NAV = new Map<string, NavId>([
  ["lista", "torneos"],
  ["crear", "torneos"],
  ["equipos", "equipos"],
  ["categorias", "categorias"],
  ["fixtures", "fixtures"],
  ["programacion", "fixtures"],
  ["grupos", "grupos"],
  ["fase_final", "fase_final"],
  ["estadisticas", "estadisticas"],
  ["publica", "ajustes"],
  ["ajustes", "ajustes"],
]);

export function getActiveNavId(pathname: string): NavId | null {
  const [, first, section] = pathname.split("/").filter(Boolean);
  if (!first) return "inicio";
  if (section === undefined) return ROUTE_NAV.get(first) ?? "inicio";
  return ROUTE_NAV.get(section) ?? null;
}

export function getNavHref(id: NavId, torneoId: string): string | null {
  if (id === "torneos") return "/torneos/lista";
  if (!torneoId) return id === "inicio" ? "/torneos" : null;
  return id === "inicio" ? `/torneos/${torneoId}` : `/torneos/${torneoId}/${id}`;
}
