import {
  AlertTriangle,
  CheckCircle2,
  CirclePause,
  LayoutGrid,
  PlayCircle,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { BadgeTone } from "../../ui";
import { CATEGORY_STATES, type CategoryOperationalState } from "../../domain/constants/categoryStates";

type CategoryStateMeta = {
  tone: BadgeTone;
  icon: LucideIcon;
};

export const CATEGORY_STATE_THEME = {
  [CATEGORY_STATES.COMPETITION_ACTIVE]: { tone: "success", icon: PlayCircle },
  [CATEGORY_STATES.NEEDS_GROUP_DRAW]: { tone: "warning", icon: LayoutGrid },
  [CATEGORY_STATES.OPEN_REGISTRATION]: { tone: "info", icon: Users },
  [CATEGORY_STATES.HAS_INCIDENTS]: { tone: "danger", icon: AlertTriangle },
  [CATEGORY_STATES.PAUSED]: { tone: "neutral", icon: CirclePause },
  [CATEGORY_STATES.COMPLETED]: { tone: "success", icon: CheckCircle2 },
} satisfies Record<CategoryOperationalState, CategoryStateMeta>;
