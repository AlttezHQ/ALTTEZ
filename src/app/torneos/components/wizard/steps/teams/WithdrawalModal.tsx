"use client";

import { motion } from "framer-motion";
import { AlertCircle, X } from "lucide-react";
import { PALETTE } from "../../../../../../shared/tokens/palette";
import type { PendingWithdrawal } from "./useTeamWithdrawal";
import { BG, BORDER, ELEV, MUTED, TEXT } from "../../parts/wizardStyle";

export default function WithdrawalModal({ pending, onCancel, onConfirm }: {
  pending: PendingWithdrawal | null;
  onCancel: () => void;
  onConfirm: (reason: string) => void;
}) {
  if (!pending) return null;
  return <div style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", background: "rgba(0,0,0,0.5)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center" }}>
    <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} style={{ background: BG, borderRadius: 24, padding: 32, width: 400, boxShadow: ELEV }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}><h3 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Dar de baja a equipo</h3><button onClick={onCancel} style={{ background: "none", border: "none", cursor: "pointer" }}><X size={20} color={MUTED} /></button></div>
      <div style={{ padding: 16, background: PALETTE.amberDim, borderRadius: 12, border: `1px solid ${PALETTE.amberBorder}`, display: "flex", gap: 10, marginBottom: 20 }}><AlertCircle size={20} color="#E87C2E" /><p style={{ margin: 0, fontSize: 12, color: "#A65213", fontWeight: 600 }}>El equipo <strong>{pending.team.name}</strong> ya tiene partidos generados. No se puede eliminar de la base de datos para no afectar estadísticas previas.</p></div>
      <p style={{ fontSize: 13, color: TEXT, marginBottom: 16, fontWeight: 600 }}>Selecciona un motivo de baja para desactivarlo del torneo:</p>
      <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 24 }}>
        {["Retirado", "Suspendido", "Expulsado", "Descalificado"].map(reason => <button key={reason} onClick={() => onConfirm(reason)} style={{ padding: 12, borderRadius: 10, border: `1px solid ${BORDER}`, background: BG, fontSize: 13, fontWeight: 700, color: TEXT, cursor: "pointer", textAlign: "left", transition: "all 0.15s" }} onMouseEnter={e => { e.currentTarget.style.borderColor = PALETTE.danger; e.currentTarget.style.color = PALETTE.danger; e.currentTarget.style.background = "#FEE2E2"; }} onMouseLeave={e => { e.currentTarget.style.borderColor = BORDER; e.currentTarget.style.color = TEXT; e.currentTarget.style.background = BG; }}>Marcar como {reason}</button>)}
      </div>
    </motion.div>
  </div>;
}
