// Control de colores literales en src/app/torneos: impide que el conteo suba y exige cero en rutas estrictas.
// Uso:
//   node scripts/check-torneos-colors.mjs           compara con la línea base (sale con 1 si hay regresión)
//   node scripts/check-torneos-colors.mjs --update  baja la línea base; se niega a subirla
//   node scripts/check-torneos-colors.mjs --init    escribe la línea base desde cero
//   node scripts/check-torneos-colors.mjs --json    resumen legible por máquina
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, extname, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { countColors } from "./lib/countColors.mjs";

// Cero tolerancia: cualquier color literal en estas rutas falla, aunque esté en la línea base.
// Cada ruta migrada a tokens se añade aquí en el mismo cambio que la migra.
export const STRICT_PATHS = [
  "src/app/torneos/ui/",
  "src/app/torneos/ui-kit/",
  "src/app/torneos/theme/",
  "src/app/torneos/components/page/",
  "src/app/torneos/components/tournaments/",
  "src/app/torneos/components/wizard/",
  "src/app/torneos/components/shared/",
  "src/app/torneos/components/categories/",
  "src/app/torneos/components/teams/",
  "src/app/torneos/components/fixtures/",
  "src/app/torneos/components/public/",
  "src/app/torneos/components/standings/",
  "src/app/torneos/components/bracket/",
  "src/app/torneos/pages/EquiposPage",
  "src/app/torneos/pages/CategoriasPage",
  "src/app/torneos/pages/FixturesPage",
  "src/app/torneos/pages/ProgramacionPage",
  "src/app/torneos/pages/GruposPage",
  "src/app/torneos/pages/FaseFinalPage",
  "src/app/torneos/pages/EstadisticasPage",
  "src/app/torneos/pages/PublicTorneoPage",
  "src/app/torneos/pages/RegistroEquipoPage",
  "src/app/torneos/pages/TorneosListPage",
  "src/app/torneos/pages/AjustesPage",
  "src/app/torneos/components/settings/",
];

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SCAN_ROOT = "src/app/torneos";
const BASELINE_FILE = join(ROOT, "scripts", "torneos-colors-baseline.json");
const EXTENSIONS = new Set([".css", ".js", ".jsx", ".ts", ".tsx"]);
const IGNORED_FILES = new Set(["torneos-tokens.json", "torneos-tokens.css"]);

const toPosix = (path) => path.split("\\").join("/");
const isStrict = (file) => STRICT_PATHS.some((prefix) => file.startsWith(prefix));

function* walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== "__tests__") yield* walk(full);
    } else if (
      EXTENSIONS.has(extname(entry.name)) &&
      !IGNORED_FILES.has(entry.name) &&
      !/\.test\./.test(entry.name)
    ) {
      yield full;
    }
  }
}

/** Conteo de violaciones por archivo (solo archivos con al menos una). */
function scan() {
  const counts = {};
  for (const full of walk(join(ROOT, SCAN_ROOT))) {
    const count = countColors(readFileSync(full, "utf8"), extname(full));
    if (count > 0) counts[toPosix(relative(ROOT, full))] = count;
  }
  return sortedKeys(counts);
}

function sortedKeys(object) {
  return Object.fromEntries(Object.entries(object).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
}

const sum = (counts) => Object.values(counts).reduce((total, n) => total + n, 0);

function writeBaseline(counts) {
  const baseline = { version: 1, total: sum(counts), files: counts };
  writeFileSync(BASELINE_FILE, `${JSON.stringify(baseline, null, 2)}\n`);
  return baseline;
}

function readBaseline() {
  if (!existsSync(BASELINE_FILE)) return null;
  return JSON.parse(readFileSync(BASELINE_FILE, "utf8")).files;
}

function compare(counts, baseline) {
  const offenders = [];
  for (const [file, count] of Object.entries(counts)) {
    const base = baseline[file];
    if (isStrict(file)) offenders.push({ file, count, base: 0, reason: "ruta estricta" });
    else if (base === undefined) offenders.push({ file, count, base: 0, reason: "archivo nuevo" });
    else if (count > base) offenders.push({ file, count, base, reason: "sube" });
  }
  const improved = Object.entries(baseline)
    .filter(([file, base]) => (counts[file] ?? 0) < base)
    .map(([file, base]) => ({ file, count: counts[file] ?? 0, base }));
  return { offenders, improved };
}

function topDirectories(counts, limit = 10) {
  const byDir = {};
  for (const [file, count] of Object.entries(counts)) {
    const dir = dirname(file);
    byDir[dir] = (byDir[dir] ?? 0) + count;
  }
  return Object.entries(byDir)
    .sort(([, a], [, b]) => b - a)
    .slice(0, limit);
}

function printTable(rows, columns) {
  const widths = columns.map(([title, get]) =>
    Math.max(title.length, ...rows.map((row) => String(get(row)).length)),
  );
  const line = (cells) => cells.map((cell, i) => String(cell).padEnd(widths[i])).join("  ");
  console.log(line(columns.map(([title]) => title)));
  for (const row of rows) console.log(line(columns.map(([, get]) => get(row))));
}

function runInit() {
  const baseline = writeBaseline(scan());
  console.log(
    `Línea base creada: ${baseline.total} colores en ${Object.keys(baseline.files).length} archivos.`,
  );
  return 0;
}

/**
 * Colores que un archivo de origen perdió y que pueden reaparecer en archivos nuevos o más grandes
 * en el mismo cambio (`--update --moved-from <archivo>`). El total nunca sube.
 */
function movedAllowance(args, baseline, counts) {
  const index = args.indexOf("--moved-from");
  if (index === -1) return 0;
  const file = args[index + 1];
  if (!file || baseline[file] === undefined) {
    console.error("--moved-from necesita un archivo que figure en la línea base.");
    process.exit(1);
  }
  return baseline[file] - (counts[file] ?? 0);
}

function runUpdate(args) {
  const baseline = readBaseline();
  if (!baseline) {
    console.error("No hay línea base. Ejecuta --init primero.");
    return 1;
  }
  const counts = scan();
  const raised = Object.entries(counts)
    .filter(([file, count]) => count > (baseline[file] ?? 0))
    .map(([file, count]) => ({ file, count, base: baseline[file] ?? 0 }));
  const risen = raised.reduce((total, { count, base }) => total + (count - base), 0);
  const strictRaised = raised.filter(({ file }) => isStrict(file));
  if (raised.length > 0 && (strictRaised.length > 0 || risen > movedAllowance(args, baseline, counts))) {
    console.error("--update solo puede bajar la línea base. Estos archivos la subirían:");
    printTable(raised, [
      ["Archivo", (o) => o.file],
      ["Línea base", (o) => o.base],
      ["Actual", (o) => o.count],
    ]);
    return 1;
  }
  const written = writeBaseline(counts);
  console.log(`Línea base actualizada: ${written.total} colores en ${Object.keys(counts).length} archivos.`);
  return 0;
}

function runCheck({ json }) {
  const baseline = readBaseline();
  if (!baseline) {
    console.error("No hay línea base. Ejecuta --init primero.");
    return 1;
  }
  const counts = scan();
  const { offenders, improved } = compare(counts, baseline);
  const total = sum(counts);

  if (json) {
    console.log(
      JSON.stringify({ ok: offenders.length === 0, total, strictPaths: STRICT_PATHS, offenders, improved, files: counts }, null, 2),
    );
    return offenders.length === 0 ? 0 : 1;
  }

  if (offenders.length > 0) {
    console.error("Colores literales nuevos en Torneos. Usa tokens (var(--...)) en lugar de colores fijos:");
    printTable(offenders, [
      ["Archivo", (o) => o.file],
      ["Línea base", (o) => o.base],
      ["Actual", (o) => o.count],
      ["Motivo", (o) => o.reason],
    ]);
  }
  console.log(`\nTotal de colores literales: ${total} en ${Object.keys(counts).length} archivos.`);
  console.log("Directorios con más colores:");
  for (const [dir, count] of topDirectories(counts)) console.log(`  ${String(count).padStart(5)}  ${dir}`);
  if (improved.length > 0) {
    console.log(`\n${improved.length} archivo(s) bajaron su conteo. Ejecuta --update para bajar la línea base:`);
    for (const { file, base, count } of improved) console.log(`  ${file}: ${base} -> ${count}`);
  }
  if (offenders.length === 0) console.log("\nOK: sin regresiones.");
  return offenders.length === 0 ? 0 : 1;
}

function main(args) {
  if (args.includes("--init")) return runInit();
  if (args.includes("--update")) return runUpdate(args);
  return runCheck({ json: args.includes("--json") });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = main(process.argv.slice(2));
}
