// Codemod: añade aria-label a los <select>/<input>/<textarea> que siguen a un <label>
// con texto fijo y no están asociados a él. Uso: node scripts/codemod-label-controls.mjs <archivo...>
// Solo toca controles sin aria-label/id; imprime cada cambio para revisarlo.
import { readFileSync, writeFileSync } from "node:fs";

function cleanLabel(raw) {
  const text = raw.replace(/\s+/g, " ").replace(/:\s*$/, "").trim();
  const letters = text.replace(/[^A-Za-zÁÉÍÓÚÑáéíóúñ]/g, "");
  const allCaps = letters.length > 1 && letters === letters.toUpperCase();
  const base = allCaps ? text.toLowerCase() : text;
  return base.charAt(0).toUpperCase() + base.slice(1);
}

// <label ...>TEXTO</label> ... (sin otro label ni control en medio) ... <control
const pattern = /(<label\b[^>]*>)([^<{]+?)(<\/label>)((?:(?!<label\b|<select\b|<input\b|<textarea\b)[\s\S]){0,500}?)<(select|input|textarea)\b((?:(?!>)[\s\S])*)>/g;

let total = 0;
for (const file of process.argv.slice(2)) {
  const source = readFileSync(file, "utf8");
  const next = source.replace(pattern, (match, open, text, close, between, tag, attrs) => {
    if (/aria-label=|aria-labelledby=|\bid=/.test(attrs) || /type=["']hidden["']/.test(attrs)) return match;
    const label = cleanLabel(text);
    if (!label) return match;
    total += 1;
    console.log(`${file}: <${tag}> ← "${label}"`);
    return `${open}${text}${close}${between}<${tag} aria-label="${label}"${attrs}>`;
  });
  if (next !== source) writeFileSync(file, next);
}
console.log(`${total} control(es) etiquetados.`);
