"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import SummaryBar from "../parts/SummaryBar";
import { useWizard } from "../WizardProvider";
import layouts from "../WizardLayouts.module.css";
import { CARD, BORDER, ELEV } from "../parts/wizardStyle";
import { downloadCalendarPdf } from "../exports/calendarPdf";
import CalendarIntro from "./calendar/CalendarIntro";
import JornadaSelector from "./calendar/JornadaSelector";
import JornadaMatches from "./calendar/JornadaMatches";
import CalendarSidebar from "./calendar/CalendarSidebar";
import CalendarActionBar from "./calendar/CalendarActionBar";

export default function CalendarStep() {
  const { state, estimate, fixtures, summary } = useWizard();
  const [selectedJornada, setSelectedJornada] = useState(1);

  return (
    <motion.div key="step6" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
      <SummaryBar data={state.data} totalLoaded={summary.totalLoaded} estimate={estimate} />
      <div className={`${layouts.panes2} ${layouts.panes2Side320}`} style={{ marginBottom: 24 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ background: CARD, borderRadius: 20, border: `1px solid ${BORDER}`, padding: 32, boxShadow: ELEV }}>
            <CalendarIntro onDownload={() => downloadCalendarPdf({ data: state.data, estimate, fixtures })} />
            <JornadaSelector estimate={estimate} selected={selectedJornada} onSelect={setSelectedJornada} />
            <JornadaMatches jornada={selectedJornada} />
          </div>
          <CalendarActionBar />
        </div>
        <CalendarSidebar />
      </div>
    </motion.div>
  );
}
