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

export function getActiveNavId(pathname: string): NavId {
  const segments = pathname.split("/").filter(Boolean);
  if (segments.length === 1 && segments[0] === "torneos") return "inicio";
  if (segments.length === 2 && (segments[1] === "lista" || segments[1] === "crear")) return "torneos";
  if (segments.length === 2 && segments[1] !== "lista") return "inicio";
  if (segments.length > 2) {
    const section = segments[2];
    if (section === "inicio" || section === "torneos" || section === "equipos" || section === "categorias" || section === "fixtures" || section === "grupos" || section === "fase_final" || section === "estadisticas" || section === "ajustes") {
      return section;
    }
  }
  return "torneos";
}

export function getNavHref(id: NavId, torneoId: string): string | null {
  if (id === "torneos") return "/torneos/lista";
  if (!torneoId) return id === "inicio" ? "/torneos" : null;
  return id === "inicio" ? `/torneos/${torneoId}` : `/torneos/${torneoId}/${id}`;
}
