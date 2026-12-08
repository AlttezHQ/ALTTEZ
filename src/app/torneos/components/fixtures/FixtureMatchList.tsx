import FixtureDateGroup from "./FixtureDateGroup";
import styles from "./Fixtures.module.css";

type FixtureGroup = {
  key: string;
  label: string;
  count: number;
  isExpanded: boolean;
  matches: unknown[];
};
type FixtureMatchListProps<Match> = {
  groups: FixtureGroup[];
  onToggle: (key: string) => void;
  onOpenMatch: (match: Match, opener: HTMLElement) => void;
};

export default function FixtureMatchList<Match>({ groups, onToggle, onOpenMatch }: FixtureMatchListProps<Match>) {
  if (groups.length === 0) {
    return <p className={styles.empty}>No hay partidos que coincidan con esos filtros.</p>;
  }

  return (
    <div className={styles.list}>
      {groups.map((group) => (
        <FixtureDateGroup key={group.key} group={group} onToggle={onToggle} onOpenMatch={onOpenMatch} />
      ))}
    </div>
  );
}
