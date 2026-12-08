"use client";

import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "framer-motion";
import { CheckCircle } from "lucide-react";
import { useEffect, useRef } from "react";
import type { ComponentType } from "react";
import type { WizardStepId } from "./state/steps";
import type { WizardInitialData } from "./state/types";
import {
  LiveSummary,
  StepHeader,
  WizardActions,
  WizardFrame,
  WizardHeader,
  WizardLoading,
  WizardStepper,
  WizardWorkspace,
} from "./WizardChrome";
import { WizardProvider, useWizard } from "./WizardProvider";
import TextInputModal from "./modals/TextInputModal";
import BasicsStep from "./steps/BasicsStep";
import TeamsStep from "./steps/TeamsStep";
import FormatStep from "./steps/FormatStep";
import CalendarStep from "./steps/CalendarStep";
import ScheduleStep from "./steps/ScheduleStep";
import DoneStep from "./steps/DoneStep";
import styles from "./WizardChrome.module.css";

interface CrearTorneoWizardProps {
  onFinish?: () => void;
  initialData?: (WizardInitialData & { id?: string }) | null;
}

const STEP_COMPONENTS = {
  basics: BasicsStep,
  teams: TeamsStep,
  format: FormatStep,
  schedule: ScheduleStep,
  calendar: CalendarStep,
  done: DoneStep,
} satisfies Record<WizardStepId, ComponentType>;

function WizardShell() {
  const {
    state,
    progress,
    summary,
    estimate,
    goToStep,
    goBack,
    advance,
    toast,
    setToast,
    isCreating,
    inputPrompt,
    requestInput,
    savedAt,
    isOnline,
  } = useWizard();
  const reduceMotion = useReducedMotion();
  const isDone = state.step === "done";
  const Step = STEP_COMPONENTS[state.step];

  const stepTitleRef = useRef<HTMLHeadingElement>(null);
  const previousStep = useRef(state.step);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    if (previousStep.current === "done" && state.step !== "done") stepTitleRef.current?.focus();
    previousStep.current = state.step;
  }, [state.step]);

  return (
    <MotionConfig reducedMotion="user">
      <WizardFrame progress={progress}>
        <WizardHeader savedAt={savedAt} isOnline={isOnline} isDone={isDone} />
        {!state.isLoaded ? (
          <WizardLoading />
        ) : (
          <>
            <WizardWorkspace summary={
              isDone ? null : <LiveSummary state={state} summary={summary} estimate={estimate} />
            }>
              {!isDone && <WizardStepper step={state.step} onStepClick={goToStep} />}
              {!isDone && <StepHeader step={state.step} titleRef={stepTitleRef} />}
              <AnimatePresence mode="wait">
                <motion.div key={state.step} initial={{ opacity: 0, y: reduceMotion ? 0 : 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reduceMotion ? 0 : -4 }} transition={{ duration: 0.2 }}>
                  <Step />
                </motion.div>
              </AnimatePresence>
              {!isDone && (
                <WizardActions
                  step={state.step}
                  isCreating={isCreating}
                  onBack={goBack}
                  onContinue={() => void advance()}
                />
              )}
            </WizardWorkspace>
          </>
        )}
        <AnimatePresence>
          {toast && (
            <motion.div
              className={styles.toast}
              role="status"
              initial={{ opacity: 0, y: reduceMotion ? 0 : 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reduceMotion ? 0 : 8 }}
              transition={{ duration: 0.2 }}
            >
              <CheckCircle size={17} className={styles.toastIcon} aria-hidden="true" />
              <span>{toast}</span>
              <button type="button" className={styles.toastClose} aria-label="Cerrar mensaje" onClick={() => setToast(null)}>×</button>
            </motion.div>
          )}
        </AnimatePresence>
        <AnimatePresence>
          {inputPrompt && (
            <TextInputModal
              title={inputPrompt.title}
              fields={inputPrompt.fields}
              onCancel={() => requestInput(null)}
              onSubmit={values => {
                inputPrompt.onSubmit(values);
                requestInput(null);
              }}
            />
          )}
        </AnimatePresence>
      </WizardFrame>
    </MotionConfig>
  );
}

export default function CrearTorneoWizard({ onFinish, initialData = null }: CrearTorneoWizardProps) {
  return (
    <WizardProvider initialData={initialData} onFinish={onFinish}>
      <WizardShell />
    </WizardProvider>
  );
}
