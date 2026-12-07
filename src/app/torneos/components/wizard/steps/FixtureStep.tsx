"use client";

import { motion } from "framer-motion";
import SummaryBar from "../parts/SummaryBar";
import { useWizard } from "../WizardProvider";
import FixturePanel from "./fixture/FixturePanel";
import GroupsPanel from "./fixture/GroupsPanel";

/** Paso 5: distribución de grupos y vista previa del fixture. */
export default function FixtureStep() {
  const { state, estimate, summary } = useWizard();

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
      <SummaryBar data={state.data} totalLoaded={summary.totalLoaded} estimate={estimate} />
      <GroupsPanel />
      <FixturePanel />
    </motion.div>
  );
}
