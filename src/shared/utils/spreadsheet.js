/**
 * @module spreadsheet
 * @description Lectura de archivos .xlsx y .csv subidos por el usuario.
 * Frontera de entrada: valida tamaño y formato antes de parsear y devuelve filas
 * planas (`Array<Array<string|number|boolean|Date|null>>`). El formato se detecta por
 * los primeros bytes, no por la extension. `.xls` (binario antiguo) no se soporta.
 */

export const MAX_SPREADSHEET_BYTES = 5 * 1024 * 1024;

export class SpreadsheetError extends Error {
  /** @param {"too_large"|"unsupported_format"|"invalid"} code */
  constructor(code, message, options) {
    super(message, options);
    this.name = "SpreadsheetError";
    this.code = code;
  }
}

const startsWith = (bytes, signature) => signature.every((b, i) => bytes[i] === b);

// ZIP ("PK"): contenedor de .xlsx. OLE2: contenedor de .xls binario.
const ZIP_SIGNATURE = [0x50, 0x4b];
const OLE_SIGNATURE = [0xd0, 0xcf, 0x11, 0xe0];

/**
 * Lee la primera hoja de un .xlsx o el contenido de un .csv.
 * @param {Blob} file
 * @returns {Promise<Array<Array<string|number|boolean|Date|null>>>}
 * @throws {SpreadsheetError}
 */
export async function readSpreadsheetRows(file) {
  if (file.size > MAX_SPREADSHEET_BYTES) {
    throw new SpreadsheetError("too_large", "El archivo supera los 5 MB permitidos.");
  }

  const bytes = new Uint8Array(await file.arrayBuffer());

  if (startsWith(bytes, OLE_SIGNATURE)) {
    throw new SpreadsheetError(
      "unsupported_format",
      "El formato .xls o un archivo protegido con contraseña no es compatible. Guarda el archivo como .xlsx o .csv sin contraseña.",
    );
  }

  if (startsWith(bytes, ZIP_SIGNATURE)) {
    const { readSheet } = await import("read-excel-file/universal-single-thread");
    try {
      return await readSheet(bytes);
    } catch (cause) {
      throw new SpreadsheetError("invalid", "No se pudo leer el archivo Excel.", { cause });
    }
  }

  return parseCsv(decodeText(bytes));
}

/**
 * Convierte filas en objetos usando la primera fila como encabezados (recortados).
 * Omite filas vacias y columnas sin encabezado.
 * @param {Array<Array<unknown>>} rows
 * @returns {Array<Record<string, unknown>>}
 */
export function rowsToObjects(rows) {
  const [header = [], ...body] = rows;
  const keys = header.map((h) => (h == null ? "" : String(h).trim()));

  return body
    .filter((row) => row.some((cell) => cell != null && cell !== ""))
    .map((row) =>
      Object.fromEntries(
        keys.flatMap((key, i) => (key && row[i] != null ? [[key, row[i]]] : [])),
      ),
    );
}

function decodeText(bytes) {
  // CSV "Texto Unicode" de Excel es UTF-16 con BOM
  if (startsWith(bytes, [0xff, 0xfe])) return new TextDecoder("utf-16le").decode(bytes);
  if (startsWith(bytes, [0xfe, 0xff])) return new TextDecoder("utf-16be").decode(bytes);
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    // CSV "ANSI" exportado por Excel en español
    return new TextDecoder("windows-1252").decode(bytes);
  }
}

function detectDelimiter(text) {
  const firstLine = text.split(/\r?\n/, 1)[0];
  const [best] = [",", ";", "\t"]
    .map((d) => [d, firstLine.split(d).length - 1])
    .sort((a, b) => b[1] - a[1]);
  return best[1] > 0 ? best[0] : ",";
}

function parseCsv(input) {
  const text = input.replace(/^\uFEFF/, "");
  const delimiter = detectDelimiter(text);
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch !== '"') cell += ch;
      else if (text[i + 1] === '"') { cell += '"'; i++; }
      else quoted = false;
    } else if (ch === '"') {
      quoted = true;
    } else if (ch === delimiter) {
      row.push(cell);
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }
  if (cell !== "" || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }

  return rows
    .filter((r) => r.some((c) => c.trim() !== ""))
    .map((r) => r.map((c) => c.trim() || null));
}
