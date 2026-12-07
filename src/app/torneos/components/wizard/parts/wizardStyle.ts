import type { Variants } from "framer-motion";
import type { CSSProperties } from "react";
import { PALETTE, ELEVATION } from "../../../../../shared/tokens/palette";
import { parseDateOnly } from "../../../utils/dateOnly";
import type { MatchSlot } from "../../../utils/wizardEstimate";

// En Torneos, el azul de rendimiento gobierna acciones y estados activos.
// El cobre queda reservado a la firma y a microacentos del producto.
export const CU = "#3F6D98";
export const CU_DIM = "rgba(63, 109, 152, 0.14)";
export const CU_BOR = "rgba(63, 109, 152, 0.34)";
export const CARD = PALETTE.surface;
export const BG = PALETTE.bg;
export const TEXT = PALETTE.text;
export const MUTED = PALETTE.textMuted;
export const HINT = PALETTE.textHint;
export const BORDER = PALETTE.border;
export const ELEV = ELEVATION?.card ?? "0 10px 28px rgba(23,26,28,0.07)";
export const FONT = "Inter, -apple-system, BlinkMacSystemFont, sans-serif";

export const EASY: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const ANIM_VARIANTS: Record<string, Variants> = {
  container: {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
        delayChildren: 0.1,
      },
    },
  },
  item: {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { type: "spring", stiffness: 300, damping: 24 },
    },
  },
  card: {
    initial: { scale: 1, boxShadow: "0 2px 8px rgba(0,0,0,0.02)" },
    hover: {
      scale: 1.02,
      y: -4,
      boxShadow: "0 12px 30px rgba(181, 143, 76, 0.15)",
      borderColor: PALETTE.bronceBorder,
      transition: { type: "spring", stiffness: 400, damping: 10 },
    },
    tap: { scale: 0.98 },
  },
  panel: {
    initial: { opacity: 0, x: 20 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -20 },
  },
};

export const shortDate = (date: string) => parseDateOnly(date).toLocaleDateString("es-ES", { day: "numeric", month: "short" });
export const windowLabel = (w?: { start?: string | null; end?: string | null } | null) =>
  (w?.start && w.end ? `${shortDate(w.start)} — ${shortDate(w.end)}` : "");
export const slotDayLabel = (slot: Pick<MatchSlot, "dia" | "fecha">) =>
  (slot.fecha ? `${slot.dia.slice(0, 3)} ${shortDate(slot.fecha)}` : slot.dia);

export const inputStyle: CSSProperties = { width: "100%", padding: "11px 14px", borderRadius: 10, border: `1px solid ${BORDER}`, background: CARD, fontSize: 13, color: TEXT, fontFamily: FONT, outline: "none" };
