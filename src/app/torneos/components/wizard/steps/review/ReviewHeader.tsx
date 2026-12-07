"use client";

import { motion } from "framer-motion";
import { Bookmark, Calendar, Edit3, MapPin, Trophy, User } from "lucide-react";
import { PALETTE } from "../../../../../../shared/tokens/palette";
import { ANIM_VARIANTS, BORDER, CARD, CU, MUTED } from "../../parts/wizardStyle";
import layouts from "../../WizardLayouts.module.css";
import { useWizard } from "../../WizardProvider";
import InfoBox from "./InfoBox";

/** Tarjeta con el nombre del torneo y la fila de datos generales. */
export default function ReviewHeader() {
  const { state: { data }, goToStep } = useWizard();

  return (
    <>
      <div style={{ background: CARD, borderRadius: 20, border: `1px solid ${BORDER}`, padding: 32, marginBottom: 24, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", gap: 32, alignItems: "center" }}>
          <div style={{ width: 80, height: 80, borderRadius: "50%", background: CARD, display: "flex", alignItems: "center", justifyContent: "center" }}><Trophy size={40} color={CU} /></div>
          <div>
            <h2 style={{ margin: 0, fontSize: 24, fontWeight: 700 }}>{data.nombre}</h2>
            <div style={{ display: "flex", gap: 12, marginTop: 4, color: MUTED, fontSize: 14 }}><span>{data.deporte}</span><span>·</span><span>{data.temporada}</span></div>
          </div>
        </div>
        <button onClick={() => goToStep("basics")} style={{ background: "none", border: `1px solid ${BORDER}`, borderRadius: 8, padding: "8px 16px", fontSize: 13, fontWeight: 700, color: MUTED, display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}><Edit3 size={14} /> Editar información</button>
      </div>

      <motion.div
        variants={ANIM_VARIANTS.container}
        initial="hidden"
        animate="visible"
        className={layouts.stats}
      >
         <motion.div variants={ANIM_VARIANTS.item}><InfoBox icon={Calendar} label="Inicio" value={data.fechaInicio} /></motion.div>
         <motion.div variants={ANIM_VARIANTS.item}><InfoBox icon={Calendar} label="Finalización" value={data.fechaFin} /></motion.div>
         <motion.div variants={ANIM_VARIANTS.item}><InfoBox icon={MapPin} label="Sede principal" value={data.sedePrincipal} /></motion.div>
         <motion.div variants={ANIM_VARIANTS.item}><InfoBox icon={User} label="Organizador" value={data.organizador} /></motion.div>
         <motion.div variants={ANIM_VARIANTS.item}><InfoBox icon={Bookmark} label="Estado" value={<span style={{ color: PALETTE.success }}>Listo para crear</span>} /></motion.div>
      </motion.div>
    </>
  );
}
