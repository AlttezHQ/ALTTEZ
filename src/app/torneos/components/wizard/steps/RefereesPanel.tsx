"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import SummaryBar from "../parts/SummaryBar";
import RefereesStep from "../RefereesStep";
import type { WizardReferee } from "../state/types";
import { useWizard } from "../WizardProvider";
import RefereeProfileModal from "./referees/RefereeProfileModal";

export default function RefereesPanel() {
  const { state, update, estimate, summary } = useWizard();
  const { data } = state;
  const refereeNameRef = useRef<HTMLInputElement>(null);
  const [selectedReferee, setSelectedReferee] = useState<WizardReferee | null>(null);
  const [showModal, setShowModal] = useState(false);
  const closeModal = () => setShowModal(false);

  return <motion.div key="stepArbitros" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
    <SummaryBar data={data} totalLoaded={summary.totalLoaded} estimate={estimate} />
    <RefereesStep
      referees={data.arbitros}
      nameInputRef={refereeNameRef}
      onAddReferee={name => update("arbitros", [...data.arbitros, { id: Date.now(), name, matches: 0 }])}
      onOpenReferee={referee => { setSelectedReferee(referee); setShowModal(true); }}
      onRemoveReferee={id => update("arbitros", data.arbitros.filter(referee => referee.id !== id))}
    />
    <AnimatePresence>{showModal && selectedReferee && <RefereeProfileModal key={String(selectedReferee.id)} referee={selectedReferee} onChange={referee => { update("arbitros", data.arbitros.map(item => item.id === referee.id ? referee : item)); setSelectedReferee(referee); }} onClose={closeModal} />}</AnimatePresence>
  </motion.div>;
}
