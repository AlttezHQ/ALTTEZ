"use client";

import { useRef, useState } from "react";
import type { ChangeEvent } from "react";
import { showToast } from "../../../../../../shared/ui/Toast";
import { useWizard } from "../../WizardProvider";
import {
  TEMPLATE_FILE_NAME,
  needsDecision,
  parseImportRows,
  planImport,
  readSpreadsheetRows,
  resolveImport,
  templateRows,
  writeTemplateFile,
} from "../../teamImport";
import type { ConflictAction, ImportPlan } from "../../teamImport";

/** Estado y acciones de la importación de equipos desde Excel. */
export function useTeamImport() {
  const { state, dispatch } = useWizard();
  const [isImporting, setIsImporting] = useState(false);
  const [importPlan, setImportPlan] = useState<ImportPlan | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const downloadTemplate = () => writeTemplateFile(templateRows(state.data.categorias[0]?.nombre), TEMPLATE_FILE_NAME);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    const reader = new FileReader();
    reader.onload = loaded => {
      try {
        const parsed = parseImportRows(readSpreadsheetRows(new Uint8Array(loaded.target?.result as ArrayBuffer)));
        if (parsed.status === "empty") {
          setIsImporting(false);
        } else if (parsed.status === "missingNameColumn") {
          setIsImporting(false);
          showToast("El archivo debe contener al menos una columna llamada 'Equipo' o 'Nombre'", "error");
        } else {
          const plan = planImport(parsed.teams, state);
          if (needsDecision(plan)) {
            setImportPlan(plan);
          } else {
            dispatch({ type: "updateTeams", updater: () => plan.teams });
            setIsImporting(false);
          }
        }
      } catch (err) {
        console.error("Error parsing Excel:", err);
        setIsImporting(false);
        showToast("Hubo un error leyendo el archivo Excel. Asegúrate de usar la plantilla.", "error");
      }

      if (fileInputRef.current) fileInputRef.current.value = "";
    };
    reader.readAsArrayBuffer(file);
  };

  const cancelImport = () => {
    setImportPlan(null);
    setIsImporting(false);
  };

  const resolveConflicts = (action: ConflictAction) => {
    if (!importPlan) return;
    const resolved = resolveImport(importPlan, state, action);
    dispatch({ type: "updateData", updater: () => resolved.data });
    dispatch({ type: "updateStructures", updater: () => resolved.structures });
    dispatch({ type: "updateTeams", updater: () => resolved.teams });
    cancelImport();
  };

  return { isImporting, importPlan, fileInputRef, downloadTemplate, handleFileChange, resolveConflicts, cancelImport };
}
