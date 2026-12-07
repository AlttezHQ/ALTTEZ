"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Save, X } from "lucide-react";
import { categoryIdFromName } from "../state/categories";
import { CATEGORIAS_DEFAULT } from "../state/constants";
import type { WizardCategory } from "../state/types";
import { BG, BORDER, CU, CU_BOR, CU_DIM, ELEV, FONT, HINT, MUTED, TEXT, inputStyle } from "../parts/wizardStyle";

interface CategoryModalProps {
  existing: WizardCategory[];
  onClose: () => void;
  onSave: (categories: WizardCategory[]) => void;
}

/** Se monta al abrirlo y se desmonta al cerrarlo, así la selección en curso nunca sobrevive a un cierre. */
export default function CategoryModal({ existing, onClose, onSave }: CategoryModalProps) {
  const [customName, setCustomName] = useState("");
  const [picked, setPicked] = useState<WizardCategory[]>([]);

  const addCustom = () => {
    if (!customName.trim()) return;
    const names = customName.split(",").map(name => name.trim()).filter(name => name);
    const items = names.map(name => ({
      id: categoryIdFromName(name, Math.random().toString(36).slice(2, 7)),
      nombre: name,
      teams: 0,
    }));
    setPicked(previous => [...previous, ...items]);
    setCustomName("");
  };

  const canAdd = customName.trim().length > 0;

  return (
    <div style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", background: "rgba(0,0,0,0.45)", zIndex: 2500, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <motion.div initial={{ scale: 0.93, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} style={{ background: BG, borderRadius: 24, padding: 32, width: 540, maxHeight: "90vh", overflow: "auto", boxShadow: ELEV, fontFamily: FONT }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
          <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Agregar categorías</h3>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer" }}><X size={20} color={MUTED} /></button>
        </div>
        <p style={{ margin: "0 0 20px", fontSize: 13, color: MUTED }}>Selecciona varias categorías y luego haz clic en Guardar.</p>

        {picked.length > 0 && (
          <div style={{ marginBottom: 20, padding: 16, background: CU_DIM, borderRadius: 16, border: `1px solid ${CU_BOR}` }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: CU, marginBottom: 10, letterSpacing: "0.05em" }}>SELECCIONADAS ({picked.length})</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {picked.map(category => (
                <div key={category.id} style={{ display: "flex", alignItems: "center", gap: 6, padding: "5px 10px", borderRadius: 6, background: BG, border: `1px solid ${CU_BOR}`, fontSize: 12, fontWeight: 700, color: CU }}>
                  {category.nombre}
                  <button onClick={() => setPicked(previous => previous.filter(item => item.id !== category.id))} style={{ background: "none", border: "none", padding: 0, cursor: "pointer", display: "flex", alignItems: "center" }}><X size={12} color={CU} /></button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: HINT, marginBottom: 10, letterSpacing: "0.05em" }}>CATEGORÍAS PREDETERMINADAS</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {CATEGORIAS_DEFAULT.filter(name => !existing.find(category => category.nombre === name) && !picked.find(category => category.nombre === name)).map(name => (
              <button key={name} onClick={() => setPicked(previous => [...previous, { id: categoryIdFromName(name, String(Date.now())), nombre: name, teams: 0 }])}
                style={{ padding: "7px 14px", borderRadius: 8, border: `1px solid ${BORDER}`, background: BG, fontSize: 13, fontWeight: 600, color: TEXT, cursor: "pointer", transition: "all 0.15s" }}
                onMouseEnter={event => { const style = event.currentTarget.style; style.borderColor = CU; style.color = CU; style.background = CU_DIM; }}
                onMouseLeave={event => { const style = event.currentTarget.style; style.borderColor = BORDER; style.color = TEXT; style.background = BG; }}
              >{name}</button>
            ))}
          </div>
        </div>

        <div style={{ borderTop: `1px solid ${BORDER}`, paddingTop: 20, marginBottom: 30 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: HINT, marginBottom: 10, letterSpacing: "0.05em" }}>CATEGORÍA PERSONALIZADA</div>
          <div style={{ display: "flex", gap: 10 }}>
            <input
              value={customName}
              onChange={event => setCustomName(event.target.value)}
              onKeyDown={event => {
                if (event.key === "Enter") addCustom();
              }}
              placeholder="Ej: Sub-17, Femenino A, Juvenil..."
              style={{ ...inputStyle, flex: 1 }}
            />
            <button
              disabled={!canAdd}
              onClick={addCustom}
              style={{ padding: "11px 20px", borderRadius: 10, background: canAdd ? BG : BORDER, color: canAdd ? TEXT : "#CCC", border: `1px solid ${canAdd ? BORDER : "transparent"}`, fontWeight: 700, cursor: canAdd ? "pointer" : "not-allowed", fontSize: 13 }}
            >Agregar</button>
          </div>
        </div>

        <div style={{ display: "flex", gap: 12, marginTop: 20 }}>
          <button onClick={onClose} style={{ flex: 1, padding: "14px", borderRadius: 12, border: `1px solid ${BORDER}`, background: "none", color: MUTED, fontWeight: 700, cursor: "pointer" }}>Cancelar</button>
          <button
            disabled={picked.length === 0}
            onClick={() => onSave(picked)}
            style={{ flex: 1, padding: "14px", borderRadius: 12, border: "none", background: picked.length > 0 ? CU : BORDER, color: "#FFF", fontWeight: 700, cursor: picked.length > 0 ? "pointer" : "not-allowed", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}
          >
            <Save size={18} /> Guardar ({picked.length})
          </button>
        </div>
      </motion.div>
    </div>
  );
}
