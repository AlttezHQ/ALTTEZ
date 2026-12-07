"use client";

import { motion } from "framer-motion";
import { AlertCircle, CheckCircle } from "lucide-react";
import { PALETTE } from "../../../../../../shared/tokens/palette";
import { BORDER, CARD, CU, TEXT } from "../../parts/wizardStyle";
import { useWizard } from "../../WizardProvider";

/** Barra de avance de equipos cargados por categoría, en orden alfanumérico. */
export default function TeamsByCategory() {
  const { state: { data, teams } } = useWizard();

  return (
    <>
      <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 12 }}>Equipos por categoría</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {[...data.categorias].sort((a, b) => a.nombre.localeCompare(b.nombre, undefined, { numeric: true })).map(c => {
          const loaded = teams[String(c.id)]?.length || 0;
          const expected = parseInt(String(c.teams)) || 0;
          const isComplete = loaded >= expected && expected > 0;
          const percent = Math.min(100, Math.floor((loaded / expected) * 100)) || 0;

          return (
            <div key={c.id} style={{ background: CARD, padding: "16px", borderRadius: 16, border: `1.5px solid ${BORDER}` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: TEXT }}>{c.nombre}</span>
                <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 600, color: isComplete ? PALETTE.success : PALETTE.amber }}>
                  {isComplete ? <CheckCircle size={14} /> : <AlertCircle size={14} />}
                  {loaded} / {expected}
                </div>
              </div>
              <div style={{ height: 6, background: "#EEE", borderRadius: 3, overflow: "hidden" }}>
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${percent}%` }}
                  style={{ height: "100%", background: isComplete ? PALETTE.success : CU, borderRadius: 3 }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
