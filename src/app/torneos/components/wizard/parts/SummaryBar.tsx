"use client";

import { Calendar, Clock, Globe, LayoutGrid, Trophy, Users } from "lucide-react";
import { PALETTE } from "../../../../../shared/tokens/palette";
import { parseDateOnly } from "../../../utils/dateOnly";
import type { WizardEstimate } from "../../../utils/wizardEstimate";
import type { WizardData } from "../state/types";
import { BG, BORDER, CU, MUTED, TEXT } from "./wizardStyle";

interface SummaryBarProps {
  data: Pick<WizardData, "nombre" | "deporte" | "temporada" | "categorias">;
  totalLoaded: number;
  estimate: WizardEstimate;
}

export default function SummaryBar({ data, totalLoaded, estimate }: SummaryBarProps) {
  const totalPartidosEstimados = estimate.totalMatches;
  const maxRounds = estimate.jornadas;
  const diffDays = estimate.durationDays;
  const formatDate = (date: string | null) => date
    ? parseDateOnly(date).toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' })
    : '--/--/----';
  const startDateStr = formatDate(estimate.startDate);
  const endDateStr = formatDate(estimate.projectedEndDate);

  return (
    <div style={{ 
      background: BG, 
      borderRadius: 16, 
      border: `1.5px solid ${BORDER}`, 
      padding: "16px 28px", 
      marginBottom: 32, 
      display: "flex", 
      alignItems: "center", 
      justifyContent: "space-between",
      boxShadow: "0 4px 20px rgba(0,0,0,0.02)"
    }}>
      {/* Columna 1: Info General */}
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <div style={{ 
          width: 48, 
          height: 48, 
          borderRadius: 12, 
          background: PALETTE.amberDim, 
          border: `1.5px solid #F5DEB3`, 
          display: "flex", 
          alignItems: "center", 
          justifyContent: "center" 
        }}>
          <Trophy size={20} color={CU} />
        </div>
        <div>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: TEXT }}>{data.nombre || "Torneo preliminar"}</h3>
          <div style={{ fontSize: 11, color: MUTED, fontWeight: 600, display: "flex", gap: 6 }}>
            <span>{data.deporte || "Deporte"}</span>
            <span>·</span>
            <span>{data.temporada || "2026"}</span>
          </div>
          <div style={{ fontSize: 11, color: TEXT, fontWeight: 700, marginTop: 4 }}>
            Inicio: {startDateStr}
          </div>
        </div>
      </div>

      {/* Divisor */}
      <div style={{ width: 1, height: 40, background: BORDER }} />

      {/* Columna 2: Categorías */}
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <LayoutGrid size={18} color={MUTED} />
        <div>
          <div style={{ fontSize: 16, fontWeight: 800, color: TEXT, lineHeight: 1.1 }}>{data.categorias.length}</div>
          <div style={{ fontSize: 10, color: MUTED, fontWeight: 700, letterSpacing: "0.02em", marginTop: 2 }}>CATEGORÍAS</div>
        </div>
      </div>

      {/* Divisor */}
      <div style={{ width: 1, height: 40, background: BORDER }} />

      {/* Columna 3: Equipos */}
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <Users size={18} color={MUTED} />
        <div>
          <div style={{ fontSize: 16, fontWeight: 800, color: TEXT, lineHeight: 1.1 }}>{totalLoaded}</div>
          <div style={{ fontSize: 10, color: MUTED, fontWeight: 700, letterSpacing: "0.02em", marginTop: 2 }}>EQUIPOS</div>
        </div>
      </div>

      {/* Divisor */}
      <div style={{ width: 1, height: 40, background: BORDER }} />

      {/* Columna 4: Partidos Estimados */}
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <Globe size={18} color={MUTED} />
        <div>
          <div style={{ fontSize: 16, fontWeight: 800, color: TEXT, lineHeight: 1.1 }}>{totalPartidosEstimados}</div>
          <div style={{ fontSize: 10, color: MUTED, fontWeight: 700, letterSpacing: "0.02em", marginTop: 2 }}>PARTIDOS ESTIMADOS</div>
        </div>
      </div>

      {/* Divisor */}
      <div style={{ width: 1, height: 40, background: BORDER }} />

      {/* Columna 5: Jornadas Estimadas */}
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <Calendar size={18} color={MUTED} />
        <div>
          <div style={{ fontSize: 16, fontWeight: 800, color: TEXT, lineHeight: 1.1 }}>{maxRounds}</div>
          <div style={{ fontSize: 10, color: MUTED, fontWeight: 700, letterSpacing: "0.02em", marginTop: 2 }}>JORNADAS ESTIMADAS</div>
        </div>
      </div>

      {/* Divisor */}
      <div style={{ width: 1, height: 40, background: BORDER }} />

      {/* Columna 6: Rango Fechas y Duración */}
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <Clock size={18} color={MUTED} />
        <div>
          <div style={{ fontSize: 13, fontWeight: 800, color: TEXT, lineHeight: 1.1 }}>
            {startDateStr} - {endDateStr}
          </div>
          <div style={{ fontSize: 10, color: MUTED, fontWeight: 700, letterSpacing: "0.02em", marginTop: 2 }}>
            DURACIÓN: {diffDays} DÍAS
          </div>
        </div>
      </div>
    </div>
  );
}
