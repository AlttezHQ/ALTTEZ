import { CATEGORY_STATE_THEME } from "./categoryStateTheme";
import { Badge } from "../../ui";
import type { GlobalStateViewModel } from "../../domain/categories/categoryTypes";
import styles from "./GlobalStateCard.module.css";

type GlobalStateCardProps = {
  state: GlobalStateViewModel;
  isSelected: boolean;
  onClick: () => void;
};

export default function GlobalStateCard({ state, isSelected, onClick }: GlobalStateCardProps) {
  const { icon: Icon, tone } = CATEGORY_STATE_THEME[state.id];

  return (
    <button
      type="button"
      className={styles.state}
      aria-pressed={isSelected}
      onClick={onClick}
    >
      <Badge tone={tone} icon={<Icon />}>
        {state.label}
      </Badge>
      <span className={styles.count}>{state.count}</span>
    </button>
  );
}
