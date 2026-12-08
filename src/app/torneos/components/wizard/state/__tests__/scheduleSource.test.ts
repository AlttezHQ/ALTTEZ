import { describe, expect, it } from "vitest";
import { autoSchedule } from "../../../../utils/schedulingEngine";
import { estimateWizard, slotInJornada, type WizardHorario } from "../../../../utils/wizardEstimate";
import { createInitialState } from "../initial";
import { buildSchedulingConfig } from "../submit";

const horarios: WizardHorario[] = [
  { dia: "Sábado", activo: true, inicio: "17:00", fin: "20:00" },
  { dia: "Domingo", activo: true, inicio: "09:00", fin: "12:00" },
];
const data = { ...createInitialState().data, horarios, duracionPartido: 60, margenEntrePartidos: 10, numCanchas: 1, fechaInicio: "2027-03-06", fechaFin: "2027-03-14" };

describe("the schedule shown in the wizard and the one the engine uses", () => {
  it("place every match of a jornada on the same day and hour", () => {
    const estimate = estimateWizard({
      categorias: [{ id: "c" }],
      teams: { c: Array.from({ length: 4 }, () => ({})) },
      structures: { c: { format: "todos_contra_todos" } },
      horarios: data.horarios,
      numCanchas: data.numCanchas,
      duracionPartido: data.duracionPartido,
      margenEntrePartidos: data.margenEntrePartidos,
      fechaInicio: data.fechaInicio,
      fechaFin: data.fechaFin,
    });
    const preview = Array.from({ length: estimate.jornadaMatches[0] }, (_, index) => slotInJornada(estimate, 1, index));

    const partidos = preview.map((_, index) => ({ id: `m${index}`, ronda: 1, orden: index, equipoLocalId: `a${index}`, equipoVisitaId: `b${index}` }));
    const patches = autoSchedule({
      partidos,
      sedes: [],
      arbitros: [],
      torneo: { fechaInicio: data.fechaInicio, fechaFin: data.fechaFin, schedulingConfig: { ...buildSchedulingConfig(data), descansoDias: 0, maxPartidosDia: 10 } },
    });

    const hourOf = (iso: string) => new Date(iso).toTimeString().slice(0, 5);
    expect(patches.map(patch => new Date(patch.fechaHora).toLocaleDateString("en-CA"))).toEqual(preview.map(slot => slot?.fecha));
    expect(patches.map(patch => hourOf(patch.fechaHora))).toEqual(preview.map(slot => slot?.inicio));
  });
});
