import { describe, it, expect } from "vitest";
import { countColors } from "../../../../../scripts/lib/countColors.mjs";

const css = (text: string): number => countColors(text, ".css");
const tsx = (text: string): number => countColors(text, ".tsx");

describe("countColors en CSS", () => {
  it("cuenta cada color hex en un valor", () => {
    expect(css(".a { color: #fff; background: #12345678; border: 1px solid #abc; }")).toBe(3);
  });

  it("no cuenta selectores de id que parecen hex ni url(#id)", () => {
    expect(css("#add, #bad { fill: url(#grad); mask: url(#fee); }")).toBe(0);
  });

  it("cuenta rgba() con argumentos numéricos", () => {
    expect(css(".a { box-shadow: 0 0 4px rgba(0,0,0,0.5); }")).toBe(1);
    expect(css(".a { color: hsl(210 40% 50%); }")).toBe(1);
  });

  it("no cuenta color-mix que solo mezcla variables ni var()", () => {
    expect(css(".a { color: color-mix(in srgb, var(--a) 40%, transparent); background: var(--b); }")).toBe(0);
  });

  it("no cuenta hex de 5 dígitos", () => {
    expect(css(".a { color: #12345; }")).toBe(0);
  });

  it("cuenta white como valor de propiedad de color", () => {
    expect(css(".a { color: white; border: 1px solid black; }")).toBe(2);
  });

  it("no cuenta white en nombres de clase ni en white-space", () => {
    expect(css(".white, .text-white { white-space: nowrap; color: var(--white); }")).toBe(0);
  });

  it("ignora comentarios", () => {
    expect(css("/* color: #fff; */ .a { color: var(--x); }")).toBe(0);
  });

  it("cuenta oklch fuera del archivo de tokens", () => {
    expect(css(".a { color: oklch(0.5 0.1 200); }")).toBe(1);
  });
});

describe("countColors en JS/TS", () => {
  it("cuenta hex dentro de cadenas y plantillas", () => {
    expect(tsx(`const a = { color: "#fff", border: \`1px solid #000\` };`)).toBe(2);
  });

  it("no cuenta hex fuera de cadenas", () => {
    expect(tsx("const n = 0xfff; // #fff\n/* #000 */")).toBe(0);
  });

  it('no cuenta href="#section" ni anclas que parecen hex', () => {
    expect(tsx('<a href="#section">a</a><a href="#add">b</a><a href={"#fee"}>c</a>')).toBe(0);
  });

  it("no cuenta url(#grad)", () => {
    expect(tsx('<rect fill="url(#grad)" />')).toBe(0);
  });

  it("cuenta rgba() en una cadena", () => {
    expect(tsx('const s = { boxShadow: "0 0 4px rgba(0,0,0,0.5)" };')).toBe(1);
  });

  it("no cuenta color-mix con variables", () => {
    expect(tsx('const s = { color: "color-mix(in srgb, var(--a) 40%, transparent)" };')).toBe(0);
  });

  it("no cuenta hex de 5 dígitos", () => {
    expect(tsx('const s = "#12345";')).toBe(0);
  });

  it("cuenta white y black en propiedades de color de un objeto de estilo", () => {
    expect(tsx('const s = { color: "white", backgroundColor: dark ? "black" : "var(--bg)" };')).toBe(2);
    expect(tsx('<path fill="white" />')).toBe(1);
  });

  it("no cuenta white en white-space, clases ni textos", () => {
    expect(tsx('const s = { whiteSpace: "nowrap" }; const c = "white-space"; const k = "white";')).toBe(0);
    expect(tsx('<p className="bg-white">black and white</p>')).toBe(0);
  });

  it("cuenta white dentro de CSS en una plantilla", () => {
    expect(tsx("const css = `.a { color: white; white-space: nowrap; }`;")).toBe(1);
  });

  it("no se confunde con un apóstrofo en texto JSX", () => {
    expect(tsx("<p>Don't panic</p>\nconst c = '#fff';")).toBe(1);
  });
});
