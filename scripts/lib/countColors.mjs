// Cuenta colores escritos a mano (hex, rgb/hsl, oklch/oklab, white/black) en CSS y JS/TS.
// Función pura: la usa scripts/check-torneos-colors.mjs.

const HEX = /(?<![\w&/#])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\w-])/g;
const COLOR_FUNCTION = /(?<![\w-])(?:rgba?|hsla?|oklch|oklab)\(\s*[+-]?[\d.]/gi;
const NAMED_COLOR = /(?<![\w-])(?:white|black)(?![\w-])/gi;
const URL_CALL = /url\([^)]*\)/gi;

// Propiedades CSS cuyo valor es (o contiene) un color.
const COLOR_PROPERTY =
  /^--|(?:^|-)(?:color|background|border|outline|fill|stroke|shadow|filter|caret|accent|decoration|stop|flood|lighting)(?:-|$)/;

// Claves de objetos de estilo JS y atributos JSX cuyo valor es (o contiene) un color.
const JS_COLOR_KEY =
  "(?:color|[a-z]+Color|background|border[A-Za-z]*|outline[A-Za-z]*|fill|stroke|boxShadow|textShadow|filter)";
// `clave: "x"`, `clave: cond ? "x"` y `clave: cond ? "a" : "x"` (también con `=` y `={` en JSX).
const JS_COLOR_VALUE_CONTEXT = new RegExp(
  `(?:^|[^\\w$])${JS_COLOR_KEY}['"]?\\s*[:=]\\s*\\{?\\s*(?:[^'"\`,;]*\\?\\s*(?:(['"])[^'"]*\\1\\s*:\\s*)?)?$`,
);
// Cadenas donde `#abc` es un ancla o un selector, no un color.
const JS_ANCHOR_CONTEXT =
  /(?:(?:^|[^\w$])(?:href|xlinkHref|htmlFor|id|to|name|key|hash|aria-[\w-]+)\s*[=:]\s*\{?\s*|(?:querySelector(?:All)?|closest|matches)\(\s*)$/;

function count(text, pattern) {
  return text.match(pattern)?.length ?? 0;
}

function countLiterals(text) {
  const clean = text.replace(URL_CALL, "url()");
  return count(clean, HEX) + count(clean, COLOR_FUNCTION);
}

function countNamed(text) {
  return count(text.replace(URL_CALL, "url()"), NAMED_COLOR);
}

// Declaraciones `prop: valor` de un bloque CSS. Los preludios que terminan en `{` son selectores.
function declarations(css) {
  const result = [];
  const chunks = css.replace(URL_CALL, "url()").matchAll(/([^{};]*)([{};]?)/g);
  for (const [, body, end] of chunks) {
    if (end === "{" || body.trim() === "") continue;
    const colon = body.indexOf(":");
    result.push(
      colon === -1
        ? { prop: "", value: body }
        : { prop: body.slice(0, colon).trim().toLowerCase(), value: body.slice(colon + 1) },
    );
  }
  return result;
}

function countNamedDeclarations(text) {
  let total = 0;
  for (const { prop, value } of declarations(text)) {
    if (COLOR_PROPERTY.test(prop)) total += countNamed(value);
  }
  return total;
}

function countCss(css) {
  let total = 0;
  for (const { prop, value } of declarations(css.replace(/\/\*[\s\S]*?\*\//g, ""))) {
    total += countLiterals(value);
    if (COLOR_PROPERTY.test(prop)) total += countNamed(value);
  }
  return total;
}

function scanTemplate(text, start, literals) {
  let i = start + 1;
  let value = "";
  while (i < text.length && text[i] !== "`") {
    if (text[i] === "\\") {
      value += text.slice(i, i + 2);
      i += 2;
    } else if (text[i] === "$" && text[i + 1] === "{") {
      value += "\u0000";
      i = scanCode(text, i + 2, true, literals) + 1;
    } else {
      value += text[i++];
    }
  }
  literals.push({ kind: "template", value, start });
  return i + 1;
}

// Recorre código JS/TS saltando comentarios y recogiendo cada cadena y plantilla.
function scanCode(text, start, untilClosingBrace, literals) {
  let i = start;
  let depth = 0;
  while (i < text.length) {
    const c = text[i];
    const next = text[i + 1];
    if (c === "/" && next === "/") {
      const eol = text.indexOf("\n", i);
      i = eol === -1 ? text.length : eol;
    } else if (c === "/" && next === "*") {
      const close = text.indexOf("*/", i + 2);
      i = close === -1 ? text.length : close + 2;
    } else if (c === '"' || c === "'") {
      // Una cadena sin cerrar termina en el salto de línea (p. ej. un apóstrofo en texto JSX).
      let j = i + 1;
      while (j < text.length && text[j] !== c && text[j] !== "\n") j += text[j] === "\\" ? 2 : 1;
      literals.push({ kind: "string", value: text.slice(i + 1, j), start: i });
      i = text[j] === c ? j + 1 : j;
    } else if (c === "`") {
      i = scanTemplate(text, i, literals);
    } else if (c === "{") {
      depth++;
      i++;
    } else if (c === "}") {
      if (untilClosingBrace && depth === 0) return i;
      depth--;
      i++;
    } else {
      i++;
    }
  }
  return i;
}

function countJs(code) {
  const literals = [];
  scanCode(code, 0, false, literals);
  let total = 0;
  for (const { kind, value, start } of literals) {
    const before = code.slice(Math.max(0, start - 80), start);
    if (kind === "string" && JS_ANCHOR_CONTEXT.test(before)) continue;
    total += countLiterals(value);
    const segment = before.slice(before.search(/[^,;\n]*$/));
    total += JS_COLOR_VALUE_CONTEXT.test(segment) ? countNamed(value) : countNamedDeclarations(value);
  }
  return total;
}

/**
 * Cuenta las ocurrencias de colores literales en `text`.
 * @param {string} text contenido del archivo
 * @param {string} ext extensión del archivo, con o sin punto (`css`, `.tsx`, ...)
 * @returns {number}
 */
export function countColors(text, ext) {
  return ext.replace(/^\./, "").toLowerCase() === "css" ? countCss(text) : countJs(text);
}
