/**
 * @file spreadsheet.test.js
 * @description Lectura de .xlsx / .csv subidos por el usuario: formatos, limites y filas.
 */
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import {
  readSpreadsheetRows,
  rowsToObjects,
  SpreadsheetError,
  MAX_SPREADSHEET_BYTES,
} from "../../shared/utils/spreadsheet";

const csv = (text) => new Blob([text]);

describe("readSpreadsheetRows", () => {
  it("lee la plantilla .xlsx descargable con tipos nativos", async () => {
    const template = new Blob([readFileSync("public/plantilla_equipos.xlsx")]);

    await expect(readSpreadsheetRows(template)).resolves.toEqual([
      ["Equipo", "Categoría", "Delegado", "Jugadores"],
      ["Tigres FC", "Sub-11", "Juan Pérez", 15],
      ["Leones", "Sub-11", "Carlos Gil", 18],
    ]);
  });

  it("detecta el separador ;, ignora BOM y respeta comillas", async () => {
    const rows = await readSpreadsheetRows(
      csv('\uFEFFEquipo;Delegado\r\n"Tigres; FC";"Juan ""JP"" Perez"\r\n\r\nLeones;\r\n'),
    );

    expect(rows).toEqual([
      ["Equipo", "Delegado"],
      ["Tigres; FC", 'Juan "JP" Perez'],
      ["Leones", null],
    ]);
  });

  it("decodifica CSV windows-1252 exportado por Excel en español", async () => {
    // "Categoría;Pérez" en windows-1252: í = 0xED, é = 0xE9
    const bytes = Uint8Array.from([
      0x43, 0x61, 0x74, 0x65, 0x67, 0x6f, 0x72, 0xed, 0x61, 0x3b, 0x50, 0xe9, 0x72, 0x65, 0x7a,
    ]);

    await expect(readSpreadsheetRows(new Blob([bytes]))).resolves.toEqual([["Categoría", "Pérez"]]);
  });

  it("decodifica CSV UTF-16 (Texto Unicode de Excel)", async () => {
    const text = "\uFEFFEquipo\tCategoría\r\nAtlético\tSub-13\r\n";
    const bytes = new Uint8Array(text.length * 2);
    for (let i = 0; i < text.length; i++) {
      bytes[i * 2] = text.charCodeAt(i) & 0xff;
      bytes[i * 2 + 1] = text.charCodeAt(i) >> 8;
    }

    await expect(readSpreadsheetRows(new Blob([bytes]))).resolves.toEqual([
      ["Equipo", "Categoría"],
      ["Atlético", "Sub-13"],
    ]);
  });

  it("rechaza .xls binario con un mensaje accionable", async () => {
    const xls = new Blob([Uint8Array.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1])]);

    await expect(readSpreadsheetRows(xls)).rejects.toMatchObject({
      name: "SpreadsheetError",
      code: "unsupported_format",
    });
  });

  it("rechaza archivos mayores al limite sin parsearlos", async () => {
    const big = new Blob([new Uint8Array(MAX_SPREADSHEET_BYTES + 1)]);

    await expect(readSpreadsheetRows(big)).rejects.toMatchObject({ code: "too_large" });
  });

  it("falla con SpreadsheetError si el zip no es un xlsx valido", async () => {
    const fakeZip = new Blob([Uint8Array.from([0x50, 0x4b, 0x03, 0x04, 0x00, 0x01, 0x02])]);

    await expect(readSpreadsheetRows(fakeZip)).rejects.toBeInstanceOf(SpreadsheetError);
  });
});

describe("rowsToObjects", () => {
  it("usa la primera fila como encabezados y omite filas vacias", () => {
    const rows = [
      [" Nombre ", "Categoria", null],
      ["Tigres", "Sub-11", "ignorada"],
      [null, null, null],
      ["Leones", null, null],
    ];

    expect(rowsToObjects(rows)).toEqual([
      { Nombre: "Tigres", Categoria: "Sub-11" },
      { Nombre: "Leones" },
    ]);
  });

  it("no contamina el prototipo con encabezados peligrosos", () => {
    const [obj] = rowsToObjects([["__proto__", "constructor"], ["x", "y"]]);

    expect(Object.getPrototypeOf(obj)).toBe(Object.prototype);
    expect({}.x).toBeUndefined();
    expect(Object.keys(obj)).toEqual(["__proto__", "constructor"]);
  });
});
