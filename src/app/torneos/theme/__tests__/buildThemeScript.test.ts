import { describe, expect, it } from "vitest";
import { runInNewContext } from "node:vm";
import { buildThemeScript } from "../buildThemeScript";
import { resolveTheme } from "../themeConfig";
import type { ThemePreference } from "../themeConfig";

function runScript(lightEnabled: boolean, stored: string | null, systemPrefersLight: boolean) {
  let attribute = "";
  runInNewContext(buildThemeScript(lightEnabled), {
    localStorage: { getItem: () => stored },
    window: { matchMedia: () => ({ matches: systemPrefersLight }) },
    document: { documentElement: { setAttribute: (_name: string, value: string) => { attribute = value; } } },
  });
  return attribute;
}

describe("tema de Torneos", () => {
  const preferences: (ThemePreference | null)[] = ["system", "light", "dark", null];

  it("el script de arranque aplica la misma regla que resolveTheme en todas las combinaciones", () => {
    for (const lightEnabled of [true, false]) {
      for (const stored of preferences) {
        for (const systemPrefersLight of [true, false]) {
          const preference: ThemePreference = stored ?? "system";
          expect(runScript(lightEnabled, stored, systemPrefersLight)).toBe(
            resolveTheme(preference, systemPrefersLight, lightEnabled),
          );
        }
      }
    }
  });

  it("sin la bandera del tema claro siempre es oscuro", () => {
    expect(resolveTheme("light", true, false)).toBe("dark");
  });

  it("un valor guardado inválido se trata como sistema", () => {
    expect(runScript(true, "morado", true)).toBe("light");
    expect(runScript(true, "morado", false)).toBe("dark");
  });
});
