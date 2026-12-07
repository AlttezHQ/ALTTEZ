"use client";

import { motion } from "framer-motion";
import { Shield, Trash2, User, Users } from "lucide-react";
import { PALETTE } from "../../../../../../shared/tokens/palette";
import type { WizardTeam } from "../../state/types";
import { ANIM_VARIANTS, BG, BORDER, CARD, CU, HINT, MUTED, TEXT } from "../../parts/wizardStyle";

interface TeamCardProps {
  team: WizardTeam;
  onRemove: () => void;
}

export default function TeamCard({ team: t, onRemove }: TeamCardProps) {
  return (
    <motion.div
      variants={ANIM_VARIANTS.item}
      whileHover={{ scale: 1.02, y: -4, boxShadow: "0 12px 30px rgba(181, 143, 76, 0.15)", borderColor: PALETTE.bronceBorder, transition: { type: "spring", stiffness: 400, damping: 10 } }}
      whileTap={{ scale: 0.98 }}
      style={{
        background: CARD,
        borderRadius: 12,
        border: `1px solid ${BORDER}`,
        padding: "12px 16px",
        position: "relative",
        transition: "all 0.2s",
        cursor: "pointer",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        alignItems: "flex-start",
        minHeight: 90,
        maxWidth: 300,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8, width: "100%" }}>
        <div style={{ width: 32, height: 32, borderRadius: 8, background: BG, border: `1px solid ${BORDER}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 1px 3px rgba(0,0,0,0.02)", flexShrink: 0 }}>
          <Shield size={16} color={CU} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 700, fontSize: 13, color: TEXT, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{t.name}</div>
          <div style={{ fontSize: 9, color: HINT, display: "flex", alignItems: "center", gap: 3, marginTop: 1 }}>
            <User size={8} style={{ opacity: 0.7 }} />
            <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{t.delegate || "Sin delegado"}</span>
          </div>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: 8, borderTop: `1px solid ${BORDER}`, marginTop: "auto", width: "100%" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 4, color: MUTED }}>
          <Users size={10} color={HINT} />
          <span style={{ fontSize: 10, fontWeight: 700 }}>{t.players || 0}</span>
          <span style={{ fontSize: 9, fontWeight: 500 }}>jugadores</span>
        </div>
        <button
          onClick={e => { e.stopPropagation(); onRemove(); }}
          style={{ width: 28, height: 28, borderRadius: 8, background: BG, border: `1px solid ${BORDER}`, cursor: "pointer", color: HINT, display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s" }}
          onMouseEnter={e => { e.currentTarget.style.color = PALETTE.danger; e.currentTarget.style.borderColor = PALETTE.danger; e.currentTarget.style.background = PALETTE.dangerDim; }}
          onMouseLeave={e => { e.currentTarget.style.color = HINT; e.currentTarget.style.borderColor = BORDER; e.currentTarget.style.background = BG; }}
        >
          <Trash2 size={12} />
        </button>
      </div>

      <div style={{ position: "absolute", top: 12, right: 12 }}>
        <div style={{ fontSize: 8, fontWeight: 900, color: t.estado === "retirado" ? PALETTE.danger : PALETTE.success, background: t.estado === "retirado" ? PALETTE.dangerDim : PALETTE.successDim, padding: "3px 6px", borderRadius: 4, letterSpacing: "0.05em" }}>
          {(t.estado || "ACTIVO").toUpperCase()}
        </div>
      </div>
    </motion.div>
  );
}
