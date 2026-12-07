// Falla si el CSP de vercel.json bloquearia los scripts inline que Next.js genera.
// Next inyecta scripts inline (hidratacion, flight data) en el HTML prerenderizado.
// Con `script-src 'self'` sin 'unsafe-inline', nonce ni hash el navegador los bloquea
// y la app no hidrata: la pagina carga, pero ningun componente cliente funciona.
// Se ejecuta despues de `next build`.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const APP_DIR = ".next/server/app";

function csp() {
  const { headers = [] } = JSON.parse(readFileSync("vercel.json", "utf8"));
  const values = headers
    .flatMap((rule) => rule.headers)
    .filter((h) => h.key.toLowerCase() === "content-security-policy")
    .map((h) => h.value);
  return values.at(-1) ?? null;
}

function htmlFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return htmlFiles(path);
    return path.endsWith(".html") ? [path] : [];
  });
}

const hasInlineScript = (html) => /<script(?![^>]*\ssrc=)[^>]*>/i.test(html);

const policy = csp();
if (!policy) {
  console.log("vercel.json no define Content-Security-Policy: nada que comprobar.");
  process.exit(0);
}

const directives = Object.fromEntries(
  policy.split(";").map((d) => d.trim()).filter(Boolean).map((d) => {
    const [name, ...values] = d.split(/\s+/);
    return [name.toLowerCase(), values];
  }),
);
const scriptSrc = directives["script-src"] ?? directives["default-src"] ?? [];
const allowsInline = scriptSrc.some(
  (v) => v === "'unsafe-inline'" || v.startsWith("'nonce-") || v.startsWith("'sha"),
);

if (!existsSync(APP_DIR)) {
  console.error(`No existe ${APP_DIR}. Ejecuta \`next build\` antes de este chequeo.`);
  process.exit(1);
}

const pages = htmlFiles(APP_DIR);
if (pages.length === 0) {
  console.error(`${APP_DIR} no tiene paginas prerenderizadas: el chequeo no puede comprobar nada.`);
  process.exit(1);
}

const offenders = pages.filter((file) => hasInlineScript(readFileSync(file, "utf8")));

if (offenders.length > 0 && !allowsInline) {
  console.error(
    `CSP script-src (${scriptSrc.join(" ")}) bloquea los scripts inline de Next.js en ${offenders.length} paginas, p. ej. ${offenders[0]}.`,
  );
  console.error("La app no hidrataria en produccion. Anade 'unsafe-inline' o migra a CSP con nonce.");
  process.exit(1);
}

console.log(`CSP compatible con los scripts inline de Next.js (${offenders.length} paginas con scripts inline).`);
