"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState } from "react";
import type { Dispatch, ReactNode } from "react";
import { showToast } from "../../../../shared/ui/Toast";
import { useTorneosStore } from "../../store/useTorneosStore";
import { evaluateAdvance, canJumpToStep } from "./state/advance";
import { calculateProgress, estimateFor, fixturesFor, summarize } from "./state/derived";
import type { WizardSummary } from "./state/derived";
import { clearDraft, loadDraft, saveDraft } from "./state/draft";
import { createInitialState } from "./state/initial";
import { wizardReducer } from "./state/reducer";
import type { WizardAction } from "./state/reducer";
import { createTournament, updateTournament } from "./state/submit";
import type { TorneosStorePort } from "./state/submit";
import type { WizardInitialData, WizardState, WizardStepNumber } from "./state/types";
import type { PreviewMatch, WizardEstimate } from "../../utils/wizardEstimate";
import type { WizardTeam } from "./state/types";

export interface InputPrompt {
  title: string;
  fields: { id: string; label: string; value?: string; autoFocus?: boolean; required?: boolean; placeholder?: string }[];
  onSubmit: (values: Record<string, string>) => void;
}

export interface WizardContextValue {
  state: WizardState;
  dispatch: Dispatch<WizardAction>;
  estimate: WizardEstimate;
  fixtures: PreviewMatch<WizardTeam>[][][];
  progress: number;
  summary: WizardSummary;
  isEditMode: boolean;
  isCreating: boolean;
  /** Mensaje de confirmación inferior; el aviso global usa `showToast`. */
  toast: string | null;
  setToast: (message: string | null) => void;
  inputPrompt: InputPrompt | null;
  requestInput: (prompt: InputPrompt | null) => void;
  update: (key: keyof WizardState["data"], value: unknown) => void;
  goToStep: (target: number) => void;
  goBack: () => void;
  advance: () => Promise<void>;
  saveDraftNow: () => void;
  applyRecommendedToAll: () => void;
}

const WizardContext = createContext<WizardContextValue | null>(null);

export function useWizard(): WizardContextValue {
  const context = useContext(WizardContext);
  if (!context) throw new Error("useWizard debe usarse dentro de <WizardProvider>");
  return context;
}

interface WizardProviderProps {
  initialData?: (WizardInitialData & { id?: string }) | null;
  onFinish?: () => void;
  children: ReactNode;
}

export function WizardProvider({ initialData = null, onFinish, children }: WizardProviderProps) {
  const isEditMode = Boolean(initialData?.id);
  const [state, dispatch] = useReducer(wizardReducer, initialData, createInitialState);
  const [toast, setToast] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [inputPrompt, requestInput] = useState<InputPrompt | null>(null);

  // Al editar un torneo solo cuentan los datos del torneo: el borrador de creación no se lee ni se pisa.
  useEffect(() => {
    queueMicrotask(() => {
      if (initialData?.id) return dispatch({ type: "hydrate", source: { kind: "initialData", initialData } });
      const draft = loadDraft(window.localStorage);
      dispatch({ type: "hydrate", source: draft ? { kind: "draft", draft } : { kind: "none" } });
    });
  }, [initialData]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (state.isLoaded && !isEditMode) saveDraft(window.localStorage, state);
  }, [state, isEditMode]);

  const estimate = useMemo(() => estimateFor(state.data, state.teams, state.structures), [state.data, state.teams, state.structures]);
  const fixtures = useMemo(() => fixturesFor(state.data, state.teams, state.structures), [state.data, state.teams, state.structures]);
  const progress = useMemo(() => calculateProgress(state), [state]);
  const summary = useMemo(() => summarize(state), [state]);

  const update = useCallback((key: keyof WizardState["data"], value: unknown) => dispatch({ type: "updateField", key, value }), []);

  const goToStep = useCallback((target: number) => {
    if (canJumpToStep(state.step, target)) dispatch({ type: "goToStep", step: target as WizardStepNumber });
    else showToast("Completa este paso con «Guardar y continuar» antes de avanzar.", "info");
  }, [state.step]);

  const goBack = useCallback(() => dispatch({ type: "goToStep", step: Math.max(1, state.step - 1) as WizardStepNumber }), [state.step]);

  const saveDraftNow = useCallback(() => {
    saveDraft(window.localStorage, state);
    showToast("Borrador guardado correctamente", "success");
  }, [state]);

  const applyRecommendedToAll = useCallback(() => {
    dispatch({ type: "applyRecommendedToAll" });
    setToast("¡Todas las categorías han sido configuradas automáticamente!");
  }, []);

  const advance = useCallback(async () => {
    const outcome = evaluateAdvance(state);
    outcome.actions.forEach(dispatch);
    if ("toast" in outcome && outcome.toast) showToast(outcome.toast.message, outcome.toast.type);
    if (outcome.status !== "submit") return;

    const store = useTorneosStore.getState() as unknown as TorneosStorePort;
    setIsCreating(true);
    try {
      if (initialData?.id) {
        await updateTournament(store, { ...initialData, id: initialData.id }, state);
        clearDraft(window.localStorage);
        onFinish?.();
      } else {
        await createTournament(store, state);
        setToast("¡Torneo creado con éxito!");
        setTimeout(() => {
          clearDraft(window.localStorage);
          onFinish?.();
        }, 1500);
      }
    } catch (error) {
      console.error("Error creating tournament:", error);
      setToast(initialData?.id ? "Error crítico al guardar el torneo" : "Error crítico al crear el torneo");
    } finally {
      setIsCreating(false);
    }
  }, [state, initialData, onFinish]);

  const value = useMemo<WizardContextValue>(() => ({
    state, dispatch, estimate, fixtures, progress, summary, isEditMode, isCreating, toast, setToast,
    inputPrompt, requestInput, update, goToStep, goBack, advance, saveDraftNow, applyRecommendedToAll,
  }), [state, estimate, fixtures, progress, summary, isEditMode, isCreating, toast, inputPrompt, update, goToStep, goBack, advance, saveDraftNow, applyRecommendedToAll]);

  return <WizardContext.Provider value={value}>{children}</WizardContext.Provider>;
}
