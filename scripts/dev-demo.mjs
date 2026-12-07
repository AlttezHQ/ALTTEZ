// Arranca `next dev` en modo demo (ver src/shared/lib/demoMode.js).
// Se usa un script porque `VAR=1 comando` no funciona igual en Windows y POSIX.
import { spawn } from "node:child_process";
import { createRequire } from "node:module";

const nextBin = createRequire(import.meta.url).resolve("next/dist/bin/next");
const args = process.argv.slice(2);

const child = spawn(process.execPath, [nextBin, "dev", "--hostname", "127.0.0.1", ...args], {
  stdio: "inherit",
  env: { ...process.env, NEXT_PUBLIC_DEMO_MODE: "1" },
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => child.kill(signal));
}

child.on("exit", (code, signal) => process.exit(code ?? (signal ? 1 : 0)));
