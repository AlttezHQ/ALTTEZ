export type JornadaCard = { type: "round"; num: number } | { type: "dots" };

/** Tarjetas visibles del selector: todas hasta 6 jornadas; con más, una ventana de 5 alrededor de la elegida más la última. */
export function visibleJornadaCards(selected: number, maxRounds: number): JornadaCard[] {
  const cards: JornadaCard[] = [];

  if (maxRounds <= 6) {
    for (let i = 1; i <= maxRounds; i++) {
      cards.push({ type: "round", num: i });
    }
    return cards;
  }

  let start = 1;
  if (selected > 3) {
    start = Math.min(selected - 2, maxRounds - 5);
  }
  for (let i = 0; i < 5; i++) {
    cards.push({ type: "round", num: start + i });
  }

  const lastOfWindow = start + 4;
  if (lastOfWindow < maxRounds - 1) {
    cards.push({ type: "dots" });
    cards.push({ type: "round", num: maxRounds });
  } else if (lastOfWindow === maxRounds - 1) {
    cards.push({ type: "round", num: maxRounds });
  }
  return cards;
}
