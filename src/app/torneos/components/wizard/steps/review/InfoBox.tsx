"use client";

import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { motion } from "framer-motion";
import { BORDER, CARD, CU, CU_DIM, HINT, TEXT } from "../../parts/wizardStyle";

interface InfoBoxProps {
  icon: LucideIcon;
  label: string;
  value: ReactNode;
}

export default function InfoBox({ icon: Icon, label, value }: InfoBoxProps) {
  return (
    <motion.div
      whileHover={{ y: -2, boxShadow: "0 4px 12px rgba(0,0,0,0.05)" }}
      style={{ background: CARD, borderRadius: 16, border: `1px solid ${BORDER}`, padding: "16px 20px", display: "flex", alignItems: "center", gap: 12, transition: "all 0.2s" }}
    >
      <div style={{ width: 36, height: 36, borderRadius: 10, background: CU_DIM, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Icon size={18} color={CU} />
      </div>
      <div>
        <div style={{ fontSize: 10, fontWeight: 500, color: HINT, marginBottom: 2, letterSpacing: "0.05em" }}>{label.toUpperCase()}</div>
        <div style={{ fontSize: 13, fontWeight: 600, color: TEXT }}>{value || "---"}</div>
      </div>
    </motion.div>
  );
}
