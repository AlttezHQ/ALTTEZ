import type { ReactNode } from "react";
import { MUTED } from "../../parts/wizardStyle";

interface SummaryRowProps {
  lab: string;
  val: ReactNode;
}

export default function SummaryRow({ lab, val }: SummaryRowProps) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <span style={{ fontSize: 14, color: MUTED }}>{lab}</span>
      <span style={{ fontSize: 16, fontWeight: 600 }}>{val}</span>
    </div>
  );
}
