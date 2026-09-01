import styles from "../../torneos-landing.module.css";

type CompetitionBracketProps = {
  side: "left" | "right";
};

export function CompetitionBracket({ side }: CompetitionBracketProps) {
  return (
    <div className={`${styles.bracket} ${styles[side]}`} aria-hidden="true">
      <span className={styles.roundLabel}>{side === "left" ? "Fase inicial" : "Cuartos"}</span>
      <div className={styles.bracketRows}>{Array.from({ length: 8 }, (_, index) => <i key={index} />)}</div>
      <div className={styles.joinOne}><b /><b /><b /><b /></div>
      <div className={styles.joinTwo}><b /><b /></div>
      <span className={styles.finalNode} />
    </div>
  );
}
