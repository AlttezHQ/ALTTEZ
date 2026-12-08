export type FeasibilityAction = "ajustar_fecha" | "agregar_canchas" | "activar_dias" | "ir_a_paso_4" | "cambiar_formato";

export interface Suggestion {
  type: string;
  text: string;
  impact: string;
  action: FeasibilityAction;
  value?: number;
}
