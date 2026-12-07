"use client";

import { ChevronRight } from "lucide-react";
import { BG, BORDER, MUTED, TEXT, inputStyle } from "../../parts/wizardStyle";

export interface RowInpOption {
  v: string | number;
  l: string;
}

interface RowInpProps {
  label: string;
  type?: "text" | "number" | "select";
  value: string | number;
  onChange: (value: string | number) => void;
  options?: RowInpOption[];
}

export default function RowInp({ label, type = "text", value, onChange, options = [] }: RowInpProps) {
  const isNum = type === "number";
  const selectWidth = 150; // Increased to prevent text truncation
  const numWidth = 70;

  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginBottom: 12 }}>
      <label style={{ fontSize: 10, fontWeight: 700, color: MUTED, flex: 1, letterSpacing: "0.03em", lineHeight: 1.2, paddingRight: 4 }}>
        {label.toUpperCase()}
      </label>

      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        {type === "select" ? (
          <div style={{ position: "relative", width: selectWidth }}>
            <select
              value={value}
              onChange={e => onChange(e.target.value)}
              style={{ ...inputStyle, paddingLeft: 10, paddingRight: 24, height: 36, appearance: "none", fontSize: 11, fontWeight: 700, background: BG, borderRadius: 8 }}
            >
              {options.map(o => (
                <option key={o.v} value={o.v}>
                  {o.l}
                </option>
              ))}
            </select>
            <div style={{ position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }}>
              <ChevronRight size={12} color={MUTED} style={{ transform: "rotate(90deg)" }} />
            </div>
          </div>
        ) : (
          <div className="modern-inp-wrap" style={{ display: "flex", alignItems: "center", border: `1.5px solid ${BORDER}`, borderRadius: 8, background: BG, overflow: "hidden", width: numWidth, height: 36, transition: "all 0.2s" }}>
            <input
              type="text"
              inputMode="numeric"
              value={(isNum && value === 0) ? "" : value}
              placeholder="0"
              onChange={e => {
                const v = e.target.value;
                if (isNum) {
                  if (v === "" || /^\d+$/.test(v)) onChange(v === "" ? 0 : parseInt(v));
                } else {
                  onChange(v);
                }
              }}
              style={{ border: "none", background: "none", width: "100%", textAlign: "center", fontSize: 14, color: TEXT, outline: "none", height: "100%", fontWeight: 700, padding: 0 }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
