"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle } from "lucide-react";
import AlttezLoader from "../shared/AlttezLoader";
import { PALETTE } from "../../../../shared/tokens/palette";
import { CU, MUTED } from "./parts/wizardStyle";
import { STEP_LABELS, STEP_SUBTITLES } from "./state/constants";
import { getStepIndex } from "./state/steps";
import type { WizardInitialData } from "./state/types";
import { WizardFooter, WizardFrame, WizardHeader, WizardStepper, WizardSummaryRail, WizardWorkspace } from "./WizardChrome";
import { WizardProvider, useWizard } from "./WizardProvider";
import TextInputModal from "./modals/TextInputModal";
import BasicsStep from "./steps/BasicsStep";
import TeamsStep from "./steps/TeamsStep";
import FormatStep from "./steps/FormatStep";
import CalendarStep from "./steps/CalendarStep";
import ScheduleStep from "./steps/ScheduleStep";
import DoneStep from "./steps/DoneStep";

interface CrearTorneoWizardProps {
  onFinish?: () => void;
  initialData?: (WizardInitialData & { id?: string }) | null;
}

function WizardShell() {
  const { state, progress, summary, goToStep, goBack, saveDraftNow, advance, toast, isCreating, inputPrompt, requestInput } = useWizard();
  const { step, step1Errors } = state;
  const stepIndex = getStepIndex(step) + 1;

  return (
    <WizardFrame progress={progress}>
      <WizardWorkspace summary={
        <WizardSummaryRail
          step={stepIndex}
          labels={STEP_LABELS}
          description={STEP_SUBTITLES[stepIndex - 1]}
          items={summary.items}
          completed={step === "basics" ? summary.requiredCompleted : Math.max(0, stepIndex - 1)}
          total={step === "basics" ? summary.requiredTotal : STEP_LABELS.length}
        />
      }>
        <WizardHeader subtitle="Configura la competencia paso a paso" />
        <WizardStepper
          step={stepIndex}
          labels={STEP_LABELS}
          onStepClick={index => goToStep((["basics", "teams", "format", "schedule", "calendar", "done"] as const)[index - 1])}
        />
        <AnimatePresence mode="wait">
          {step === "basics" && <BasicsStep />}
          {step === "teams" && <TeamsStep />}
          {step === "format" && <FormatStep />}
          {step === "schedule" && <ScheduleStep />}
          {step === "calendar" && <CalendarStep />}
          {step === "done" && <DoneStep />}
        </AnimatePresence>
        <style dangerouslySetInnerHTML={{ __html: `
          .modern-inp-wrap:focus-within {
            border-color: ${CU} !important;
            box-shadow: 0 0 0 3px ${CU}15;
          }
          input[type=number]::-webkit-inner-spin-button,
          input[type=number]::-webkit-outer-spin-button {
            -webkit-appearance: none;
            margin: 0;
          }
          input[type=number] {
            -moz-appearance: textfield;
          }
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
          input[type="time"]::-webkit-calendar-picker-indicator {
            cursor: pointer;
            filter: invert(0.4);
            margin-left: -5px;
          }
        `}} />
        <WizardFooter
          step={stepIndex}
          errorCount={Object.keys(step1Errors).length}
          onPrevious={goBack}
          onSaveDraft={saveDraftNow}
          onNext={advance}
        />
      </WizardWorkspace>
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
            style={{
              position: "fixed", bottom: 40, left: "50%", x: "-50%",
              background: "#1F1F1D", color: "#FFF", padding: "12px 24px",
              borderRadius: 12, fontSize: 13, fontWeight: 600, zIndex: 3000,
              display: "flex", alignItems: "center", gap: 10,
              boxShadow: "0 10px 30px rgba(0,0,0,0.2)",
            }}
          >
            <CheckCircle size={16} color={PALETTE.success} />
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
      {isCreating && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(255,255,255,0.8)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 4000 }}>
          <div style={{ textAlign: "center" }}>
            <AlttezLoader />
            <p style={{ marginTop: 20, fontSize: 16, fontWeight: 700, color: CU }}>Iniciando tu torneo...</p>
            <p style={{ fontSize: 13, color: MUTED }}>Estamos guardando categorías y equipos en la nube.</p>
          </div>
        </div>
      )}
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
  );
}

export default function CrearTorneoWizard({ onFinish, initialData = null }: CrearTorneoWizardProps) {
  return (
    <WizardProvider initialData={initialData} onFinish={onFinish}>
      <WizardShell />
    </WizardProvider>
  );
}
