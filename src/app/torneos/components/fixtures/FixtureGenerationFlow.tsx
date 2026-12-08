import { Button, Dialog, DialogFooter } from "../../ui";
import GenerateFixtureModal, { type FixtureSettings } from "./GenerateFixtureModal";
import styles from "./Fixtures.module.css";

type CategoryConfig = Record<string, unknown>;
type FixtureGenerationFlowProps = {
  showGenerate: boolean;
  showReplaceConfirm: boolean;
  tournamentStartDate: string;
  tournamentEndDate: string;
  category: string;
  categoryConfig: CategoryConfig | null;
  teamCount: number;
  matchCount: number;
  onConfirm: (startDate: string, endDate: string, settings?: FixtureSettings) => void | Promise<void>;
  onCloseGenerate: () => void;
  onCloseReplace: () => void;
  onContinue: () => void;
};

export default function FixtureGenerationFlow({
  showGenerate,
  showReplaceConfirm,
  tournamentStartDate,
  tournamentEndDate,
  category,
  categoryConfig,
  teamCount,
  matchCount,
  onConfirm,
  onCloseGenerate,
  onCloseReplace,
  onContinue,
}: FixtureGenerationFlowProps) {
  return (
    <>
      {showGenerate && (
        <GenerateFixtureModal
          torneo={{ fechaInicio: tournamentStartDate, fechaFin: tournamentEndDate }}
          category={category}
          categoryConfig={categoryConfig}
          teamCount={teamCount}
          existingMatches={matchCount}
          onConfirm={onConfirm}
          onClose={onCloseGenerate}
        />
      )}
      {showReplaceConfirm && (
        <Dialog
          open
          onOpenChange={(open) => { if (!open) onCloseReplace(); }}
          title="Regenerar fixture"
          description={`Se reemplazarán ${matchCount} partidos existentes de ${category}. Esta acción solo está permitida porque no hay partidos finalizados.`}
        >
          <DialogFooter className={styles.dialogFooter}>
            <Button variant="secondary" onClick={onCloseReplace}>Cancelar</Button>
            <Button onClick={onContinue}>Continuar</Button>
          </DialogFooter>
        </Dialog>
      )}
    </>
  );
}
