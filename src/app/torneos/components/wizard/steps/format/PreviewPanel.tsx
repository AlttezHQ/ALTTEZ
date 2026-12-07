import { PALETTE } from "../../../../../../shared/tokens/palette";
import { CARD, CU, HINT, MUTED } from "../../parts/wizardStyle";
import type { WizardEstimate } from "../../../../utils/wizardEstimate";
import PreviewItem from "./PreviewItem";

interface PreviewPanelProps { categoryId: string | number; teamCount: number; estimate: WizardEstimate; }

export default function PreviewPanel({ categoryId, teamCount, estimate }: PreviewPanelProps) {
  if (teamCount < 2) return <div />;
  const category = estimate.categories.find(item => String(item.id) === String(categoryId));
  const math = category?.math;
  if (!math || !category) return <div />;
  const structure = category.structure;
  return <div style={{ background: CARD, borderRadius: 20, border: `1px solid ${PALETTE.amberBorder}`, padding: 24 }}>
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}><h4 style={{ margin: 0, fontSize: 14, fontWeight: 700 }}>Vista previa automática</h4><div style={{ fontSize: 10, fontWeight: 700, padding: "4px 8px", borderRadius: 6, background: PALETTE.successDim, color: PALETTE.success }}>Configuración válida</div></div>
    {structure.format === "grupos_playoffs" && <div style={{ marginBottom: 20 }}><div style={{ fontSize: 12, fontWeight: 700, color: MUTED, marginBottom: 8 }}>FASE DE GRUPOS</div><PreviewItem text={`${structure.groupsCount} grupo(s)`} /><PreviewItem text={`${math.groupStageMatches} partidos en total`} /></div>}
    {math.totalQualified > 0 && <div style={{ marginBottom: 20 }}><div style={{ fontSize: 12, fontWeight: 700, color: MUTED, marginBottom: 8 }}>CLASIFICACIÓN</div><PreviewItem text={`Total clasificados: ${math.totalQualified}`} />{math.playoffStructure && <PreviewItem text={`Inicia desde: ${math.playoffStructure.initialRound}`} />}{math.playoffStructure?.needsPreliminary && <PreviewItem text={`Requiere ronda preliminar (${math.playoffStructure.teamsInPreliminary} equipos)`} />}</div>}
    <div style={{ borderTop: "1px solid #F5E6D3", paddingTop: 16, marginTop: 16, display: "flex", justifyContent: "space-between", alignItems: "center" }}><span style={{ fontSize: 14, fontWeight: 700 }}>Total de partidos:</span><span style={{ fontSize: 18, fontWeight: 700, color: CU }}>{math.totalMatches}</span></div>
    <div style={{ borderTop: "1px solid #F5E6D3", paddingTop: 16, marginTop: 16 }}><div style={{ fontSize: 12, fontWeight: 700, color: MUTED, marginBottom: 12 }}>IMPACTO EN EL CALENDARIO DEL TORNEO</div><div style={{ display: "flex", flexDirection: "column", gap: 8 }}><div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}><span style={{ color: HINT }}>Capacidad / semana:</span><span style={{ fontWeight: 700 }}>{estimate.weeklyCapacity}</span></div><div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}><span style={{ color: HINT }}>Jornadas:</span><span style={{ fontWeight: 700 }}>{estimate.jornadas}</span></div><div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}><span style={{ color: HINT }}>Semanas estimadas:</span><span style={{ fontWeight: 700 }}>{Number.isFinite(estimate.estimatedWeeks) ? estimate.estimatedWeeks : "Sin capacidad"}</span></div>{estimate.projectedEndDate && <div style={{ marginTop: 8, padding: "8px 12px", background: CARD, borderRadius: 8, fontSize: 11, color: CU, fontWeight: 600 }}>Finalización aprox: {estimate.projectedEndDate}</div>}</div></div>
  </div>;
}
