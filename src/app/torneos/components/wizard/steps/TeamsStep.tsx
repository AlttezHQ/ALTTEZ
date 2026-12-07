"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import SummaryBar from "../parts/SummaryBar";
import layouts from "../WizardLayouts.module.css";
import { useWizard } from "../WizardProvider";
import { CARD, BORDER, CU, CU_BOR, ELEV, MUTED } from "../parts/wizardStyle";
import CategorySidebar from "./teams/CategorySidebar";
import TeamList from "./teams/TeamList";
import ImportConflictPanel from "./teams/ImportConflictPanel";
import QuickActions from "./teams/QuickActions";
import WithdrawalModal from "./teams/WithdrawalModal";
import { useTeamImport } from "./teams/useTeamImport";
import { useTeamWithdrawal } from "./teams/useTeamWithdrawal";

export default function TeamsStep() {
  const { state, estimate, summary, requestInput, dispatch } = useWizard();
  const [searchTerm, setSearchTerm] = useState("");
  const importer = useTeamImport();
  const withdrawal = useTeamWithdrawal();

  return (
    <motion.div key="step3" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
      <SummaryBar data={state.data} totalLoaded={summary.totalLoaded} estimate={estimate} />
      <div className={`${layouts.panes3} ${layouts.panes3Side300}`}>
        <CategorySidebar />
        <div style={{ background: CARD, borderRadius: 20, border: `1px solid ${BORDER}`, boxShadow: ELEV, padding: "24px 0", minHeight: 400, display: "flex", flexDirection: "column" }}>
          {importer.importPlan ? <ImportConflictPanel plan={importer.importPlan} /> : importer.isImporting ? (
            <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: 40 }}>
              <div style={{ width: 60, height: 60, borderRadius: "50%", border: `4px solid ${CU_BOR}`, borderTopColor: CU, margin: "0 auto 24px", animation: "spin 1s linear infinite" }} />
              <h3 style={{ margin: "0 0 8px", fontSize: 18, fontWeight: 700 }}>Procesando archivo...</h3>
              <p style={{ margin: 0, fontSize: 14, color: MUTED, maxWidth: 300 }}>Estamos organizando tus equipos y validando las categorías cargadas.</p>
            </div>
          ) : <TeamList searchTerm={searchTerm} onSearchChange={setSearchTerm} onRemoveTeam={team => withdrawal.removeTeam(state.catId, team)} />}
        </div>
        <QuickActions
          importing={importer.isImporting}
          plan={importer.importPlan}
          fileInputRef={importer.fileInputRef}
          onImport={importer.handleFileChange}
          onDownload={importer.downloadTemplate}
          onResolve={importer.resolveConflicts}
          onCancel={importer.cancelImport}
          onAddTeam={() => requestInput({
            title: "Nuevo equipo",
            fields: [
              { id: "name", label: "Nombre del equipo", required: true, autoFocus: true },
              { id: "delegate", label: "Delegado", placeholder: "Opcional" },
            ],
            onSubmit: values => dispatch({ type: "updateTeams", updater: teams => ({
              ...teams,
              [String(state.catId)]: [...(teams[String(state.catId)] || []), { id: Date.now() + Math.random(), name: values.name.trim(), delegate: (values.delegate ?? "").trim(), players: 0, status: "Completo" }],
            }) }),
          })}
        />
      </div>
      <WithdrawalModal pending={withdrawal.pending} onCancel={withdrawal.cancelWithdrawal} onConfirm={withdrawal.confirmWithdrawal} />
    </motion.div>
  );
}
