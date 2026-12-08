import { Check } from "lucide-react";
import type { WizardStepId } from "../state/steps";
import { WIZARD_STEPS, getStepIndex } from "../state/steps";
import styles from "../WizardChrome.module.css";

export function WizardStepper({ step, onStepClick }: { step: WizardStepId; onStepClick: (step: WizardStepId) => void }) {
  const steps = WIZARD_STEPS;
  const currentIndex = getStepIndex(step);

  return (
    <nav className={styles.stepper} aria-label="Progreso de creación del torneo">
      {steps.map((item, index) => {
        const active = item.id === step;
        const completed = index < currentIndex;
        return (
          <div className={styles.stepSlot} key={item.id}>
            <button
              type="button"
              className={styles.stepButton}
              onClick={() => completed && onStepClick(item.id)}
              disabled={!completed}
              aria-current={active ? "step" : undefined}
              aria-label={`${item.label}${active ? ", paso actual" : completed ? ", volver a este paso" : ", pendiente"}`}
              data-current={active || undefined}
              data-completed={completed || undefined}
            >
              <span className={styles.stepNumber} aria-hidden="true">
                {completed ? <Check size={16} /> : index + 1}
              </span>
              <span className={styles.stepLabel}>{item.label}</span>
            </button>
            {index < steps.length - 1 && <span aria-hidden="true" className={styles.stepConnector} data-completed={completed || undefined} />}
          </div>
        );
      })}
    </nav>
  );
}
