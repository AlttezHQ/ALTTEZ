"use client";

import { useState } from "react";
import { useTorneosStore } from "../../../../store/useTorneosStore";
import { useWizard } from "../../WizardProvider";
import { isStoredTeam, teamHasMatches } from "../../state/submit";
import type { CategoryId, WizardTeam } from "../../state/types";

export interface PendingWithdrawal {
  catId: CategoryId;
  team: WizardTeam;
}

/** Quitar un equipo: se elimina, salvo que ya tenga partidos; entonces se pide un motivo de baja. */
export function useTeamWithdrawal() {
  const { dispatch } = useWizard();
  const [pending, setPending] = useState<PendingWithdrawal | null>(null);

  const removeTeam = (catId: CategoryId, team: WizardTeam) => {
    if (isStoredTeam(team) && teamHasMatches(useTorneosStore.getState(), team)) {
      setPending({ catId, team });
      return;
    }
    dispatch({ type: "removeTeam", catId, teamId: team.id });
  };

  const confirmWithdrawal = (reason: string) => {
    if (!pending) return;
    dispatch({ type: "withdrawTeam", catId: pending.catId, teamId: pending.team.id, reason });
    setPending(null);
  };

  return { pending, removeTeam, confirmWithdrawal, cancelWithdrawal: () => setPending(null) };
}
