"use client";

import { motion } from "framer-motion";
import { AlertCircle, Search } from "lucide-react";
import { useWizard } from "../../WizardProvider";
import type { WizardTeam } from "../../state/types";
import { ANIM_VARIANTS, HINT, inputStyle } from "../../parts/wizardStyle";
import TeamCard from "./TeamCard";

interface TeamListProps {
  searchTerm: string;
  onSearchChange: (term: string) => void;
  onRemoveTeam: (team: WizardTeam) => void;
}

/** Equipos de la categoría activa, filtrados por nombre o delegado. */
export default function TeamList({ searchTerm, onSearchChange, onRemoveTeam }: TeamListProps) {
  const { state } = useWizard();
  const { data, teams, catId } = state;

  const activeCat = data.categorias.find(c => c.id === catId);
  const needle = searchTerm.toLowerCase();
  const activeTeams = (teams[String(catId)] || []).filter(t =>
    t.name.toLowerCase().includes(needle) ||
    (t.delegate && t.delegate.toLowerCase().includes(needle)),
  );

  return (
    <>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 24px", marginBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Equipos de: {activeCat?.nombre}</h3>
          <span style={{ fontSize: 12, color: "#E87C2E", fontWeight: 700 }}>{activeTeams.length} equipos cargados</span>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <div style={{ position: "relative" }}>
            <Search size={14} color={HINT} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)" }} />
            <input
              placeholder="Buscar equipo..."
              value={searchTerm}
              onChange={e => onSearchChange(e.target.value)}
              style={{ ...inputStyle, paddingLeft: 34, width: 200, height: 36 }}
            />
          </div>
        </div>
      </div>
      <motion.div
        variants={ANIM_VARIANTS.container}
        initial="hidden"
        animate="visible"
        style={{ padding: "0 24px 24px", display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 12 }}
      >
        {activeTeams.map((t, idx) => (
          <TeamCard key={idx} team={t} onRemove={() => onRemoveTeam(t)} />
        ))}
        {activeTeams.length === 0 && (
          <div style={{ gridColumn: "1 / -1", padding: 60, textAlign: "center", color: HINT }}>
            <AlertCircle size={40} style={{ margin: "0 auto 16px", opacity: 0.3 }} />
            <p style={{ fontWeight: 600 }}>No hay equipos cargados aún en esta categoría.</p>
            <p style={{ fontSize: 12 }}>Usa el panel de la derecha para importar o agregar manualmente.</p>
          </div>
        )}
      </motion.div>
    </>
  );
}
