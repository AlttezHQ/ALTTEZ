import { AlertCircle, ArrowLeft, ArrowRight, Check, Save } from "lucide-react";
import type { ReactNode } from "react";
import styles from "./WizardChrome.module.css";

type StepperProps = {
  step: number;
  labels: string[];
  onStepClick: (step: number) => void;
};

export function WizardStepper({ step, labels, onStepClick }: StepperProps) {
  return (
    <nav className={styles.stepper} aria-label="Progreso de creación del torneo">
      {labels.map((label, index) => {
        const number = index + 1;
        const active = number === step;
        const done = number < step;
        const state = done ? "Completado" : active ? "En proceso" : "Pendiente";

        return (
          <div key={number} style={{ display: "contents" }}>
            <button
              type="button"
              className={styles.stepItem}
              onClick={() => onStepClick(number)}
              aria-current={active ? "step" : undefined}
              aria-label={`Paso ${number}: ${label}. ${state}`}
            >
              <span className={`${styles.stepNumber} ${active ? styles.stepNumberActive : ""} ${done ? styles.stepNumberDone : ""}`}>
                {done ? <Check size={15} aria-hidden="true" /> : number}
              </span>
              <span className={styles.stepCopy}>
                <span className={`${styles.stepLabel} ${active ? styles.stepLabelActive : ""}`}>{number}. {label}</span>
                <span className={`${styles.stepState} ${active ? styles.stepStateActive : ""} ${done ? styles.stepStateDone : ""}`}>{state}</span>
              </span>
            </button>
            {index < labels.length - 1 && <span className={`${styles.connector} ${done ? styles.connectorDone : ""}`} aria-hidden="true" />}
          </div>
        );
      })}
    </nav>
  );
}

type HeaderProps = {
  step: number;
  labels: string[];
  subtitle: string;
  onBack: () => void;
};

export function WizardHeader({ step, labels, subtitle, onBack }: HeaderProps) {
  return (
    <>
      <div className={styles.utilityRow}>
        <button type="button" className={styles.backButton} onClick={onBack}>
          <ArrowLeft size={16} aria-hidden="true" /> Volver a torneos
        </button>
        <span className={styles.stepBadge}>Paso {step} de {labels.length}: <strong>{labels[step - 1]}</strong></span>
      </div>
      <div className={styles.titleRow}>
        <div>
          <h1 className={styles.title}>Crear torneo</h1>
          <p className={styles.subtitle}>{subtitle}</p>
        </div>
      </div>
    </>
  );
}

type FooterProps = {
  step: number;
  errorCount: number;
  onPrevious: () => void;
  onSaveDraft: () => void;
  onNext: () => void;
};

export function WizardFooter({ step, errorCount, onPrevious, onSaveDraft, onNext }: FooterProps) {
  const nextLabel = step === 6 ? "Ver resumen final" : step === 7 ? "Crear torneo ahora" : "Guardar y continuar";

  return (
    <footer className={styles.footer} aria-label="Acciones del asistente">
      <div className={styles.footerGroup}>
        {step > 1 && (
          <button type="button" className={styles.secondaryButton} onClick={onPrevious}>
            <ArrowLeft size={16} aria-hidden="true" /> Anterior
          </button>
        )}
        <button type="button" className={styles.secondaryButton} onClick={onSaveDraft}>
          <Save size={16} aria-hidden="true" /> Guardar borrador
        </button>
      </div>
      <div className={styles.footerPrimaryGroup}>
        {errorCount > 0 && step === 1 && (
          <span className={styles.validationMessage} role="status">
            <AlertCircle size={16} aria-hidden="true" /> Completa los campos obligatorios
          </span>
        )}
        <button type="button" className={styles.primaryButton} onClick={onNext}>
          {nextLabel} <ArrowRight size={19} aria-hidden="true" />
        </button>
      </div>
    </footer>
  );
}

export function WizardFrame({ progress, children }: { progress: number; children: ReactNode }) {
  return (
    <main className={styles.frame}>
      <div className={styles.progressTrack} aria-hidden="true">
        <div className={styles.progressValue} style={{ width: `${progress}%` }} />
      </div>
      {children}
    </main>
  );
}
