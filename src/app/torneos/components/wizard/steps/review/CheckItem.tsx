"use client";

import { motion } from "framer-motion";
import { AlertCircle, CheckCircle, X } from "lucide-react";
import { PALETTE } from "../../../../../../shared/tokens/palette";
import { MUTED, TEXT } from "../../parts/wizardStyle";

interface CheckItemProps {
  label: string;
  sub: string;
  status?: "success" | "warning" | "error";
}

export default function CheckItem({ label, sub, status = "success" }: CheckItemProps) {
  const isSuccess = status === "success";
  const isWarning = status === "warning";
  const color = isSuccess ? PALETTE.success : isWarning ? PALETTE.amber : PALETTE.danger;
  const bg = isSuccess ? PALETTE.successDim : isWarning ? PALETTE.amberDim : `${PALETTE.danger}15`;
  const Icon = isSuccess ? CheckCircle : isWarning ? AlertCircle : X;

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      style={{ display: "flex", gap: 14, padding: "12px 16px", borderRadius: 12, background: bg, border: `1px solid ${color}30` }}
    >
       <div style={{ marginTop: 2 }}><Icon size={18} color={color} /></div>
       <div>
         <div style={{ fontSize: 13, fontWeight: 600, color: TEXT }}>{label}</div>
         <div style={{ fontSize: 11, color: MUTED, marginTop: 2 }}>{sub}</div>
       </div>
    </motion.div>
  );
}
