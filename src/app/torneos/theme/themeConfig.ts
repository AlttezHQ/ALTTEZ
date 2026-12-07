export const THEME_STORAGE_KEY = "alttez:torneos:theme";
export const THEME_ATTRIBUTE = "data-tz-theme";

export type ThemePreference = "system" | "light" | "dark";
export type ResolvedTheme = "light" | "dark";

/** El tema claro se activa con NEXT_PUBLIC_TORNEOS_LIGHT_THEME=1 hasta que todas las rutas estén migradas a tokens. */
export const isLightThemeEnabled = process.env.NEXT_PUBLIC_TORNEOS_LIGHT_THEME === "1";

export function isThemePreference(value: unknown): value is ThemePreference {
  return value === "system" || value === "light" || value === "dark";
}

export function resolveTheme(
  preference: ThemePreference,
  systemPrefersLight: boolean,
  lightEnabled: boolean,
): ResolvedTheme {
  if (!lightEnabled) return "dark";
  if (preference === "light") return "light";
  if (preference === "system" && systemPrefersLight) return "light";
  return "dark";
}

export function readStoredPreference(): ThemePreference {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isThemePreference(stored) ? stored : "system";
  } catch {
    return "system";
  }
}
