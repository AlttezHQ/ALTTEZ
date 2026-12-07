"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import layouts from "../WizardLayouts.module.css";
import CategoriesTable from "./review/CategoriesTable";
import ReviewHeader from "./review/ReviewHeader";
import SuggestionsModal from "./review/SuggestionsModal";
import TeamsSummary from "./review/TeamsSummary";
import ValidationChecklist from "./review/ValidationChecklist";
import type { Suggestion } from "./review/suggestion";

/** Paso 7: resumen del torneo y checklist antes de crearlo. */
export default function ReviewStep() {
  const [suggestions, setSuggestions] = useState<Suggestion[] | null>(null);

  return (
    <motion.div key="step7" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
      <ReviewHeader />
      <div className={`${layouts.panes2} ${layouts.panes2Side380}`}>
        <CategoriesTable />
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <TeamsSummary onApplySuggestions={setSuggestions} />
          <ValidationChecklist />
        </div>
      </div>
      {suggestions && <SuggestionsModal suggestions={suggestions} onClose={() => setSuggestions(null)} />}
    </motion.div>
  );
}
