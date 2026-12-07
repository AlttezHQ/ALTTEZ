"use client";

import { motion } from "framer-motion";
import { AlertCircle, Check, Users } from "lucide-react";
import { PALETTE } from "../../../../../../shared/tokens/palette";
import { useWizard } from "../../WizardProvider";
import { ANIM_VARIANTS, BG, BORDER, CARD, CU, HINT, TEXT } from "../../parts/wizardStyle";

/** Lista de categorías con cuántos equipos lleva cada una; elige la categoría activa. */
export default function CategorySidebar() {
  const { state, dispatch } = useWizard();
  const { data, teams, catId } = state;

  return (
    <motion.div
      variants={ANIM_VARIANTS.container}
      initial="hidden"
      animate="visible"
      style={{ background: CARD, borderRadius: 20, border: `1px solid ${BORDER}`, overflow: "hidden", padding: "16px 0" }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <div style={{ padding: "0 16px 8px", fontSize: 11, fontWeight: 700, color: HINT, letterSpacing: "0.05em" }}>CATEGORÍAS</div>
        {data.categorias.map(c => {
          const loaded = teams[String(c.id)]?.length || 0;
          const isDone = loaded >= 2;
          const active = catId === c.id;

          return (
            <motion.div
              key={c.id}
              variants={ANIM_VARIANTS.item}
              whileHover={{ x: 6, backgroundColor: active ? BG : "rgba(255,255,255,0.03)" }}
              whileTap={{ scale: 0.98 }}
              onClick={() => dispatch({ type: "setActiveCategory", catId: c.id })}
              style={{
                margin: "0 12px",
                padding: "10px 14px",
                borderRadius: 12,
                display: "flex",
                alignItems: "center",
                gap: 12,
                cursor: "pointer",
                background: active ? BG : "transparent",
                border: `1px solid ${active ? CU : BORDER}`,
                boxShadow: active ? "0 4px 12px rgba(181, 143, 76, 0.08)" : "none",
                transition: "all 0.2s",
              }}
            >
              <div style={{ width: 28, height: 28, borderRadius: 8, background: active ? CU : BG, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <Users size={14} color={active ? "#FFF" : HINT} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: TEXT, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{c.nombre}</div>
                <div style={{ fontSize: 9, color: isDone ? PALETTE.success : "#E87C2E", fontWeight: 700, display: "flex", alignItems: "center", gap: 4 }}>
                  {isDone ? <Check size={8} /> : <AlertCircle size={8} />}
                  {loaded} EQUIPOS
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
