import { describe, expect, it } from "vitest";
import { parseDateOnly } from "../dateOnly";
import { generateGroups, generateRoundRobinFixtures } from "../competitionEngine";
import { getFeasibilitySuggestions } from "../tournamentAlgorithms";
import {
  dateForWeekday,
  estimateWizard,
  previewFixture,
  previewGroups,
  slotForMatch,
  slotInJornada,
  type WizardEstimateInput,
  type WizardHorario,
  type WizardStructure,
} from "../wizardEstimate";

const WEEKDAY_NUMBER: Record<string, number> = { Domingo: 0, Lunes: 1, Sábado: 6 };

const horariosSabDom: WizardHorario[] = [
  { dia: "Lunes", activo: false, inicio: "08:00", fin: "18:00" },
  { dia: "Sábado", activo: true, inicio: "08:00", fin: "18:00" },
  { dia: "Domingo", activo: true, inicio: "08:00", fin: "18:00" },
];

const teamNames = (count: number) => Array.from({ length: count }, (_, i) => ({ name: `Equipo ${i + 1}` }));

// Libre: recomendación (liga de 4) y Sub-13: un grupo de 4 que clasifica 2 a la final.
const scenario = (overrides: Partial<WizardEstimateInput> = {}): WizardEstimateInput => ({
  categorias: [{ id: "libre" }, { id: "sub13" }],
  teams: { libre: teamNames(4), sub13: teamNames(4) },
  structures: {
    libre: { format: "todos_contra_todos", groupsCount: 1 },
    sub13: { format: "grupos_playoffs", groupsCount: 1, groupLegs: 1, qualifyPerGroup: 2, playoffLegs: 1, finalLegs: 1 },
  },
  horarios: horariosSabDom,
  numCanchas: 1,
  duracionPartido: 60,
  margenEntrePartidos: 10,
  fechaInicio: "2027-03-01",
  fechaFin: "2027-05-30",
  ...overrides,
});

describe("estimateWizard: un solo cálculo para todo el asistente", () => {
  it("el escenario Libre + Sub-13 da los mismos totales por categoría, jornada y semana", () => {
    const estimate = estimateWizard(scenario());

    expect(estimate.categories.map(c => c.totalMatches)).toEqual([6, 7]);
    expect(estimate.totalMatches).toBe(13);
    expect(estimate.jornadas).toBe(4);
    expect(estimate.jornadaMatches).toEqual([4, 4, 4, 1]);
    expect(estimate.jornadaMatches.reduce((a, b) => a + b, 0)).toBe(estimate.totalMatches);
    expect(estimate.windows.reduce((sum, w) => sum + w.matches, 0)).toBe(estimate.totalMatches);
    expect(estimate.weeklyCapacity).toBe(16);
    expect(estimate.estimatedWeeks).toBe(4);
    expect(estimate.windows.map(w => [w.start, w.end])).toEqual([
      ["2027-03-01", "2027-03-07"],
      ["2027-03-08", "2027-03-14"],
      ["2027-03-15", "2027-03-21"],
      ["2027-03-22", "2027-03-28"],
    ]);
    expect(estimate.projectedEndDate).toBe("2027-03-27");
    expect(estimate.durationDays).toBe(27);
  });

  it("la sugerencia de adelantar la fecha final usa las mismas semanas y la misma fecha final", () => {
    const input = scenario();
    const estimate = estimateWizard(input);
    const [suggestion] = getFeasibilitySuggestions(input, estimate);

    expect(suggestion.action).toBe("ajustar_fecha");
    expect(suggestion.text).toBe(`Adelantar fecha final al ${estimate.projectedEndDate}`);
    expect(suggestion.impact).toContain("9 semanas antes");
  });

  it("propone sincronizar la fecha final si el último partido cae después de fechaFin", () => {
    const input = scenario({ fechaFin: "2027-03-20" });
    const estimate = estimateWizard(input);
    const [suggestion] = getFeasibilitySuggestions(input, estimate);

    expect(suggestion.text).toBe("Sincronizar fecha final al 2027-03-27");
  });

  it("propone canchas solo cuando una jornada desborda la semana y con ellas el torneo cabe", () => {
    const soloSabado: WizardHorario[] = [{ dia: "Sábado", activo: true, inicio: "08:00", fin: "10:20" }];
    const input = scenario({ horarios: soloSabado, fechaFin: "2027-04-05" });
    const estimate = estimateWizard(input);

    expect(estimate.weeklyCapacity).toBe(2);
    expect(estimate.estimatedWeeks).toBe(7);
    const canchas = getFeasibilitySuggestions(input, estimate).find(s => s.action === "agregar_canchas");
    expect(canchas?.value).toBe(2);
    expect(estimateWizard({ ...input, numCanchas: 2 }).estimatedWeeks).toBe(4);

    // Con 4 jornadas y solo 3 semanas disponibles ninguna cantidad de canchas alcanza.
    const short = scenario({ fechaFin: "2027-03-20" });
    expect(getFeasibilitySuggestions(short, estimateWizard(short)).some(s => s.action === "agregar_canchas")).toBe(false);
  });

  it("una categoría sin formato elegido usa la estructura recomendada para su cantidad de equipos", () => {
    for (const structure of [undefined, {}]) {
      const [category] = estimateWizard(scenario({
        categorias: [{ id: "c" }],
        teams: { c: teamNames(4) },
        structures: { c: structure },
      })).categories;

      expect(category.structure).toMatchObject({ format: "todos_contra_todos", groupsCount: 1 });
      expect(category.matchesByRound).toEqual([2, 2, 2]);
      expect(category.totalMatches).toBe(6);
    }
  });

  it("un formato de grupos sin otros campos usa 2 grupos que clasifican 2, como el panel de Grupos + fase final", () => {
    const [category] = estimateWizard(scenario({
      categorias: [{ id: "c" }],
      teams: { c: teamNames(4) },
      structures: { c: { format: "grupos_playoffs" } },
    })).categories;

    expect(category.structure).toMatchObject({ format: "grupos_playoffs", groupsCount: 2, qualifyPerGroup: 2 });
    expect(category.math?.groupStageMatches).toBe(2);
    expect(category.math?.totalQualified).toBe(4);
    expect(category.matchesByRound).toEqual([2, 2, 1]);
    expect(category.totalMatches).toBe(5);
  });

  it("sin días activos no hay capacidad ni fecha final y las sugerencias no se quedan colgadas", () => {
    const input = scenario({ horarios: horariosSabDom.map(h => ({ ...h, activo: false })) });
    const estimate = estimateWizard(input);

    expect(estimate.estimatedWeeks).toBe(Infinity);
    expect(estimate.projectedEndDate).toBeNull();
    expect(getFeasibilitySuggestions(input, estimate).some(s => s.text.includes("null"))).toBe(false);
  });

  it("la suma de partidos por jornada coincide con el total en cada tipo de estructura", () => {
    const structures: [number, WizardStructure][] = [
      [4, { format: "todos_contra_todos", groupLegs: 2 }],
      [5, { format: "todos_contra_todos" }],
      [8, { format: "grupos_playoffs", groupsCount: 2, groupLegs: 2, qualifyPerGroup: 2, playoffLegs: 2, finalLegs: 2 }],
      [11, { format: "grupos_playoffs", groupsCount: 3, qualifyPerGroup: 2, bestThirdsCount: 1 }],
      [6, { format: "eliminacion" }],
      [7, { format: "eliminacion", playoffLegs: 2 }],
      [6, {}],
    ];
    for (const [count, structure] of structures) {
      const [category] = estimateWizard(scenario({
        categorias: [{ id: "c" }],
        teams: { c: teamNames(count) },
        structures: { c: structure },
      })).categories;
      expect(category.matchesByRound.reduce((a, b) => a + b, 0)).toBe(category.totalMatches);
      expect(category.matchesByRound).toHaveLength(category.rounds);
    }
  });
});

describe("fechas de los partidos", () => {
  it("2027-03-01 es lunes: sábado y domingo caen el 6 y el 7 de marzo", () => {
    expect(parseDateOnly("2027-03-01").getDay()).toBe(1);
    expect(dateForWeekday("2027-03-01", "Sábado")).toBe("2027-03-06");
    expect(dateForWeekday("2027-03-01", "Domingo")).toBe("2027-03-07");
    expect(dateForWeekday("2027-03-01", "Miércoles")).toBe("2027-03-03");
    expect(dateForWeekday("2027-03-03", "Lunes")).toBe("2027-03-08");
  });

  it("el primer partido de la jornada 1 es sábado 6 de marzo y el de la jornada 2 sábado 13", () => {
    const estimate = estimateWizard(scenario());

    expect(slotForMatch(estimate, 1, 0, 0)).toEqual({ dia: "Sábado", fecha: "2027-03-06", inicio: "08:00", cancha: 1 });
    expect(slotForMatch(estimate, 1, 1, 0)).toEqual({ dia: "Sábado", fecha: "2027-03-06", inicio: "10:20", cancha: 1 });
    expect(slotForMatch(estimate, 2, 0, 0)?.fecha).toBe("2027-03-13");
  });

  it("cada partido cae en una fecha que es el día de la semana mostrado, dentro de su jornada, y el final nunca es anterior al último", () => {
    const scenarios = [
      scenario(),
      // 2 canchas y un solo bloque corto: las jornadas desbordan a varias semanas.
      scenario({ numCanchas: 2, horarios: [{ dia: "Sábado", activo: true, inicio: "08:00", fin: "09:10" }, { dia: "Domingo", activo: true, inicio: "08:00", fin: "09:10" }] }),
      // Inicio un miércoles: la semana de cada jornada empieza en miércoles.
      scenario({ fechaInicio: "2027-03-03" }),
    ];
    for (const input of scenarios) {
      const estimate = estimateWizard(input);
      let latest = "";
      for (const window of estimate.windows) {
        for (let index = 0; index < window.matches; index++) {
          const slot = slotInJornada(estimate, window.jornada, index);
          expect(slot).not.toBeNull();
          expect(parseDateOnly(slot!.fecha!).getDay()).toBe(WEEKDAY_NUMBER[slot!.dia]);
          expect(slot!.fecha! >= window.start!).toBe(true);
          expect(slot!.fecha! <= window.end!).toBe(true);
          if (slot!.fecha! > latest) latest = slot!.fecha!;
        }
      }
      expect(estimate.projectedEndDate).toBe(latest);
    }
  });

  it("dos partidos no comparten día, hora y cancha en la misma jornada", () => {
    const estimate = estimateWizard(scenario({ numCanchas: 2 }));
    for (const window of estimate.windows) {
      const taken = new Set<string>();
      for (let index = 0; index < window.matches; index++) {
        const slot = slotInJornada(estimate, window.jornada, index)!;
        const key = `${slot.fecha} ${slot.inicio} C${slot.cancha}`;
        expect(taken.has(key)).toBe(false);
        taken.add(key);
      }
    }
  });
});

describe("previewFixture", () => {
  const pairKey = (m: { home: { name: string }; away: { name: string } }) => [m.home.name, m.away.name].sort().join(" vs ");

  it("la jornada 2 de una liga de 4 equipos no repite los cruces de la jornada 1", () => {
    const rounds = previewFixture({ format: "todos_contra_todos" }, teamNames(4));

    expect(rounds).toHaveLength(3);
    const first = rounds[0].map(pairKey);
    const second = rounds[1].map(pairKey);
    expect(first).toHaveLength(2);
    expect(second.some(pair => first.includes(pair))).toBe(false);
    expect(new Set(rounds.flat().map(pairKey)).size).toBe(6);
    for (const round of rounds) {
      const names = round.flatMap(m => [m.home.name, m.away.name]);
      expect(new Set(names).size).toBe(names.length);
    }
  });

  it("cada categoría muestra tantos partidos por jornada como estima el cálculo", () => {
    const cases: [number, WizardStructure][] = [
      [4, { format: "todos_contra_todos", groupLegs: 2 }],
      [5, { format: "todos_contra_todos" }],
      [6, { format: "grupos_playoffs", groupsCount: 2, groupLegs: 2, qualifyPerGroup: 1 }],
      [10, { format: "grupos_playoffs", groupsCount: 3, qualifyPerGroup: 2 }],
      [6, { format: "eliminacion" }],
      [8, { format: "eliminacion" }],
    ];
    for (const [count, structure] of cases) {
      const teams = teamNames(count);
      const [category] = estimateWizard(scenario({ categorias: [{ id: "c" }], teams: { c: teams }, structures: { c: structure } })).categories;
      previewFixture(structure, teams).forEach((round, index) => {
        expect(round).toHaveLength(category.matchesByRound[index]);
      });
    }
  });

  it("en ida y vuelta la segunda vuelta invierte la localía de la primera", () => {
    const rounds = previewFixture({ format: "todos_contra_todos", groupLegs: 2 }, teamNames(4));

    expect(rounds).toHaveLength(6);
    const firstLeg = new Set(rounds.slice(0, 3).flat().map(m => `${m.home.name}>${m.away.name}`));
    const secondLeg = rounds.slice(3).flat().map(m => `${m.away.name}>${m.home.name}`);
    expect(secondLeg.every(pair => firstLeg.has(pair))).toBe(true);
  });
});

describe("la vista previa usa el mismo motor que la generación real", () => {
  const teamsWithIds = (count: number) => Array.from({ length: count }, (_, i) => ({ id: `t${i + 1}`, name: `Equipo ${i + 1}` }));

  /** Lo que hace FixturesPage al generar: serpentina y round robin del motor de competencia. */
  const realGeneration = (teams: { id: string }[], groupsCount: number, groupLegs: number) => {
    const groups = generateGroups(teams, { groupsCount, assignmentMethod: "auto_serpentina" });
    const rounds: string[][] = [];
    for (const match of generateRoundRobinFixtures(groups, { groupLegs }) as { ronda: number; equipoLocalId: string; equipoVisitaId: string }[]) {
      (rounds[match.ronda - 1] ??= []).push(`${match.equipoLocalId}>${match.equipoVisitaId}`);
    }
    return { groups: groups.map((g: { label: string; teams: { id: string }[] }) => [g.label, g.teams.map(t => t.id)]), rounds };
  };

  const cases: [string, number, number, number][] = [
    ["2 grupos de 4", 8, 2, 1],
    ["3 grupos con equipos pares", 12, 3, 1],
    ["3 grupos con cantidad impar de equipos", 11, 3, 1],
    ["4 grupos", 16, 4, 1],
    ["4 grupos con cantidad impar de equipos", 15, 4, 1],
    ["grupos de tamaño impar", 10, 2, 1],
    ["ida y vuelta", 9, 3, 2],
    ["ida y vuelta con 4 grupos", 14, 4, 2],
  ];

  for (const [label, count, groupsCount, groupLegs] of cases) {
    it(`${label}: mismos grupos y mismos cruces por jornada que la generación real`, () => {
      const teams = teamsWithIds(count);
      const structure: WizardStructure = { format: "grupos_playoffs", groupsCount, groupLegs, qualifyPerGroup: 2 };
      const real = realGeneration(teams, groupsCount, groupLegs);

      expect(previewGroups(structure, teams).map(g => [g.label, g.teams.map(t => t.id)])).toEqual(real.groups);
      const preview = previewFixture(structure, teams).map(round => round.map(m => `${m.home.id}>${m.away.id}`));
      expect(preview).toEqual(real.rounds);
    });
  }

  it("reparte en serpentina: el equipo 1 y el 8 comparten grupo en 2 grupos de 4", () => {
    const groups = previewGroups({ format: "grupos_playoffs", groupsCount: 2 }, teamsWithIds(8));

    expect(groups.map(g => g.label)).toEqual(["A", "B"]);
    expect(groups[0].teams.map(t => t.id)).toEqual(["t1", "t4", "t5", "t8"]);
    expect(groups[1].teams.map(t => t.id)).toEqual(["t2", "t3", "t6", "t7"]);
  });

  it("con 3 grupos los equipos sobrantes caen en los últimos grupos y nadie se repite ni falta", () => {
    const groups = previewGroups({ format: "grupos_playoffs", groupsCount: 3 }, teamsWithIds(11));

    expect(groups.map(g => g.label)).toEqual(["A", "B", "C"]);
    expect(groups.map(g => g.teams.length)).toEqual([3, 4, 4]);
    expect(groups.flatMap(g => g.teams.map(t => t.id)).sort()).toEqual(teamsWithIds(11).map(t => t.id).sort());
  });

  it("el orden manual o aleatorio se previsualiza como serpentina", () => {
    const teams = teamsWithIds(8);
    const serpentine = previewGroups({ format: "grupos_playoffs", groupsCount: 2 }, teams);
    for (const assignmentMethod of ["manual", "auto_random"]) {
      const structure = { format: "grupos_playoffs", groupsCount: 2, assignmentMethod } as WizardStructure;
      expect(previewGroups(structure, teams)).toEqual(serpentine);
    }
  });

  it("un grupo con equipos impares descansa un equipo por jornada, sin partidos con BYE", () => {
    const rounds = previewFixture({ format: "grupos_playoffs", groupsCount: 1 }, teamsWithIds(5));

    expect(rounds).toHaveLength(5);
    expect(rounds.map(r => r.length)).toEqual([2, 2, 2, 2, 2]);
    expect(new Set(rounds.flat().map(m => [m.home.id, m.away.id].sort().join())).size).toBe(10);
  });

  it("con dos vueltas los cruces de la segunda invierten la localía y siguen las jornadas de la primera", () => {
    const rounds = previewFixture({ format: "grupos_playoffs", groupsCount: 2, groupLegs: 2 }, teamsWithIds(8));

    expect(rounds).toHaveLength(6);
    const firstLeg = rounds.slice(0, 3).map(r => r.map(m => `${m.home.id}>${m.away.id}`));
    const secondLeg = rounds.slice(3).map(r => r.map(m => `${m.away.id}>${m.home.id}`));
    expect(secondLeg).toEqual(firstLeg);
  });

  it("sin equipos suficientes para todos los grupos no hay grupos ni cruces", () => {
    const teams = teamsWithIds(3);

    expect(previewGroups({ format: "grupos_playoffs", groupsCount: 4 }, teams)).toEqual([]);
    expect(previewFixture({ format: "grupos_playoffs", groupsCount: 4 }, teams)).toEqual([]);
    expect(previewGroups({ format: "grupos_playoffs", groupsCount: 2 }, teamsWithIds(1))).toEqual([]);
  });

  it("liga y eliminación muestran un único grupo A con todos los equipos", () => {
    const teams = teamsWithIds(6);
    for (const format of ["todos_contra_todos", "eliminacion"]) {
      const groups = previewGroups({ format, groupsCount: 3 }, teams);
      expect(groups).toEqual([{ label: "A", teams }]);
      expect(previewGroups({ format }, teams.slice(0, 1))).toEqual([{ label: "A", teams: teams.slice(0, 1) }]);
    }
  });
});
