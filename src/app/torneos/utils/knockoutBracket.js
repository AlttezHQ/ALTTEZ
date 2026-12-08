/**
 * knockoutBracket.js
 * Llaves eliminatorias: siembra, byes y partidos de ida y vuelta.
 * Función pura; la usan la generación real y la vista previa del asistente.
 */

import { LEGACY_MATCH_STATUS, MATCH_STATUS, isMatchCompleted } from "../domain/fixtureState.js";

export const PHASE_ORDER = ["treintaidosavos", "octavos", "cuartos", "semis", "final"];

/** Every phase a knockout match can carry, in the order the bracket is played. */
export const KNOCKOUT_PHASES = [...PHASE_ORDER, "tercer_puesto"];

const PHASE_LABELS = {
  treintaidosavos: "Dieciseisavos de final",
  octavos:         "Octavos de final",
  cuartos:         "Cuartos de final",
  semis:           "Semifinales",
  final:           "Final",
  tercer_puesto:   "Tercer puesto",
};

/**
 * Las rondas con partidos, de la primera a la última. Es lo que muestra la
 * página de fase final: cada fase del bracket generado aparece una vez.
 * @returns {Array<{phase: string, label: string, matches: Array}>}
 */
export function knockoutRounds(matches) {
  return KNOCKOUT_PHASES
    .map(phase => ({
      phase,
      label: PHASE_LABELS[phase],
      matches: matches.filter(match => match.fase === phase).sort((a, b) => a.orden - b.orden),
    }))
    .filter(round => round.matches.length > 0);
}

const ID  = () => crypto.randomUUID();
const NOW = () => new Date().toISOString();

/**
 * Un cruce es el conjunto de partidos (vueltas) de la misma fase entre los
 * mismos dos equipos. No se guarda aparte: la vuelta k del cruce i es el i-ésimo
 * partido con `legNumber` k de la fase, por `orden`. Los byes ocupan su cruce
 * con todas sus vueltas para que esa posición no se desplace.
 * @returns {Array<{fase: string, slot: number, legs: Array}>} por fase y posición
 */
export function knockoutTies(matches) {
  const ties = [];
  for (const fase of PHASE_ORDER) {
    const byLeg = new Map();
    for (const match of matches) {
      if (match.fase !== fase) continue;
      const leg = match.legNumber ?? 1;
      byLeg.set(leg, [...(byLeg.get(leg) ?? []), match]);
    }
    const legs = [...byLeg.entries()]
      .sort(([a], [b]) => a - b)
      .map(([, legMatches]) => legMatches.sort((a, b) => a.orden - b.orden));
    legs[0]?.forEach((_, slot) => ties.push({ fase, slot, legs: legs.map(leg => leg[slot]).filter(Boolean) }));
  }
  return ties;
}

/** Cruce al que pertenece un partido, o null. */
export function tieOf(matches, matchId) {
  return knockoutTies(matches).find(tie => tie.legs.some(leg => leg.id === matchId)) ?? null;
}

function isPlayed(match) {
  return match.estado !== LEGACY_MATCH_STATUS.BYE
    && isMatchCompleted(match)
    && match.golesLocal != null
    && match.golesVisita != null;
}

/** Marcador global de un cruce con todas sus vueltas jugadas y sus dos equipos, o null. */
function aggregate(tie) {
  const [first] = tie.legs;
  const [home, away] = [first.equipoLocalId, first.equipoVisitaId];
  if (home == null || away == null || !tie.legs.every(isPlayed)) return null;
  const goals = team => tie.legs.reduce(
    (sum, leg) => sum + (leg.equipoLocalId === team ? leg.golesLocal : 0) + (leg.equipoVisitaId === team ? leg.golesVisita : 0),
    0
  );
  return { home, away, homeGoals: goals(home), awayGoals: goals(away) };
}

/**
 * Un cruce jugado por completo con el marcador global igualado: lo decide la
 * regla de eliminatoria (penales o prórroga y penales), que se juega fuera del
 * marcador y la registra quien lleva el torneo.
 */
export function tieNeedsTiebreak(tie) {
  const total = aggregate(tie);
  return total !== null && total.homeGoals === total.awayGoals;
}

/**
 * Equipo que gana el cruce, o null mientras no esté decidido. Un bye lo gana
 * quien pasa directo. Decide el marcador global; si está igualado decide
 * `tiebreakWinnerId`, que debe ser uno de los dos equipos.
 * @param {{legs: Array}} tie
 * @param {string | null} [tiebreakWinnerId]
 */
export function tieWinner(tie, tiebreakWinnerId = null) {
  if (tie.legs.every(leg => leg.estado === LEGACY_MATCH_STATUS.BYE)) {
    return tie.legs[0].equipoLocalId ?? tie.legs[0].equipoVisitaId ?? null;
  }
  const total = aggregate(tie);
  if (!total) return null;
  if (total.homeGoals !== total.awayGoals) return total.homeGoals > total.awayGoals ? total.home : total.away;
  return [total.home, total.away].includes(tiebreakWinnerId) ? tiebreakWinnerId : null;
}

/**
 * Sienta al ganador de un cruce en el cruce siguiente: del lado local de la ida
 * si el cruce es par, del visitante si es impar, y al revés en la vuelta.
 */
function seatWinner(matches, tie, winnerTeamId) {
  const nextPhase = PHASE_ORDER[PHASE_ORDER.indexOf(tie.fase) + 1];
  const target = knockoutTies(matches).find(next => next.fase === nextPhase && next.slot === Math.floor(tie.slot / 2));
  if (!target) return matches;

  const homeSlot = tie.slot % 2 === 0;
  const sides = new Map(target.legs.map((leg, index) => [leg.id, (index % 2 === 0) === homeSlot ? "equipoLocalId" : "equipoVisitaId"]));
  return matches.map(match => {
    const side = sides.get(match.id);
    if (!side) return match;
    const seated = { ...match, [side]: winnerTeamId };
    return {
      ...seated,
      metadata: { ...(match.metadata ?? {}), placeholder: !(seated.equipoLocalId && seated.equipoVisitaId) },
    };
  });
}

/**
 * Avanza al ganador del cruce de `matchId` a la siguiente fase. No hace nada
 * mientras el cruce no esté decidido (falta una vuelta, o el global está
 * igualado y `tiebreakWinnerId` no nombra a uno de los dos equipos).
 * Inmutable: devuelve un array nuevo.
 *
 * @param {Array}  knockoutMatches   - Todos los partidos de fase final de la categoría
 * @param {String} matchId           - Partido cuyo resultado se registró
 * @param {String} tiebreakWinnerId  - Ganador del desempate, solo si el global termina igualado
 */
export function advanceKnockoutWinner(knockoutMatches, matchId, tiebreakWinnerId = null) {
  const tie = tieOf(knockoutMatches, matchId);
  const winner = tie && tieWinner(tie, tiebreakWinnerId);
  return winner ? seatWinner(knockoutMatches, tie, winner) : knockoutMatches;
}

function knockoutMatch({ torneoId, categoriaId, fase, ronda, legNumber, home = null, away = null, orden, method, seeded }) {
  const known = Boolean(home && away);
  return {
    id:             ID(),
    torneoId,
    categoriaId,
    fase,
    grupo:          null,
    ronda,
    legNumber,
    equipoLocalId:  home?.equipoId ?? null,
    equipoVisitaId: away?.equipoId ?? null,
    golesLocal:     null,
    golesVisita:    null,
    estado:         seeded && !known ? LEGACY_MATCH_STATUS.BYE : LEGACY_MATCH_STATUS.PENDING,
    status:         seeded && !known ? MATCH_STATUS.COMPLETED : MATCH_STATUS.DRAFT,
    fechaHora:      null,
    sedeId:         null,
    arbitroId:      null,
    orden,
    source:         "knockout",
    metadata:       seeded
      ? {
        placeholder: !known,
        seeding: { localSeed: home?.seed ?? null, visitaSeed: away?.seed ?? null, method },
      }
      : { placeholder: true },
    createdAt:      NOW(),
  };
}

/**
 * Genera las llaves eliminatorias a partir de los clasificados. Cada cruce
 * trae todas sus vueltas; la vuelta invierte local y visita. Quien pasa por
 * bye ya está sentado en el cruce siguiente.
 * @param {Array}  qualifiedTeams - Output de getQualifiedTeams()
 * @param {Object} config         - { torneoId, crossingMethod, playoffLegs, finalLegs, categoriaId }
 * @returns {Array} partidos de fase final (bracketMatches)
 */
export function generateKnockoutBracket(qualifiedTeams, config = {}) {
  const {
    torneoId,
    categoriaId       = null,
    crossingMethod    = "seeded",
    playoffLegs       = 1,
    finalLegs         = 1,
  } = config;

  const n = qualifiedTeams.length;
  if (n < 2) return [];

  const slots = nextPow2(n);

  const rankedTeams = rankQualifiedTeamsForSeeding(qualifiedTeams, crossingMethod);
  const seedOrder = buildSeedOrder(slots);
  const teamsBySeed = new Map(rankedTeams.map((team, idx) => [idx + 1, { ...team, seed: idx + 1 }]));
  const seeded = seedOrder.map(seed => teamsBySeed.get(seed) ?? null);

  const phases  = phasesFromSlots(slots);
  const matches = [];
  let globalOrder = 1000; // offset para no colisionar con partidos de grupos

  phases.forEach((fase, phaseIdx) => {
    const legs = fase === "final" ? finalLegs : playoffLegs;
    const tieCount = slots / 2 ** (phaseIdx + 1);

    for (let leg = 1; leg <= legs; leg++) {
      for (let slot = 0; slot < tieCount; slot++) {
        const pair = phaseIdx === 0 ? [seeded[slot * 2], seeded[slot * 2 + 1]] : [null, null];
        const [home, away] = leg % 2 === 1 ? pair : [pair[1], pair[0]];
        matches.push(knockoutMatch({
          torneoId, categoriaId, fase, home, away,
          ronda: phaseIdx + 1, legNumber: leg,
          orden: globalOrder++, method: crossingMethod, seeded: phaseIdx === 0,
        }));
      }
    }
  });

  return knockoutTies(matches)
    .filter(tie => tie.fase === phases[0])
    .reduce((bracket, tie) => {
      const advancing = tieWinner(tie);
      return advancing ? seatWinner(bracket, tie, advancing) : bracket;
    }, matches);
}

function nextPow2(n) {
  let p = 1;
  while (p < n) p *= 2;
  return p;
}

function phasesFromSlots(slots) {
  const map = {
    2:  ["final"],
    4:  ["semis",    "final"],
    8:  ["cuartos",  "semis",   "final"],
    16: ["octavos",  "cuartos", "semis", "final"],
    32: ["treintaidosavos", "octavos", "cuartos", "semis", "final"],
  };
  return map[slots] ?? ["cuartos","semis","final"];
}

function rankQualifiedTeamsForSeeding(qualifiedTeams, crossingMethod) {
  if (crossingMethod === "manual") return [...qualifiedTeams];

  if (crossingMethod === "auto_position") {
    return reorderForClassicCrossing(qualifiedTeams).map((team, idx) => ({ ...team, seed: idx + 1 }));
  }

  return [...qualifiedTeams]
    .sort((a, b) =>
      (a.seed ?? Infinity) - (b.seed ?? Infinity) ||
      (a.position ?? Infinity) - (b.position ?? Infinity) ||
      (b.pts ?? 0) - (a.pts ?? 0) ||
      (b.dg ?? 0) - (a.dg ?? 0) ||
      (b.gf ?? 0) - (a.gf ?? 0) ||
      String(a.group ?? "").localeCompare(String(b.group ?? "")) ||
      String(a.equipoId ?? "").localeCompare(String(b.equipoId ?? ""))
    )
    .map((team, idx) => ({ ...team, seed: idx + 1 }));
}

function buildSeedOrder(slots) {
  if (slots <= 2) return [1, 2];
  const previous = buildSeedOrder(slots / 2);
  return previous.flatMap(seed => [seed, slots + 1 - seed]);
}

/**
 * Reordena clasificados para cruces clásicos de copa:
 * 1A vs 2B, 1B vs 2A, 1C vs 2D, 1D vs 2C, etc.
 * Si todos tienen la misma posición (edge case de datos incompletos), devuelve en orden lineal.
 */
function reorderForClassicCrossing(qualifiedTeams) {
  const byPosition = {};
  qualifiedTeams.forEach(t => {
    const pos = t.position ?? 1;
    if (!byPosition[pos]) byPosition[pos] = [];
    byPosition[pos].push(t);
  });

  const pos1 = byPosition[1] ?? [];
  const pos2 = byPosition[2] ?? [];
  const rest  = qualifiedTeams.filter(t => (t.position ?? 1) > 2);

  // Si no hay segundos clasificados diferenciados, usar orden lineal directamente
  if (pos2.length === 0 && pos1.length >= qualifiedTeams.length) {
    return [...qualifiedTeams];
  }

  // Cruzar: 1A con 2B, 1B con 2A, etc. (alternando)
  const pairs = [];
  const maxPairs = Math.min(pos1.length, pos2.length);
  for (let i = 0; i < maxPairs; i++) {
    pairs.push(pos1[i]);
    pairs.push(pos2[maxPairs - 1 - i]);
  }

  // Agregar los que sobran de pos1 si hay más primeros que segundos
  const extraPos1 = pos1.slice(maxPairs);

  return [...pairs, ...extraPos1, ...rest];
}
