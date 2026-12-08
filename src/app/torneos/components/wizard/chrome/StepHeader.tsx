import type { WizardStepId } from "../state/steps";
import { WIZARD_STEPS, getStepIndex } from "../state/steps";
import styles from "../WizardChrome.module.css";

export function StepHeader({ step }: { step: WizardStepId }) {
  const definition = WIZARD_STEPS.find(item => item.id === step);
  if (!definition || step === "done") return null;

  return (
    <header className={styles.stepHeader}>
      <p className={styles.stepEyebrow}>Paso {getStepIndex(step) + 1} de 6</p>
      <h2 className={styles.stepTitle}>{definition.label}</h2>
      <p className={styles.stepSubtitle}>{definition.subtitle}</p>
    </header>
  );
}
