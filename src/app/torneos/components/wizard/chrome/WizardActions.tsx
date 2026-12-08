import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "../../../ui";
import type { WizardStepId } from "../state/steps";
import styles from "../WizardChrome.module.css";

export function WizardActions({ step, isCreating, onBack, onContinue }: {
  step: WizardStepId;
  isCreating: boolean;
  onBack: () => void;
  onContinue: () => void;
}) {
  const hasBack = step !== "basics" && step !== "done";
  const creatingLabel = step === "calendar" ? "Creando torneo" : "Continuar";

  return (
    <footer className={styles.actions} aria-label="Acciones del asistente">
      {hasBack ? (
        <Button variant="secondary" onClick={onBack} leadingIcon={<ArrowLeft size={17} />}>
          Atrás
        </Button>
      ) : <span />}
      <Button
        className={styles.primaryAction}
        onClick={onContinue}
        loading={isCreating}
        aria-label={isCreating ? creatingLabel : undefined}
        trailingIcon={!isCreating ? <ArrowRight size={17} /> : undefined}
      >
        {step === "calendar" ? "Crear torneo" : "Continuar"}
      </Button>
    </footer>
  );
}
