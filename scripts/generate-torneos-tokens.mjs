// Genera src/app/torneos/torneos-tokens.css desde torneos-tokens.json.
// Uso: node scripts/generate-torneos-tokens.mjs          escribe el CSS
//      node scripts/generate-torneos-tokens.mjs --check  falla si el CSS no está al día
import { readFileSync, writeFileSync, existsSync } from "node:fs";

const jsonUrl = new URL("../src/app/torneos/torneos-tokens.json", import.meta.url);
const cssUrl = new URL("../src/app/torneos/torneos-tokens.css", import.meta.url);
const tokens = JSON.parse(readFileSync(jsonUrl, "utf8"));

const colorDeclarations = (theme) =>
  Object.entries(theme).map(([name, value]) => `  --tz-${name}: ${value};`).join("\n");

const scaleDeclarations = () => {
  const { space, radius, text, motion } = tokens.scale;
  const lines = [
    ...Object.entries(space).map(([k, v]) => `  --tz-space-${k}: ${v};`),
    ...Object.entries(radius).map(([k, v]) => `  --tz-radius-${k}: ${v};`),
    `  --tz-control-height: ${tokens.scale["control-height"]};`,
    ...Object.entries(text).map(([k, v]) => `  --tz-text-${k}: ${v};`),
    ...Object.entries(motion).map(([k, v]) => `  --tz-motion-${k}: ${v};`),
  ];
  return lines.join("\n");
};

// Las variables de next/font (--font-inter, --font-sora) se declaran en <body>, no en <html>.
// Un token en :root que las referencie queda inválido, así que las fuentes se emiten sobre body.
const fontDeclarations = () =>
  Object.entries(tokens.scale.font).map(([k, v]) => `  --tz-font-${k}: ${v};`).join("\n");


// Nombres anteriores de Torneos (`--tz-*`) y puente hacia las variables globales
// `--color-*` que aún leen las pantallas sin migrar. Se eliminan ruta por ruta.
const legacyAliases = `  --tz-graphite: var(--tz-bg);
  --tz-ivory: var(--tz-text-primary);
  --tz-blue: var(--tz-action);
  --tz-blue-hover: var(--tz-action-hover);
  --tz-blue-active: var(--tz-action-active);
  --tz-copper: var(--tz-signature);`;

const legacyBridge = `  --color-bg: var(--tz-bg);
  --color-bg-panel: var(--tz-surface-1);
  --color-bg-elevated: var(--tz-surface-2);
  --color-surface: var(--tz-surface-1);
  --color-text: var(--tz-text-primary);
  --color-text-muted: var(--tz-text-secondary);
  --color-text-hint: var(--tz-text-tertiary);
  --color-border: var(--tz-border-subtle);
  --color-border-hi: var(--tz-border-default);
  --color-bronce: var(--tz-action);
  --color-bronce-dim: color-mix(in oklch, var(--tz-action) 14%, transparent);`;

const css = `/* GENERADO por scripts/generate-torneos-tokens.mjs desde torneos-tokens.json. No editar a mano. */

/* Oscuro es el valor por defecto: sin atributo, las variables --tz-* existen igual. */
:root,
:root[data-tz-theme="dark"] {
${colorDeclarations(tokens.themes.dark)}
${scaleDeclarations()}
${legacyAliases}
}

:root[data-tz-theme="light"] {
${colorDeclarations(tokens.themes.light)}
${scaleDeclarations()}
${legacyAliases}
}

/* Fuentes sobre body: ahí viven las variables de next/font. Los portales de Radix cuelgan de body. */
body {
${fontDeclarations()}
}

/* color-scheme solo se fija mientras Torneos está activo, para no alterar otros módulos. */
:root[data-tz-theme="dark"] { color-scheme: dark; }
:root[data-tz-theme="light"] { color-scheme: light; }

/* El puente hacia --color-* solo existe mientras Torneos está activo (data-tz-theme),
   para no cambiar el color de los demás módulos de la aplicación. */
:root[data-tz-theme] {
${legacyBridge}
}
`;

if (process.argv.includes("--check")) {
  const current = existsSync(cssUrl) ? readFileSync(cssUrl, "utf8") : "";
  if (current.replace(/\r\n/g, "\n") !== css) {
    console.error("torneos-tokens.css no está al día. Ejecuta: node scripts/generate-torneos-tokens.mjs");
    process.exit(1);
  }
  console.log("torneos-tokens.css está al día.");
} else {
  writeFileSync(cssUrl, css);
  console.log("Generado src/app/torneos/torneos-tokens.css");
}
