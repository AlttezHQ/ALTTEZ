"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState } from "react";
import type { Dispatch, ReactNode } from "react";
import { showToast } from "../../../../shared/ui/Toast";
import { useAuth } from "../../../../shared/auth/useAuth";
import { useTorneosStore } from "../../store/useTorneosStore";
import { evaluateAdvance } from "./state/advance";
import { calculateProgress, estimateFor, fixturesFor, summarize } from "./state/derived";
import type { WizardSummary } from "./state/derived";
import { createDraftStore } from "./state/draft";
import { createInitialState } from "./state/initial";
import { wizardReducer } from "./state/reducer";
import type { WizardAction } from "./state/reducer";
import { publishTournament, submitAtCalendar, SubmitRejectedError, unpublishTournament } from "./state/submit";
import type { TorneosStorePort } from "./state/submit";
import { canJumpToStep, getPreviousStep } from "./state/steps";
import type { WizardInitialData, WizardProfileDefaults, WizardState } from "./state/types";
import type { WizardStepId } from "./state/steps";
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
  profileDefaults: WizardProfileDefaults;
  isPublished: boolean;
  publicUrl: string | null;
  toast: string | null;
  setToast: (message: string | null) => void;
  inputPrompt: InputPrompt | null;
  requestInput: (prompt: InputPrompt | null) => void;
  update: (key: keyof WizardState["data"], value: unknown) => void;
  goToStep: (target: WizardStepId) => void;
  goBack: () => void;
  advance: () => Promise<void>;
  publish: () => Promise<void>;
  unpublish: () => Promise<void>;
  saveDraftNow: () => void;
  startOver: () => void;
  applyRecommendedToAll: () => void;
  savedAt: number | null;
  isOnline: boolean;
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
  const auth = useAuth();
  const isEditMode = Boolean(initialData?.id);
  const draftStore = useMemo(() => createDraftStore(isEditMode ? "edit" : "create"), [isEditMode]);
  const [state, dispatch] = useReducer(wizardReducer, initialData, createInitialState);
  const [toast, setToast] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [inputPrompt, requestInput] = useState<InputPrompt | null>(null);
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [isOnline, setIsOnline] = useState(true);
  const profile = auth.profile as {
    organization_name?: unknown;
    full_name?: unknown;
    sedePrincipal?: unknown;
    sede_principal?: unknown;
  } | null;
  const user = auth.user as { email?: unknown } | null;
  const profileDefaults = useMemo<WizardProfileDefaults>(() => ({
    organizador: typeof profile?.organization_name === "string"
      ? profile.organization_name
      : typeof profile?.full_name === "string"
        ? profile.full_name
        : typeof user?.email === "string" ? user.email : "",
    sedePrincipal: typeof profile?.sedePrincipal === "string"
      ? profile.sedePrincipal
      : typeof profile?.sede_principal === "string" ? profile.sede_principal : "",
  }), [profile, user]);

  useEffect(() => {
    if (auth.loadingAuth || auth.loadingProfile) return;
    queueMicrotask(() => {
      if (initialData?.id) {
        dispatch({ type: "hydrate", source: { kind: "initialData", initialData, profileDefaults } });
        return;
      }
      const draft = draftStore.load();
      dispatch({ type: "hydrate", source: draft
        ? { kind: "draft", draft, profileDefaults }
        : { kind: "none", profileDefaults } });
    });
  }, [auth.loadingAuth, auth.loadingProfile, initialData, profileDefaults, draftStore]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const updateConnection = () => setIsOnline(window.navigator.onLine);
    updateConnection();
    window.addEventListener("online", updateConnection);
    window.addEventListener("offline", updateConnection);
    return () => {
      window.removeEventListener("online", updateConnection);
      window.removeEventListener("offline", updateConnection);
    };
  }, []);

  useEffect(() => {
    if (!state.isLoaded || isEditMode || state.created) return;
    draftStore.save(state);
    queueMicrotask(() => setSavedAt(Date.now()));
  }, [state, isEditMode, draftStore]);

  const estimate = useMemo(() => estimateFor(state.data, state.teams, state.structures), [state.data, state.teams, state.structures]);
  const fixtures = useMemo(() => fixturesFor(state.data, state.teams, state.structures), [state.data, state.teams, state.structures]);
  const progress = useMemo(() => calculateProgress(state), [state]);
  const summary = useMemo(() => summarize(state), [state]);
  const isPublished = useTorneosStore(store => Boolean(state.created && store.torneos.find((tournament: { id: string; publicado?: boolean }) => tournament.id === state.created?.id)?.publicado));
  const publicUrl = state.created && typeof window !== "undefined" ? `${window.location.origin}/t/${state.created.slug}` : null;

  const update = useCallback((key: keyof WizardState["data"], value: unknown) => dispatch({ type: "updateField", key, value }), []);

  const goToStep = useCallback((target: WizardStepId) => {
    if (canJumpToStep(state.step, target)) dispatch({ type: "goToStep", step: target });
    else showToast("Completa este paso con «Guardar y continuar» antes de avanzar.", "info");
  }, [state.step]);

  const goBack = useCallback(() => {
    if (state.step === "done") return;
    const previous = getPreviousStep(state.step);
    if (previous) dispatch({ type: "goToStep", step: previous });
  }, [state.step]);

  const saveDraftNow = useCallback(() => {
    draftStore.save(state);
    setSavedAt(Date.now());
    showToast("Borrador guardado correctamente", "success");
  }, [state, draftStore]);

  const startOver = useCallback(() => {
    draftStore.clear();
    dispatch({ type: "reset", profileDefaults });
  }, [draftStore, profileDefaults]);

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
      const result = await submitAtCalendar(store, state, initialData, () => {
        draftStore.clear();
        onFinish?.();
      });
      if (result.type === "created") {
        draftStore.clear();
        dispatch({ type: "createCompleted", created: result.created });
        setToast("¡Torneo creado con éxito!");
      }
    } catch (error) {
      console.error("Error creating tournament:", error);
      if (error instanceof SubmitRejectedError) setToast(error.message);
      else setToast(initialData?.id ? "Error crítico al guardar el torneo" : "Error crítico al crear el torneo");
    } finally {
      setIsCreating(false);
    }
  }, [state, initialData, onFinish, draftStore]);

  const publish = useCallback(async () => {
    if (!state.created) return;
    await publishTournament(useTorneosStore.getState() as unknown as TorneosStorePort, state.created.id);
  }, [state.created]);

  const unpublish = useCallback(async () => {
    if (!state.created) return;
    await unpublishTournament(useTorneosStore.getState() as unknown as TorneosStorePort, state.created.id);
  }, [state.created]);

  const value = useMemo<WizardContextValue>(() => ({
    state, dispatch, estimate, fixtures, progress, summary, isEditMode, isCreating, profileDefaults,
    isPublished, publicUrl, toast, setToast, inputPrompt, requestInput, update, goToStep, goBack,
    advance, publish, unpublish, saveDraftNow, startOver, applyRecommendedToAll, savedAt, isOnline,
  }), [state, estimate, fixtures, progress, summary, isEditMode, isCreating, profileDefaults, isPublished, publicUrl, toast, inputPrompt, update, goToStep, goBack, advance, publish, unpublish, saveDraftNow, startOver, applyRecommendedToAll, savedAt, isOnline]);

  return <WizardContext.Provider value={value}>{children}</WizardContext.Provider>;
}
