"use client";

import { CheckCircle } from "lucide-react";
import { CU, TEXT } from "../../parts/wizardStyle";

export default function PreviewItem({ text }: { text: string }) {
  return (
    <li style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 13, color: TEXT, fontWeight: 500 }}>
      <CheckCircle size={14} color={CU} style={{ minWidth: 14 }} /> <span>{text}</span>
    </li>
  );
}
