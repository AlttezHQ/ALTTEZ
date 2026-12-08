// Medidas de código de la sección 5 de docs/design/torneos-plan.md para src/app/torneos.
// Uso: node scripts/torneos-metrics.mjs [--json]
import { readdirSync, readFileSync } from "node:fs";
import { dirname, extname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { countColors } from "./lib/countColors.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SCAN = join(ROOT, "src", "app", "torneos");
const SOURCE = new Set([".js", ".jsx", ".ts", ".tsx"]);
const STYLE_FILES = new Set([".css"]);

function* walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else yield full;
  }
}

const isTest = (file) => /__tests__|\.test\./.test(file);
const isTestFile = (file) => /\.test\.[cm]?[jt]sx?$/.test(file);
const files = [...walk(SCAN)].filter((f) => !isTest(f));
const code = files.filter((f) => SOURCE.has(extname(f)));
const read = (f) => readFileSync(f, "utf8");
const lines = (text) => text.split(/\r?\n/).length;

const inlineStyle = /style=\{\{/g;
const colorKeys = /(color|background|border|fill|stroke|boxShadow|outline)[A-Za-z]*\s*:/;

let inlineTotal = 0;
let inlineWithColor = 0;
for (const file of code) {
  const text = read(file);
  const matches = text.match(inlineStyle);
  if (!matches) continue;
  inlineTotal += matches.length;
  for (const chunk of text.split(inlineStyle).slice(1)) {
    const end = chunk.indexOf("}}");
    if (colorKeys.test(end === -1 ? chunk : chunk.slice(0, end))) inlineWithColor += 1;
  }
}

let literalColors = 0;
let hexColors = 0;
for (const file of files.filter((f) => SOURCE.has(extname(f)) || STYLE_FILES.has(extname(f)))) {
  if (/torneos-tokens\.(json|css)$/.test(file)) continue;
  const text = read(file);
  literalColors += countColors(text, extname(file));
  hexColors += (text.match(/#[0-9a-fA-F]{3,8}\b/g) ?? []).length;
}

const sizes = code.map((file) => ({ file: relative(ROOT, file).replaceAll("\\", "/"), lines: lines(read(file)) }));
sizes.sort((a, b) => b.lines - a.lines);

const ts = code.filter((f) => /\.tsx?$/.test(f)).length;
const js = code.length - ts;
const framer = code.filter((f) => /from\s+["']framer-motion["']/.test(read(f))).length;
const dialogs = code.filter((f) => /role=["']dialog["']|<Dialog\b/.test(read(f))).length;
const tests = [...walk(SCAN)].filter(isTestFile).length;
const motionConfig = code.filter((f) => /MotionConfig|useReducedMotion/.test(read(f))).length;
const reducedMotionCss = files.filter((f) => extname(f) === ".css" && /prefers-reduced-motion/.test(read(f))).length;
const skipLink = code.some((f) => /skipLink|Saltar al contenido/.test(read(f)));

const result = {
  inlineStyleTotal: inlineTotal,
  inlineStyleWithColorKey: inlineWithColor,
  literalColors,
  hexColors,
  largestFiles: sizes.slice(0, 5),
  filesOver400Lines: sizes.filter((s) => s.lines > 400).length,
  jsFiles: js,
  tsFiles: ts,
  framerMotionFiles: framer,
  filesWithMotionConfigOrReducedHook: motionConfig,
  cssFilesWithReducedMotion: reducedMotionCss,
  filesWithDialogSemantics: dialogs,
  testFiles: tests,
  skipLink,
};

if (process.argv.includes("--json")) {
  console.log(JSON.stringify(result, null, 2));
} else {
  for (const [key, value] of Object.entries(result)) {
    console.log(`${key.padEnd(34)} ${typeof value === "object" ? JSON.stringify(value) : value}`);
  }
}
