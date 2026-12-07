"use client";

import { useRef } from "react";
import { motion } from "framer-motion";
import { Camera, Clock, FileText, Trash2, X } from "lucide-react";
import Switch from "../../parts/Switch";
import type { WizardReferee } from "../../state/types";
import { BG, BORDER, CARD, CU, CU_BOR, CU_DIM, FONT, HINT, MUTED, inputStyle } from "../../parts/wizardStyle";

interface Props {
  referee: WizardReferee;
  onChange: (referee: WizardReferee) => void;
  onClose: () => void;
}

export default function RefereeProfileModal({ referee, onChange, onClose }: Props) {
  const photoInputRef = useRef<HTMLInputElement>(null);
  const update = (patch: Partial<WizardReferee>) => onChange({ ...referee, ...patch });
  const updateSlot = (index: number, patch: { dia?: string; inicio?: string; fin?: string }) => {
    const slots = [...(referee.franjas as { dia: string; inicio: string; fin: string }[] || [{ dia: "Sábado", inicio: "08:00", fin: "12:00" }])];
    slots[index] = { ...slots[index], ...patch };
    update({ franjas: slots });
  };

  return <div style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", background: "rgba(0,0,0,0.45)", zIndex: 2500, display: "flex", alignItems: "center", justifyContent: "center" }}>
    <motion.div initial={{ scale: 0.93, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.93, opacity: 0 }} style={{ background: BG, borderRadius: 28, padding: 32, width: 580, maxHeight: "90vh", overflow: "auto", boxShadow: "0 20px 50px rgba(0,0,0,0.15)", fontFamily: FONT }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 32 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}><div style={{ position: "relative" }}>
          <div style={{ width: 80, height: 80, borderRadius: 24, background: referee.photo ? `url(${referee.photo}) center/cover` : CU_DIM, border: `2px solid ${CU_BOR}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, fontWeight: 700, color: CU, overflow: "hidden" }}>{!referee.photo && referee.name.slice(0, 1).toUpperCase()}</div>
          <input type="file" ref={photoInputRef} style={{ display: "none" }} accept="image/*" onChange={event => { const file = event.target.files?.[0]; if (file) { const reader = new FileReader(); reader.onloadend = () => update({ photo: typeof reader.result === "string" ? reader.result : null }); reader.readAsDataURL(file); } }} />
          <button onClick={() => photoInputRef.current?.click()} style={{ position: "absolute", bottom: -6, right: -6, width: 32, height: 32, borderRadius: 10, background: BG, border: `1px solid ${BORDER}`, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", boxShadow: "0 4px 8px rgba(0,0,0,0.1)", zIndex: 2 }}><Camera size={14} color={CU} /></button>
          {referee.photo && <button onClick={() => update({ photo: null })} style={{ position: "absolute", top: -6, right: -6, width: 28, height: 28, borderRadius: 8, background: BG, border: `1px solid #dc2626`, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", boxShadow: "0 4px 8px rgba(0,0,0,0.1)", zIndex: 2 }}><Trash2 size={12} color="#dc2626" /></button>}
        </div><div><h3 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>{referee.name}</h3><p style={{ margin: "4px 0 0", fontSize: 12, color: MUTED }}>Perfil del Cuerpo Arbitral</p></div></div>
        <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer" }}><X size={24} color={MUTED} /></button>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <div style={{ padding: 24, background: CARD, borderRadius: 20, border: `1.5px solid ${BORDER}` }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}><div style={{ display: "flex", alignItems: "center", gap: 10 }}><Clock size={18} color={CU} /><span style={{ fontSize: 14, fontWeight: 700 }}>Disponibilidad</span></div><Switch active={referee.disponibilidad === "completa"} onChange={value => update({ disponibilidad: value ? "completa" : "franjas" })} label={referee.disponibilidad === "completa" ? "Completa" : "Restringida"} /></div>
          {referee.disponibilidad === "franjas" && <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 10 }}><p style={{ fontSize: 11, color: HINT, margin: "0 0 4px" }}>ESPECIFICA LAS FRANJAS HORARIAS DE DISPONIBILIDAD</p>
            {(referee.franjas as { dia: string; inicio: string; fin: string }[] || [{ dia: "Sábado", inicio: "08:00", fin: "12:00" }]).map((slot, index) => <div key={index} style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <select value={slot.dia} onChange={event => updateSlot(index, { dia: event.target.value })} style={{ ...inputStyle, flex: 1, height: 38 }}>{["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"].map(day => <option key={day}>{day}</option>)}</select>
              <input type="time" value={slot.inicio} onChange={event => updateSlot(index, { inicio: event.target.value })} style={{ ...inputStyle, width: 90, height: 38 }} /><span style={{ color: HINT }}>—</span><input type="time" value={slot.fin} onChange={event => updateSlot(index, { fin: event.target.value })} style={{ ...inputStyle, width: 90, height: 38 }} />
              <button onClick={() => update({ franjas: (referee.franjas as { dia: string; inicio: string; fin: string }[] || []).filter((_, i) => i !== index) })} style={{ background: "none", border: "none", cursor: "pointer", color: "#dc2626" }}><Trash2 size={16} /></button>
            </div>)}
            <button onClick={() => update({ franjas: [...(referee.franjas as { dia: string; inicio: string; fin: string }[] || []), { dia: "Sábado", inicio: "08:00", fin: "12:00" }] })} style={{ padding: "8px 12px", borderRadius: 8, border: `1px dashed ${CU_BOR}`, background: "none", color: CU, fontSize: 11, fontWeight: 700, cursor: "pointer", alignSelf: "flex-start", marginTop: 4 }}>+ Agregar franja</button>
          </div>}
        </div>
        <div style={{ padding: 24, background: CARD, borderRadius: 20, border: `1.5px solid ${BORDER}` }}><div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}><FileText size={18} color={CU} /><span style={{ fontSize: 14, fontWeight: 700 }}>Información Adicional</span></div><textarea placeholder="Escribe notas relevantes, experiencia o certificaciones del árbitro..." value={String(referee.bio || "")} onChange={event => update({ bio: event.target.value })} style={{ ...inputStyle, width: "100%", height: 100, resize: "none", paddingTop: 12, paddingBottom: 12 }} /></div>
      </div>
      <div style={{ marginTop: 32 }}><button onClick={onClose} style={{ width: "100%", height: 52, borderRadius: 16, background: CU, color: "#FFF", border: "none", fontWeight: 700, cursor: "pointer", boxShadow: "0 6px 20px rgba(181, 143, 76, 0.3)" }}>Guardar Perfil</button></div>
    </motion.div>
  </div>;
}
