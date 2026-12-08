import { beforeEach, describe, expect, it, vi } from "vitest";
import { downloadCalendarPdf } from "../../exports/calendarPdf";
import { estimateFor, fixturesFor } from "../../state/derived";
import { createInitialState } from "../../state/initial";

const output = vi.hoisted(() => ({ texts: [] as unknown[], pages: 0 }));

// Real jsPDF layout and pagination; only `text` is observed and `save` replaced so nothing is written to disk.
vi.mock("jspdf", async importOriginal => {
  const { default: RealJsPdf } = await importOriginal<typeof import("jspdf")>();
  return {
    default: class extends RealJsPdf {
      constructor(...args: ConstructorParameters<typeof RealJsPdf>) {
        super(...args);
        const text = this.text;
        this.text = ((...textArgs: Parameters<typeof text>) => {
          output.texts.push(textArgs[0]);
          return text.apply(this, textArgs);
        }) as typeof text;
        this.save = (() => {
          output.pages = this.getNumberOfPages();
          return this;
        }) as unknown as typeof this.save;
      }
    },
  };
});

function eighteenRoundTournament() {
  const state = createInitialState({
    fechaInicio: "2027-03-01",
    categorias: [{ id: "sub-10", nombre: "Sub-10", teams: 9 }],
  });
  state.teams = { "sub-10": Array.from({ length: 9 }, (_, index) => ({ id: `t${index}`, name: `Equipo ${index + 1}` })) };
  state.structures = { "sub-10": { format: "liguilla", vueltas: 2 } };
  return state;
}

describe("calendar PDF", () => {
  beforeEach(() => {
    output.texts = [];
    output.pages = 0;
  });

  it("prints every round the preview shows, adding pages as needed", () => {
    const state = eighteenRoundTournament();
    const estimate = estimateFor(state.data, state.teams, state.structures);
    expect(estimate.jornadas).toBe(18);
    expect(estimate.totalMatches).toBe(72);

    downloadCalendarPdf({ data: state.data, estimate, fixtures: fixturesFor(state.data, state.teams, state.structures) });

    const rounds = output.texts.flatMap(text => (typeof text === "string" ? [/^JORNADA (\d+) /.exec(text)?.[1]] : [])).filter(Boolean);
    expect(rounds).toEqual(Array.from({ length: 18 }, (_, index) => String(index + 1)));
    expect(output.pages).toBeGreaterThan(1);
  });
});
