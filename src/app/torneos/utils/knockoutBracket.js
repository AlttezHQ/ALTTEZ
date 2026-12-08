/**
 * knockoutBracket.js
 * Llaves eliminatorias: siembra, byes y partidos de ida y vuelta.
 * Función pura; la usan la generación real y la vista previa del asistente.
 */

import { LEGACY_MATCH_STATUS, MATCH_STATUS } from "../domain/fixtureState.js";

export const PHASE_ORDER = ["treintaidosavos", "octavos", "cuartos", "semis", "final"];

const ID  = () => crypto.randomUUID();
const NOW = () => new Date().toISOString();

/**
 * Genera las llaves eliminatorias a partir de los clasificados.
 * @param {Array}  qualifiedTeams - Output de getQualifiedTeams()
 * @param {Object} config         - { torneoId, crossingMethod, initialKnockoutRound, playoffLegs, finalLegs, categoriaId }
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

  // Determinar rondas necesarias (potencia de 2 más cercana)
  const slots = nextPow2(n);

  const rankedTeams = rankQualifiedTeamsForSeeding(qualifiedTeams, crossingMethod);
  const seedOrder = buildSeedOrder(slots);
  const teamsBySeed = new Map(rankedTeams.map((team, idx) => [idx + 1, { ...team, seed: idx + 1 }]));
  const seeded = seedOrder.map(seed => teamsBySeed.get(seed) ?? null);

  const phases    = phasesFromSlots(slots);
  const matches   = [];
  let globalOrder = 1000; // offset para no colisionar con partidos de grupos

  // Primera fase: sembrar clasificados o TBD
  const firstPhase = phases[0];
  const isFirstFinal = firstPhase === "final";
  const firstLegs = isFirstFinal ? finalLegs : playoffLegs;

  for (let leg = 1; leg <= firstLegs; leg++) {
    for (let slot = 0; slot < slots / 2; slot++) {
      const localTeam  = seeded[slot * 2]     ?? null;
      const visitaTeam = seeded[slot * 2 + 1] ?? null;

      matches.push({
        id:             ID(),
        torneoId,
        categoriaId,
        fase:           firstPhase,
        grupo:          null,
        ronda:          1,
        legNumber:      leg,
        equipoLocalId:  localTeam?.equipoId  ?? null,
        equipoVisitaId: visitaTeam?.equipoId ?? null,
        golesLocal:     null,
        golesVisita:    null,
        estado:         localTeam && visitaTeam ? LEGACY_MATCH_STATUS.PENDING : LEGACY_MATCH_STATUS.BYE,
        status:         localTeam && visitaTeam ? MATCH_STATUS.DRAFT : MATCH_STATUS.COMPLETED,
        fechaHora:      null,
        sedeId:         null,
        arbitroId:      null,
        orden:          globalOrder++,
        source:         "knockout",
        metadata:       {
          placeholder: !(localTeam && visitaTeam),
          seeding: {
            localSeed:  localTeam?.seed ?? null,
            visitaSeed: visitaTeam?.seed ?? null,
            method:     crossingMethod,
          },
        },
        createdAt:      NOW(),
      });
    }
  }

  // Fases siguientes: brackets vacíos (TBD)
  for (let phaseIdx = 1; phaseIdx < phases.length; phaseIdx++) {
    const phase     = phases[phaseIdx];
    const isFinal   = phase === "final";
    const legs      = isFinal ? finalLegs : playoffLegs;
    const matchCount = slots / Math.pow(2, phaseIdx + 1);

    for (let leg = 1; leg <= legs; leg++) {
      for (let slot = 0; slot < matchCount; slot++) {
        matches.push({
          id:             ID(),
          torneoId,
          categoriaId,
          fase:           phase,
          grupo:          null,
          ronda:          phaseIdx + 1,
          legNumber:      leg,
          equipoLocalId:  null,
          equipoVisitaId: null,
          golesLocal:     null,
          golesVisita:    null,
          estado:         LEGACY_MATCH_STATUS.PENDING,
          status:         MATCH_STATUS.DRAFT,
          fechaHora:      null,
          sedeId:         null,
          arbitroId:      null,
          orden:          globalOrder++,
          source:         "knockout",
          metadata:       { placeholder: true },
          createdAt:      NOW(),
        });
      }
    }
  }

  return matches;
}

// ── Helpers internos ──────────────────────────────────────────────────────────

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
