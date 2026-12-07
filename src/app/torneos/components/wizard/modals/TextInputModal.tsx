"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { X } from "lucide-react";
import type { InputPrompt } from "../WizardProvider";
import { BG, BORDER, CARD, CU, FONT, MUTED, TEXT } from "../parts/wizardStyle";

interface TextInputModalProps {
  title: InputPrompt["title"];
  fields: InputPrompt["fields"];
  onCancel: () => void;
  onSubmit: (values: Record<string, string>) => void;
}

export default function TextInputModal({ title, fields, onCancel, onSubmit }: TextInputModalProps) {
  const [values, setValues] = useState<Record<string, string>>(() => Object.fromEntries(fields.map(field => [field.id, field.value ?? ""])));
  const requiredOk = fields.every(field => !field.required || String(values[field.id] ?? "").trim());

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 9999, background: "rgba(0,0,0,0.68)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 8 }} animate={{ opacity: 1, scale: 1, y: 0 }} style={{ width: "100%", maxWidth: 420, background: CARD, border: `1px solid ${BORDER}`, borderTop: `3px solid ${CU}`, borderRadius: 16, padding: 24, boxShadow: "0 24px 64px rgba(0,0,0,0.24)", fontFamily: FONT }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
          <div style={{ fontSize: 16, fontWeight: 900, color: TEXT }}>{title}</div>
          <button onClick={onCancel} style={{ background: "none", border: "none", color: MUTED, cursor: "pointer", padding: 4 }}><X size={18} /></button>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {fields.map(field => (
            <label key={field.id} style={{ display: "flex", flexDirection: "column", gap: 7 }}>
              <span style={{ fontSize: 11, fontWeight: 800, color: MUTED }}>{field.label.toUpperCase()}</span>
              <input autoFocus={field.autoFocus} value={values[field.id] ?? ""} onChange={e => setValues(prev => ({ ...prev, [field.id]: e.target.value }))} placeholder={field.placeholder ?? ""} style={{ width: "100%", boxSizing: "border-box", padding: "11px 12px", borderRadius: 10, border: `1px solid ${BORDER}`, background: BG, color: TEXT, outline: "none", fontSize: 13, fontFamily: FONT }} />
            </label>
          ))}
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 22 }}>
          <button onClick={onCancel} style={{ flex: 1, padding: "11px", borderRadius: 10, border: `1px solid ${BORDER}`, background: "transparent", color: MUTED, fontWeight: 800, cursor: "pointer" }}>Cancelar</button>
          <button disabled={!requiredOk} onClick={() => requiredOk && onSubmit(values)} style={{ flex: 1, padding: "11px", borderRadius: 10, border: "none", background: requiredOk ? CU : BORDER, color: "#FFF", fontWeight: 900, cursor: requiredOk ? "pointer" : "not-allowed" }}>Guardar</button>
        </div>
      </motion.div>
    </div>
  );
}
