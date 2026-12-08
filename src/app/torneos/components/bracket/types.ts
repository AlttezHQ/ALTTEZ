export type KnockoutMatch = {
  id: string;
  torneoId: string;
  categoriaId: string;
  source: string;
  fase: string;
  orden: number;
  legNumber?: number;
  equipoLocalId?: string | null;
  equipoVisitaId?: string | null;
  golesLocal?: number | null;
  golesVisita?: number | null;
  estado: string;
};

export type KnockoutTeam = { id: string; torneoId: string; nombre: string };
