import { AlertCircle, ArrowLeft, ArrowRight, Check, Circle, HardDrive, Save } from "lucide-react";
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
  subtitle: string;
};

export function WizardHeader({ subtitle }: HeaderProps) {
  return (
    <div className={styles.titleRow}>
      <div>
        <h1 className={styles.title}>Crear torneo</h1>
        <p className={styles.subtitle}>{subtitle}</p>
      </div>
    </div>
  );
}

type SummaryItem = { label: string; complete: boolean };

type SummaryProps = {
  step: number;
  labels: string[];
  description: string;
  items: SummaryItem[];
  completed: number;
  total: number;
};

export function WizardSummaryRail({ step, labels, description, items, completed, total }: SummaryProps) {
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
  const circumference = 2 * Math.PI * 38;

  return (
    <aside className={styles.summaryRail} aria-labelledby="wizard-summary-title">
      <div className={styles.summaryIntro}>
        <span>Paso {step} de {labels.length}</span>
        <h2 id="wizard-summary-title">{labels[step - 1]}</h2>
        <p>{description}</p>
      </div>
      <div className={styles.summarySection}>
        <h3>Estado de información</h3>
        <ul className={styles.summaryChecklist}>
          {items.map((item) => (
            <li key={item.label} className={item.complete ? styles.summaryComplete : ""}>
              {item.complete ? <Check size={16} aria-hidden="true" /> : <Circle size={16} aria-hidden="true" />}
              <span>{item.label}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className={styles.summaryProgress}>
        <h3>Listo para continuar</h3>
        <p>Completa los campos obligatorios del paso actual.</p>
        <div className={styles.progressRing} role="img" aria-label={`${percentage}% completado, ${completed} de ${total} campos`}>
          <svg viewBox="0 0 88 88" aria-hidden="true">
            <circle cx="44" cy="44" r="38" />
            <circle cx="44" cy="44" r="38" className={styles.progressRingValue} style={{ strokeDasharray: circumference, strokeDashoffset: circumference * (1 - percentage / 100) }} />
          </svg>
          <strong>{percentage}%</strong>
        </div>
        <span>Campos completados</span>
        <b>{completed} de {total}</b>
      </div>
      <div className={styles.summaryLocal}>
        <HardDrive size={17} aria-hidden="true" />
        <div><strong>Borrador local</strong><span>Se conserva en este navegador.</span></div>
      </div>
    </aside>
  );
}

export function WizardWorkspace({ children, summary }: { children: ReactNode; summary: ReactNode }) {
  return <div className={styles.workspace}><div className={styles.mainColumn}>{children}</div>{summary}</div>;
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
