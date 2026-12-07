import { recommendStructure } from "../../../utils/tournamentAlgorithms";
import { sortCategories } from "./categories";
import { stateFromDraft, stateFromInitialData, stateWithoutDraft } from "./initial";
import type {
  CategoryId,
  CategoryStructure,
  Step1Errors,
  StructureMap,
  TeamMap,
  WizardData,
  WizardDraft,
  WizardInitialData,
  WizardState,
  WizardStepNumber,
  WizardTeam,
} from "./types";

type Updater<T> = (current: T) => T;

/** De dónde sale el estado inicial una vez montado el asistente (el navegador ya tiene `localStorage`). */
export type HydrationSource =
  | { kind: "initialData"; initialData: WizardInitialData }
  | { kind: "draft"; draft: Partial<WizardDraft> }
  | { kind: "none" };

/**
 * Las acciones con `updater` reciben funciones puras: son la vía para los cambios propios de un paso
 * que no merecen una acción con nombre. El resto de acciones describen una intención del asistente.
 */
export type WizardAction =
  | { type: "hydrate"; source: HydrationSource }
  | { type: "goToStep"; step: WizardStepNumber }
  | { type: "setStep1Errors"; errors: Step1Errors }
  | { type: "updateField"; key: keyof WizardData; value: unknown }
  | { type: "updateData"; updater: Updater<WizardData> }
  | { type: "updateStructure"; id: CategoryId; patch: Partial<CategoryStructure> }
  | { type: "updateStructures"; updater: Updater<StructureMap> }
  | { type: "updateTeams"; updater: Updater<TeamMap> }
  | { type: "removeTeam"; catId: CategoryId; teamId: WizardTeam["id"] }
  | { type: "withdrawTeam"; catId: CategoryId; teamId: WizardTeam["id"]; reason: string }
  | { type: "reshuffleTeams"; random: () => number }
  | { type: "setActiveCategory"; catId: CategoryId | "" }
  | { type: "updateCollapsed"; updater: Updater<Record<string, boolean>> }
  | { type: "commitTeamCounts" }
  | { type: "configurePending"; ids: CategoryId[] }
  | { type: "applyRecommendedToAll" };

const keyOf = (id: CategoryId) => String(id);

function withData(state: WizardState, data: WizardData): WizardState {
  return { ...state, data: { ...data, categorias: sortCategories(data.categorias) } };
}

export function wizardReducer(state: WizardState, action: WizardAction): WizardState {
  switch (action.type) {
    case "hydrate":
      if (action.source.kind === "initialData") return stateFromInitialData(action.source.initialData, state);
      if (action.source.kind === "draft") return stateFromDraft(action.source.draft, state);
      return stateWithoutDraft(state);

    case "goToStep":
      return { ...state, step: action.step };

    case "setStep1Errors":
      return { ...state, step1Errors: action.errors };

    case "updateField": {
      const remaining = { ...state.step1Errors };
      delete remaining[action.key];
      return { ...withData(state, { ...state.data, [action.key]: action.value }), step1Errors: remaining };
    }

    case "updateData":
      return withData(state, action.updater(state.data));

    case "updateStructure":
      return {
        ...state,
        structures: {
          ...state.structures,
          [keyOf(action.id)]: {
            format: state.data.formato || "todos_contra_todos",
            ...(state.structures[keyOf(action.id)] || {}),
            ...action.patch,
          },
        },
      };

    case "updateStructures":
      return { ...state, structures: action.updater(state.structures) };

    case "updateTeams":
      return { ...state, teams: action.updater(state.teams) };

    case "removeTeam":
      return {
        ...state,
        teams: { ...state.teams, [keyOf(action.catId)]: (state.teams[keyOf(action.catId)] || []).filter(team => team.id !== action.teamId) },
      };

    case "withdrawTeam":
      return {
        ...state,
        teams: {
          ...state.teams,
          [keyOf(action.catId)]: (state.teams[keyOf(action.catId)] || []).map(team =>
            team.id === action.teamId
              ? { ...team, name: `${team.name} (${action.reason})`, estado: "retirado", reason: action.reason }
              : team,
          ),
        },
      };

    case "reshuffleTeams": {
      const teams: TeamMap = { ...state.teams };
      Object.keys(teams).forEach(id => {
        teams[id] = [...(teams[id] || [])].sort(() => action.random() - 0.5);
      });
      return { ...state, teams };
    }

    case "setActiveCategory":
      return { ...state, catId: action.catId };

    case "updateCollapsed":
      return { ...state, collapsedCats: action.updater(state.collapsedCats) };

    case "commitTeamCounts":
      return withData(state, {
        ...state.data,
        categorias: state.data.categorias.map(category => ({ ...category, teams: state.teams[keyOf(category.id)]?.length || 0 })),
      });

    case "configurePending": {
      const structures = { ...state.structures };
      action.ids.forEach(id => {
        structures[keyOf(id)] = { format: "grupos_playoffs", ...state.structures[keyOf(id)], status: "configured" };
      });
      return { ...state, structures };
    }

    case "applyRecommendedToAll": {
      const structures = { ...state.structures };
      state.data.categorias.forEach(category => {
        const teamCount = state.teams[keyOf(category.id)]?.length || 0;
        structures[keyOf(category.id)] = { ...recommendStructure(teamCount), status: "configured" } as CategoryStructure;
      });
      return { ...state, structures };
    }
  }
}
