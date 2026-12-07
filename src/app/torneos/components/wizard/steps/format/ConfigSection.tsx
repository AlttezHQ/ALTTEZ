"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { BG, BORDER, CARD, CU, CU_BOR, CU_DIM, EASY, MUTED, TEXT } from "../../parts/wizardStyle";

interface ConfigSectionProps {
  number: string;
  title: string;
  icon: LucideIcon;
  children: ReactNode;
  defaultOpen?: boolean;
}

export default function ConfigSection({ number, title, icon: Icon, children, defaultOpen = true }: ConfigSectionProps) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div style={{ marginBottom: 16, border: `1px solid ${BORDER}`, borderRadius: 14, overflow: "hidden" }}>
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          width: "100%", display: "flex", alignItems: "center", gap: 12,
          padding: "14px 18px", background: open ? CARD : BG,
          border: "none", cursor: "pointer", textAlign: "left",
        }}
      >
        <div style={{ width: 28, height: 28, borderRadius: 8, background: CU_DIM, border: `1px solid ${CU_BOR}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <Icon size={13} color={CU} />
        </div>
        <span style={{ flex: 1, fontSize: 13, fontWeight: 700, color: TEXT }}>{number}. {title}</span>
        <ChevronRight size={14} color={MUTED} style={{ transform: open ? "rotate(90deg)" : "rotate(0deg)", transition: "transform 0.2s" }} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: EASY }}
            style={{ overflow: "hidden" }}
          >
            <div style={{ padding: "16px 18px 18px", borderTop: `1px solid ${BORDER}` }}>
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
