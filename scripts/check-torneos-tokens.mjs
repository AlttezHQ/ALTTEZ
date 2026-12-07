// Verifica el contraste WCAG de los tokens de Torneos en ambos temas.
// Uso: npm run check:tokens. Sale con código 1 si algún par no cumple su mínimo.
import { readFileSync } from "node:fs";

const tokens = JSON.parse(
  readFileSync(new URL("../src/app/torneos/torneos-tokens.json", import.meta.url), "utf8"),
);

function parseOklch(value) {
  const match = /^oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*\)$/.exec(value);
  if (!match) throw new Error(`Valor OKLCH inválido: ${value}`);
  return { l: Number(match[1]), c: Number(match[2]), h: Number(match[3]) };
}

// OKLCH -> sRGB lineal (matrices de Björn Ottosson). Se recorta al gamut.
function toLinearRgb({ l, c, h }) {
  const hr = (h * Math.PI) / 180;
  const a = c * Math.cos(hr);
  const b = c * Math.sin(hr);
  const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const rgb = [
    4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
    -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
    -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
  ];
  return rgb.map((v) => Math.min(1, Math.max(0, v)));
}

function luminance(value) {
  const [r, g, b] = toLinearRgb(parseOklch(value));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(fg, bg) {
  const a = luminance(fg) + 0.05;
  const b = luminance(bg) + 0.05;
  return Math.max(a, b) / Math.min(a, b);
}

let failures = 0;
for (const [themeName, theme] of Object.entries(tokens.themes)) {
  for (const check of tokens.checks) {
    for (const bgName of check.bg) {
      const ratio = contrast(theme[check.fg], theme[bgName]);
      const ok = ratio >= check.min;
      if (!ok) failures += 1;
      console.log(
        `${ok ? "ok  " : "FAIL"} ${themeName.padEnd(5)} ${check.label}: ${check.fg} sobre ${bgName} = ${ratio.toFixed(2)} (mín ${check.min})`,
      );
    }
  }
}

if (failures > 0) {
  console.error(`\n${failures} par(es) de color no cumplen el mínimo.`);
  process.exit(1);
}
console.log("\nTodos los pares cumplen.");
