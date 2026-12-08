"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { Field, Skeleton, Tabs, TabsContent } from "../../../ui";
import { useWizard } from "../WizardProvider";
import { createPastedTeamRecords, normalizeName } from "../teamImport";
import type { PastedTeam } from "../pasteParser";
import CategoryTabs from "./teams/CategoryTabs";
import ImportConflictPanel from "./teams/ImportConflictPanel";
import PasteTeamsPanel from "./teams/PasteTeamsPanel";
import TeamsTable from "./teams/TeamsTable";
import WithdrawalModal from "./teams/WithdrawalModal";
import { useTeamImport } from "./teams/useTeamImport";
import { useTeamWithdrawal } from "./teams/useTeamWithdrawal";
import styles from "./teams/TeamsStep.module.css";

export default function TeamsStep() {
  const { state, dispatch, requestInput, setToast } = useWizard();
  const importer = useTeamImport();
  const withdrawal = useTeamWithdrawal();
  const catId = state.catId || state.data.categorias[0]?.id || "";
  const categoryTeams = useMemo(() => state.teams[String(catId)] ?? [], [state.teams, catId]);
  const addTeams = (teams: PastedTeam[]) => {
    dispatch({
      type: "updateTeams",
      updater: current => {
        const key = String(catId);
        const currentTeams = current[key] ?? [];
        const names = new Set(currentTeams.map(team => normalizeName(team.name)));
        const uniqueTeams = teams.filter(team => {
          const name = normalizeName(team.name);
          if (names.has(name)) return false;
          names.add(name);
          return true;
        }).slice(0, Math.max(0, 80 - currentTeams.length));
        const additions = createPastedTeamRecords(uniqueTeams, currentTeams);
        return { ...current, [key]: [...currentTeams, ...additions] };
      },
    });
  };
  const addOneTeam = () => requestInput({
    title: "Agregar equipo",
    fields: [
      { id: "name", label: "Nombre del equipo", required: true, autoFocus: true },
      { id: "delegate", label: "Delegado", placeholder: "Opcional" },
    ],
    onSubmit: values => {
      const name = values.name.trim();
      const current = state.teams[String(catId)] ?? [];
      if (!name || current.some(team => normalizeName(team.name) === normalizeName(name))) {
        setToast(name ? "Ese equipo ya está en la categoría." : "Escribe el nombre del equipo.");
        return;
      }
      if (current.length >= 80) {
        setToast("Esta categoría ya llegó al máximo de 80 equipos.");
        return;
      }
      const id = Date.now() + Math.random();
      dispatch({ type: "updateTeams", updater: teams => ({
        ...teams,
        [String(catId)]: [...(teams[String(catId)] ?? []), {
          id,
          name,
          delegate: (values.delegate ?? "").trim(),
          players: 0,
          status: "Completo",
        }],
      }) });
    },
  });

  if (!state.isLoaded) return <motion.div className={styles.root} role="status" aria-label="Cargando equipos"><Skeleton /><Skeleton /><Skeleton /></motion.div>;

  return <motion.div className={styles.root} key="teams" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
    <Tabs className={styles.root} value={String(catId)} onValueChange={value => {
      const category = state.data.categorias.find(item => String(item.id) === value);
      if (category) dispatch({ type: "setActiveCategory", catId: category.id });
    }}>
      <CategoryTabs />
      <TabsContent value={String(catId)} className={styles.panel}>
        {importer.importPlan ? <ImportConflictPanel plan={importer.importPlan} onResolve={importer.resolveConflicts} onCancel={importer.cancelImport} /> : importer.isImporting ? (
          <div className={styles.importPanel} role="status" aria-label="Importando equipos"><Skeleton /><Skeleton /><Skeleton /></div>
        ) : <>
          {categoryTeams.length > 0 && <TeamsTable key={String(catId)} catId={catId} onRemoveTeam={team => withdrawal.removeTeam(catId, team)} />}
          <PasteTeamsPanel
            key={`paste-${String(catId)}`}
            currentTeams={categoryTeams}
            onAddTeams={addTeams}
            onImportExcel={() => importer.fileInputRef.current?.click()}
            onDownloadTemplate={importer.downloadTemplate}
            onAddOne={addOneTeam}
          />
        </>}
      </TabsContent>
    </Tabs>
    <Field label="Importar archivo de Excel" className={styles.visuallyHidden}>
      {({ id }) => <input id={id} ref={importer.fileInputRef} type="file" accept=".xlsx,.xls,.csv" onChange={importer.handleFileChange} />}
    </Field>
    <WithdrawalModal pending={withdrawal.pending} onCancel={withdrawal.cancelWithdrawal} onConfirm={withdrawal.confirmWithdrawal} />
  </motion.div>;
}
