import { LayoutGrid, Trophy, Users, Zap } from "lucide-react";

export const FASE_OPTIONS = [
  { id: "todos_contra_todos", label: "Todos contra todos", desc: "Todos los equipos se enfrentan entre sí.", icon: Users },
  { id: "grupos_playoffs",    label: "Grupos + fase final", desc: "Fase de grupos seguida de una fase final.", icon: LayoutGrid },
  { id: "eliminacion",        label: "Eliminación directa", desc: "Partidos de eliminación desde la primera ronda.", icon: Zap },
  { id: "liga_playoffs",      label: "Liga + playoffs", desc: "Liga regular seguida de playoffs.", icon: Trophy },
];
