import { describe, expect, it } from "vitest";
import { parsePastedTeams } from "../pasteParser";

describe("parsePastedTeams", () => {
  it("parses WhatsApp lists and removes numbering, bullets, and leading emoji", () => {
    expect(parsePastedTeams("1. ⚽️ Tigres FC\n2) 🏀 Leones\n- Águilas\n• Halcones\n🏆 Cóndores")).toEqual({
      teams: [
        { name: "Tigres FC" },
        { name: "Leones" },
        { name: "Águilas" },
        { name: "Halcones" },
        { name: "Cóndores" },
      ],
      ignored: 0,
    });
  });

  it("accepts a name and delegate separated by a tab, comma, or semicolon", () => {
    expect(parsePastedTeams("Tigres FC\tAna Pérez\nLeones, Carlos Gil\nÁguilas; Sofía Ruiz")).toEqual({
      teams: [
        { name: "Tigres FC", delegate: "Ana Pérez" },
        { name: "Leones", delegate: "Carlos Gil" },
        { name: "Águilas", delegate: "Sofía Ruiz" },
      ],
      ignored: 0,
    });
  });
  it("splits spaced hyphens and en/em dashes without splitting hyphenated names", () => {
    expect(parsePastedTeams("1. Tigres FC - Juan Pérez\nReal-Madrid - Ana\nSub-11 – Luis\nÁguilas — Sofía\nTigres FC")).toEqual({
      teams: [
        { name: "Tigres FC", delegate: "Juan Pérez" },
        { name: "Real-Madrid", delegate: "Ana" },
        { name: "Sub-11", delegate: "Luis" },
        { name: "Águilas", delegate: "Sofía" },
      ],
      ignored: 1,
    });
  });

  it("accepts mixed separators across a list", () => {
    expect(parsePastedTeams("Tigres FC, Ana\nLeones; Carlos\nÁguilas\tSofía\nHalcones - Luis\nCóndores – Marta\nPumas — Inés")).toEqual({
      teams: [
        { name: "Tigres FC", delegate: "Ana" },
        { name: "Leones", delegate: "Carlos" },
        { name: "Águilas", delegate: "Sofía" },
        { name: "Halcones", delegate: "Luis" },
        { name: "Cóndores", delegate: "Marta" },
        { name: "Pumas", delegate: "Inés" },
      ],
      ignored: 0,
    });
  });

  it("keeps only the first name after normalized duplicate matching", () => {
    expect(parsePastedTeams("Sub-11, Ana\nsub 11, Bea\nSUB-11")).toEqual({
      teams: [{ name: "Sub-11", delegate: "Ana" }],
      ignored: 2,
    });
  });

  it("trims rows and counts blank and duplicate lines as ignored", () => {
    expect(parsePastedTeams("\n  Tigres  \n  \nTigres\n Leones ")).toEqual({
      teams: [{ name: "Tigres" }, { name: "Leones" }],
      ignored: 3,
    });
  });

  it("returns an empty result for empty input", () => {
    expect(parsePastedTeams("")).toEqual({ teams: [], ignored: 0 });
  });

  it("preserves accents in team names and delegates", () => {
    expect(parsePastedTeams("Águilas, José Pérez\nÑandú; Lucía Núñez")).toEqual({
      teams: [
        { name: "Águilas", delegate: "José Pérez" },
        { name: "Ñandú", delegate: "Lucía Núñez" },
      ],
      ignored: 0,
    });
  });
});
