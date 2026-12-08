import { formatDateShort } from "../../../../utils/dateOnly";
import type { WizardEstimate } from "../../../../utils/wizardEstimate";
import type { DoneSummary } from "./DoneScreen";

export function createDoneSummary({
  categoryCount,
  teamCount,
  estimate,
  startDate,
  endDate,
}: {
  categoryCount: number;
  teamCount: number;
  estimate: WizardEstimate;
  startDate: string;
  endDate: string;
}): DoneSummary {
  return {
    teams: teamCount,
    categories: categoryCount,
    matches: estimate.totalMatches,
    jornadas: estimate.jornadas,
    startDate: startDate ? formatDateShort(startDate) : "Sin fecha",
    endDate: endDate ? formatDateShort(endDate) : "Sin fecha",
  };
}
