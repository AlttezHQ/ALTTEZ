"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Info } from "lucide-react";
import { BG, BORDER, CU, HINT, TEXT } from "./wizardStyle";

interface SwitchProps {
  active: boolean;
  onChange: (next: boolean) => void;
  label?: string;
  desc?: string;
}

export default function Switch({ active, onChange, label, desc }: SwitchProps) {
  const [showInfo, setShowInfo] = useState(false);
  return (
    <div style={{ position: "relative" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }} onClick={() => onChange(!active)}>
        <div style={{ width: 36, height: 20, borderRadius: 20, background: active ? CU : BORDER, position: "relative", transition: "background 0.2s" }}>
          <motion.div animate={{ x: active ? 18 : 2 }} style={{ width: 16, height: 16, borderRadius: "50%", background: BG, position: "absolute", top: 2, boxShadow: "0 2px 4px rgba(0,0,0,0.1)" }} />
        </div>
        {label && <span style={{ fontSize: 12, fontWeight: 600, color: TEXT }}>{label}</span>}
        {desc && (
          <div onMouseEnter={() => setShowInfo(true)} onMouseLeave={() => setShowInfo(false)} style={{ display: "flex", alignItems: "center" }}>
            <Info size={14} color={active ? CU : HINT} style={{ transition: "color 0.2s" }} />
          </div>
        )}
      </div>
      <AnimatePresence>
        {showInfo && desc && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} style={{ position: "absolute", bottom: "calc(100% + 12px)", left: 0, width: 220, background: "#111", color: "#FFF", padding: "12px 16px", borderRadius: 12, fontSize: 11, lineHeight: 1.5, zIndex: 100, boxShadow: "0 10px 25px rgba(0,0,0,0.2)" }}>
            {desc}
            <div style={{ position: "absolute", top: "100%", left: 20, width: 0, height: 0, borderLeft: "6px solid transparent", borderRight: "6px solid transparent", borderTop: "6px solid #111" }} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
