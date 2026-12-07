"use client";

import type { ChangeEvent, RefObject } from "react";
import { Download, Plus, Upload } from "lucide-react";
import type { ConflictAction, ImportPlan } from "../../teamImport";
import { BORDER, CARD, CU, CU_BOR, ELEV, MUTED, TEXT } from "../../parts/wizardStyle";

interface QuickActionsProps {
  importing: boolean;
  plan: ImportPlan | null;
  fileInputRef: RefObject<HTMLInputElement | null>;
  onImport: (event: ChangeEvent<HTMLInputElement>) => void;
  onDownload: () => void;
  onResolve: (action: ConflictAction) => void;
  onCancel: () => void;
  onAddTeam: () => void;
}

export default function QuickActions({ importing, plan, fileInputRef, onImport, onDownload, onResolve, onCancel, onAddTeam }: QuickActionsProps) {
  return <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
    {plan ? <div style={{ background: CARD, borderRadius: 20, border: `1px solid ${CU_BOR}`, padding: 24, boxShadow: ELEV }}>
      <h4 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 700 }}>Resolver conflictos</h4>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <button onClick={() => onResolve("replace")} style={{ width: "100%", padding: 14, borderRadius: 12, background: CU, color: "#FFF", border: "none", fontWeight: 700, cursor: "pointer", transition: "transform 0.1s" }} onMouseDown={e => { e.currentTarget.style.transform = "scale(0.98)"; }} onMouseUp={e => { e.currentTarget.style.transform = "scale(1)"; }}>{plan.conflicts.length > 0 ? "Reemplazar e Importar" : "Crear e Importar"}</button>
        {plan.conflicts.length > 0 && <button onClick={() => onResolve("skip")} style={{ width: "100%", padding: 14, borderRadius: 12, background: CARD, color: TEXT, border: "none", fontWeight: 700, cursor: "pointer" }}>Omitir duplicados</button>}
        <button onClick={onCancel} style={{ width: "100%", padding: 10, color: MUTED, background: "none", border: "none", fontWeight: 600, cursor: "pointer" }}>Cancelar</button>
      </div>
    </div> : importing ? <div style={{ background: CARD, borderRadius: 20, border: `1px solid ${BORDER}`, padding: 24, opacity: 0.6, pointerEvents: "none" }}><h4 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 700 }}>Acciones rápidas</h4><p style={{ fontSize: 12, color: MUTED }}>Importación en curso...</p></div> : <div style={{ background: CARD, borderRadius: 20, border: `1px solid ${BORDER}`, padding: 24 }}>
      <h4 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 700 }}>Acciones rápidas</h4>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <button onClick={onAddTeam} style={{ width: "100%", padding: 12, borderRadius: 12, background: CU, color: "#FFF", border: "none", fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}><Plus size={16} /> Nuevo equipo</button>
        <input type="file" accept=".xlsx,.xls,.csv" ref={fileInputRef} style={{ display: "none" }} onChange={onImport} />
        <button onClick={() => fileInputRef.current?.click()} style={{ width: "100%", padding: 12, borderRadius: 12, background: "none", border: `1px solid ${CU_BOR}`, color: CU, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}><Upload size={16} /> Importar Excel</button>
        <button onClick={onDownload} style={{ width: "100%", padding: 12, borderRadius: 12, background: "none", border: `1px solid ${BORDER}`, color: MUTED, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}><Download size={16} /> Descargar plantilla</button>
      </div>
    </div>}
  </div>;
}
