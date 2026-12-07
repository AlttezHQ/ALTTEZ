"use client";

import { motion, type TargetAndTransition } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { WizardEstimate } from "../../../../utils/wizardEstimate";
import { ANIM_VARIANTS, BG, BORDER, CARD, CU, CU_DIM, HINT, MUTED, TEXT, windowLabel } from "../../parts/wizardStyle";
import { visibleJornadaCards } from "./jornadaCards";

interface NavArrowProps {
  disabled: boolean;
  onClick: () => void;
  direction: "left" | "right";
}

function NavArrow({ disabled, onClick, direction }: NavArrowProps) {
  const Icon = direction === "left" ? ChevronLeft : ChevronRight;
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        width: 40,
        height: 40,
        borderRadius: "50%",
        background: BG,
        border: `1.5px solid ${BORDER}`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: disabled ? "not-allowed" : "pointer",
        color: disabled ? HINT : TEXT,
        opacity: disabled ? 0.4 : 1,
        transition: "all 0.2s",
        boxShadow: "0 2px 4px rgba(0,0,0,0.02)",
        flexShrink: 0
      }}
      onMouseEnter={e => { if (!disabled) e.currentTarget.style.borderColor = CU; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = BORDER; }}
    >
      <Icon size={18} />
    </button>
  );
}

interface JornadaSelectorProps {
  estimate: WizardEstimate;
  selected: number;
  onSelect: (jornada: number) => void;
}

export default function JornadaSelector({ estimate, selected, onSelect }: JornadaSelectorProps) {
  const maxRounds = estimate.jornadas;
  const cards = visibleJornadaCards(selected, maxRounds);

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 32, justifyContent: "center", width: "100%" }}>
      <NavArrow direction="left" disabled={selected === 1} onClick={() => onSelect(Math.max(1, selected - 1))} />

      {/* Cards Area */}
      <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "nowrap" }}>
        {cards.map((card, idx) => {
          if (card.type === "dots") {
            return (
              <div
                key={`dots-${idx}`}
                style={{
                  width: 44,
                  height: 110,
                  borderRadius: 12,
                  border: `1.5px solid ${BORDER}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: HINT,
                  background: BG,
                  fontWeight: 700,
                  flexShrink: 0
                }}
              >
                ...
              </div>
            );
          }

          const j = card.num;
          const jornadaWindow = estimate.windows[j - 1];
          const matchesThisRound = jornadaWindow.matches;
          const isSelected = selected === j;

          return (
            <motion.div
              key={`round-${j}`}
              variants={ANIM_VARIANTS.item}
              whileHover={ANIM_VARIANTS.card.hover as TargetAndTransition}
              whileTap={ANIM_VARIANTS.card.tap as TargetAndTransition}
              onClick={() => onSelect(j)}
              style={{
                background: isSelected ? CU_DIM : CARD,
                borderRadius: 12,
                padding: "16px 12px",
                border: `1.5px solid ${isSelected ? CU : BORDER}`,
                cursor: "pointer",
                transition: "all 0.2s",
                width: 125,
                height: 110,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                flexShrink: 0,
                boxShadow: isSelected ? "0 4px 12px rgba(181, 143, 76, 0.1)" : "none"
              }}
            >
              <div style={{ fontSize: 13, fontWeight: 700, color: isSelected ? CU : TEXT, marginBottom: 4 }}>Jornada {j}</div>
              <div style={{ fontSize: 10, fontWeight: 600, color: MUTED, marginBottom: 6 }}>
                {windowLabel(jornadaWindow)}
              </div>
              <div style={{ fontSize: 10, color: HINT, lineHeight: 1.2 }}>
                {matchesThisRound} partidos
                <div style={{ fontSize: 9 }}>estimados</div>
              </div>
            </motion.div>
          );
        })}
      </div>

      <NavArrow direction="right" disabled={selected === maxRounds} onClick={() => onSelect(Math.min(maxRounds, selected + 1))} />
    </div>
  );
}
