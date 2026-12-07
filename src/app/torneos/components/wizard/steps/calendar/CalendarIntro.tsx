"use client";

import { Download, Info } from "lucide-react";
import { PALETTE } from "../../../../../../shared/tokens/palette";
import { BG, BORDER, CU_BOR, MUTED, TEXT } from "../../parts/wizardStyle";

export default function CalendarIntro({ onDownload }: { onDownload: () => void }) {
  return (
    <>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
        <div>
          <h2 style={{ margin: "0 0 8px", fontSize: 22, fontWeight: 700 }}>Calendario Estimado</h2>
          <p style={{ margin: 0, fontSize: 14, color: MUTED }}>Revisa la distribución tentativa de jornadas antes de confirmar la creación del torneo.</p>
        </div>
        <button
          onClick={onDownload}
          style={{ background: BG, border: `1.5px solid ${BORDER}`, padding: "10px 22px", borderRadius: 12, fontSize: 13, fontWeight: 700, cursor: "pointer", color: TEXT, display: "flex", alignItems: "center", gap: 8, transition: "all 0.2s" }}
          onMouseEnter={e => { e.currentTarget.style.background = BG; e.currentTarget.style.borderColor = CU_BOR; }}
          onMouseLeave={e => { e.currentTarget.style.background = "#FFF"; e.currentTarget.style.borderColor = BORDER; }}
        >
          <Download size={16} /> Descargar calendario PDF
        </button>
      </div>

      {/* ALERTA INFORMATIVA */}
      <div style={{ padding: "16px 24px", background: PALETTE.amberDim, borderRadius: 16, border: `1px solid ${PALETTE.amberBorder}`, display: "flex", gap: 16, marginBottom: 32 }}>
        <div style={{ width: 40, height: 40, borderRadius: "50%", background: BG, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Info size={20} color="#D89A2B" />
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: 14, color: "#926B24", marginBottom: 4 }}>Calendario preliminar</div>
          <p style={{ margin: 0, fontSize: 13, color: PALETTE.amber, lineHeight: 1.5 }}>
            Este calendario aún no está publicado. Puedes revisarlo, ajustar horarios o continuar al resumen final.
          </p>
        </div>
      </div>
    </>
  );
}
